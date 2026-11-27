import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  // Botão (ou outro controle) à direita, como o "Criar novo"
  action?: ReactNode;
}

// Cabeçalho de página: título grande em serifa, subtítulo e a ação principal.
export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-4xl md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 text-stone-500 dark:text-stone-400">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 pt-1">{action}</div>}
    </header>
  );
}
