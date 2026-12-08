import { DEFAULT_AVATAR_URL } from '../data/offlineAudit.js';
import { extractRoleTitle } from './jdSkillExtractor.js';
import { calculateProofScore, computeLanguageDistribution, getReadinessLabel } from './scoring.js';

const PHASE_META = {
  '0-12': 'Hours 0–12 · Foundation & Manifests',
  '12-24': 'Hours 12–24 · Core Architecture & Security',
  '24-36': 'Hours 24–36 · Testing & Containerization',
  '36-48': 'Hours 36–48 · CI/CD, Docs & Deployment',
};

function assignPhaseForSkill(skillId) {
  if (['git', 'typescript', 'tailwind', 'react'].includes(skillId)) return '0-12';
  if (['python', 'nodejs', 'java-spring', 'rest-api', 'sql', 'auth-security'].includes(skillId)) return '12-24';
  if (['testing', 'docker'].includes(skillId)) return '24-36';
  return '36-48';
}

export function buildRoadmapTasks(matchedRules, skills, topRepoName) {
  const repoLabel = topRepoName || 'your primary repo';
  const gapRules = matchedRules.filter((rule) => {
    const sk = skills.find((s) => s.id === rule.id);
    return sk && sk.status !== 'verified';
  });

  const tasks = [];
  const phaseSlots = { '0-12': [], '12-24': [], '24-36': [], '36-48': [] };

  for (const rule of gapRules) {
    const sk = skills.find((s) => s.id === rule.id);
    const phase = assignPhaseForSkill(rule.id);
    if (phaseSlots[phase].length < 2) {
      phaseSlots[phase].push({
        id: `rm-${rule.id}`,
        phase,
        phaseLabel: PHASE_META[phase],
        title: `${rule.roadmapTitle} (${repoLabel})`,
        description: rule.roadmapDescription,
        duration: rule.roadmapDuration,
        skillTag: rule.name,
        skillStatus: sk?.status === 'partial' ? 'partial' : 'missing',
        points: rule.roadmapPoints,
        dependsOn: [],
        completed: false,
      });
    }
  }

  // Ensure every phase across the 48-hour plan has at least 1 meaningful milestone so the full 48h timeline is populated
  const fallbackByPhase = {
    '0-12': {
      id: 'rm-foundation-audit',
      phase: '0-12',
      phaseLabel: PHASE_META['0-12'],
      title: `Standardize env templates & strict lint in ${repoLabel}`,
      description: 'Verify .env.example, .gitignore, and strict TypeScript/linter rules before feature work.',
      duration: '2h',
      skillTag: 'Repo Hygiene',
      skillStatus: 'partial',
      points: 3,
      dependsOn: [],
      completed: false,
    },
    '12-24': {
      id: 'rm-core-validation',
      phase: '12-24',
      phaseLabel: PHASE_META['12-24'],
      title: `Harden API input validation & error responses in ${repoLabel}`,
      description: 'Add schema validation (Zod/Pydantic) and consistent JSON error payloads on core routes.',
      duration: '4h',
      skillTag: 'API Reliability',
      skillStatus: 'partial',
      points: 4,
      dependsOn: [],
      completed: false,
    },
    '24-36': {
      id: 'rm-testing-smoke',
      phase: '24-36',
      phaseLabel: PHASE_META['24-36'],
      title: `Add automated integration & edge-case tests in ${repoLabel}`,
      description: 'Write reproducible unit/integration tests covering happy paths, invalid payloads, and auth checks.',
      duration: '4h',
      skillTag: 'Automated Testing',
      skillStatus: 'partial',
      points: 5,
      dependsOn: [],
      completed: false,
    },
    '36-48': {
      id: 'rm-deploy-docs',
      phase: '36-48',
      phaseLabel: PHASE_META['36-48'],
      title: `Publish live deploy URL, architecture diagram & CI badge in ${repoLabel}`,
      description: 'Deploy a public demo link, verify GitHub Actions checks pass, and update README walkthrough.',
      duration: '3h',
      skillTag: 'CI/CD & Docs',
      skillStatus: 'partial',
      points: 4,
      dependsOn: [],
      completed: false,
    },
  };

  const orderedPhases = ['0-12', '12-24', '24-36', '36-48'];
  let previousPhaseLastIds = [];

  for (const phase of orderedPhases) {
    const items = phaseSlots[phase].length > 0 ? phaseSlots[phase] : [fallbackByPhase[phase]];
    for (const item of items) {
      item.dependsOn = [...previousPhaseLastIds];
      tasks.push(item);
    }
    previousPhaseLastIds = [items[items.length - 1].id];
  }

  return tasks;
}

