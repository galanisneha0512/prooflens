import { Download, History, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { validateGitHubUsername } from '../../utils/validators.js';
import { GitHubIcon } from '../ui/GitHubIcon.jsx';

export function SignInModal({
  isOpen,
  onClose,
  signedInHandle,
  onSignIn,
  onSignOut,
  savedAudits,
  onSelectAudit,
  onDeleteAudit,
  onImportBackup,
}) {
  const [handleInput, setHandleInput] = useState(signedInHandle || '');
  const [error, setError] = useState('');
  const [backupNotice, setBackupNotice] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const check = validateGitHubUsername(handleInput);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    setError('');
    onSignIn(check.value);
    onClose();
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(savedAudits, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prooflens-history-backup.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setBackupNotice('Exported IndexedDB audit backup.');
    setTimeout(() => setBackupNotice(''), 2500);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length > 0) {
        onImportBackup?.(parsed);
        setBackupNotice(`Restored ${parsed.length} audits.`);
      } else {
        setBackupNotice('Invalid backup JSON file.');
      }
    } catch {
      setBackupNotice('Could not read JSON backup file.');
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-5 sm:p-6 flex flex-col gap-5 max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <h2 id="account-modal-title" className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              GitHub Profile &amp; Audit History
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Stored locally in IndexedDB with portable JSON backup &amp; restore.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label htmlFor="signin-handle" className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
            Default GitHub Handle
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1 flex items-center">
              <span aria-hidden="true" className="absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center gap-1 pointer-events-none">
                <GitHubIcon className="w-4 h-4" />
                <span className="font-mono text-mono-md">@</span>
              </span>
              <input
                id="signin-handle"
                type="text"
                value={handleInput}
                onChange={(e) => {
                  setHandleInput(e.target.value);
                  setError('');
                }}
                placeholder="tiangolo"
                className="w-full min-h-[44px] pl-12 pr-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Save Handle
            </button>
          </div>
          {error && <p className="font-body text-body-sm text-light-error dark:text-dark-error">{error}</p>}
          {signedInHandle && (
            <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>
                Active handle: <strong className="font-mono text-light-primary dark:text-dark-primary">@{signedInHandle}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  setHandleInput('');
                }}
                className="font-label text-label-md text-light-missing dark:text-dark-missing hover:underline cursor-pointer"
              >
                Reset to default
              </button>
            </div>
          )}
        </form>

        <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Audit History ({savedAudits.length})
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Backup</span>
              </button>
              <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary cursor-pointer">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restore</span>
                <input type="file" accept=".json" onChange={handleImportFile} className="sr-only" />
              </label>
            </div>
          </div>

          {backupNotice && (
            <p className="font-body text-body-sm text-light-verified dark:text-dark-verified">{backupNotice}</p>
          )}

          <div className="flex flex-col gap-2">
            {savedAudits.map((audit) => (
              <div
                key={audit.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectAudit(audit);
                    onClose();
                  }}
                  className="flex-1 text-left cursor-pointer"
                >
                  <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                    {audit.targetRole}
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    @{audit.username} · Score {audit.baseScore}/100 · {audit.auditedAt}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteAudit(audit.id)}
                  aria-label={`Delete audit for ${audit.targetRole}`}
                  className="p-2 rounded-md text-light-on-surface-variant hover:text-light-missing dark:text-dark-on-surface-variant dark:hover:text-dark-missing cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
