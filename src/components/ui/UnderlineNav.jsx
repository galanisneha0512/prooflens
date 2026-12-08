export function UnderlineNav({ items = [], activeId, onChange, ariaLabel = 'Navigation tabs' }) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap sm:flex-nowrap sm:inline-flex items-center p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant gap-1 w-full sm:w-auto"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isSelected = activeId === item.id;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isSelected}
            onClick={() => onChange(item.id)}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[40px] px-3 sm:px-4 py-2 rounded-sm whitespace-nowrap transition-colors cursor-pointer ${
              isSelected
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-primary dark:text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
            <span className="font-label text-label-md sm:text-label-lg">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
