import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-stone-300 bg-white/50 px-6 py-12 text-center dark:border-stone-700 dark:bg-stone-900/30">
      <div className="relative mb-5">
        <span
          className="absolute -inset-2 rounded-full bg-rose-100/70 dark:bg-rose-500/10"
          aria-hidden="true"
        />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
          <Icon className="h-6 w-6" />
        </span>
      </div>
      <h2 className="font-serif text-lg font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-stone-500 dark:text-stone-400">{description}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}