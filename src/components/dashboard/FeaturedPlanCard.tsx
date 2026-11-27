import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { Skeleton } from '../ui/Skeleton';
import { usePlans } from '../../hooks/usePlans';
import { planMeta } from '../../lib/plans/highlight';
import { getDayAndMonth } from '../../utils/dateLabels';
import { formatDueDate, todayISO } from '../../utils/dates';

const eyebrowClass =
  'text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-rose-600 dark:text-rose-400';

// O grande destaque "Próximo momento": o planejamento com data mais próxima.
export function FeaturedPlanCard() {
  const query = usePlans();
  const plans = query.data;

  const next = useMemo(() => {
    const today = todayISO();
    const upcoming = (plans ?? [])
      .filter((plan) => plan.starts_on !== null && plan.starts_on >= today)
      .sort((a, b) => (a.starts_on ?? '').localeCompare(b.starts_on ?? ''));
    return upcoming.length > 0 ? upcoming[0] : null;
  }, [plans]);

  if (query.isPending) return <Skeleton className="h-52 rounded-3xl" />;

  if (!next || !next.starts_on) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-dashed border-stone-300 p-8 dark:border-stone-700">
        <div>
          <p className={eyebrowClass}>Próximo momento</p>
          <h2 className="mt-3 font-serif text-2xl font-bold">Nenhum momento planejado</h2>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
            Planejem uma viagem ou um encontro para vê-lo aqui.
          </p>
        </div>
        <Link
          to="/planos"
          className="shrink-0 rounded-xl bg-linear-to-b from-rose-500 to-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
        >
          Planejar
        </Link>
      </div>
    );
  }

  const meta = planMeta(next);
  const when = formatDueDate(next.starts_on) + (meta.time ? `, ${meta.time}` : '');
  const { day, month } = getDayAndMonth(next.starts_on);

  return (
    <Link
      to={`/planos/${next.id}`}
      className="group relative block overflow-hidden rounded-3xl border border-rose-200 bg-linear-to-br from-rose-50 via-white to-rose-50 p-8 shadow-sm transition hover:shadow-md dark:border-rose-500/25 dark:from-rose-900/50 dark:via-rose-950/70 dark:to-stone-900 dark:hover:border-rose-500/40"
    >
      {/* Círculos decorativos */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border border-rose-500/15 dark:border-rose-400/10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -top-10 h-56 w-56 rounded-full bg-rose-500/5 dark:bg-rose-400/5"
      />

      <div className="relative flex items-center justify-between gap-6">
        <div className="min-w-0">
          <p className={eyebrowClass}>Próximo momento</p>
          <h2 className="mt-3 font-serif text-3xl font-bold md:text-4xl">{next.title}</h2>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-stone-600 dark:text-stone-300">
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {when}
            </span>
            {meta.place && (
              <>
                <span aria-hidden="true">•</span>
                <span>{meta.place}</span>
              </>
            )}
          </p>
        </div>

        <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white/70 dark:border-white/10 dark:bg-white/5">
          <span className="font-serif text-4xl font-bold leading-none">{day}</span>
          <span className="mt-1.5 text-xs font-semibold tracking-widest text-stone-500 dark:text-stone-400">
            {month}
          </span>
        </div>
      </div>
    </Link>
  );
}