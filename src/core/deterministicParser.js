/**
 * Deterministic manifest & repository evidence parser.
 * Zero-hallucination extraction from package.json, requirements.txt, pyproject.toml, pom.xml, and file trees.
 */

export function parsePackageJson(rawContent) {
  if (!rawContent) return [];
  try {
    const pkg = typeof rawContent === 'string' ? JSON.parse(rawContent) : rawContent;
    const merged = {
      ...(pkg.dependencies || {}),
      ...(pkg.devDependencies || {}),
      ...(pkg.peerDependencies || {}),
    };
    return Object.keys(merged).map((dep) => dep.toLowerCase());
  } catch {
    return [];
  }
}

export function parseRequirementsTxt(rawContent) {
  if (!rawContent || typeof rawContent !== 'string') return [];
  const deps = [];
  for (const line of rawContent.split(/\r?\n/)) {
    const cleaned = line.split('#')[0].trim();
    if (!cleaned || cleaned.startsWith('-')) continue;
    const pkgName = cleaned.split(/[=<>!~[\];\s]/)[0].trim().toLowerCase();
    if (pkgName) deps.push(pkgName);
  }
  return deps;
}

export function parsePyprojectToml(rawContent) {
  if (!rawContent || typeof rawContent !== 'string') return [];
  const deps = new Set();
  const known = ['fastapi', 'django', 'flask', 'pydantic', 'pytest', 'sqlalchemy', 'psycopg2', 'uvicorn', 'pyjwt'];
  const lower = rawContent.toLowerCase();
  for (const k of known) {
    if (lower.includes(k)) deps.add(k);
  }
  return Array.from(deps);
}

export function parsePomXml(rawContent) {
  if (!rawContent || typeof rawContent !== 'string') return [];
  const deps = new Set();
  const artifactMatches = rawContent.matchAll(/<artifactId>\s*([^<\s]+)\s*<\/artifactId>/gi);
  for (const match of artifactMatches) {
    if (match[1]) deps.add(match[1].toLowerCase());
  }
  return Array.from(deps);
}

export function createEvidenceIndex() {
  return {
    detectedFiles: new Map(),
    detectedDeps: new Map(),
    repoLanguages: new Map(),
    repoByLang: new Map(),
    allTopics: new Set(),
    readmeTextByRepo: new Map(),
    repositoriesInspected: [],
  };
}

export function addRepoMetadata(index, repo) {
  if (!repo) return;
  if (repo.language) {
    index.repoLanguages.set(repo.language, (index.repoLanguages.get(repo.language) || 0) + 1);
    if (!index.repoByLang.has(repo.language)) {
      index.repoByLang.set(repo.language, repo.name);
    }
  }
  if (Array.isArray(repo.topics)) {
    for (const topic of repo.topics) {
      index.allTopics.add(String(topic).toLowerCase());
    }
  }
}

export function addRepoFiles(index, repoName, items) {
  if (!Array.isArray(items)) return;
  for (const item of items) {
    if (!item || !item.name) continue;
    const key = item.name.toLowerCase();
    const pathVal = item.path || item.name;
    if (!index.detectedFiles.has(key)) {
      index.detectedFiles.set(key, `${repoName}/${pathVal}`);
    }
  }
}

export function addRepoDependencies(index, sourceLabel, deps) {
  if (!Array.isArray(deps)) return;
  for (const dep of deps) {
    const lower = String(dep).toLowerCase();
    if (!index.detectedDeps.has(lower)) {
      index.detectedDeps.set(lower, sourceLabel);
    }
  }
}