export function buildWeekendProjects(username, roleTitle, skills, languages, jobDescription = '') {
  const missingNames = skills.filter((s) => s.status !== 'verified').map((s) => s.name);
  const primaryGap = missingNames[0] || 'Automated Testing';
  const secondaryGap = missingNames[1] || 'CI/CD Workflows';
  const tertiaryGap = missingNames[2] || 'Docker & Containerization';
  const knownLang =
    languages[0]?.name && languages[0].name !== 'No language metadata' ? languages[0].name : 'TypeScript';
  const secondaryLang =
    languages[1]?.name && languages[1].name !== 'No language metadata' ? languages[1].name : 'SQL';
  const jdLower = jobDescription.toLowerCase();

  const isPythonOrBackend =
    jdLower.includes('python') || jdLower.includes('fastapi') || jdLower.includes('django') || knownLang === 'Python';
  const isFrontend =
    jdLower.includes('frontend') || jdLower.includes('react') || jdLower.includes('tailwind') || jdLower.includes('ui');

  const firstProject = {
    id: `live-proj-1-${Date.now()}`,
    duration: '6–8 hours',
    impactLabel: `Closes ${primaryGap}`,
    title: isPythonOrBackend
      ? `${roleTitle}: Campus Placement Telemetry API with ${primaryGap}`
      : isFrontend
        ? `${roleTitle}: Accessible Portfolio Proof Dashboard with ${primaryGap}`
        : `${roleTitle} Production Service with ${primaryGap}`,
    description: `Build a real-world ${knownLang} application tailored for ${roleTitle} that directly proves ${primaryGap} and ${secondaryGap} alongside your existing ${knownLang} stack.`,
    tags: [knownLang, primaryGap, secondaryGap],
    scoreGain: 13,
    architectureSummary: `Real-world ${knownLang} service combining @${username}'s core stack with production validation, tests, and CI.`,
    deliverables: [
      `Clean architecture separating routes, validation, and data models`,
      `Concrete implementation proving ${primaryGap} and ${secondaryGap}`,
      `Automated test suite + GitHub Actions CI + architecture README`,
    ],
    starterCommands: [
      `git init ${username}-${primaryGap.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-capstone`,
      `# Scaffold ${knownLang} project + implement ${primaryGap}`,
      `git add . && git commit -m "feat: scaffold proof capstone"`,
    ],
    docsLinks: [
      { label: 'GitHub Actions Quickstart', url: 'https://docs.github.com/en/actions/writing-workflows/quickstart' },
      { label: 'Docker Official Get Started', url: 'https://docs.docker.com/get-started/' },
      { label: 'OWASP API Security Top 10', url: 'https://owasp.org/API-Security/editions/2023/en/0x11-t10/' },
    ],
  };

  const secondProject = isFrontend
    ? {
        id: `live-proj-2-${Date.now()}`,
        duration: '5–6 hours',
        impactLabel: `Proves ${secondaryGap}`,
        title: `Live Mock-Interview Rubric & Snippet Room (${knownLang})`,
        description:
          `Build a real-time peer code review workspace tailored for ${roleTitle} using ${knownLang}, keyboard accessibility, and automated Playwright/Vitest checks.`,
        tags: [knownLang, 'React', 'Vitest', 'Playwright'],
        scoreGain: 10,
        architectureSummary:
          `Strict ${knownLang} React frontend with optimistic UI updates, shareable session URLs, and automated component/E2E tests.`,
        deliverables: [
          'Type-safe shared state & REST/WebSocket error boundaries',
          'Responsive accessible UI with keyboard shortcuts',
          `Automated verification suite proving ${secondaryGap}`,
        ],
        starterCommands: [
          'npm create vite@latest mock-interview-room -- --template react-ts',
          'npm install -D vitest @testing-library/react @playwright/test',
        ],
        docsLinks: [
          { label: 'React TypeScript Docs', url: 'https://react.dev/learn/typescript' },
          { label: 'Vitest Guide', url: 'https://vitest.dev/guide/' },
          { label: 'Playwright Docs', url: 'https://playwright.dev/docs/intro' },
        ],
      }
    : {
        id: `live-proj-2-${Date.now()}`,
        duration: '5–7 hours',
        impactLabel: `Proves ${secondaryGap} & ${tertiaryGap}`,
        title: `${roleTitle}: Rate-Limited Webhook & Job Queue (${knownLang} + ${secondaryLang})`,
        description:
          `Build an event-driven microservice in ${knownLang} & ${secondaryLang} demonstrating ${secondaryGap}, ${tertiaryGap}, and reproducible integration tests for ${roleTitle}.`,
        tags: [knownLang, secondaryLang, secondaryGap, tertiaryGap],
        scoreGain: 11,
        architectureSummary:
          `Containerized ${knownLang} API with schema validation, idempotent queue worker, ${secondaryLang} persistence, and CI pipeline.`,
        deliverables: [
          `Schema-validated endpoints with structured error handling`,
          `Implementation proving ${secondaryGap} & ${tertiaryGap}`,
          `Automated integration test suite + Docker Compose setup`,
        ],
        starterCommands: [
          `mkdir ${username}-webhook-service && cd ${username}-webhook-service`,
          `# Initialize ${knownLang} + ${secondaryLang} service and Dockerfile`,
          `docker compose up --build`,
        ],
        docsLinks: [
          { label: 'Docker Compose Docs', url: 'https://docs.docker.com/compose/' },
          { label: 'PostgreSQL Documentation', url: 'https://www.postgresql.org/docs/current/' },
        ],
      };

  return [firstProject, secondProject];
}

