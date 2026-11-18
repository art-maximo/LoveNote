import { Link } from 'react-router-dom';
import { Calendar, ChevronRight, CircleCheckBig, List } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLists } from '../../hooks/useLists';
import { usePlans } from '../../hooks/usePlans';
import { useTasks } from '../../hooks/useTasks';
import { todayISO } from '../../utils/dates';

interface TileProps {
  to: string;
  icon: LucideIcon;
  value: string;
  label: string;
}

function Tile({ to, icon: Icon, value, label }: TileProps) {
  return (
    <Link
      to={to}
      className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white px-5 py-5 transition hover:border-rose-300 dark:border-stone-800 dark:bg-stone-900/60 dark:hover:border-rose-500/40"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-2xl font-bold leading-none">{value}</span>
        <span className="mt-1.5 block text-sm text-stone-500 dark:text-stone-400">{label}</span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-stone-400" />
    </Link>
  );
}

function show(count: number | undefined): string {
  return count === undefined ? '–' : String(count);
}

// Os três números do topo do Início.
export function StatTiles() {
  const tasksQuery = useTasks();
  const plansQuery = usePlans();
  const listsQuery = useLists();

  const pending = tasksQuery.data?.filter((task) => !task.is_done).length;
  const today = todayISO();
  const upcoming = plansQuery.data?.filter(
    (plan) => plan.starts_on !== null && plan.starts_on >= today,
  ).length;
  const lists = listsQuery.data?.length;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Tile
        to="/tarefas"
        icon={CircleCheckBig}
        value={show(pending)}
        label={pending === 1 ? 'tarefa pendente' : 'tarefas pendentes'}
      />
      <Tile
        to="/planos"
        icon={Calendar}
        value={show(upcoming)}
        label={upcoming === 1 ? 'próximo plano' : 'próximos planos'}
      />
      <Tile
        to="/listas"
        icon={List}
        value={show(lists)}
        label={lists === 1 ? 'lista ativa' : 'listas ativas'}
      />
    </div>
  );
}