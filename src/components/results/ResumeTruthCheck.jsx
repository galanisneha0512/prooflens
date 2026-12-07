import { AlertTriangle, CheckCircle2, FileText, Sparkles } from 'lucide-react';

export function ResumeTruthCheck({ truthCheck }) {
  if (!truthCheck) {
    return (
      <section className="prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 p-8 text-center flex flex-col items-center gap-3">
        <FileText className="w-8 h-8 text-light-primary dark:text-dark-primary" aria-hidden="true" />
        <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
          No Resume Uploaded for This Audit
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-lg">
          Upload or paste your resume in the Audit Studio to cross-check resume claims against real GitHub repository artifacts.
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="resume-truth-heading" className="flex flex-col gap-6">
      <div className="prooflens-card bg-light-surface-container-low/90 dark:bg-dark-surface-container/90 p-6">
        <h2 id="resume-truth-heading" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Resume vs. GitHub Truth Check
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Detected <strong className="tabular-nums">{truthCheck.totalClaimed}</strong> technical skills on your resume and cross-checked each against your scanned public repositories.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Verified Claims */}
        <div className="prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-light-verified dark:text-dark-verified">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            <h3 className="font-headline text-title-md">Proven on GitHub ({truthCheck.verifiedClaims.length})</h3>
          </div>
          {truthCheck.verifiedClaims.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No overlapping verified skills detected yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {truthCheck.verifiedClaims.map((c) => (
                <li key={c.id} className="p-2.5 rounded-md bg-light-verified-container/45 dark:bg-dark-verified-container/30">
                  <span className="font-title text-title-sm block">{c.name}</span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {c.evidencePath}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Unproven Claims */}
        <div className="prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-light-missing dark:text-dark-missing">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            <h3 className="font-headline text-title-md">Unproven Resume Claims ({truthCheck.unprovenClaims.length})</h3>
          </div>
          {truthCheck.unprovenClaims.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Great! All matched resume skills have GitHub evidence.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {truthCheck.unprovenClaims.map((c) => (
                <li key={c.id} className="p-2.5 rounded-md bg-light-missing-container/45 dark:bg-dark-missing-container/30">
                  <span className="font-title text-title-sm block">{c.name}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Fix: {c.suggestion}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Hidden Strengths */}
        <div className="prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-light-primary dark:text-dark-primary">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <h3 className="font-headline text-title-md">GitHub Strengths Not on CV ({truthCheck.hiddenStrengths.length})</h3>
          </div>
          {truthCheck.hiddenStrengths.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Your resume already highlights all verified JD skills found on GitHub.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {truthCheck.hiddenStrengths.map((c) => (
                <li key={c.id} className="p-2.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high">
                  <span className="font-title text-title-sm block">{c.name}</span>
                  <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                    Add to resume ({c.evidencePath})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
