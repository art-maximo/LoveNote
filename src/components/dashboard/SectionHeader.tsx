import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  // Para onde leva o link à direita (sem isso, o link não aparece)
  to?: string;
  linkLabel?: string;
}

// Título serifado de seção, com subtítulo e o link "Ver todas >".
export function SectionHeader({ title, subtitle, to, linkLabel = 'Ver todas' }: SectionHeaderProps) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="min-w-0">
        <h2 className="font-serif text-xl font-bold tracking-tight">{title}</h2>
        {subtitle && (
          <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">{subtitle}</p>
        )}
      </div>
      {to && (
        <Link
          to={to}
          className="inline-flex shrink-0 items-center gap-0.5 text-sm font-medium text-rose-600 transition hover:text-rose-500 dark:text-rose-400"
        >
          {linkLabel}
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}