import {
  BriefcaseBusiness,
  Compass,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { GitHubIcon } from '../components/ui/GitHubIcon.jsx';
import { DEFAULT_GITHUB_USERNAME } from '../data/offlineAudit.js';
import { discoverLiveJobs } from '../services/jobSearchClient.js';
import { normalizeGitHubUsername } from '../utils/validators.js';

export function JobMatcherPage({ initialUsername = DEFAULT_GITHUB_USERNAME, onAuditWithJob }) {
  const [username, setUsername] = useState(initialUsername || DEFAULT_GITHUB_USERNAME);
  const [bioText, setBioText] = useState('');
  const [country, setCountry] = useState('any');
  const [level, setLevel] = useState('any');
  const [track, setTrack] = useState('all');
  const [remoteOnly, setRemoteOnly] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);

  const handleDiscover = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const clean = normalizeGitHubUsername(username);
    const data = await discoverLiveJobs({
      username: clean,
      bioText,
      country,
      level,
      track,
      remoteOnly,
    });
    setResults(data);
    setIsLoading(false);
  };

  const countryLabel =
    country === 'india'
      ? 'India'
      : country === 'usa'
        ? 'United States'
        : country === 'europe'
          ? 'Europe'
          : '';

  return (
    <main className="relative z-10 flex-1 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        <div className="animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant mb-3">
            <Compass className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
            <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
              LIVE PUBLIC JOB BOARD MATCHER
            </span>
          </div>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface dark:text-dark-on-surface">
            Discover Roles Matching Your Stack
          </h1>
          <p className="mt-2 font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            Filter open developer roles by country, experience level, domain track, and remote preference via live public APIs—then audit your GitHub against any job in 1 click.
          </p>
        </div>

        {/* Search & Criteria Form */}
        <form
          onSubmit={handleDiscover}
          className="prooflens-card bg-light-surface-container-lowest/92 dark:bg-dark-surface-container/92 backdrop-blur-md p-6 sm:p-8 flex flex-col gap-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-5 flex flex-col gap-2">
              <label htmlFor="job-gh-user" className="font-label text-label-lg">
                GitHub Username
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-light-on-surface-variant flex items-center gap-1.5 pointer-events-none">
                  <GitHubIcon className="w-4 h-4" />
                  <span className="font-mono text-mono-md">@</span>
                </span>
                <input
                  id="job-gh-user"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="tiangolo"
                  className="w-full min-h-[48px] pl-14 pr-4 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md focus:border-light-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-7 flex flex-col gap-2">
              <label htmlFor="job-bio-text" className="font-label text-label-lg">
                Optional LinkedIn Summary / Domain Keywords
              </label>
              <input
                id="job-bio-text"
                type="text"
                value={bioText}
                onChange={(e) => setBioText(e.target.value)}
                placeholder="e.g. React, TypeScript, FastAPI, Docker, Internship..."
                className="w-full min-h-[48px] px-4 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Criteria Filters Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="job-country" className="font-label text-label-md flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span>Country / Region</span>
              </label>
              <select
                id="job-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm"
              >
                <option value="any">Any Country / Global</option>
                <option value="india">India / APAC</option>
                <option value="usa">United States / Americas</option>
                <option value="europe">Europe / UK</option>
                <option value="worldwide">Worldwide Remote</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="job-level" className="font-label text-label-md">
                Experience Level
              </label>
              <select
                id="job-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm"
              >
                <option value="any">Any Level</option>
                <option value="intern">Internship / Entry-Level</option>
                <option value="junior">Junior (0–2 yrs)</option>
                <option value="mid">Mid-Senior</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="job-track" className="font-label text-label-md">
                Role Track
              </label>
              <select
                id="job-track"
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm"
              >
                <option value="all">Auto-Detect from GitHub</option>
                <option value="full stack">Full-Stack Engineer</option>
                <option value="python backend">Python / Backend</option>
                <option value="react frontend">React / Frontend</option>
                <option value="devops">Cloud &amp; DevOps</option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remoteOnly}
                  onChange={(e) => setRemoteOnly(e.target.checked)}
                  className="w-4 h-4 rounded text-light-primary cursor-pointer"
                />
                <span className="font-label text-label-md">Remote Only</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-md hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span className="font-label text-label-lg">Searching Live Job APIs...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-label-lg">Find Matching Live Jobs</span>
                </>
              )}
            </button>

            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Uses official public job APIs (Remotive &amp; Arbeitnow).
            </span>
          </div>
        </form>

        {/* Results */}
        {results && (
          <section className="flex flex-col gap-6 animate-fade-up">
            <div className="prooflens-card bg-light-surface-container-low/90 dark:bg-dark-surface-container/90 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-headline text-title-md">
                    Query: &ldquo;{results.searchTerm}&rdquo;{countryLabel ? ` · ${countryLabel}` : ''}
                  </span>
                  <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-verified-container dark:bg-dark-verified-container text-light-on-verified-container dark:text-dark-on-verified-container">
                    {results.isLiveFeed ? 'Live Job API Connected' : 'Offline Curated Feed'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {results.inferredSkills.map((sk) => (
                    <span
                      key={sk}
                      className="font-mono text-mono-sm px-2.5 py-0.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(results.searchTerm)}${countryLabel ? `&location=${encodeURIComponent(countryLabel)}` : ''}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:border-light-primary"
                >
                  <span>LinkedIn Jobs</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a
                  href={`https://internshala.com/internships/keywords-${encodeURIComponent(results.searchTerm.replace(/\s+/g, '-'))}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:border-light-primary"
                >
                  <span>Internshala</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.jobs.map((job) => (
                <article
                  key={job.id}
                  className="prooflens-card prooflens-card-interactive bg-light-surface-container-lowest/92 dark:bg-dark-surface-container/92 p-6 flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary">
                        {job.source}
                      </span>
                      <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-verified-container dark:bg-dark-verified-container text-light-on-verified-container dark:text-dark-on-verified-container tabular-nums">
                        {job.matchScore}% Stack Fit
                      </span>
                    </div>

                    <div>
                      <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface leading-snug">
                        {job.title}
                      </h2>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 flex flex-wrap items-center gap-2">
                        <BriefcaseBusiness className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{job.company}</span>
                        <span>·</span>
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{job.location}</span>
                      </p>
                    </div>

                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-3">
                      {job.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {job.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-mono-sm px-2 py-0.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container-high"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface-variant hover:text-light-primary"
                    >
                      <span>View Posting</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => onAuditWithJob(normalizeGitHubUsername(username) || DEFAULT_GITHUB_USERNAME, job.description)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Audit vs. This Job</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
