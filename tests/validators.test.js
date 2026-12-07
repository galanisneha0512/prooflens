import { describe, expect, it } from 'vitest';
import {
  normalizeGitHubUsername,
  validateGitHubUsername,
  validateJobDescription,
} from '../src/utils/validators.js';

describe('validators', () => {
  it('normalizes handles and GitHub profile URLs cleanly', () => {
    expect(normalizeGitHubUsername('@arjun-sharma')).toBe('arjun-sharma');
    expect(normalizeGitHubUsername('https://github.com/octocat/Spoon-Knife')).toBe('octocat');
    expect(normalizeGitHubUsername('github.com/tiangolo')).toBe('tiangolo');
  });

  it('rejects invalid GitHub usernames', () => {
    expect(validateGitHubUsername('').valid).toBe(false);
    expect(validateGitHubUsername('bad--name').valid).toBe(false);
    expect(validateGitHubUsername('valid-user-123').valid).toBe(true);
  });

  it('validates job description minimum length', () => {
    expect(validateJobDescription('Too short').valid).toBe(false);
    expect(
      validateJobDescription('Looking for a React and Node.js developer with SQL and Docker experience.').valid
    ).toBe(true);
  });
});
