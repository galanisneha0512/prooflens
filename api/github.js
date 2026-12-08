import { getCachedValue, setCachedValue } from './_lib/cache.js';
import { checkRateLimit } from './_lib/rateLimit.js';

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchRawRepoFile(owner, repo, branch, filePath, headers, isPrivate) {
  if (isPrivate) {
    try {
      const res = await fetchWithTimeout(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${filePath}`,
        { headers: { ...headers, Accept: 'application/vnd.github.raw+json' } }
      );
      if (res.ok) return await res.text();
    } catch {
      return null;
    }
    return null;
  }

  // Public repos: fast raw.githubusercontent.com CDN fetch
  try {
    const res = await fetchWithTimeout(
      `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch || 'main')}/${filePath}`
    );
    if (res.ok) return await res.text();
  } catch {
    return null;
  }
  return null;
}

const MONOREPO_SUBDIRS = ['frontend', 'client', 'web', 'backend', 'server', 'api'];

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'anon';
  const rate = await checkRateLimit(`gh:${ip}`, 60, 60_000);
  if (!rate.allowed) {
    return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
  }

  const username = typeof req.query?.username === 'string' ? req.query.username.trim().replace(/^@/, '') : '';
  if (!/^[a-zA-Z0-9-]{1,39}$/.test(username)) {
    return res.status(400).json({ error: 'Invalid GitHub username.' });
  }

  const userToken = typeof req.headers['x-github-token'] === 'string' ? req.headers['x-github-token'].trim() : '';
  const activeToken = userToken || process.env.GITHUB_TOKEN || '';
  const isDeep = req.query?.deep === '1';
  const isPreview = req.query?.preview === '1';

  const cacheKey = `gh:v4:${isPreview ? 'preview' : isDeep ? 'deep' : 'basic'}:${username.toLowerCase()}`;
  if (!userToken) {
    const cached = await getCachedValue(cacheKey);
    if (cached) {
      return res.status(200).json({ ...cached, cached: true });
    }
  }

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ProofLens-Auditor',
  };
  if (activeToken) {
    headers.Authorization = `Bearer ${activeToken}`;
  }

  try {
    const userRes = await fetchWithTimeout(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers });
    if (!userRes.ok) {
      return res.status(userRes.status).json({ error: `GitHub API returned ${userRes.status}` });
    }
    const user = await userRes.json();

    if (isPreview) {
      const previewPayload = { user };
      if (!userToken) await setCachedValue(cacheKey, previewPayload, 900);
      return res.status(200).json(previewPayload);
    }

    const reposEndpoint = userToken
      ? `https://api.github.com/user/repos?sort=updated&per_page=30&affiliation=owner,collaborator`
      : `https://api.github.com/users/${encodeURIComponent(user.login)}/repos?sort=updated&per_page=30`;

    const reposRes = await fetchWithTimeout(reposEndpoint, { headers });
    const repos = reposRes.ok ? await reposRes.json() : [];
    const repoList = Array.isArray(repos) ? repos : [];

    let repoDetails = [];
    if (isDeep) {
      const ownRepos = repoList.filter((r) => !r.fork);
      const candidates = (ownRepos.length > 0 ? ownRepos : repoList).slice(0, 10);

      repoDetails = await Promise.all(
        candidates.map(async (repo, idx) => {
          const isPrivate = Boolean(repo.private);
          const detail = {
            name: repo.name,
            url: repo.html_url || `https://github.com/${user.login}/${repo.name}`,
            description: repo.description || '',
            topics: Array.isArray(repo.topics) ? repo.topics : [],
            language: repo.language || 'Mixed',
            stars: repo.stargazers_count || 0,
            isPrivate,
            default_branch: repo.default_branch || 'main',
            rootFiles: [],
            nestedDirs: [],
            nestedFiles: [],
            manifests: { extraPackages: [], extraRequirements: [] },
            readmeExcerpt: '',
            codeSnippets: [],
            recentCommitsCount: 0,
          };

          try {
            const contentsRes = await fetchWithTimeout(
              `https://api.github.com/repos/${encodeURIComponent(user.login)}/${encodeURIComponent(repo.name)}/contents`,
              { headers }
            );
            if (!contentsRes.ok) return detail;
            const items = await contentsRes.json();
            if (!Array.isArray(items)) return detail;

            detail.rootFiles = items.map((i) => ({ name: i.name, path: i.path, type: i.type }));
            const itemNames = new Set(items.map((i) => i.name));

            // Run all manifest, monorepo, nested dir, code snippet, commit, and README fetches in parallel
            const tasks = [];

            if (itemNames.has('package.json')) {
              tasks.push(
                fetchRawRepoFile(user.login, repo.name, repo.default_branch, 'package.json', headers, isPrivate).then((v) => {
                  detail.manifests.packageJson = v;
                })
              );
            }
            if (itemNames.has('requirements.txt')) {
              tasks.push(
                fetchRawRepoFile(user.login, repo.name, repo.default_branch, 'requirements.txt', headers, isPrivate).then((v) => {
                  detail.manifests.requirementsTxt = v;
                })
              );
            }
            if (itemNames.has('pyproject.toml')) {
              tasks.push(
                fetchRawRepoFile(user.login, repo.name, repo.default_branch, 'pyproject.toml', headers, isPrivate).then((v) => {
                  detail.manifests.pyprojectToml = v;
                })
              );
            }
            if (itemNames.has('pom.xml')) {
              tasks.push(
                fetchRawRepoFile(user.login, repo.name, repo.default_branch, 'pom.xml', headers, isPrivate).then((v) => {
                  detail.manifests.pomXml = v;
                })
              );
            }

            if (idx < 5) {
              const presentSubdirs = MONOREPO_SUBDIRS.filter((d) =>
                items.some((i) => i.type === 'dir' && i.name.toLowerCase() === d)
              ).slice(0, 2);

              for (const sub of presentSubdirs) {
                tasks.push(
                  fetchRawRepoFile(user.login, repo.name, repo.default_branch, `${sub}/package.json`, headers, isPrivate).then((subPkg) => {
                    if (subPkg) detail.manifests.extraPackages.push({ path: `${sub}/package.json`, raw: subPkg });
                  })
                );
                if (['backend', 'server', 'api'].includes(sub)) {
                  tasks.push(
                    fetchRawRepoFile(user.login, repo.name, repo.default_branch, `${sub}/requirements.txt`, headers, isPrivate).then((subReq) => {
                      if (subReq) detail.manifests.extraRequirements.push({ path: `${sub}/requirements.txt`, raw: subReq });
                    })
                  );
                }
              }
            }

            if (idx < 4) {
              const nestedTargets = items
                .filter((i) => i.type === 'dir' && ['src', 'app', 'routes', 'api', 'tests', '__tests__', '.github', 'prisma'].includes(i.name))
                .slice(0, 3);

              for (const dir of nestedTargets) {
                tasks.push(
                  fetchWithTimeout(
                    `https://api.github.com/repos/${encodeURIComponent(user.login)}/${encodeURIComponent(repo.name)}/contents/${dir.path}`,
                    { headers }
                  )
                    .then(async (subRes) => {
                      if (!subRes.ok) return;
                      const subItems = await subRes.json();
                      if (!Array.isArray(subItems)) return;
                      detail.nestedDirs.push(dir.name);
                      for (const sub of subItems) {
                        detail.nestedFiles.push({ name: sub.name, path: sub.path, type: sub.type });
                      }
                    })
                    .catch(() => {})
                );
              }

              const codeCandidates = ['server.js', 'app.js', 'main.py', 'app.py', 'schema.sql'].filter((f) => itemNames.has(f));
              for (const cf of codeCandidates.slice(0, 2)) {
                tasks.push(
                  fetchRawRepoFile(user.login, repo.name, repo.default_branch, cf, headers, isPrivate).then((snippet) => {
                    if (snippet) detail.codeSnippets.push(snippet.slice(0, 2000));
                  })
                );
              }

              tasks.push(
                fetchWithTimeout(
                  `https://api.github.com/repos/${encodeURIComponent(user.login)}/${encodeURIComponent(repo.name)}/commits?per_page=10`,
                  { headers }
                )
                  .then(async (commitsRes) => {
                    if (!commitsRes.ok) return;
                    const commits = await commitsRes.json();
                    if (Array.isArray(commits)) detail.recentCommitsCount = commits.length;
                  })
                  .catch(() => {})
              );
            }

            if (itemNames.has('README.md') && idx < 4) {
              tasks.push(
                fetchRawRepoFile(user.login, repo.name, repo.default_branch, 'README.md', headers, isPrivate).then((rawReadme) => {
                  if (rawReadme) {
                    detail.readmeExcerpt = rawReadme.replace(/\s+/g, ' ').trim().slice(0, 320);
                  }
                })
              );
            }

            await Promise.all(tasks);
          } catch {
            // Keep base repo detail
          }

          return detail;
        })
      );
    }

    const payload = { user, repos: repoList, repoDetails };
    if (!userToken) {
      await setCachedValue(cacheKey, payload, 900);
    }

    return res.status(200).json(payload);
  } catch {
    return res.status(502).json({ error: 'Failed to reach GitHub API.' });
  }
}
