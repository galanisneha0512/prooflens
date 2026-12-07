import {
  Code2,
  Database,
  ExternalLink,
  FileCode,
  GitBranch,
  Globe,
  Layers,
  Rocket,
  Server,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { Label } from '../ui/Label.jsx';

function SkillIcon({ icon, status }) {
  const colorClass =
    status === 'verified'
      ? 'text-light-primary dark:text-dark-primary'
      : status === 'partial'
        ? 'text-light-partial dark:text-dark-partial'
        : 'text-light-missing dark:text-dark-missing';

  const cls = `w-5 h-5 ${colorClass} shrink-0`;
  switch (icon) {
    case 'code-2':
      return <Code2 className={cls} aria-hidden="true" />;
    case 'git-branch':
      return <GitBranch className={cls} aria-hidden="true" />;
    case 'file-code':
      return <FileCode className={cls} aria-hidden="true" />;
    case 'shield-check':
      return <ShieldCheck className={cls} aria-hidden="true" />;
    case 'rocket':
      return <Rocket className={cls} aria-hidden="true" />;
    case 'database':
      return <Database className={cls} aria-hidden="true" />;
    case 'layers':
      return <Layers className={cls} aria-hidden="true" />;
    case 'server':
      return <Server className={cls} aria-hidden="true" />;
    case 'globe':
      return <Globe className={cls} aria-hidden="true" />;
    default:
      return <Terminal className={cls} aria-hidden="true" />;
  }
}

export function SkillRow({ skill }) {
  return (
    <article className="prooflens-card prooflens-card-interactive bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <SkillIcon icon={skill.icon} status={skill.status} />
          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            {skill.name}
          </h3>
        </div>
        <Label status={skill.status} />
      </div>
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        {skill.repoUrl && skill.status !== 'missing' ? (
          <a
            href={skill.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 max-w-full font-mono text-mono-sm px-2.5 py-1 rounded-sm text-light-primary dark:text-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container-high hover:underline break-all"
          >
            <span className="truncate">{skill.evidencePath}</span>
            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <p className="max-w-full break-words font-mono text-mono-sm px-2.5 py-1 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container dark:bg-dark-surface-container-high">
            {skill.evidencePath}
          </p>
        )}
        <span className="font-label text-label-sm px-2 py-0.5 rounded-sm bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {skill.priority}
        </span>
      </div>
      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {skill.explanation}
      </p>
    </article>
  );
}
