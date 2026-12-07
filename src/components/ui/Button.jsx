export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container',
    secondary:
      'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high',
    ghost:
      'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container-high/70',
  };

  const sizes = {
    sm: 'min-h-[38px] px-3.5 py-1.5 text-label-md',
    md: 'min-h-[44px] px-5 py-2.5 text-label-lg',
    lg: 'min-h-[48px] px-6 py-3 text-label-lg',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-label transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
