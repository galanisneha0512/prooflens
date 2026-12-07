import {
  addRepoDependencies,
  addRepoFiles,
  addRepoMetadata,
  createEvidenceIndex,
  parsePackageJson,
  parsePomXml,
  parsePyprojectToml,
  parseRequirementsTxt,
} from '../core/deterministicParser.js';
import { DEFAULT_AVATAR_URL } from '../data/offlineAudit.js';
import { ProofLensError } from '../utils/errors.js';
import { normalizeGitHubUsername } from '../utils/validators.js';

function buildHeaders(githubToken = '') {
  const headers = { Accept: 'application/vnd.github+json' };
  if (githubToken && githubToken.trim()) {
    headers.Authorization = `Bearer ${githubToken.trim()}`;
  }
  return headers;
}

export async function lookupGitHubProfile(usernameInput, githubToken = '') {
  const clean = normalizeGitHubUsername(usernameInput);
  if (!clean) return null;

  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`, {
      headers: buildHeaders(githubToken),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      username: data.login,
      name: data.name || data.login,
      avatarUrl: data.avatar_url || DEFAULT_AVATAR_URL,
      profileUrl: data.html_url || `https://github.com/${data.login}`,
      publicRepos: data.public_repos ?? 0,
      bio: data.bio || undefined,
      isDemo: false,
    };
  } catch {
    return null;
  }
}

async function fetchUserAndRepos(username, githubToken = '') {
  try {
    const proxyHeaders = {};
    if (githubToken && githubToken.trim()) {
      proxyHeaders['x-github-token'] = githubToken.trim();
    }
    const proxyRes = await fetch(`/api/github?username=${encodeURIComponent(username)}`, {
      headers: proxyHeaders,
    });
    if (proxyRes.ok) {
      const contentType = proxyRes.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await proxyRes.json();
        if (data?.user) return data;
      }
    }
  } catch {
    // Fallback to direct client-side GitHub REST API
  }

  const headers = buildHeaders(githubToken);
  const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers });

  if (userRes.status === 404) {
    throw new ProofLensError(
      `GitHub user "@${username}" was not found. Double-check the handle or try @tiangolo.`,
      'USER_NOT_FOUND',
      404
    );
  }
  if (!userRes.ok) {
    throw new ProofLensError(
      `GitHub API returned status ${userRes.status} (rate limit or network issue). Add a token or try again shortly.`,
      'GITHUB_RATE_LIMIT',
      userRes.status
    );
  }

  const user = await userRes.json();
  const reposEndpoint = githubToken
    ? `https://api.github.com/user/repos?sort=updated&per_page=30&affiliation=owner,collaborator`
    : `https://api.github.com/users/${encodeURIComponent(user.login)}/repos?sort=updated&per_page=30`;

  const reposRes = await fetch(reposEndpoint, { headers });
  const repos = reposRes.ok ? await reposRes.json() : [];
  return { user, repos: Array.isArray(repos) ? repos : [] };
}

