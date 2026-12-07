import { SKILL_CATALOG } from '../data/skillCatalog.js';

/**
 * Strict technical-token resume parser & validator.
 * Uses pdfjs-dist for clean line-grouped extraction and filters out generic prose words
 * so non-resume PDFs (e.g. guidelines.pdf) do not produce fake skill matches.
 */

const STRICT_RESUME_TOKENS = {
  react: ['react', 'reactjs', 'react.js', 'next.js', 'nextjs', 'redux'],
  typescript: ['typescript', 'tsx'],
  python: ['python', 'fastapi', 'django', 'flask', 'pydantic', 'pandas', 'numpy'],
  nodejs: ['node.js', 'nodejs', 'express', 'expressjs', 'nestjs', 'fastify'],
  'rest-api': ['rest api', 'restful', 'openapi', 'swagger', 'graphql'],
  'auth-security': ['jwt', 'jsonwebtoken', 'oauth', 'oauth2', 'rbac', 'bcrypt', 'passport.js'],
  sql: ['sql', 'postgresql', 'postgres', 'mysql', 'mongodb', 'prisma', 'drizzle', 'sqlalchemy'],
  tailwind: ['tailwind', 'tailwindcss', 'chakra ui', 'material ui'],
  testing: ['jest', 'vitest', 'pytest', 'playwright', 'cypress', 'supertest', 'junit', 'react testing library'],
  docker: ['docker', 'dockerfile', 'docker-compose', 'kubernetes', 'k8s'],
  cicd: ['ci/cd', 'github actions', 'gitlab ci', 'jenkins', 'circleci'],
  'java-spring': ['spring boot', 'maven', 'gradle', 'hibernate', 'jpa'],
  git: ['git', 'github', 'gitlab'],
};

const RESUME_SECTION_HINTS = [
  'education',
  'experience',
  'projects',
  'skills',
  'technical skills',
  'internship',
  'work history',
  'certifications',
  'b.tech',
  'bachelor',
  'cgpa',
  'gpa',
  'summary',
  'linkedin.com',
  'github.com',
];

function groupPdfItemsIntoLines(items) {
  const lines = [];
  let currentY = null;
  let currentTokens = [];

  for (const item of items) {
    const text = (item.str || '').trim();
    if (!text) continue;
    const y = Math.round(item.transform?.[5] ?? 0);

    if (currentY === null || Math.abs(y - currentY) <= 4) {
      currentTokens.push(text);
      if (currentY === null) currentY = y;
    } else {
      if (currentTokens.length > 0) {
        lines.push(currentTokens.join(' '));
      }
      currentTokens = [text];
      currentY = y;
    }
  }
  if (currentTokens.length > 0) {
    lines.push(currentTokens.join(' '));
  }
  return lines;
}

export async function readResumeFile(file) {
  if (!file) return '';

  const isPlainText =
    file.type === 'text/plain' ||
    file.name.toLowerCase().endsWith('.md') ||
    file.name.toLowerCase().endsWith('.txt');

  if (isPlainText) {
    const raw = await file.text();
    return raw.replace(/\r\n/g, '\n').trim();
  }

  try {
    const [{ getDocument, GlobalWorkerOptions }, workerModule] = await Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]);
    GlobalWorkerOptions.workerSrc = workerModule.default;

    const buffer = await file.arrayBuffer();
    const pdf = await getDocument({ data: new Uint8Array(buffer) }).promise;
    const pageSections = [];

    const maxPages = Math.min(pdf.numPages, 5);
    for (let pageNum = 1; pageNum <= maxPages; pageNum += 1) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const lines = groupPdfItemsIntoLines(content.items || []);
      if (lines.length > 0) {
        pageSections.push(lines.join('\n'));
      }
    }

    const formatted = pageSections.join('\n\n').replace(/[ \t]{2,}/g, ' ').trim();
    return formatted || '';
  } catch {
    return '';
  }
}

export function validateResumeDocument(text) {
  if (!text || typeof text !== 'string' || text.trim().length < 30) {
    return { isLikelyResume: false, reason: 'Document has too little readable text.' };
  }
  const lower = text.toLowerCase();
  const matchedHints = RESUME_SECTION_HINTS.filter((hint) => lower.includes(hint));
  const hasEmailOrContact = /@/.test(text);

  if (matchedHints.length >= 2 || (matchedHints.length >= 1 && hasEmailOrContact)) {
    return { isLikelyResume: true, matchedSections: matchedHints };
  }

  return {
    isLikelyResume: false,
    reason:
      'This file does not appear to be a resume (missing sections like Education, Experience, Projects, or Skills).',
  };
}

export function extractResumeClaimedSkills(resumeText) {
  if (!resumeText || typeof resumeText !== 'string') return [];
  const lower = resumeText.toLowerCase();

  return SKILL_CATALOG.filter((rule) => {
    const tokens = STRICT_RESUME_TOKENS[rule.id] || [];
    return tokens.some((token) => {
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i');
      return regex.test(lower);
    });
  });
}

export function buildResumeTruthCheck(resumeText, githubSkills) {
  const claimedRules = extractResumeClaimedSkills(resumeText);
  if (claimedRules.length === 0) return null;

  const githubById = new Map((githubSkills || []).map((s) => [s.id, s]));

  const verifiedClaims = [];
  const unprovenClaims = [];
  const hiddenStrengths = [];

  for (const rule of claimedRules) {
    const gh = githubById.get(rule.id);
    if (gh && gh.status === 'verified') {
      verifiedClaims.push({
        id: rule.id,
        name: rule.name,
        evidencePath: gh.evidencePath,
      });
    } else {
      unprovenClaims.push({
        id: rule.id,
        name: rule.name,
        status: gh?.status || 'missing',
        suggestion: rule.roadmapTitle,
      });
    }
  }

  const claimedIds = new Set(claimedRules.map((r) => r.id));
  for (const gh of githubSkills || []) {
    if (gh.status === 'verified' && !claimedIds.has(gh.id)) {
      hiddenStrengths.push({
        id: gh.id,
        name: gh.name,
        evidencePath: gh.evidencePath,
      });
    }
  }

  return {
    totalClaimed: claimedRules.length,
    verifiedClaims,
    unprovenClaims,
    hiddenStrengths,
  };
}
