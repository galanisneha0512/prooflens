import { describe, expect, it } from 'vitest';
import {
  addRepoDependencies,
  addRepoFiles,
  addRepoMetadata,
  createEvidenceIndex,
} from '../src/core/deterministicParser.js';
import { extractSkillsFromJD } from '../src/core/jdSkillExtractor.js';
import { matchSkillsAgainstEvidence } from '../src/core/skillMatcher.js';

describe('skillMatcher', () => {
  it('marks React and Python as verified when manifests confirm them, and Docker as missing', () => {
    const index = createEvidenceIndex();
    addRepoMetadata(index, { name: 'smartcart', language: 'TypeScript', topics: ['react'] });
    addRepoMetadata(index, { name: 'ml-api', language: 'Python', topics: ['fastapi'] });
    addRepoFiles(index, 'smartcart', [{ name: 'package.json', path: 'package.json' }]);
    addRepoDependencies(index, 'smartcart/package.json', ['react', 'react-dom', 'tailwindcss']);
    addRepoDependencies(index, 'ml-api/requirements.txt', ['fastapi', 'pytest']);

    const jd = 'Looking for React, TypeScript, Python FastAPI, and Docker skills with automated testing.';
    const rules = extractSkillsFromJD(jd);
    const matched = matchSkillsAgainstEvidence(rules, index, 2);

    const reactSkill = matched.find((s) => s.id === 'react');
    const pythonSkill = matched.find((s) => s.id === 'python');
    const dockerSkill = matched.find((s) => s.id === 'docker');

    expect(reactSkill?.status).toBe('verified');
    expect(reactSkill?.evidencePath).toBe('smartcart/package.json');
    expect(pythonSkill?.status).toBe('verified');
    expect(dockerSkill?.status).toBe('missing');
  });
});
