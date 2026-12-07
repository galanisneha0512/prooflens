export function Footer({ onNavigate }) {
  return (
    <footer className="relative z-10 border-t border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-low/85 backdrop-blur-md py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-headline text-title-sm text-light-on-surface dark:text-dark-on-surface">
              ProofLens
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              · JD-to-GitHub Proof-of-Work Auditor for Campus Placements
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <button
              type="button"
              onClick={() => onNavigate('landing', 'how-it-works')}
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
            >
              Methodology
            </button>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
            >
              Audit Studio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
            >
              Job Matcher
            </button>
            <button
              type="button"
              onClick={() => onNavigate('batch')}
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
            >
              Batch Screener
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
            >
              Report
            </button>
          </div>
        </div>
        <p className="text-center sm:text-left font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pt-3 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
          Disclaimer: ProofLens analyzes public GitHub repository metadata and manifests for technical readiness guidance. It does not guarantee interviews, job offers, or final campus placement.
        </p>
      </div>
    </footer>
  );
}
