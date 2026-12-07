import { CircleAlert, CircleCheck, CircleX, FolderGit2 } from 'lucide-react';
import { getReadinessLabel } from '../../core/scoring.js';
import { ProgressBar } from '../ui/ProgressBar.jsx';

export function ScoreSummary({ report, counts, liveScore, projectedScore }) {
  const ringCircumference = 289;
  const ringOffset = ringCircumference - (ringCircumference * liveScore) / 100;
  const readiness = getReadinessLabel(liveScore);

  return (
    <section aria-label="Overall skill summary" className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-up">
      {/* Proof Score Ring Card */}
      <div className="lg:col-span-4 prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-5 sm:p-6 flex flex-col sm:flex-row items-center text-center sm:text-left gap-4 sm:gap-6">
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
          <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
            <circle
              cx="56"
              cy="56"
              r="46"
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              className="text-light-surface-container-highest dark:text-dark-surface-variant"
            />
            <circle
              cx="56"
              cy="56"
              r="46"
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
              className="text-light-primary dark:text-dark-primary transition-all duration-progress-fill ease-progress-fill"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {liveScore}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              / 100
            </span>
          </div>
        </div>
        <div>
          <p className="font-label text-label-md text-light-primary dark:text-dark-primary tracking-wider">
            OVERALL PROOF SCORE
          </p>
          <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface mt-1">
            {readiness}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Complete the 48-hour plan to reach{' '}
            <strong className="text-light-secondary dark:text-dark-secondary tabular-nums">{projectedScore}/100</strong>.
          </p>
        </div>
      </div>

      {/* 4 Metric Cards + Language Distribution */}
      <div className="lg:col-span-8 flex flex-col gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Verified
              </span>
              <CircleCheck className="w-4 h-4 text-light-verified dark:text-dark-verified" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {counts.verified}
            </span>
          </div>

          <div className="prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Partial
              </span>
              <CircleAlert className="w-4 h-4 text-light-partial dark:text-dark-partial" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {counts.partial}
            </span>
          </div>

          <div className="prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Missing
              </span>
              <CircleX className="w-4 h-4 text-light-missing dark:text-dark-missing" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {counts.missing}
            </span>
          </div>

          <div className="prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Repos Scanned
              </span>
              <FolderGit2 className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {report.reposScanned}
            </span>
          </div>
        </div>

        {/* Language Distribution Bar */}
        <div className="prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Programming Language Distribution
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Across {report.reposScanned} public repositories
            </span>
          </div>
          <ProgressBar segments={report.languages} />
          <div className="flex flex-wrap items-center gap-5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {report.languages.map((lang) => (
              <span key={lang.name} className="inline-flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${lang.colorClass}`} />
                {lang.name} {lang.percentage}%
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
