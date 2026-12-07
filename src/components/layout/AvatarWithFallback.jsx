import { useState } from 'react';

export function AvatarWithFallback({ src, alt, name, className = 'w-11 h-11' }) {
  const [hasError, setHasError] = useState(false);

  const initials = (name || 'PL')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  if (!src || hasError) {
    return (
      <div
        aria-label={alt}
        className={`${className} rounded-full bg-light-primary/15 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center font-headline text-title-sm shrink-0`}
      >
        {initials || 'PL'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className={`${className} rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0 bg-light-surface-container`}
    />
  );
}
