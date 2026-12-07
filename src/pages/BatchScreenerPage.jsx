import {
  ArrowUpRight,
  Download,
  ExternalLink,
  FileJson,
  Loader2,
  Play,
  Printer,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ROLE_TEMPLATES } from '../data/presets.js';
import { runProofAudit } from '../services/auditClient.js';
import { loadBatchFromStorage, saveBatchToStorage } from '../utils/storage.js';
import { normalizeGitHubUsername } from '../utils/validators.js';

export function BatchScreenerPage({ onOpenReport }) {
  const [handlesInput, setHandlesInput] = useState('tiangolo\nkamranahmedse\nbradtraversy');
  const [jobDescription, setJobDescription] = useState(ROLE_TEMPLATES[2].jobDescription);
  const [isScreening, setIsScreening] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [results, setResults] = useState([]);
  const [screenedAt, setScreenedAt] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      const saved = await loadBatchFromStorage();
      if (!mounted || !saved) return;
      if (saved.handlesInput) setHandlesInput(saved.handlesInput);
      if (saved.jobDescription) setJobDescription(saved.jobDescription);
      if (Array.isArray(saved.results)) setResults(saved.results);
      if (saved.screenedAt) setScreenedAt(saved.screenedAt);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persistBatch = (nextResults, nextTime) => {
    saveBatchToStorage({
      handlesInput,
      jobDescription,
      results: nextResults,
      screenedAt: nextTime,
    });
  };

  const parseHandles = (raw) => {
    const tokens = raw
      .split(/[\n,;]+/)
      .map((t) => normalizeGitHubUsername(t))
      .filter((t) => /^[a-zA-Z0-9-]{1,39}$/.test(t));
    return Array.from(new Set(tokens)).slice(0, 12);
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const found = parseHandles(text);
    if (found.length > 0) {
      setHandlesInput(found.join('\n'));
      setError('');
    } else {
      setError('No valid GitHub handles found in uploaded CSV/text file.');
    }
  };

  const handleRunBatch = async (e) => {
    e.preventDefault();
    const handles = parseHandles(handlesInput);
    if (handles.length === 0) {
      setError('Enter at least 1 valid GitHub username (one per line or comma-separated).');
      return;
    }
    if (jobDescription.trim().length < 20) {
      setError('Paste a target Job Description (at least 20 characters).');
      return;
    }

    setError('');
    setIsScreening(true);
    const completed = [];
    const timestamp = new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    for (let i = 0; i < handles.length; i += 1) {
      const handle = handles[i];
      setProgressText(`Screening ${i + 1} of ${handles.length}: @${handle}...`);
      const res = await runProofAudit(handle, jobDescription);
      if (res.report) {
        const verifiedCount = res.report.skills.filter((s) => s.status === 'verified').length;
        const partialCount = res.report.skills.filter((s) => s.status === 'partial').length;
        const missingCount = res.report.skills.filter((s) => s.status === 'missing').length;
        completed.push({
          username: res.report.username,
          candidateName: res.report.candidateName,
          githubUrl: res.report.githubUrl,
          score: res.report.baseScore,
          readinessLabel: res.report.readinessLabel,
          verifiedCount,
          partialCount,
          missingCount,
          reposScanned: res.report.reposScanned,
          report: res.report,
        });
      } else {
        completed.push({
          username: handle,
          candidateName: handle,
          githubUrl: `https://github.com/${handle}`,
          score: 0,
          readinessLabel: 'Scan Failed',
          verifiedCount: 0,
          partialCount: 0,
          missingCount: 0,
          reposScanned: 0,
          error: res.error,
        });
      }
      const sorted = [...completed].sort((a, b) => b.score - a.score);
      setResults(sorted);
      setScreenedAt(timestamp);
      persistBatch(sorted, timestamp);
    }

    setIsScreening(false);
    setProgressText('');
  };

  const handleExportCsv = () => {
    if (results.length === 0) return;
    const header = 'Rank,Candidate,GitHub,Score,Readiness,Verified,Partial,Missing,ReposScanned';
    const rows = results.map((r, idx) =>
      [
        idx + 1,
        `"${(r.candidateName || r.username).replace(/"/g, '""')}"`,
        `@${r.username}`,
        r.score,
        `"${r.readinessLabel}"`,
        r.verifiedCount,
        r.partialCount,
        r.missingCount,
        r.reposScanned,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prooflens-batch-shortlist.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    if (results.length === 0) return;
    const payload = {
      screenedAt,
      targetJobDescription: jobDescription,
      shortlist: results.map((r, idx) => ({
        rank: idx + 1,
        username: r.username,
        candidateName: r.candidateName,
        githubUrl: r.githubUrl,
        score: r.score,
        readinessLabel: r.readinessLabel,
        verifiedCount: r.verifiedCount,
        partialCount: r.partialCount,
        missingCount: r.missingCount,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prooflens-batch-shortlist.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleClearResults = () => {
    setResults([]);
    setScreenedAt('');
    saveBatchToStorage(null);
  };

  return (
    <main className="relative z-10 flex-1 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        <div className="animate-fade-up no-print">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-light-violet-container dark:bg-dark-violet-container mb-3">
            <Users className="w-4 h-4 text-light-violet dark:text-dark-violet" aria-hidden="true" />
            <span className="font-label text-label-md text-light-violet dark:text-dark-violet">
              CAMPUS PLACEMENT CELL · BATCH SCREENER
            </span>
          </div>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface dark:text-dark-on-surface">
            Screen Student Cohorts Against One JD
          </h1>
          <p className="mt-2 font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            Upload a CSV roster or paste multiple student GitHub handles (up to 12 per batch). Results persist automatically across reloads and export cleanly to CSV, JSON, or PDF.
          </p>
        </div>

        <form
          onSubmit={handleRunBatch}
          className="no-print prooflens-card bg-light-surface-container-lowest/92 dark:bg-dark-surface-container/92 backdrop-blur-md p-6 sm:p-8 flex flex-col gap-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="batch-handles" className="font-label text-label-lg">
                  Student GitHub Usernames
                </label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm cursor-pointer hover:border-light-primary">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Import CSV/TXT</span>
                  <input type="file" accept=".csv,.txt" onChange={handleCsvUpload} className="sr-only" />
                </label>
              </div>
              <textarea
                id="batch-handles"
                rows={7}
                value={handlesInput}
                onChange={(e) => setHandlesInput(e.target.value)}
                placeholder="One handle per line or comma-separated..."
                className="w-full p-3.5 rounded-md bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="lg:col-span-7 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="batch-jd" className="font-label text-label-lg">
                  Target Role Job Description
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ROLE_TEMPLATES.slice(0, 3).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setJobDescription(tpl.jobDescription)}
                      className="font-label text-label-sm px-2.5 py-1 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary cursor-pointer"
                    >
                      {tpl.title}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                id="batch-jd"
                rows={7}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="w-full p-3.5 rounded-md bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm focus:border-light-primary focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="font-body text-body-sm text-light-error dark:text-dark-error">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="submit"
              disabled={isScreening}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-md hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-70"
            >
              {isScreening ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span className="font-label text-label-lg">{progressText || 'Screening batch...'}</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-label-lg">Run Batch Screening</span>
                </>
              )}
            </button>

            {results.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-high font-label text-label-md hover:border-light-primary cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-high font-label text-label-md hover:border-light-primary cursor-pointer"
                >
                  <FileJson className="w-4 h-4" aria-hidden="true" />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-high font-label text-label-md hover:border-light-primary cursor-pointer"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearResults}
                  aria-label="Clear saved batch results"
                  className="inline-flex items-center gap-1 min-h-[42px] px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-missing dark:text-dark-missing hover:border-light-missing cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-label-md">Clear</span>
                </button>
              </div>
            )}
          </div>
        </form>

        {results.length > 0 && (
          <section className="flex flex-col gap-4 animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md">
                ProofLens Cohort Shortlist ({results.length} candidates)
              </h2>
              {screenedAt && (
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Saved · Screened {screenedAt}
                </span>
              )}
            </div>

            {/* Mobile Cards */}
            <div className="flex flex-col gap-3 md:hidden">
              {results.map((item, idx) => (
                <article
                  key={item.username}
                  className="prooflens-card bg-light-surface-container-lowest/92 dark:bg-dark-surface-container/92 p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                        #{idx + 1} · {item.readinessLabel}
                      </span>
                      <h3 className="font-headline text-title-md">{item.candidateName}</h3>
                      <a
                        href={item.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant hover:underline"
                      >
                        @{item.username} <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <span className="font-headline text-headline-sm text-light-primary dark:text-dark-primary tabular-nums">
                      {item.score}/100
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/60">
                    <span className="font-mono text-mono-sm">
                      V:{item.verifiedCount} · P:{item.partialCount} · M:{item.missingCount}
                    </span>
                    {item.report && (
                      <button
                        type="button"
                        onClick={() => onOpenReport(item.report)}
                        className="no-print inline-flex items-center gap-1 font-label text-label-md text-light-primary dark:text-dark-primary cursor-pointer"
                      >
                        <span>Full Report</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop / Print Table */}
            <div className="hidden md:block prooflens-card bg-light-surface-container-lowest/92 dark:bg-dark-surface-container/92 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high">
                      <th className="py-3 px-4 font-label text-label-md">Rank</th>
                      <th className="py-3 px-4 font-label text-label-md">Candidate</th>
                      <th className="py-3 px-4 font-label text-label-md">Proof Score</th>
                      <th className="py-3 px-4 font-label text-label-md">Readiness</th>
                      <th className="py-3 px-4 font-label text-label-md">Verified / Partial / Missing</th>
                      <th className="py-3 px-4 font-label text-label-md no-print">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                    {results.map((item, idx) => (
                      <tr key={item.username} className="hover:bg-light-surface-container-low/50">
                        <td className="py-3.5 px-4 font-mono text-mono-md font-semibold">#{idx + 1}</td>
                        <td className="py-3.5 px-4">
                          <div className="font-title text-title-sm">{item.candidateName}</div>
                          <a
                            href={item.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-primary dark:text-dark-primary hover:underline"
                          >
                            @{item.username} <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                        <td className="py-3.5 px-4 font-headline text-title-md tabular-nums">
                          {item.score}/100
                        </td>
                        <td className="py-3.5 px-4 font-label text-label-md">{item.readinessLabel}</td>
                        <td className="py-3.5 px-4 font-mono text-mono-sm tabular-nums">
                          {item.verifiedCount} verified · {item.partialCount} partial · {item.missingCount} missing
                        </td>
                        <td className="py-3.5 px-4 no-print">
                          {item.report ? (
                            <button
                              type="button"
                              onClick={() => onOpenReport(item.report)}
                              className="inline-flex items-center gap-1 font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                            >
                              <span>Inspect Report</span>
                              <ArrowUpRight className="w-4 h-4" />
                            </button>
                          ) : (
                            <span className="font-body text-body-sm text-light-missing">{item.error || 'Error'}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