async function fetchRawFile(owner, repo, branch, filePath, githubToken = '') {
  if (githubToken) {
    // Authenticated GitHub contents API supports private repos
    try {
      const res = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${filePath}`,
        { headers: { ...buildHeaders(githubToken), Accept: 'application/vnd.github.raw+json' } }
      );
      if (res.ok) return await res.text();
    } catch {
      return null;
    }
  }
  const url = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch || 'main')}/${filePath}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.text();
}

export async function crawlGitHubArtifacts(usernameInput, onStep, githubToken = '') {
  const clean = normalizeGitHubUsername(usernameInput);
  onStep?.('Fetching GitHub profile & repository metadata...');
  const { user, repos } = await fetchUserAndRepos(clean, githubToken);

  const ownRepos = repos.filter((r) => !r.fork);
  const scannedRepos = ownRepos.length > 0 ? ownRepos : repos;
  const topRepos = scannedRepos.slice(0, 5);

  const evidenceIndex = createEvidenceIndex();
  evidenceIndex.deepSignals = {
    nestedDirectoriesFound: [],
    hasJwtMiddlewareCode: false,
    hasTestAssertions: false,
    hasCiWorkflowFile: false,
    hasSqlOrOrmCode: false,
    recentCommitsCount: 0,
    originalRepoRatio: repos.length > 0 ? Math.round((ownRepos.length / repos.length) * 100) : 100,
  };

  for (const repo of scannedRepos) {
    addRepoMetadata(evidenceIndex, repo);
  }

  onStep?.(`Inspecting manifests, nested directories & commit depth across ${topRepos.length} top repos...`);

  const repositoriesInspected = [];
  const headers = buildHeaders(githubToken);

  await Promise.all(
    topRepos.map(async (repo, idx) => {
      const highlights = [];
      let readmeExcerpt = '';
      try {
        const contentsRes = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(user.login)}/${encodeURIComponent(repo.name)}/contents`,
          { headers }
        );
        if (!contentsRes.ok) return;
        const items = await contentsRes.json();
        if (!Array.isArray(items)) return;

        addRepoFiles(evidenceIndex, repo.name, items);
        const itemNames = new Set(items.map((i) => i.name));

        if (itemNames.has('package.json')) {
          const raw = await fetchRawFile(user.login, repo.name, repo.default_branch, 'package.json', githubToken);
          const deps = parsePackageJson(raw);
          addRepoDependencies(evidenceIndex, `${repo.name}/package.json`, deps);
          if (deps.length > 0) highlights.push(`package.json (${deps.slice(0, 3).join(', ')})`);
        }

        if (itemNames.has('requirements.txt')) {
          const raw = await fetchRawFile(user.login, repo.name, repo.default_branch, 'requirements.txt', githubToken);
          const deps = parseRequirementsTxt(raw);
          addRepoDependencies(evidenceIndex, `${repo.name}/requirements.txt`, deps);
          if (deps.length > 0) highlights.push(`requirements.txt (${deps.slice(0, 3).join(', ')})`);
        }

        if (itemNames.has('pyproject.toml')) {
          const raw = await fetchRawFile(user.login, repo.name, repo.default_branch, 'pyproject.toml', githubToken);
          const deps = parsePyprojectToml(raw);
          addRepoDependencies(evidenceIndex, `${repo.name}/pyproject.toml`, deps);
          if (deps.length > 0) highlights.push('pyproject.toml');
        }

        if (itemNames.has('pom.xml')) {
          const raw = await fetchRawFile(user.login, repo.name, repo.default_branch, 'pom.xml', githubToken);
          const deps = parsePomXml(raw);
          addRepoDependencies(evidenceIndex, `${repo.name}/pom.xml`, deps);
          if (deps.length > 0) highlights.push('pom.xml');
        }

        // Deep scan nested folders + sample entry code & commit count on top 3 repos
        if (idx < 3) {
          const nestedDirs = items
            .filter((i) => i.type === 'dir' && ['src', 'app', 'routes', 'api', 'tests', '__tests__', '.github', 'prisma'].includes(i.name))
            .slice(0, 3);

          await Promise.all(
            nestedDirs.map(async (dir) => {
              try {
                const subRes = await fetch(
                  `https://api.github.com/repos/${encodeURIComponent(user.login)}/${encodeURIComponent(repo.name)}/contents/${dir.path}`,
                  { headers }
                );
                if (!subRes.ok) return;
                const subItems = await subRes.json();
                if (!Array.isArray(subItems)) return;
                addRepoFiles(evidenceIndex, repo.name, subItems);
                evidenceIndex.deepSignals.nestedDirectoriesFound.push(`${repo.name}/${dir.path}/`);

                if (dir.name === '.github' && subItems.some((s) => s.name === 'workflows')) {
                  evidenceIndex.deepSignals.hasCiWorkflowFile = true;
                }
                if ((dir.name === 'tests' || dir.name === '__tests__') && subItems.length > 0) {
                  evidenceIndex.deepSignals.hasTestAssertions = true;
                }
              } catch {
                // Ignore nested fetch errors
              }
            })
          );

          // Sample code check on server.js / app.py / main.py / schema.sql
          const codeCandidates = ['server.js', 'app.js', 'main.py', 'app.py', 'schema.sql'].filter((f) => itemNames.has(f));
          for (const codeFile of codeCandidates.slice(0, 2)) {
            const snippet = await fetchRawFile(user.login, repo.name, repo.default_branch, codeFile, githubToken);
            if (snippet) {
              if (/jwt\.verify|HTTPBearer|jsonwebtoken|Depends\(/i.test(snippet)) {
                evidenceIndex.deepSignals.hasJwtMiddlewareCode = true;
              }
              if (/SELECT\s+|CREATE\s+TABLE|prisma|sqlalchemy/i.test(snippet)) {
                evidenceIndex.deepSignals.hasSqlOrOrmCode = true;
              }
            }
          }

          try {
            const commitsRes = await fetch(
              `https://api.github.com/repos/${encodeURIComponent(user.login)}/${encodeURIComponent(repo.name)}/commits?per_page=10`,
              { headers }
            );
            if (commitsRes.ok) {
              const commits = await commitsRes.json();
              if (Array.isArray(commits)) {
                evidenceIndex.deepSignals.recentCommitsCount += commits.length;
              }
            }
          } catch {
            // Ignore commit lookup error
          }
        }

        if (itemNames.has('Dockerfile')) highlights.push('Dockerfile');
        if (itemNames.has('.github')) highlights.push('.github/workflows');
        if (itemNames.has('README.md')) {
          highlights.push('README.md');
          const rawReadme = await fetchRawFile(user.login, repo.name, repo.default_branch, 'README.md', githubToken);
          if (rawReadme) {
            readmeExcerpt = rawReadme.replace(/\s+/g, ' ').trim().slice(0, 650);
          }
        }
      } catch {
        // Ignore individual repository crawl errors
      }

      repositoriesInspected.push({
        name: repo.name,
        url: repo.html_url || `https://github.com/${user.login}/${repo.name}`,
        description: repo.description || '',
        readmeExcerpt,
        language: repo.language || 'Mixed',
        stars: repo.stargazers_count || 0,
        isPrivate: Boolean(repo.private),
        highlights: highlights.slice(0, 4),
      });
    })
  );

  evidenceIndex.repositoriesInspected = repositoriesInspected;

  return {
    user,
    scannedRepos,
    topRepoName: topRepos[0]?.name || '',
    repositoriesInspected,
    evidenceIndex,
  };
}
