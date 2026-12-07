import { SKILL_CATALOG } from '../data/skillCatalog.js';

export function extractRoleTitle(jobDescription) {
  if (!jobDescription || typeof jobDescription !== 'string') {
    return 'Software Engineering Role';
  }
  const firstLine = jobDescription
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line.length > 3);

  if (!firstLine) return 'Software Engineering Role';

  const cleaned = firstLine
    .split('—')[0]
    .split(':')[0]
    .replace(/^[-*#]+\s*/, '')
    .trim();

  return cleaned.length > 48 ? `${cleaned.slice(0, 45)}...` : cleaned;
}

export function extractSkillsFromJD(jobDescription) {
  const jdLower = (jobDescription || '').toLowerCase();
  let matchedRules = SKILL_CATALOG.filter((rule) =>
    rule.keywords.some((kw) => {
      // Avoid false substring hits on short 2-3 char keywords like 'ts', 'ci', 'ui', 'ai'
      if (kw.length <= 3) {
        const regex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        return regex.test(jdLower);
      }
      return jdLower.includes(kw);
    })
  );

  if (matchedRules.length < 4) {
    const defaults = ['react', 'typescript', 'rest-api', 'testing', 'git', 'sql'];
    matchedRules = SKILL_CATALOG.filter(
      (rule) => matchedRules.some((m) => m.id === rule.id) || defaults.includes(rule.id)
    );
  }

  return matchedRules;
}
