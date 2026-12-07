export function Box({ as = 'div', className = '', children, ...props }) {
  const Tag = as;
  return (
    <Tag
      className={`rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant shadow-sm ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
