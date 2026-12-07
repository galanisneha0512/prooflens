import { ArrowUpRight, BookOpen, CircleCheck, Clock, ExternalLink, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export function ProjectIdeas({ projects }) {
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  return (
    <>
      <section aria-labelledby="projects-heading" className="flex flex-col gap-4">
        <div>
          <h2 id="projects-heading" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Real-World Weekend Project Synthesizer
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Two scoped projects aligned to your JD and today&apos;s industry architecture patterns, complete with official docs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {projects.map((project, idx) => (
            <article
              key={project.id}
              className="prooflens-card prooflens-card-interactive bg-light-surface-container-lowest/92 dark:bg-dark-surface-container/92 backdrop-blur-md p-6 flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-md ${
                      idx === 0
                        ? 'bg-light-coral-container dark:bg-dark-coral-container text-light-coral dark:text-dark-coral'
                        : 'bg-light-violet-container dark:bg-dark-violet-container text-light-violet dark:text-dark-violet'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{project.duration}</span>
                  </span>
                  <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
                    {project.impactLabel}
                  </span>
                </div>
                <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                  {project.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {project.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-light-tertiary dark:text-dark-tertiary tabular-nums">
                  +{project.scoreGain} Proof Score
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                >
                  <span>Architecture &amp; Docs</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {selectedProject &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedProject(null);
            }}
          >
            <div className="w-full max-w-2xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-5 sm:p-8 flex flex-col gap-5 max-h-[90dvh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
                      {selectedProject.duration} · {selectedProject.impactLabel}
                    </span>
                  </div>
                  <h2
                    id="project-modal-title"
                    className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                  >
                    {selectedProject.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Architecture Blueprint
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {selectedProject.architectureSummary}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Verification Deliverables
                </h3>
                <ul className="flex flex-col gap-2">
                  {selectedProject.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      <CircleCheck
                        className="w-4 h-4 text-light-verified dark:text-dark-verified shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {Array.isArray(selectedProject.docsLinks) && selectedProject.docsLinks.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                    <span>Official Docs &amp; Engineering References</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.docsLinks.map((doc) => (
                      <a
                        key={doc.url}
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-primary dark:text-dark-primary hover:border-light-primary transition-colors"
                      >
                        <span>{doc.label}</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Starter Commands
                </h3>
                <pre className="p-4 rounded-lg bg-midnight-navy text-soft-ice font-mono text-mono-sm overflow-x-auto leading-relaxed">
                  {selectedProject.starterCommands.join('\n')}
                </pre>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums">
                  Estimated Impact: +{selectedProject.scoreGain} Proof Score
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="min-h-[44px] px-5 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