export function buildAuditReport({
  user,
  reposScanned,
  topRepoName,
  repositoriesInspected = [],
  evidenceIndex,
  matchedRules,
  skills,
  jobDescription,
  resumeTruthCheck = null,
  aiEnrichment = null,
  auditSource = 'live-github',
  aiProvider = 'Deterministic Manifest Engine',
}) {
  const roleTitle = extractRoleTitle(jobDescription);
  let finalSkills = skills;
  if (Array.isArray(aiEnrichment?.skills) && aiEnrichment.skills.length > 0) {
    const aiById = new Map(aiEnrichment.skills.map((s) => [s.id, s]));
    const baseIds = new Set(skills.map((s) => s.id));

    const enrichedBase = skills.map((base) => {
      const aiSkill = aiById.get(base.id);
      if (!aiSkill) return base;
      return {
        ...base,
        status: ['verified', 'partial', 'missing'].includes(aiSkill.status) ? aiSkill.status : base.status,
        explanation: aiSkill.explanation || base.explanation,
        interviewPrompt: aiSkill.interviewPrompt || base.interviewPrompt,
        confidence: aiSkill.confidence || base.confidence,
      };
    });

    // Include up to 3 extra JD-specific skills extracted & verified by AI
    const extraAiSkills = aiEnrichment.skills
      .filter((s) => s && s.name && !baseIds.has(s.id))
      .slice(0, 3)
      .map((s, idx) => ({
        id: s.id || `ai-skill-${idx}`,
        name: s.name,
        status: ['verified', 'partial', 'missing'].includes(s.status) ? s.status : 'missing',
        evidencePath: s.evidencePath || 'Evaluated from repo context',
        repoUrl: `https://github.com/${user.login}`,
        explanation: s.explanation || 'Evaluated from job description requirements.',
        icon: s.icon || 'terminal',
        priority: s.priority === 'Preferred' ? 'Preferred' : 'Required',
        confidence: s.confidence || 'Medium',
        interviewPrompt: s.interviewPrompt || `Ask candidate about practical experience with ${s.name}.`,
      }));

    finalSkills = [...enrichedBase, ...extraAiSkills];
  }

  const baseScore = typeof aiEnrichment?.baseScore === 'number'
    ? aiEnrichment.baseScore
    : calculateProofScore(finalSkills, {
        reposScanned,
        recentCommitsCount: evidenceIndex.deepSignals?.recentCommitsCount || 0,
        hasTestAssertions: Boolean(evidenceIndex.deepSignals?.hasTestAssertions),
        hasCiWorkflowFile: Boolean(evidenceIndex.deepSignals?.hasCiWorkflowFile),
      });

  const readinessLabel = aiEnrichment?.readinessLabel || getReadinessLabel(baseScore);
  const languages = computeLanguageDistribution(evidenceIndex.repoLanguages);

  const roadmap = Array.isArray(aiEnrichment?.roadmap) && aiEnrichment.roadmap.length > 0
    ? aiEnrichment.roadmap.map((t, idx) => ({
        phase: t.phase || ['0-12', '12-24', '24-36', '36-48'][idx % 4],
        phaseLabel: PHASE_META[t.phase] || PHASE_META[['0-12', '12-24', '24-36', '36-48'][idx % 4]],
        dependsOn: Array.isArray(t.dependsOn) ? t.dependsOn : [],
        completed: false,
        ...t,
      }))
    : buildRoadmapTasks(matchedRules, finalSkills, topRepoName);

  const projects = Array.isArray(aiEnrichment?.projects) && aiEnrichment.projects.length > 0
    ? aiEnrichment.projects
    : buildWeekendProjects(user.login, roleTitle, finalSkills, languages, jobDescription);

  const todayStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return {
    id: `audit-${user.login}-${Date.now()}`,
    candidateName: user.name || user.login,
    username: user.login,
    githubUrl: user.html_url || `https://github.com/${user.login}`,
    avatarUrl: user.avatar_url || DEFAULT_AVATAR_URL,
    targetRole: roleTitle,
    auditedAt: todayStr,
    baseScore,
    readinessLabel,
    reposScanned,
    repositoriesInspected,
    languages,
    skills: finalSkills,
    roadmap,
    projects,
    resumeTruthCheck,
    isLiveGitHub: auditSource !== 'offline-fallback',
    auditSource,
    aiProvider,
  };
}

