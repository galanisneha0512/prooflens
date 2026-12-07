import { Loader2, ShieldCheck } from 'lucide-react';

export function AuditProgress({ scanStep }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-primary/30 dark:border-dark-primary/30 p-4 flex items-center justify-between gap-4"
    >
      <div className="flex items-center gap-3 min-w-0">
        <Loader2 className="w-5 h-5 text-light-primary dark:text-dark-primary animate-spin shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-label text-label-md text-light-primary dark:text-dark-primary">
            LIVE AUDIT IN PROGRESS
          </p>
          <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
            {scanStep || 'Inspecting public repositories...'}
          </p>
        </div>
      </div>
      <ShieldCheck className="w-5 h-5 text-light-secondary dark:text-dark-secondary shrink-0" aria-hidden="true" />
    </div>
  );
}
