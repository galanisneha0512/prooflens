/**
 * Matches extracted JD skill rules against deterministic GitHub repository evidence
 * including manifests, nested dirs, languages, topics, descriptions, and READMEs.
 */

export function matchSkillsAgainstEvidence(matchedRules, evidenceIndex, totalReposScanned = 0) {
  const deep = evidenceIndex.deepSignals || {};
  const proseSnippets = Array.isArray(evidenceIndex.repoProseSnippets) ? evidenceIndex.repoProseSnippets : [];

  return matchedRules.map((rule) => {
    let evidencePath = '';
    let hits = 0;

    if (rule.matchDependencies) {
      for (const dep of rule.matchDependencies) {
        if (evidenceIndex.detectedDeps.has(dep)) {
          evidencePath = evidenceIndex.detectedDeps.get(dep);
          hits += 2;
          break;
        }
      }
    }

    if (rule.matchFiles) {
      for (const file of rule.matchFiles) {
        const found = evidenceIndex.detectedFiles.get(file.toLowerCase());
        if (found) {
          if (!evidencePath) evidencePath = found;
          hits += 1;
          break;
        }
      }
    }

    if (rule.matchLanguages) {
      for (const lang of rule.matchLanguages) {
        if (evidenceIndex.repoLanguages.has(lang)) {
          if (!evidencePath) {
            const repoName = evidenceIndex.repoByLang.get(lang) || 'repositories';
            evidencePath = `${repoName}/ (${lang})`;
          }
          hits += 2;
          break;
        }
      }
    }

    if (rule.matchTopics) {
      for (const topic of rule.matchTopics) {
        if (evidenceIndex.allTopics.has(topic)) {
          hits += 1;
          break;
        }
      }
    }

    // Check repo descriptions & README excerpts for supporting keyword signals
    if (proseSnippets.length > 0 && Array.isArray(rule.keywords)) {
      for (const snippet of proseSnippets) {
        const matchedKw = rule.keywords.find((kw) => kw.length >= 4 && snippet.text.includes(kw.toLowerCase()));
        if (matchedKw) {
          if (!evidencePath) evidencePath = `${snippet.repo}/README.md`;
          hits += 1;
          break;
        }
      }
    }

    // Deep code & directory signals
    if (rule.id === 'auth-security' && deep.hasJwtMiddlewareCode) {
      hits += 2;
      if (!evidencePath) evidencePath = 'Auth middleware code signal';
    }
    if (rule.id === 'testing' && deep.hasTestAssertions) {
      hits += 1;
    }
    if (rule.id === 'cicd' && deep.hasCiWorkflowFile) {
      hits += 2;
    }
    if (rule.id === 'sql' && deep.hasSqlOrOrmCode) {
      hits += 1;
    }

    let status = 'missing';
    if (hits >= 2) status = 'verified';
    else if (hits === 1) status = 'partial';

    const explanation =
      status === 'verified'
        ? `Confirmed in ${evidencePath} across ${totalReposScanned || 1} scanned repositories.`
        : status === 'partial'
          ? rule.partialHint
          : rule.missingHint;

    return {
      id: rule.id,
      name: rule.name,
      status,
      evidencePath:
        evidencePath ||
        (status === 'partial' ? 'Partial signal in repo metadata' : 'No matching artifacts detected'),
      explanation,
      icon: rule.icon,
      priority: rule.priority,
      confidence: status === 'verified' ? 'High' : status === 'partial' ? 'Medium' : 'None',
      interviewPrompt: rule.interviewPrompt,
    };
  });
}
