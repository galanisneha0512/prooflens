import { extractRoleTitle, extractSkillsFromJD } from '../core/jdSkillExtractor.js';
import { buildAuditReport } from '../core/reportBuilder.js';
import { computeLanguageDistribution } from '../core/scoring.js';
import { matchSkillsAgainstEvidence } from '../core/skillMatcher.js';
import { DEFAULT_OFFLINE_REPORT } from '../data/offlineAudit.js';
import { formatFriendlyError } from '../utils/errors.js';
import { buildResumeTruthCheck } from '../utils/resumeParser.js';
import { normalizeGitHubUsername } from '../utils/validators.js';
import { crawlGitHubArtifacts } from './githubClient.js';

async function requestAiEnrichment(payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch('/api/audit', {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = await res.json();
    if (data?.diagnostics) {
      console.warn('ProofLens AI fallback diagnostics:', data.diagnostics);
    }
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function runProofAudit(usernameInput, jobDescription, resumeText = '', onStep, githubToken = '') {
  const username = normalizeGitHubUsername(usernameInput);
  const roleTitle = extractRoleTitle(jobDescription);

  try {
    const crawl = await crawlGitHubArtifacts(username, onStep, githubToken);

    onStep?.('Matching JD requirements against deterministic code proof...');
    const matchedRules = extractSkillsFromJD(jobDescription);
    const deterministicSkills = matchSkillsAgainstEvidence(
      matchedRules,
      crawl.evidenceIndex,
      crawl.scannedRepos.length
    );

    const repoUrlByName = new Map(crawl.repositoriesInspected.map((r) => [r.name, r.url]));
    const skillsWithLinks = deterministicSkills.map((sk) => {
      const repoName = sk.evidencePath?.split('/')[0];
      return {
        ...sk,
        repoUrl: repoUrlByName.get(repoName) || `https://github.com/${crawl.user.login}`,
      };
    });

    const languages = computeLanguageDistribution(crawl.evidenceIndex.repoLanguages);
    const resumeTruthCheck = resumeText ? buildResumeTruthCheck(resumeText, skillsWithLinks) : null;

    onStep?.('Running AI reasoning & 48-hour dependency graph synthesis...');
    const aiResponse = await requestAiEnrichment({
      username: crawl.user.login,
      targetRole: roleTitle,
      jobDescription,
      repositoriesInspected: crawl.repositoriesInspected,
      deterministicSkills: skillsWithLinks,
      languages,
    });

    const report = buildAuditReport({
      user: crawl.user,
      reposScanned: crawl.scannedRepos.length,
      topRepoName: crawl.topRepoName,
      repositoriesInspected: crawl.repositoriesInspected,
      evidenceIndex: crawl.evidenceIndex,
      matchedRules,
      skills: skillsWithLinks,
      jobDescription,
      resumeTruthCheck,
      aiEnrichment: aiResponse?.enrichment || null,
      auditSource: 'live-github',
      aiProvider: aiResponse?.provider || 'Deterministic Manifest Engine',
    });

    report.deepSignals = crawl.evidenceIndex.deepSignals;
    return { report };
  } catch (err) {
    if (username.toLowerCase() === DEFAULT_OFFLINE_REPORT.username && err?.code !== 'USER_NOT_FOUND') {
      return {
        report: {
          ...DEFAULT_OFFLINE_REPORT,
          id: `offline-${username}-${Date.now()}`,
          targetRole: roleTitle || DEFAULT_OFFLINE_REPORT.targetRole,
        },
      };
    }
    return { error: formatFriendlyError(err) };
  }
}
