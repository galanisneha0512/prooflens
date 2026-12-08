import {
  ArrowDown,
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  CircleAlert,
  CircleCheck,
  CircleX,
  ClipboardCheck,
  Clock,
  Compass,
  ExternalLink,
  FileCode,
  FolderGit2,
  GitBranch,
  GraduationCap,
  Lightbulb,
  LockOpen,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { AvatarWithFallback } from '../components/layout/AvatarWithFallback.jsx';
import { GitHubIcon } from '../components/ui/GitHubIcon.jsx';
import { DEFAULT_AVATAR_URL } from '../data/offlineAudit.js';

export function LandingPage({ onNavigate, onQuickDemo }) {
  return (
    <main id="top" className="relative z-10 flex-1">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden py-12 sm:py-16 lg:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 flex flex-col gap-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-sm border border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
              <ShieldCheck className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wide">
                CAMPUS PLACEMENT PREP · GITHUB PROOF AUDITOR
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Your skills deserve{' '}
              <span className="text-light-primary dark:text-dark-primary underline decoration-light-secondary/45 decoration-4 underline-offset-4">
                more than just a place
              </span>{' '}
              on your resume.
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
              Bridge the gap between static Job Descriptions and live engineering proof. Audit public GitHub
              repositories, cross-check optional resumes, match live roles, and follow an editable 48-hour dependency roadmap.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('workspace')}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-md hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container transition-all duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
              >
                <GitHubIcon className="w-5 h-5" />
                <span className="font-label text-label-lg">Analyze My GitHub</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-md bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-sm text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-all duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
                <span className="font-label text-label-lg">Discover Live Jobs</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-md text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low/80 dark:hover:bg-dark-surface-container-high/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ChartNoAxesCombined className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-lg">Sample Report</span>
              </button>
            </div>

            {/* 1-Click Instant Demo Triggers */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                Instant Demo:
              </span>
              <button
                type="button"
                onClick={() => onQuickDemo('frontend')}
                className="font-label text-label-md px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
              >
                Test with Frontend JD
              </button>
              <button
                type="button"
                onClick={() => onQuickDemo('python')}
                className="font-label text-label-md px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
              >
                Test with Python JD
              </button>
              <button
                type="button"
                onClick={() => onQuickDemo('fullstack')}
                className="font-label text-label-md px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
              >
                Test with Full-Stack JD
              </button>
            </div>

            <p className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <LockOpen className="w-4 h-4 text-light-secondary dark:text-dark-secondary shrink-0" aria-hidden="true" />
              <span>Zero OAuth required. Inspects public profiles, file trees &amp; dependency manifests.</span>
            </p>
          </div>

          {/* Right: Live Public Profile Dashboard Preview */}
          <div className="lg:col-span-6 animate-fade-up">
            <div className="prooflens-card prooflens-card-interactive bg-light-surface-container-lowest/92 dark:bg-dark-surface-container/92 backdrop-blur-md p-6 flex flex-col gap-5">
              {/* Preview Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex items-center gap-3">
                  <AvatarWithFallback
                    src={DEFAULT_AVATAR_URL}
                    alt="Sebastián Ramírez GitHub avatar"
                    name="Sebastián Ramírez"
                    className="w-12 h-12"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                        Sebastián Ramírez
                      </span>
                      <a
                        href="https://github.com/tiangolo"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-primary dark:text-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container-high px-2 py-0.5 rounded-sm hover:underline"
                      >
                        @tiangolo
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Target: Python &amp; Full-Stack Backend Engineer
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-verified-container dark:bg-dark-verified-container text-light-on-verified-container dark:text-dark-on-verified-container">
                  <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="font-label text-label-md">Placement Ready</span>
                </span>
              </div>

              {/* Score & Breakdown Row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-5 flex items-center gap-4 p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high">
                  <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                    <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                      <circle
                        cx="40"
                        cy="40"
                        r="34"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="7"
                        className="text-light-surface-container-highest dark:text-dark-surface-variant"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="34"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="7"
                        strokeDasharray="213.6"
                        strokeDashoffset="44.8"
                        strokeLinecap="round"
                        className="text-light-primary dark:text-dark-primary"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        79
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        /100
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Proof Score
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface mt-0.5">
                      30 public repos scanned
                    </p>
                  </div>
                </div>

                <div className="sm:col-span-7 grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-lg bg-light-verified-container/75 dark:bg-dark-verified-container/50 flex flex-col gap-1">
                    <span className="font-headline text-headline-sm text-light-on-verified-container dark:text-dark-on-verified-container tabular-nums">
                      5
                    </span>
                    <span className="font-label text-label-md text-light-on-verified-container dark:text-dark-on-verified-container">
                      Verified
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-light-partial-container/75 dark:bg-dark-partial-container/50 flex flex-col gap-1">
                    <span className="font-headline text-headline-sm text-light-on-partial-container dark:text-dark-on-partial-container tabular-nums">
                      1
                    </span>
                    <span className="font-label text-label-md text-light-on-partial-container dark:text-dark-on-partial-container">
                      Partial
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-light-missing-container/75 dark:bg-dark-missing-container/50 flex flex-col gap-1">
                    <span className="font-headline text-headline-sm text-light-on-missing-container dark:text-dark-on-missing-container tabular-nums">
                      1
                    </span>
                    <span className="font-label text-label-md text-light-on-missing-container dark:text-dark-on-missing-container">
                      Missing
                    </span>
                  </div>
                </div>
              </div>

              {/* Evidence List Mini Preview with Real GitHub Repo Links */}
              <div className="flex flex-col gap-2">
                <a
                  href="https://github.com/tiangolo/fastapi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary transition-colors min-w-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CircleCheck className="w-4 h-4 text-light-verified dark:text-dark-verified shrink-0" aria-hidden="true" />
                    <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                      Python &amp; FastAPI
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-primary dark:text-dark-primary max-w-full truncate">
                    <span className="truncate">fastapi/pyproject.toml</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </span>
                </a>
                <a
                  href="https://github.com/tiangolo/full-stack-fastapi-template"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary transition-colors min-w-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CircleCheck className="w-4 h-4 text-light-verified dark:text-dark-verified shrink-0" aria-hidden="true" />
                    <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                      Docker &amp; TypeScript
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-primary dark:text-dark-primary max-w-full truncate">
                    <span className="truncate">full-stack-fastapi-template/Dockerfile</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </span>
                </a>
              </div>

              {/* 48-hour Roadmap Preview */}
              <div className="p-4 rounded-lg bg-gradient-to-r from-midnight-navy via-[#1E2B4A] to-[#2B204A] text-light-on-primary flex items-center justify-between gap-4 border border-white/10">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-md bg-coral-accent flex items-center justify-center shrink-0">
                    <Rocket className="w-4 h-4 text-white" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-label text-label-md text-warm-amber">48-Hour Dependency Plan · 4 Phases</p>
                    <p className="font-title text-title-sm text-light-on-primary">
                      Interactive React Flow graph + live Proof Score
                    </p>
                  </div>
                </div>
                <span className="font-mono text-mono-sm text-fresh-mint shrink-0 tabular-nums">+21 pts</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROBLEM & SOLUTION COMPARISON */}
      <section className="py-16 lg:py-20 bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/70 backdrop-blur-sm border-y border-light-outline-variant/80 dark:border-dark-outline-variant/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
              Your resume says you know it. Can your repos prove it?
            </h2>
            <p className="mt-3 font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Standard resume checkers only match surface keywords. ProofLens inspects real manifests, file trees, and
              dependencies to ground skill evaluation in actual code artifacts.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-11 gap-6 items-stretch">
            {/* Left: Resume Claims */}
            <div className="lg:col-span-5 prooflens-card bg-light-surface/90 dark:bg-dark-surface-container/90 p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileCode className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
                  <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    What your resume claims
                  </h3>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Keyword-only
                </span>
              </div>

              <ul className="flex flex-col gap-2.5">
                {['React', 'Python & FastAPI', 'REST APIs & JWT', 'Docker', 'SQL'].map((skill) => (
                  <li
                    key={skill}
                    className="flex items-center justify-between px-4 py-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">{skill}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Listed on CV
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Center Connector */}
            <div className="lg:col-span-1 flex items-center justify-center py-2">
              <div className="w-12 h-12 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shadow-md">
                <ArrowRight className="w-5 h-5 hidden lg:inline-block" aria-hidden="true" />
                <ArrowDown className="w-5 h-5 lg:hidden" aria-hidden="true" />
              </div>
            </div>

            {/* Right: GitHub Demonstrates */}
            <div className="lg:col-span-5 prooflens-card bg-light-surface-container-low/90 dark:bg-dark-surface-container/90 p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FolderGit2 className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                  <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    What your GitHub proves
                  </h3>
                </div>
                <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">Artifact-backed</span>
              </div>

              <ul className="flex flex-col gap-2.5">
                <li className="flex items-center justify-between px-4 py-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                  <div>
                    <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Python &amp; FastAPI</span>
                    <span className="block font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      fastapi/pyproject.toml
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-verified-container dark:bg-dark-verified-container text-light-on-verified-container dark:text-dark-on-verified-container">
                    <CircleCheck className="w-3.5 h-3.5 text-light-verified dark:text-dark-verified" aria-hidden="true" />
                    <span className="font-label text-label-md">Verified</span>
                  </span>
                </li>
                <li className="flex items-center justify-between px-4 py-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                  <div>
                    <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Docker</span>
                    <span className="block font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      full-stack-fastapi-template/Dockerfile
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-verified-container dark:bg-dark-verified-container text-light-on-verified-container dark:text-dark-on-verified-container">
                    <CircleCheck className="w-3.5 h-3.5 text-light-verified dark:text-dark-verified" aria-hidden="true" />
                    <span className="font-label text-label-md">Verified</span>
                  </span>
                </li>
                <li className="flex items-center justify-between px-4 py-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                  <div>
                    <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">JWT Auth</span>
                    <span className="block font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Refresh &amp; Zod missing
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-partial-container dark:bg-dark-partial-container text-light-on-partial-container dark:text-dark-on-partial-container">
                    <CircleAlert className="w-3.5 h-3.5 text-light-partial dark:text-dark-partial" aria-hidden="true" />
                    <span className="font-label text-label-md">Partial</span>
                  </span>
                </li>
                <li className="flex items-center justify-between px-4 py-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                  <div>
                    <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Node.js &amp; Express</span>
                    <span className="block font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      No backend manifest detected
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-missing-container dark:bg-dark-missing-container text-light-on-missing-container dark:text-dark-on-missing-container">
                    <CircleX className="w-3.5 h-3.5 text-light-missing dark:text-dark-missing" aria-hidden="true" />
                    <span className="font-label text-label-md">Missing</span>
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section id="how-it-works" className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
              From GitHub profile to placement-ready roadmap.
            </h2>
            <p className="mt-3 font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Three focused steps turning public repositories into an actionable career plan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="prooflens-card prooflens-card-interactive bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="w-11 h-11 rounded-md bg-light-coral-container dark:bg-dark-coral-container text-light-coral dark:text-dark-coral flex items-center justify-center">
                  <GitHubIcon className="w-5 h-5" />
                </span>
                <span className="font-mono text-mono-md text-light-coral dark:text-dark-coral">Step 1</span>
              </div>
              <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Inspect Public Artifacts
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ProofLens checks public profile metadata, top 30 repos, top 10 root file trees, and dependency manifests
                (`package.json`, `requirements.txt`, `pyproject.toml`, `pom.xml`) without cloning your whole codebase.
              </p>
            </div>

            <div className="prooflens-card prooflens-card-interactive bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="w-11 h-11 rounded-md bg-light-verified-container dark:bg-dark-verified-container text-light-verified dark:text-dark-verified flex items-center justify-center">
                  <Target className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary">Step 2</span>
              </div>
              <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Match JD &amp; Optional Resume
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Compare deterministic repository evidence against any target JD (or live public job listings) and
                optionally upload your resume to flag unproven CV claims.
              </p>
            </div>

            <div className="prooflens-card prooflens-card-interactive bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="w-11 h-11 rounded-md bg-light-violet-container dark:bg-dark-violet-container text-light-violet dark:text-dark-violet flex items-center justify-center">
                  <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-mono-md text-light-violet dark:text-dark-violet">Step 3</span>
              </div>
              <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Execute 48h Dependency Graph
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Follow or customize your 4-phase 48-hour dependency roadmap, build AI-tailored real-world projects with
                official docs, or export the Recruiter Quick-Screen Scorecard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURES BENTO SECTION */}
      <section
        id="features"
        className="py-16 lg:py-20 bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/70 backdrop-blur-sm border-y border-light-outline-variant/80 dark:border-dark-outline-variant/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
              Built for verifiable engineering proof &amp; live job discovery.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 prooflens-card prooflens-card-interactive bg-light-surface-container-low/90 dark:bg-dark-surface-container/90 p-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <span className="w-11 h-11 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Deterministic Evidence + Grounded AI
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                  Deterministic manifest &amp; file-tree parsing establishes concrete ground truth first; Groq + Gemini
                  reasoning is grounded directly in those artifacts to minimize hallucination.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {['package.json', 'requirements.txt', 'pyproject.toml', 'pom.xml', 'Dockerfile', '.github/workflows'].map((manifest) => (
                  <span
                    key={manifest}
                    className="font-mono text-mono-sm px-3 py-1 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface"
                  >
                    {manifest}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 prooflens-card prooflens-card-interactive bg-light-surface/90 dark:bg-dark-surface-container/90 p-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <span className="w-11 h-11 rounded-md bg-light-verified-container dark:bg-dark-verified-container text-light-verified dark:text-dark-verified flex items-center justify-center">
                  <CalendarDays className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Editable 48h Dependency Graph
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Visualize all 48 hours across 4 sequential phases, edit milestones, add custom tasks, and watch your
                  projected Proof Score update live.
                </p>
              </div>
              <div className="flex items-center gap-3 text-light-secondary dark:text-dark-secondary font-label text-label-lg">
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>Hours 0–12 · 12–24 · 24–36 · 36–48</span>
              </div>
            </div>

            <div className="lg:col-span-5 prooflens-card prooflens-card-interactive bg-light-surface/90 dark:bg-dark-surface-container/90 p-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <span className="w-11 h-11 rounded-md bg-light-partial-container dark:bg-dark-partial-container text-light-partial dark:text-dark-partial flex items-center justify-center">
                  <Lightbulb className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Live Job Matcher &amp; Projects
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Query open developer jobs from public job APIs matched to your GitHub stack, plus AI-tailored weekend
                  project blueprints with official docs.
                </p>
              </div>
              <div className="flex items-center gap-3 text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-lg">
                <GitBranch className="w-4 h-4" aria-hidden="true" />
                <span>1-click audit against live job postings</span>
              </div>
            </div>

            <div className="lg:col-span-7 prooflens-card prooflens-card-interactive bg-midnight-navy text-light-on-primary p-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <span className="w-11 h-11 rounded-md bg-royal-blue text-light-on-primary flex items-center justify-center">
                  <BriefcaseBusiness className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-headline text-headline-md text-light-on-primary">Dual Persona: Recruiter Quick-Screen</h3>
                <p className="font-body text-body-md text-soft-ice max-w-prose">
                  Switch seamlessly between Student Roadmap, Resume Truth Check, and Recruiter Scorecard—with clickable
                  GitHub repository links, interview prompts, and Markdown/JSON export.
                </p>
              </div>
              <div className="flex items-center gap-3 text-fresh-mint font-label text-label-lg">
                <Trophy className="w-4 h-4" aria-hidden="true" />
                <span>Screens campus readiness in under 15 seconds</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHO IS IT FOR + CLOSING CTA */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="prooflens-card prooflens-card-interactive bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-8 flex flex-col gap-4">
              <span className="w-11 h-11 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary flex items-center justify-center">
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                For Pre-Final &amp; Final-Year Students
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Identify missing architectural proof, spot unproven resume claims, and follow a concrete 48-hour plan
                before technical screening rounds.
              </p>
            </div>

            <div className="prooflens-card prooflens-card-interactive bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-8 flex flex-col gap-4">
              <span className="w-11 h-11 rounded-md bg-light-verified-container dark:bg-dark-verified-container text-light-verified dark:text-dark-verified flex items-center justify-center">
                <BriefcaseBusiness className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                For Campus Placement Cells &amp; Recruiters
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Screen candidate portfolios objectively with direct links to public repositories and targeted interview
                verification prompts.
              </p>
            </div>
          </div>

          <div className="prooflens-card bg-midnight-navy text-light-on-primary p-8 sm:p-12 text-center flex flex-col items-center gap-6">
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-primary max-w-2xl text-balance">
              Walk into your next placement round with verifiable proof.
            </h2>
            <p className="font-body text-body-lg text-soft-ice max-w-xl">
              Audit any public GitHub profile or discover live matching jobs in seconds.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('workspace')}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-7 py-3 rounded-md bg-royal-blue text-light-on-primary hover:bg-electric-blue transition-colors shadow-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Rocket className="w-5 h-5" aria-hidden="true" />
                <span className="font-label text-label-lg">Start Audit Studio</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-md bg-white/10 text-light-on-primary border border-white/20 hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="w-5 h-5" aria-hidden="true" />
                <span className="font-label text-label-lg">Open Job Matcher</span>
              </button>
            </div>
            <p className="font-body text-body-sm text-soft-ice/80 max-w-xl">
              Note: ProofLens provides technical readiness analysis based on public repositories and does not guarantee final placement outcomes.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
