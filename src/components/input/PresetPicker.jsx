import { BrainCircuit, CircleCheck, Code2, Eye, Rocket, Terminal } from 'lucide-react';
import { ROLE_TEMPLATES } from '../../data/presets.js';

export function PresetPicker({ selectedTemplate, onSelectTemplate }) {
  const renderTemplateIcon = (icon) => {
    if (icon === 'code-2') return <Code2 className="w-4 h-4" aria-hidden="true" />;
    if (icon === 'terminal') return <Terminal className="w-4 h-4" aria-hidden="true" />;
    if (icon === 'rocket') return <Rocket className="w-4 h-4" aria-hidden="true" />;
    return <BrainCircuit className="w-4 h-4" aria-hidden="true" />;
  };

  return (
    <aside className="lg:col-span-5 flex flex-col gap-5">
      <div className="flex flex-col gap-3.5">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            1-Click Sample Presets
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Select a role preset to auto-populate the Job Description for instant testing.
          </p>
        </div>

        {ROLE_TEMPLATES.map((template) => {
          const isSelected = selectedTemplate === template.id;
          return (
            <button
              key={template.id}
              type="button"
              onClick={() => onSelectTemplate(template)}
              className={`prooflens-card prooflens-card-interactive text-left w-full p-4 sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary flex flex-col gap-3 cursor-pointer backdrop-blur-md ${
                isSelected
                  ? 'bg-light-surface-container-low/95 dark:bg-dark-surface-container-high/95 border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90'
              }`}
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div className="flex items-center gap-2.5">
                  <span className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${template.iconBgClass}`}>
                    {renderTemplateIcon(template.icon)}
                  </span>
                  <div>
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {template.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {template.subtitle}
                    </p>
                  </div>
                </div>
                <span className="font-label text-label-md text-light-primary dark:text-dark-primary shrink-0">
                  {isSelected ? 'Selected' : 'Use JD'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {template.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Transparency: Exact Inspection Scope */}
      <div className="prooflens-card bg-light-surface-container-low/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Eye className="w-5 h-5 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            What ProofLens Inspects (Scope)
          </h3>
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          For speed (~15s) without OAuth, ProofLens does not clone entire source codebases—it inspects:
        </p>
        <ul className="flex flex-col gap-2 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <li className="flex items-start gap-2">
            <CircleCheck className="w-4 h-4 text-light-verified dark:text-dark-verified shrink-0 mt-0.5" aria-hidden="true" />
            <span>Public profile + up to 30 recently updated public repositories &amp; language breakdown</span>
          </li>
          <li className="flex items-start gap-2">
            <CircleCheck className="w-4 h-4 text-light-verified dark:text-dark-verified shrink-0 mt-0.5" aria-hidden="true" />
            <span>Top 10 original repos&apos; root trees (`Dockerfile`, `tests/`, `.github/`, monorepo subfolders)</span>
          </li>
          <li className="flex items-start gap-2">
            <CircleCheck className="w-4 h-4 text-light-verified dark:text-dark-verified shrink-0 mt-0.5" aria-hidden="true" />
            <span>Manifest files (`package.json`, `requirements.txt`, `pyproject.toml`, `pom.xml`)</span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
