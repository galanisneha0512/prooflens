import { describe, expect, it } from 'vitest';
import { buildRoadmapTasks } from '../src/core/reportBuilder.js';
import { SKILL_CATALOG } from '../src/data/skillCatalog.js';
import {
  buildResumeTruthCheck,
  extractResumeClaimedSkills,
  validateResumeDocument,
} from '../src/utils/resumeParser.js';

describe('resumeParser & 48h roadmap', () => {
  it('detects unproven resume claims and hidden GitHub strengths', () => {
    const resume = 'Education: B.Tech CS\nExperience: Software Intern\nSkills: React, TypeScript, Docker, PostgreSQL';
    expect(validateResumeDocument(resume).isLikelyResume).toBe(true);

    const claimed = extractResumeClaimedSkills(resume);
    expect(claimed.map((c) => c.id)).toContain('docker');

    const githubSkills = [
      { id: 'react', name: 'React & Modern Frontend', status: 'verified', evidencePath: 'app/package.json' },
      { id: 'docker', name: 'Docker & Containerization', status: 'missing', evidencePath: 'No Dockerfile' },
      { id: 'python', name: 'Python & FastAPI/Django', status: 'verified', evidencePath: 'api/requirements.txt' },
    ];

    const truth = buildResumeTruthCheck(resume, githubSkills);
    expect(truth.verifiedClaims.map((c) => c.id)).toContain('react');
    expect(truth.unprovenClaims.map((c) => c.id)).toContain('docker');
    expect(truth.hiddenStrengths.map((c) => c.id)).toContain('python');
  });

  it('does not falsely detect skills from non-resume guidelines text', () => {
    const guidelinesText = `
      Participant Guidelines: Build Smarter Ecosystems.
      Focus areas: Security, safe handling of user data, AI evaluation metrics, testing, deployment, documentation, ONE branch.
    `;
    expect(validateResumeDocument(guidelinesText).isLikelyResume).toBe(false);
    expect(extractResumeClaimedSkills(guidelinesText)).toEqual([]);
  });

  it('builds a full 4-phase 48-hour dependency roadmap with dependsOn links', () => {
    const rules = SKILL_CATALOG.slice(0, 6);
    const skills = rules.map((r) => ({ id: r.id, name: r.name, status: 'missing' }));
    const roadmap = buildRoadmapTasks(rules, skills, 'sample-repo');

    const phases = new Set(roadmap.map((t) => t.phase));
    expect(phases).toEqual(new Set(['0-12', '12-24', '24-36', '36-48']));
    expect(roadmap.some((t) => Array.isArray(t.dependsOn) && t.dependsOn.length > 0)).toBe(true);
  });
});
