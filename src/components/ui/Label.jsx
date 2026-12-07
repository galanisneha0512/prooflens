import { CircleAlert, CircleCheck, CircleX } from 'lucide-react';

export function Label({ status, children, className = '' }) {
  if (status === 'verified') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-verified-container dark:bg-dark-verified-container text-light-on-verified-container dark:text-dark-on-verified-container font-label text-label-md shrink-0 ${className}`}
      >
        <CircleCheck className="w-3.5 h-3.5 text-light-verified dark:text-dark-verified" aria-hidden="true" />
        <span>{children || 'Verified'}</span>
      </span>
    );
  }

  if (status === 'partial') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-partial-container dark:bg-dark-partial-container text-light-on-partial-container dark:text-dark-on-partial-container font-label text-label-md shrink-0 ${className}`}
      >
        <CircleAlert className="w-3.5 h-3.5 text-light-partial dark:text-dark-partial" aria-hidden="true" />
        <span>{children || 'Partial'}</span>
      </span>
    );
  }

  if (status === 'missing') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-missing-container dark:bg-dark-missing-container text-light-on-missing-container dark:text-dark-on-missing-container font-label text-label-md shrink-0 ${className}`}
      >
        <CircleX className="w-3.5 h-3.5 text-light-missing dark:text-dark-missing" aria-hidden="true" />
        <span>{children || 'Missing'}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md shrink-0 ${className}`}
    >
      {children}
    </span>
  );
}
