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
    const proxyHeaders = {};
    if (githubToken && githubToken.trim()) proxyHeaders['x-github-token'] = githubToken.trim();
    const proxyRes = await fetch(`/api/github?username=${encodeURIComponent(clean)}&preview=1`, {
      headers: proxyHeaders,
    });
    if (proxyRes.ok) {
      const contentType = proxyRes.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const payload = await proxyRes.json();
        const data = payload?.user;
        if (data) {
          return {
            username: data.login,
            name: data.name || data.login,
            avatarUrl: data.avatar_url || DEFAULT_AVATAR_URL,
            profileUrl: data.html_url || `https://github.com/${data.login}`,
            publicRepos: data.public_repos ?? 0,
            bio: data.bio || undefined,
            isDemo: false,
          };
        }
      }
    } else if (proxyRes.status === 404) {
      return null;
    }
  } catch {
    // Fallback
  }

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

async function fetchRawFile(owner, repo, branch, filePath, githubToken = '') {
  if (githubToken) {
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

function applyRepoDetailToIndex(detail, evidenceIndex) {
  const highlights = [];
  const rootFiles = Array.isArray(detail.rootFiles) ? detail.rootFiles : [];
  const nestedFiles = Array.isArray(detail.nestedFiles) ? detail.nestedFiles : [];
  const itemNames = new Set(rootFiles.map((i) => i.name));

  addRepoFiles(evidenceIndex, detail.name, rootFiles);
  addRepoFiles(evidenceIndex, detail.name, nestedFiles);

  if (detail.manifests?.packageJson) {
    const deps = parsePackageJson(detail.manifests.packageJson);
    addRepoDependencies(evidenceIndex, `${detail.name}/package.json`, deps);
    if (deps.length > 0) highlights.push(`package.json (${deps.slice(0, 3).join(', ')})`);
  }
  if (detail.manifests?.requirementsTxt) {
    const deps = parseRequirementsTxt(detail.manifests.requirementsTxt);
    addRepoDependencies(evidenceIndex, `${detail.name}/requirements.txt`, deps);
    if (deps.length > 0) highlights.push(`requirements.txt (${deps.slice(0, 3).join(', ')})`);
  }
  if (detail.manifests?.pyprojectToml) {
    const deps = parsePyprojectToml(detail.manifests.pyprojectToml);
    addRepoDependencies(evidenceIndex, `${detail.name}/pyproject.toml`, deps);
    if (deps.length > 0) highlights.push('pyproject.toml');
  }
  if (detail.manifests?.pomXml) {
    const deps = parsePomXml(detail.manifests.pomXml);
    addRepoDependencies(evidenceIndex, `${detail.name}/pom.xml`, deps);
    if (deps.length > 0) highlights.push('pom.xml');
  }

  for (const extra of detail.manifests?.extraPackages || []) {
    const deps = parsePackageJson(extra.raw);
    addRepoDependencies(evidenceIndex, `${detail.name}/${extra.path}`, deps);
    if (deps.length > 0) highlights.push(extra.path);
  }
  for (const extra of detail.manifests?.extraRequirements || []) {
    const deps = parseRequirementsTxt(extra.raw);
    addRepoDependencies(evidenceIndex, `${detail.name}/${extra.path}`, deps);
    if (deps.length > 0) highlights.push(extra.path);
  }

  for (const dir of detail.nestedDirs || []) {
    evidenceIndex.deepSignals.nestedDirectoriesFound.push(`${detail.name}/${dir}/`);
    if (dir === '.github' && nestedFiles.some((s) => s.name === 'workflows')) {
      evidenceIndex.deepSignals.hasCiWorkflowFile = true;
    }
    if ((dir === 'tests' || dir === '__tests__') && nestedFiles.length > 0) {
      evidenceIndex.deepSignals.hasTestAssertions = true;
    }
  }

  for (const snippet of detail.codeSnippets || []) {
    if (/jwt\.verify|HTTPBearer|jsonwebtoken|Depends\(/i.test(snippet)) {
      evidenceIndex.deepSignals.hasJwtMiddlewareCode = true;
    }
    if (/SELECT\s+|CREATE\s+TABLE|prisma|sqlalchemy/i.test(snippet)) {
      evidenceIndex.deepSignals.hasSqlOrOrmCode = true;
    }
  }

  // Record repo description + README text for contextual skill matching
  const prose = `${detail.name} ${detail.description || ''} ${detail.readmeExcerpt || ''}`.trim();
  if (prose) {
    evidenceIndex.repoProseSnippets.push({ repo: detail.name, text: prose.toLowerCase() });
  }

  evidenceIndex.deepSignals.recentCommitsCount += detail.recentCommitsCount || 0;

  if (itemNames.has('Dockerfile')) highlights.push('Dockerfile');
  if (itemNames.has('.github')) highlights.push('.github/workflows');
  if (itemNames.has('README.md')) highlights.push('README.md');

  return {
    name: detail.name,
    url: detail.url,
    description: detail.description || '',
    readmeExcerpt: detail.readmeExcerpt || '',
    language: detail.language || 'Mixed',
    stars: detail.stars || 0,
    isPrivate: Boolean(detail.isPrivate),
    highlights: highlights.slice(0, 4),
  };
}

export async function crawlGitHubArtifacts(usernameInput, onStep, githubToken = '') {
  const clean = normalizeGitHubUsername(usernameInput);
  onStep?.('Fetching GitHub profile & top 10 repositories...');

  let serverPayload = null;
  try {
    const proxyHeaders = {};
    if (githubToken && githubToken.trim()) proxyHeaders['x-github-token'] = githubToken.trim();
    const proxyRes = await fetch(`/api/github?username=${encodeURIComponent(clean)}&deep=1`, {
      headers: proxyHeaders,
    });
    const contentType = proxyRes.headers.get('content-type') || '';
    if (proxyRes.status === 404) {
      throw new ProofLensError(
        `GitHub user "@${clean}" was not found. Double-check the handle or try @tiangolo.`,
        'USER_NOT_FOUND',
        404
      );
    }
    if (proxyRes.ok && contentType.includes('application/json')) {
      serverPayload = await proxyRes.json();
    }
  } catch (err) {
    if (err instanceof ProofLensError) throw err;
  }

  if (serverPayload?.user) {
    const { user, repos = [], repoDetails = [] } = serverPayload;
    const ownRepos = repos.filter((r) => !r.fork);
    const scannedRepos = ownRepos.length > 0 ? ownRepos : repos;

    const evidenceIndex = createEvidenceIndex();
    evidenceIndex.repoProseSnippets = [];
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

    const repositoriesInspected = repoDetails.map((detail) => applyRepoDetailToIndex(detail, evidenceIndex));
    evidenceIndex.repositoriesInspected = repositoriesInspected;

    return {
      user,
      scannedRepos,
      topRepoName: repositoriesInspected[0]?.name || scannedRepos[0]?.name || '',
      repositoriesInspected,
      evidenceIndex,
    };
  }

  // Client-side fallback if /api/github is unavailable
  const headers = buildHeaders(githubToken);
  const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`, { headers });

  if (userRes.status === 404) {
    throw new ProofLensError(
      `GitHub user "@${clean}" was not found. Double-check the handle or try @tiangolo.`,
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
  const repoList = Array.isArray(repos) ? repos : [];
  const ownRepos = repoList.filter((r) => !r.fork);
  const scannedRepos = ownRepos.length > 0 ? ownRepos : repoList;
  const topRepos = scannedRepos.slice(0, 8);

  const evidenceIndex = createEvidenceIndex();
  evidenceIndex.repoProseSnippets = [];
  evidenceIndex.deepSignals = {
    nestedDirectoriesFound: [],
    hasJwtMiddlewareCode: false,
    hasTestAssertions: false,
    hasCiWorkflowFile: false,
    hasSqlOrOrmCode: false,
    recentCommitsCount: 0,
    originalRepoRatio: repoList.length > 0 ? Math.round((ownRepos.length / repoList.length) * 100) : 100,
  };

  for (const repo of scannedRepos) {
    addRepoMetadata(evidenceIndex, repo);
  }

  onStep?.(`Inspecting manifests across ${topRepos.length} repositories...`);

  const repositoriesInspected = await Promise.all(
    topRepos.map(async (repo) => {
      const detail = {
        name: repo.name,
        url: repo.html_url || `https://github.com/${user.login}/${repo.name}`,
        description: repo.description || '',
        language: repo.language || 'Mixed',
        stars: repo.stargazers_count || 0,
        isPrivate: Boolean(repo.private),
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
        if (contentsRes.ok) {
          const items = await contentsRes.json();
          if (Array.isArray(items)) {
            detail.rootFiles = items.map((i) => ({ name: i.name, path: i.path, type: i.type }));
            const itemNames = new Set(items.map((i) => i.name));
            if (itemNames.has('package.json')) {
              detail.manifests.packageJson = await fetchRawFile(user.login, repo.name, repo.default_branch, 'package.json', githubToken);
            }
            if (itemNames.has('requirements.txt')) {
              detail.manifests.requirementsTxt = await fetchRawFile(user.login, repo.name, repo.default_branch, 'requirements.txt', githubToken);
            }
            if (itemNames.has('pyproject.toml')) {
              detail.manifests.pyprojectToml = await fetchRawFile(user.login, repo.name, repo.default_branch, 'pyproject.toml', githubToken);
            }
            if (itemNames.has('pom.xml')) {
              detail.manifests.pomXml = await fetchRawFile(user.login, repo.name, repo.default_branch, 'pom.xml', githubToken);
            }
          }
        }
      } catch {
        // Keep base repo detail
      }
      return applyRepoDetailToIndex(detail, evidenceIndex);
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
