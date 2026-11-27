interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string> {
  value: T;
  options: ReadonlyArray<SegmentedOption<T>>;
  onChange: (value: T) => void;
  ariaLabel: string;
}

// Seletor em "pílulas" (ex.: Todas / Pendentes / Concluídas).
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex max-w-full overflow-x-auto rounded-xl border border-stone-200 bg-white/60 p-1 dark:border-stone-800 dark:bg-stone-900/50"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition ${
              active
                ? 'bg-stone-100 text-stone-900 shadow-sm dark:bg-stone-800 dark:text-white'
                : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
