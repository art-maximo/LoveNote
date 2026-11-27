import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { getPlanType } from '../../lib/plans/registry';
import type { Plan } from '../../types';
import { getDayAndMonth } from '../../utils/dateLabels';
import { formatRelative } from '../../utils/relativeTime';

interface PlanCardProps {
  plan: Plan;
  // Nome de quem fez a última edição ("você", "Maria"...)
  editorName: string;
  // Já passou (aparece mais apagado)
  past?: boolean;
}

// Item da linha do tempo: "calendarinho" com o dia, e o cartão do planejamento.
export function PlanCard({ plan, editorName, past = false }: PlanCardProps) {
  const info = getPlanType(plan.type);
  const Icon = info ? info.icon : CalendarDays;
  const summary = info ? info.summary(plan) : 'Tipo de planejamento não suportado nesta versão';
  const title = plan.title.trim() === '' ? 'Sem título' : plan.title;
  const date = plan.starts_on ? getDayAndMonth(plan.starts_on) : null;

  return (
    <li className="relative flex items-stretch gap-4 pl-8 sm:gap-5 sm:pl-10">
      {/* Bolinha sobre a linha do tempo */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-7 h-3 w-3 -translate-x-1/2 rounded-full ring-4 ring-stone-50 dark:ring-stone-950 ${
          past ? 'bg-stone-400 dark:bg-stone-600' : 'bg-rose-500'
        }`}
      />

      <Link
        to={`/planos/${plan.id}`}
        className={`group flex min-w-0 flex-1 items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-rose-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/20 dark:border-stone-800 dark:bg-stone-900/60 dark:hover:border-rose-500/40 ${
          past ? 'opacity-70' : ''
        }`}
      >
        {date ? (
          <span className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <span className="font-serif text-2xl font-bold leading-none">{date.day}</span>
            <span className="mt-1 text-[0.625rem] font-semibold tracking-widest">{date.month}</span>
          </span>
        ) : (
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-400 dark:bg-white/5">
            <Icon className="h-6 w-6" />
          </span>
        )}

        <span className="min-w-0 flex-1">
          <span className="block truncate font-serif text-lg font-bold tracking-tight">
            {title}
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-sm text-stone-500 dark:text-stone-400">
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {info ? `${info.label} · ` : ''}
              {summary}
            </span>
          </span>
          <span className="mt-1.5 block text-xs text-stone-400 dark:text-stone-500">
            Editado {formatRelative(plan.updated_at)} · {editorName}
          </span>
        </span>
      </Link>
    </li>
  );
}
