import { Check, Copy, Download, FileJson, Share2 } from 'lucide-react';
import { useState } from 'react';
import { formatReportMarkdown } from '../../core/reportBuilder.js';
import { createShareableReportUrl } from '../../utils/shareLink.js';

export function ExportMenu({ report, liveScore, projectedScore }) {
  const [statusMsg, setStatusMsg] = useState('');

  const flashStatus = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 2400);
  };

  const handleDownloadMarkdown = () => {
    const md = formatReportMarkdown(report, liveScore, projectedScore);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prooflens-${report.username}-report.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flashStatus('md');
  };

  const handleDownloadJson = () => {
    const payload = JSON.stringify({ ...report, liveScore, projectedScore }, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prooflens-${report.username}-audit.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flashStatus('json');
  };

  const handleCopyMarkdown = async () => {
    const md = formatReportMarkdown(report, liveScore, projectedScore);
    try {
      await navigator.clipboard.writeText(md);
      flashStatus('copied');
    } catch {
      flashStatus('');
    }
  };

  const handleShareLink = async () => {
    try {
      const shareUrl = await createShareableReportUrl({ ...report, baseScore: liveScore });
      await navigator.clipboard.writeText(shareUrl);
      flashStatus('shared');
    } catch {
      flashStatus('');
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleShareLink}
        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-md bg-light-verified-container/85 dark:bg-dark-verified-container/80 text-light-on-verified-container dark:text-dark-on-verified-container border border-light-verified/30 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
      >
        {statusMsg === 'shared' ? (
          <Check className="w-4 h-4 text-light-verified dark:text-dark-verified" aria-hidden="true" />
        ) : (
          <Share2 className="w-4 h-4" aria-hidden="true" />
        )}
        <span className="font-label text-label-md">
          {statusMsg === 'shared' ? 'Link Copied!' : 'Share Link'}
        </span>
      </button>

      <button
        type="button"
        onClick={handleDownloadMarkdown}
        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {statusMsg === 'md' ? (
          <Check className="w-4 h-4 text-light-verified dark:text-dark-verified" aria-hidden="true" />
        ) : (
          <Download className="w-4 h-4" aria-hidden="true" />
        )}
        <span className="font-label text-label-md">
          {statusMsg === 'md' ? 'Exported .md' : 'Export .md'}
        </span>
      </button>

      <button
        type="button"
        onClick={handleDownloadJson}
        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {statusMsg === 'json' ? (
          <Check className="w-4 h-4 text-light-verified dark:text-dark-verified" aria-hidden="true" />
        ) : (
          <FileJson className="w-4 h-4" aria-hidden="true" />
        )}
        <span className="font-label text-label-md">
          {statusMsg === 'json' ? 'Exported .json' : 'Export .json'}
        </span>
      </button>

      <button
        type="button"
        onClick={handleCopyMarkdown}
        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {statusMsg === 'copied' ? (
          <Check className="w-4 h-4 text-light-verified dark:text-dark-verified" aria-hidden="true" />
        ) : (
          <Copy className="w-4 h-4" aria-hidden="true" />
        )}
        <span className="font-label text-label-md">
          {statusMsg === 'copied' ? 'Copied MD' : 'Copy MD'}
        </span>
      </button>
    </div>
  );
}
