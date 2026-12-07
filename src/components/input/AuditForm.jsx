import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CircleAlert,
  CircleCheck,
  ExternalLink,
  FileText,
  KeyRound,
  Loader2,
  Sparkles,
  Terminal,
  Trash2,
  Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { QUICK_TEST_HANDLES } from '../../data/presets.js';
import {
  extractResumeClaimedSkills,
  readResumeFile,
  validateResumeDocument,
} from '../../utils/resumeParser.js';
import { AvatarWithFallback } from '../layout/AvatarWithFallback.jsx';
import { AuditProgress } from '../progress/AuditProgress.jsx';
import { GitHubIcon } from '../ui/GitHubIcon.jsx';

export function AuditForm({
  username,
  onUsernameChange,
  jobDescription,
  onJobDescriptionChange,
  resumeText,
  onResumeTextChange,
  githubToken,
  onGithubTokenChange,
  usernameError,
  jdError,
  submitError,
  isScanning,
  scanStep,
  isLookingUp,
  profilePreview,
  isUsernameValid,
  onSubmit,
}) {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [tokenOpen, setTokenOpen] = useState(false);
  const [resumeFileName, setResumeFileName] = useState('');
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [showRawText, setShowRawText] = useState(false);

  const resumeCheck = useMemo(
    () => (resumeText ? validateResumeDocument(resumeText) : null),
    [resumeText]
  );

  const detectedResumeSkills = useMemo(() => {
    if (!resumeText) return [];
    return extractResumeClaimedSkills(resumeText);
  }, [resumeText]);

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeFileName(file.name);
    setIsParsingPdf(true);
    const extracted = await readResumeFile(file);
    onResumeTextChange?.(extracted);
    setIsParsingPdf(false);
  };

  return (
    <section
      aria-labelledby="audit-form-heading"
      className="lg:col-span-7 prooflens-card bg-light-surface-container-lowest/92 dark:bg-dark-surface-container/92 backdrop-blur-md p-6 sm:p-8 flex flex-col gap-6"
    >
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h2
            id="audit-form-heading"
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
          >
            Start Your Skill Audit
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Inspects real public GitHub manifests (`package.json`, `requirements.txt`, `pom.xml`) &amp; file trees.
          </p>
        </div>
        <span className="w-11 h-11 rounded-md bg-light-coral-container dark:bg-dark-coral-container text-light-coral dark:text-dark-coral flex items-center justify-center shrink-0">
          <Terminal className="w-5 h-5" aria-hidden="true" />
        </span>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
        {/* GitHub Username */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="github-username"
              className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Public GitHub Username or URL
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_TEST_HANDLES.map((item) => (
                <button
                  key={item.handle}
                  type="button"
                  onClick={() => onUsernameChange(item.handle)}
                  className={`font-mono text-mono-sm px-2.5 py-0.5 rounded-sm border transition-colors cursor-pointer ${
                    username.trim().toLowerCase() === item.handle.toLowerCase()
                      ? 'bg-light-primary/12 dark:bg-dark-primary/18 border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                      : 'bg-light-surface dark:bg-dark-surface-container-high border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-primary'
                  }`}
                >
                  @{item.handle}
                </button>
              ))}
            </div>
          </div>

          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="absolute left-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center gap-1.5 pointer-events-none"
            >
              <GitHubIcon className="w-4 h-4" />
              <span className="font-mono text-mono-md">@</span>
            </span>
            <input
              id="github-username"
              name="githubUsername"
              type="text"
              value={username}
              onChange={(e) => onUsernameChange(e.target.value)}
              placeholder="tiangolo or https://github.com/username"
              autoComplete="username"
              aria-describedby="username-hint username-error"
              className="w-full min-h-[50px] pl-14 pr-10 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change"
            />
            {isLookingUp ? (
              <Loader2
                className="w-5 h-5 text-light-primary dark:text-dark-primary animate-spin absolute right-3.5"
                aria-hidden="true"
              />
            ) : isUsernameValid && profilePreview ? (
              <CircleCheck
                className="w-5 h-5 text-light-verified dark:text-dark-verified absolute right-3.5"
                aria-hidden="true"
              />
            ) : null}
          </div>

          {usernameError && (
            <p id="username-error" role="alert" className="font-body text-body-sm text-light-error dark:text-dark-error">
              {usernameError}
            </p>
          )}

          <p id="username-hint" className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Live public GitHub crawl (no login required). Default handle: <span className="font-mono">@tiangolo</span>.
          </p>

          {isUsernameValid && profilePreview && (
            <div className="mt-1 p-3.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <AvatarWithFallback
                  src={profilePreview.avatarUrl}
                  alt={`${profilePreview.name} avatar preview`}
                  name={profilePreview.name}
                  className="w-11 h-11"
                />
                <div className="min-w-0">
                  <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
                    {profilePreview.name}
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    @{profilePreview.username} · {profilePreview.publicRepos} public repos
                  </p>
                </div>
              </div>
              <a
                href={profilePreview.profileUrl || `https://github.com/${profilePreview.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-verified-container dark:bg-dark-verified-container text-light-on-verified-container dark:text-dark-on-verified-container font-label text-label-md hover:underline shrink-0"
              >
                <span>View GitHub</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>

        {/* Target Job Description */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="job-description"
              className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Target Job Description
            </label>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {jobDescription.length} / 8000
            </span>
          </div>
          <textarea
            id="job-description"
            name="jobDescription"
            rows={7}
            maxLength={8000}
            value={jobDescription}
            onChange={(e) => onJobDescriptionChange(e.target.value)}
            placeholder="Paste the full job description here—including required languages, frameworks, databases, testing tools, and deployment skills—or click a 1-click preset on the right."
            aria-describedby="jd-error"
            className="w-full p-4 rounded-md bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change resize-y"
          />
          {jdError && (
            <p id="jd-error" role="alert" className="font-body text-body-sm text-light-error dark:text-dark-error">
              {jdError}
            </p>
          )}
        </div>

        {/* Optional Resume Upload / Structured Summary */}
        <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface/65 dark:bg-dark-surface-container-high/55">
          <button
            type="button"
            onClick={() => setResumeOpen((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 text-light-violet dark:text-dark-violet shrink-0" aria-hidden="true" />
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Optional: Upload Resume (.pdf / .txt) for Truth Check
              </span>
            </div>
            {resumeOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
          </button>

          {resumeOpen && (
            <div className="px-4 pb-4 pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md cursor-pointer hover:border-light-primary">
                  {isParsingPdf ? (
                    <Loader2 className="w-4 h-4 animate-spin text-light-primary" aria-hidden="true" />
                  ) : (
                    <Upload className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                  )}
                  <span>{isParsingPdf ? 'Extracting structured text...' : 'Upload .pdf / .txt / .md'}</span>
                  <input
                    type="file"
                    accept=".txt,.md,.pdf"
                    onChange={handleResumeUpload}
                    className="sr-only"
                  />
                </label>

                {resumeText && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowRawText((v) => !v)}
                      className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                    >
                      {showRawText ? 'Hide Extracted Text' : 'View / Edit Text'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResumeTextChange?.('');
                        setResumeFileName('');
                      }}
                      className="inline-flex items-center gap-1 font-label text-label-sm text-light-missing dark:text-dark-missing hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {resumeCheck && !resumeCheck.isLikelyResume && (
                <div className="p-3 rounded-md bg-light-partial-container/80 dark:bg-dark-partial-container/50 text-light-on-partial-container dark:text-dark-on-partial-container font-body text-body-sm flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{resumeCheck.reason}</span>
                </div>
              )}

              {resumeText && (
                <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3.5 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-label text-label-md text-light-verified dark:text-dark-verified">
                      {resumeFileName ? `Parsed "${resumeFileName}"` : 'Resume Text Ready'} · {detectedResumeSkills.length} technical skills detected
                    </span>
                  </div>
                  {detectedResumeSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {detectedResumeSkills.map((sk) => (
                        <span
                          key={sk.id}
                          className="font-mono text-mono-sm px-2 py-0.5 rounded-full bg-light-violet-container dark:bg-dark-violet-container text-light-violet dark:text-dark-violet"
                        >
                          {sk.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {(!resumeText || showRawText) && (
                <textarea
                  rows={5}
                  value={resumeText}
                  onChange={(e) => onResumeTextChange?.(e.target.value)}
                  placeholder="Or paste your resume skills & project bullets here..."
                  className="w-full p-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm"
                />
              )}
            </div>
          )}
        </div>

        {/* Optional Session-Only GitHub Read Token (Private Repos) */}
        <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface/65 dark:bg-dark-surface-container-high/55">
          <button
            type="button"
            onClick={() => setTokenOpen((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <KeyRound className="w-4 h-4 text-light-tertiary dark:text-dark-tertiary shrink-0" aria-hidden="true" />
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Optional: Include Private Repos (Session-Only Read Token)
              </span>
            </div>
            {tokenOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
          </button>

          {tokenOpen && (
            <div className="px-4 pb-4 pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-2">
              <input
                type="password"
                value={githubToken || ''}
                onChange={(e) => onGithubTokenChange?.(e.target.value)}
                placeholder="ghp_... (read-only repo scope; kept in memory only)"
                autoComplete="off"
                className="w-full min-h-[42px] px-3 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
              />
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Never saved to browser storage or server logs. Leave empty to audit public repositories.
              </p>
            </div>
          )}
        </div>

        {isScanning && <AuditProgress scanStep={scanStep} />}

        {submitError && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-light-missing-container dark:bg-dark-missing-container text-light-on-missing-container dark:text-dark-on-missing-container font-body text-body-sm flex items-start gap-2.5"
          >
            <CircleAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Submit Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <button
            type="submit"
            disabled={isScanning}
            className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-md hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-all duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span className="font-label text-label-lg">Auditing Repositories...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-lg">Run Proof-of-Work Audit</span>
              </>
            )}
          </button>

          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Generates React Flow 48h Graph + Scorecard
          </span>
        </div>
      </form>
    </section>
  );
}
