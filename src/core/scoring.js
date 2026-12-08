import { LANG_COLORS } from '../data/skillCatalog.js';

/**
 * Calibrated Proof Score (0-100):
 * - 80% weight: Weighted JD Skill Verification (Verified = 1.0, Partial = 0.55)
 * - 20% weight: Engineering Activity & Repository Depth (original repos, commits, tests/CI)
 */
export function calculateProofScore(skills, evidenceContext = null) {
  if (!Array.isArray(skills) || skills.length === 0) return 0;

  let earnedWeight = 0;
  let totalWeight = 0;

  for (const skill of skills) {
    const weight = skill.priority === 'Required' ? 1.2 : 0.85;
    totalWeight += weight;

    if (skill.status === 'verified') {
      earnedWeight += weight;
    } else if (skill.status === 'partial') {
      earnedWeight += weight * 0.55;
    }
  }

  const skillRatio = earnedWeight / Math.max(1, totalWeight);

  let depthBonus;
  if (evidenceContext) {
    const repoBonus = Math.min(10, (evidenceContext.reposScanned || 0) * 1.1);
    const commitBonus = Math.min(6, (evidenceContext.recentCommitsCount || 0) * 0.4);
    const qualityBonus =
      (evidenceContext.hasTestAssertions ? 2 : 0) +
      (evidenceContext.hasCiWorkflowFile ? 2 : 0);
    depthBonus = repoBonus + commitBonus + qualityBonus;
  } else {
    depthBonus = 10;
  }

  const raw = Math.round(skillRatio * 80 + depthBonus);
  return Math.max(20, Math.min(98, raw));
}

export function getReadinessLabel(score) {
  if (score >= 76) return 'Placement Ready';
  if (score >= 56) return 'Solid Foundation';
  if (score >= 38) return 'Developing Proof';
  return 'Needs Targeted Proof';
}

export function computeLanguageDistribution(repoLanguages) {
  const entries = repoLanguages instanceof Map ? Array.from(repoLanguages.entries()) : [];
  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  if (total === 0) {
    return [{ name: 'No language metadata', percentage: 100, colorClass: 'bg-electric-blue' }];
  }

  const sorted = entries.sort((a, b) => b[1] - a[1]).slice(0, 4);
  const topSum = sorted.reduce((sum, [, count]) => sum + count, 0);
  let remaining = 100;

  return sorted.map(([lang, count], idx) => {
    const pct = idx === sorted.length - 1 ? remaining : Math.max(5, Math.round((count / topSum) * 100));
    remaining -= pct;
    return {
      name: lang,
      percentage: Math.max(1, pct),
      colorClass: LANG_COLORS[lang] || (idx % 2 === 0 ? 'bg-royal-blue' : 'bg-teal-accent'),
    };
  });
}
