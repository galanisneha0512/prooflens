import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { formatRecruiterSummary } from '../../core/reportBuilder.js';
import { Label } from '../ui/Label.jsx';

export function RecruiterScorecard({ report, liveScore, counts }) {
  const [copiedSummary, setCopiedSummary] = useState(false);

  const requiredVerified = report.skills.filter((s) => s.priority === 'Required' && s.status === 'verified').length;
  const requiredTotal = report.skills.filter((s) => s.priority === 'Required').length;

  const handleCopySummary = async () => {
    const summary = formatRecruiterSummary(report, liveScore, counts);
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <section aria-labelledby="recruiter-scorecard-heading" className="flex flex-col gap-6">
      <div className="rounded-xl bg-midnight-navy text-light-on-primary p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div className="flex flex-col gap-1">
          <h2 id="recruiter-scorecard-heading" className="font-headline text-headline-md text-light-on-primary">
            Recruiter Quick-Screen Scorecard
          </h2>
          <p className="font-body text-body-md text-soft-ice">
            Structured repository proof for <span className="font-semibold">{report.targetRole}</span> —{' '}
            <span className="tabular-nums">
              {requiredVerified} of {requiredTotal}
            </span>{' '}
            required skills backed by repository artifacts.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopySummary}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-md bg-royal-blue text-light-on-primary hover:bg-electric-blue transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
        >
          {copiedSummary ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          <span className="font-label text-label-lg">
            {copiedSummary ? 'Copied Summary' : 'Copy Evaluation Summary'}
          </span>
        </button>
      </div>

      {/* Mobile Card List (Zero Horizontal Scroll) */}
      <div className="flex flex-col gap-3 md:hidden">
        {report.skills.map((skill) => (
          <article
            key={skill.id}
            className="prooflens-card bg-light-surface-container-lowest/92 dark:bg-dark-surface-container/92 p-4 flex flex-col gap-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {skill.name}
                </h3>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {skill.priority} · Confidence: {skill.confidence}
                </span>
              </div>
              <Label status={skill.status} />
            </div>
            <p className="font-mono text-mono-sm px-2.5 py-1 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary break-all">
              {skill.evidencePath}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <strong className="text-light-on-surface dark:text-dark-on-surface">Interview check:</strong>{' '}
              {skill.interviewPrompt}
            </p>
          </article>
        ))}
      </div>

      {/* Desktop / Tablet Full Scorecard Table */}
      <div className="hidden md:block prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high">
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Skill Requirement
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Priority
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Status
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Confidence
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Repository Evidence
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Interview Verification Prompt
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {report.skills.map((skill) => (
                <tr
                  key={skill.id}
                  className="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container-high/50 transition-colors"
                >
                  <td className="py-3.5 px-4 font-title text-title-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {skill.name}
                  </td>
                  <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                    {skill.priority}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <Label status={skill.status} />
                  </td>
                  <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {skill.confidence}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                    {skill.evidencePath}
                  </td>
                  <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
                    {skill.interviewPrompt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
