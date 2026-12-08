import { getCachedValue, setCachedValue } from './_lib/cache.js';
import { checkRateLimit } from './_lib/rateLimit.js';

async function fetchRawRepoFile(owner, repo, branch, filePath, headers, hasToken) {
  if (hasToken) {
    try {
      const res = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${filePath}`,
        { headers: { ...headers, Accept: 'application/vnd.github.raw+json' } }
      );
      if (res.ok) return await res.text();
    } catch {
      return null;
    }
  }
  try {
    const res = await fetch(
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

  const cacheKey = `gh:v3:${isPreview ? 'preview' : isDeep ? 'deep' : 'basic'}:${username.toLowerCase()}`;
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
    const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers });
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

    const reposRes = await fetch(reposEndpoint, { headers });
    const repos = reposRes.ok ? await reposRes.json() : [];
    const repoList = Array.isArray(repos) ? repos : [];

    let repoDetails = [];
    if (isDeep) {
      const ownRepos = repoList.filter((r) => !r.fork);
      // Scan top 10 original repos (sorted by stars + recency) for broader coverage
      const candidates = (ownRepos.length > 0 ? ownRepos : repoList).slice(0, 10);

      repoDetails = await Promise.all(
        candidates.map(async (repo, idx) => {
          const detail = {
            name: repo.name,
            url: repo.html_url || `https://github.com/${user.login}/${repo.name}`,
            description: repo.description || '',
            topics: Array.isArray(repo.topics) ? repo.topics : [],
            language: repo.language || 'Mixed',
            stars: repo.stargazers_count || 0,
            isPrivate: Boolean(repo.private),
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
            const contentsRes = await fetch(
              `https://api.github.com/repos/${encodeURIComponent(user.login)}/${encodeURIComponent(repo.name)}/contents`,
              { headers }
            );
            if (!contentsRes.ok) return detail;
            const items = await contentsRes.json();
            if (!Array.isArray(items)) return detail;

            detail.rootFiles = items.map((i) => ({ name: i.name, path: i.path, type: i.type }));
            const itemNames = new Set(items.map((i) => i.name));

            if (itemNames.has('package.json')) {
              detail.manifests.packageJson = await fetchRawRepoFile(
                user.login,
                repo.name,
                repo.default_branch,
                'package.json',
                headers,
                Boolean(activeToken)
              );
            }
            if (itemNames.has('requirements.txt')) {
              detail.manifests.requirementsTxt = await fetchRawRepoFile(
                user.login,
                repo.name,
                repo.default_branch,
                'requirements.txt',
                headers,
                Boolean(activeToken)
              );
            }
            if (itemNames.has('pyproject.toml')) {
              detail.manifests.pyprojectToml = await fetchRawRepoFile(
                user.login,
                repo.name,
                repo.default_branch,
                'pyproject.toml',
                headers,
                Boolean(activeToken)
              );
            }
            if (itemNames.has('pom.xml')) {
              detail.manifests.pomXml = await fetchRawRepoFile(
                user.login,
                repo.name,
                repo.default_branch,
                'pom.xml',
                headers,
                Boolean(activeToken)
              );
            }

            // Check monorepo subdirs (frontend/, backend/, client/, server/) for manifests on top 6 repos
            if (idx < 6) {
              const presentSubdirs = MONOREPO_SUBDIRS.filter((d) =>
                items.some((i) => i.type === 'dir' && i.name.toLowerCase() === d)
              ).slice(0, 2);

              await Promise.all(
                presentSubdirs.map(async (sub) => {
                  const subPkg = await fetchRawRepoFile(
                    user.login,
                    repo.name,
                    repo.default_branch,
                    `${sub}/package.json`,
                    headers,
                    Boolean(activeToken)
                  );
                  if (subPkg) detail.manifests.extraPackages.push({ path: `${sub}/package.json`, raw: subPkg });

                  const subReq = await fetchRawRepoFile(
                    user.login,
                    repo.name,
                    repo.default_branch,
                    `${sub}/requirements.txt`,
                    headers,
                    Boolean(activeToken)
                  );
                  if (subReq) detail.manifests.extraRequirements.push({ path: `${sub}/requirements.txt`, raw: subReq });
                })
              );
            }

            // Deep scan nested folders + entry code + commits on top 4 repos
            if (idx < 4) {
              const nestedTargets = items
                .filter((i) => i.type === 'dir' && ['src', 'app', 'routes', 'api', 'tests', '__tests__', '.github', 'prisma'].includes(i.name))
                .slice(0, 3);

              await Promise.all(
                nestedTargets.map(async (dir) => {
                  try {
                    const subRes = await fetch(
                      `https://api.github.com/repos/${encodeURIComponent(user.login)}/${encodeURIComponent(repo.name)}/contents/${dir.path}`,
                      { headers }
                    );
                    if (!subRes.ok) return;
                    const subItems = await subRes.json();
                    if (!Array.isArray(subItems)) return;
                    detail.nestedDirs.push(dir.name);
                    for (const sub of subItems) {
                      detail.nestedFiles.push({ name: sub.name, path: sub.path, type: sub.type });
                    }
                  } catch {
                    // Ignore nested fetch failure
                  }
                })
              );

              const codeCandidates = ['server.js', 'app.js', 'main.py', 'app.py', 'schema.sql'].filter((f) => itemNames.has(f));
              for (const cf of codeCandidates.slice(0, 2)) {
                const snippet = await fetchRawRepoFile(
                  user.login,
                  repo.name,
                  repo.default_branch,
                  cf,
                  headers,
                  Boolean(activeToken)
                );
                if (snippet) detail.codeSnippets.push(snippet.slice(0, 2000));
              }

              try {
                const commitsRes = await fetch(
                  `https://api.github.com/repos/${encodeURIComponent(user.login)}/${encodeURIComponent(repo.name)}/commits?per_page=10`,
                  { headers }
                );
                if (commitsRes.ok) {
                  const commits = await commitsRes.json();
                  if (Array.isArray(commits)) detail.recentCommitsCount = commits.length;
                }
              } catch {
                // Ignore
              }
            }

            if (itemNames.has('README.md') && idx < 5) {
              const rawReadme = await fetchRawRepoFile(
                user.login,
                repo.name,
                repo.default_branch,
                'README.md',
                headers,
                Boolean(activeToken)
              );
              if (rawReadme) {
                detail.readmeExcerpt = rawReadme.replace(/\s+/g, ' ').trim().slice(0, 500);
              }
            }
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
