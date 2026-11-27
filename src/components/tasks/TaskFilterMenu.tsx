import { useCallback, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { Segmented } from '../ui/Segmented';
import { useDismiss } from '../../hooks/useDismiss';

export type AssigneeFilter = 'all' | 'mine' | 'partner';

interface TaskFilterMenuProps {
  value: AssigneeFilter;
  onChange: (value: AssigneeFilter) => void;
  partnerName: string | null;
}

// O botão de filtros ao lado da busca: por enquanto, filtra por responsável.
export function TaskFilterMenu({ value, onChange, partnerName }: TaskFilterMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const options: Array<{ value: AssigneeFilter; label: string }> = [
    { value: 'all', label: 'Todas' },
    { value: 'mine', label: 'Minhas' },
  ];
  if (partnerName) options.push({ value: 'partner', label: `De ${partnerName}` });

  const active = value !== 'all';

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Filtros"
        className="relative flex h-[50px] w-[50px] items-center justify-center rounded-xl border border-stone-200 bg-white/60 text-stone-600 transition hover:text-stone-900 dark:border-stone-800 dark:bg-stone-900/50 dark:text-stone-300 dark:hover:text-white"
      >
        <SlidersHorizontal className="h-5 w-5" />
        {active && (
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-400" />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Filtros"
          className="animate-fade-in absolute right-0 top-full z-30 mt-2 w-72 rounded-2xl border border-stone-200 bg-white p-4 shadow-xl dark:border-stone-700 dark:bg-stone-900"
        >
          <p className="mb-2 text-xs font-semibold text-stone-600 dark:text-stone-300">
            Responsável
          </p>
          <Segmented
            ariaLabel="Filtrar por responsável"
            value={value}
            options={options}
            onChange={onChange}
          />
        </div>
      )}
    </div>
  );
}
