import {
  BriefcaseBusiness,
  ExternalLink,
  FileCheck2,
  FolderGit2,
  GraduationCap,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ExportMenu } from '../components/export/ExportMenu.jsx';
import { AvatarWithFallback } from '../components/layout/AvatarWithFallback.jsx';
import { ProjectIdeas } from '../components/results/ProjectIdeas.jsx';
import { RecruiterScorecard } from '../components/results/RecruiterScorecard.jsx';
import { ResumeTruthCheck } from '../components/results/ResumeTruthCheck.jsx';
import { Roadmap } from '../components/results/Roadmap.jsx';
import { ScoreSummary } from '../components/results/ScoreSummary.jsx';
import { SkillMatrix } from '../components/results/SkillMatrix.jsx';
import { UnderlineNav } from '../components/ui/UnderlineNav.jsx';

export function ReportDashboardPage({
  report,
  onUpdateRoadmapTask,
  onEditRoadmapTask,
  onAddRoadmapTask,
  onDeleteRoadmapTask,
  onNavigate,
}) {
  const [activeTab, setActiveTab] = useState('student');

  const counts = useMemo(() => {
    const verified = report.skills.filter((s) => s.status === 'verified').length;
    const partial = report.skills.filter((s) => s.status === 'partial').length;
    const missing = report.skills.filter((s) => s.status === 'missing').length;
    return {
      all: report.skills.length,
      verified,
      partial,
      missing,
    };
  }, [report.skills]);

  const addedPoints = useMemo(
    () => report.roadmap.reduce((sum, task) => (task.completed ? sum + task.points : sum), 0),
    [report.roadmap]
  );

  const totalPossiblePoints = useMemo(
    () => report.roadmap.reduce((sum, task) => sum + task.points, 0),
    [report.roadmap]
  );

  const liveScore = Math.min(100, report.baseScore + addedPoints);
  const projectedScore = Math.min(100, report.baseScore + totalPossiblePoints);

  const personaTabs = [
    { id: 'student', label: 'Student Roadmap', icon: GraduationCap },
    { id: 'recruiter', label: 'Recruiter Quick-Screen', icon: BriefcaseBusiness },
    { id: 'resume', label: 'Resume Truth Check', icon: FileCheck2 },
  ];

  const githubProfileUrl = report.githubUrl || `https://github.com/${report.username}`;
  const deep = report.deepSignals;

  return (
    <main className="relative z-10 flex-1 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        {/* Report Header */}
        <section className="prooflens-card bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-5 sm:p-6 flex flex-col gap-5 animate-fade-up">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <AvatarWithFallback
                src={report.avatarUrl}
                alt={`${report.candidateName} GitHub avatar`}
                name={report.candidateName}
                className="w-14 h-14"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    {report.candidateName}
                  </h1>
                  <a
                    href={githubProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-mono-sm px-2.5 py-0.5 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary hover:underline"
                  >
                    <span>@{report.username}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  {report.aiProvider && (
                    <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {report.aiProvider}
                    </span>
                  )}
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  Target Role:{' '}
                  <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {report.targetRole}
                  </strong>{' '}
                  · Audited {report.auditedAt}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ExportMenu report={report} liveScore={liveScore} projectedScore={projectedScore} />
              <button
                type="button"
                onClick={() => onNavigate('workspace')}
                className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-md">New Audit</span>
              </button>
            </div>
          </div>

          {/* Deep Code Signals Strip */}
          {deep && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Deep Code Signals:
              </span>
              <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high">
                {deep.originalRepoRatio ?? 100}% original repos
              </span>
              {deep.recentCommitsCount > 0 && (
                <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high">
                  {deep.recentCommitsCount}+ recent commits inspected
                </span>
              )}
              {deep.hasJwtMiddlewareCode && (
                <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-verified-container dark:bg-dark-verified-container text-light-on-verified-container dark:text-dark-on-verified-container">
                  Auth middleware verified
                </span>
              )}
              {deep.hasTestAssertions && (
                <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-verified-container dark:bg-dark-verified-container text-light-on-verified-container dark:text-dark-on-verified-container">
                  Nested test suites
                </span>
              )}
            </div>
          )}

          {/* Persona Tabs + Clickable Inspected Repos */}
          <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <UnderlineNav
              items={personaTabs}
              activeId={activeTab}
              onChange={setActiveTab}
              ariaLabel="Switch between Student Roadmap, Recruiter Quick-Screen, and Resume Truth Check"
            />
            {Array.isArray(report.repositoriesInspected) && report.repositoriesInspected.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <FolderGit2 className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                {report.repositoriesInspected.slice(0, 4).map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url || `https://github.com/${report.username}/${repo.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-mono-sm px-2.5 py-0.5 rounded-sm bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:border-light-primary"
                  >
                    <span>{repo.name}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Overall Score Summary */}
        <ScoreSummary report={report} counts={counts} liveScore={liveScore} projectedScore={projectedScore} />

        {/* View Content */}
        {activeTab === 'student' && (
          <>
            <SkillMatrix skills={report.skills} counts={counts} />
            <Roadmap
              roadmap={report.roadmap}
              liveScore={liveScore}
              projectedScore={projectedScore}
              onUpdateTask={onUpdateRoadmapTask}
              onEditTask={onEditRoadmapTask}
              onAddTask={onAddRoadmapTask}
              onDeleteTask={onDeleteRoadmapTask}
            />
            <ProjectIdeas projects={report.projects} />
          </>
        )}

        {activeTab === 'recruiter' && (
          <RecruiterScorecard report={report} liveScore={liveScore} counts={counts} />
        )}

        {activeTab === 'resume' && <ResumeTruthCheck truthCheck={report.resumeTruthCheck} />}

        {/* Placement Readiness Disclaimer */}
        <p className="text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pb-2">
          Note: ProofLens evaluates public GitHub manifests and file structures to guide placement preparation. It does not guarantee final job placement or interview selection.
        </p>
      </div>
    </main>
  );
}
