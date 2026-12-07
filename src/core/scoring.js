import { LANG_COLORS } from '../data/skillCatalog.js';

export function calculateProofScore(skills) {
  if (!Array.isArray(skills) || skills.length === 0) return 0;

  let earnedWeight = 0;
  let totalWeight = 0;

  for (const skill of skills) {
    const weight = skill.priority === 'Required' ? 1.25 : 0.85;
    totalWeight += weight;

    if (skill.status === 'verified') {
      earnedWeight += weight;
    } else if (skill.status === 'partial') {
      earnedWeight += weight * 0.45;
    }
  }

  const raw = Math.round((earnedWeight / Math.max(1, totalWeight)) * 100);
  return Math.max(15, Math.min(98, raw));
}

export function getReadinessLabel(score) {
  if (score >= 78) return 'Placement Ready';
  if (score >= 58) return 'Solid Foundation';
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