export function formatReportMarkdown(report, liveScore, projectedScore) {
  const lines = [
    `# ProofLens Skill Verification Report`,
    `Candidate: ${report.candidateName} (@${report.username}) — ${report.githubUrl || `https://github.com/${report.username}`}`,
    `Target Role: ${report.targetRole}`,
    `Audited: ${report.auditedAt} (${report.aiProvider || 'Hybrid Engine'})`,
    `Proof Score: ${liveScore}/100 (Projected with 48h Roadmap: ${projectedScore}/100)`,
    `Public Repositories Scanned: ${report.reposScanned}`,
    ``,
    `## Skill Breakdown`,
    ...report.skills.map(
      (s) => `- [${s.status.toUpperCase()}] ${s.name} (${s.priority}) — Evidence: ${s.evidencePath} (${s.explanation})`
    ),
    ``,
    `## 48-Hour Roadmap`,
    ...report.roadmap.map(
      (t) => `- [${t.completed ? 'x' : ' '}] [${t.phaseLabel || t.phase}] ${t.title} (+${t.points} pts, ${t.duration}) — ${t.description}`
    ),
  ];
  return lines.join('\n');
}

export function formatRecruiterSummary(report, liveScore, counts) {
  return [
    `ProofLens Recruiter Scorecard — ${report.candidateName} (@${report.username})`,
    `GitHub Profile: ${report.githubUrl || `https://github.com/${report.username}`}`,
    `Target Role: ${report.targetRole} | Proof Score: ${liveScore}/100 (${report.readinessLabel})`,
    `Verified: ${counts.verified} | Partial: ${counts.partial} | Missing: ${counts.missing}`,
    `Key Evidence:`,
    ...report.skills
      .filter((s) => s.status === 'verified')
      .slice(0, 5)
      .map((s) => `  • ${s.name}: ${s.evidencePath}`),
    `Claims to Verify in Interview:`,
    ...report.skills
      .filter((s) => s.status !== 'verified')
      .slice(0, 4)
      .map((s) => `  • ${s.name} (${s.status}): ${s.interviewPrompt}`),
  ].join('\n');
}
