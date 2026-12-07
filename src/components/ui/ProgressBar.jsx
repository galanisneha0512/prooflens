export function ProgressBar({ segments = [], value = 0, className = '' }) {
  if (segments.length > 0) {
    return (
      <div className={`w-full h-3 rounded-full overflow-hidden flex bg-light-surface-container dark:bg-dark-surface-container-high ${className}`}>
        {segments.map((seg) => (
          <div
            key={seg.name}
            style={{ width: `${seg.percentage}%` }}
            className={`${seg.colorClass} transition-all duration-progress-fill ease-progress-fill`}
            title={`${seg.name} ${seg.percentage}%`}
          />
        ))}
      </div>
    );
  }

  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={`w-full h-2.5 rounded-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container-high ${className}`}>
      <div
        style={{ width: `${clamped}%` }}
        className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-progress-fill ease-progress-fill"
      />
    </div>
  );
}
