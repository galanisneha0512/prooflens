import { describe, expect, it } from 'vitest';
import { calculateProofScore, computeLanguageDistribution, getReadinessLabel } from '../src/core/scoring.js';

describe('scoring', () => {
  it('calculates weighted Proof Score from verified, partial, and missing skills', () => {
    const skills = [
      { id: '1', priority: 'Required', status: 'verified' },
      { id: '2', priority: 'Required', status: 'partial' },
      { id: '3', priority: 'Preferred', status: 'missing' },
    ];
    const score = calculateProofScore(skills);
    expect(score).toBeGreaterThan(40);
    expect(score).toBeLessThan(80);
  });

  it('maps scores to accurate readiness labels', () => {
    expect(getReadinessLabel(82)).toBe('Placement Ready');
    expect(getReadinessLabel(64)).toBe('Solid Foundation');
    expect(getReadinessLabel(45)).toBe('Developing Proof');
    expect(getReadinessLabel(22)).toBe('Needs Targeted Proof');
  });

  it('computes normalized percentage slices summing to 100%', () => {
    const langs = new Map([
      ['TypeScript', 5],
      ['Python', 3],
      ['SQL', 2],
    ]);
    const slices = computeLanguageDistribution(langs);
    const total = slices.reduce((sum, s) => sum + s.percentage, 0);
    expect(total).toBe(100);
    expect(slices[0].name).toBe('TypeScript');
  });
});
