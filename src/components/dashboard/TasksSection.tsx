import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { SectionHeader } from './SectionHeader';
import { TaskListRow } from '../tasks/TaskListRow';
import { ErrorState } from '../ui/ErrorState';
import { Skeleton } from '../ui/Skeleton';
import { useAuth } from '../../hooks/useAuth';
import { useFlip, useLingering } from '../../hooks/useListMotion';
import { useUpdateTask, useTasks } from '../../hooks/useTasks';
import { pickAssignee } from '../../lib/assignee';
import { friendlyError } from '../../lib/errors';
import { todayISO } from '../../utils/dates';
import { plural } from '../../utils/plural';
import { canToggleTask, compareTasks } from '../../utils/tasks';

const MAX_ROWS = 5;

// "Tarefas para hoje": as de hoje e as atrasadas. Sem nenhuma, mostra as próximas.
export function TasksSection() {
  const query = useTasks();
  const updateTask = useUpdateTask();
  const { profile, partner } = useAuth();
  const myId = profile?.id ?? null;
  const tasks = query.data;

  const view = useMemo(() => {
    const all = tasks ?? [];
    const today = todayISO();
    const dueToday = all.filter((task) => task.due_date === today);
    const overdue = all.filter(
      (task) => !task.is_done && task.due_date !== null && task.due_date < today,
    );
    const focus = [...overdue, ...dueToday].sort(compareTasks);

    if (focus.length > 0) {
      const parts: string[] = [];
      if (dueToday.length > 0) {
        const done = dueToday.filter((task) => task.is_done).length;
        parts.push(`${done} de ${dueToday.length} concluídas`);
      }
      if (overdue.length > 0) {
        parts.push(plural(overdue.length, 'atrasada', 'atrasadas'));
      }
      return {
        title: 'Tarefas para hoje',
        subtitle: parts.join(' · '),
        rows: focus.slice(0, MAX_ROWS),
      };
    }

    const pending = all.filter((task) => !task.is_done).sort(compareTasks);
    return {
      title: 'Próximas tarefas',
      subtitle: pending.length === 0 ? 'Nenhuma pendente' : plural(pending.length, 'pendente', 'pendentes'),
      rows: pending.slice(0, MAX_ROWS),
    };
  }, [tasks]);

  // Mesma despedida suave da tela de tarefas
  const { rows, leavingIds, settlingRef, holding } = useLingering(view.rows, view.title, (id) =>
    tasks?.find((task) => task.id === id),
  );
  const listRef = useRef<HTMLUListElement>(null);
  const [toggledId, setToggledId] = useState<string | null>(null);
  useFlip(listRef, view.title, rows.map((task) => task.id).join(','), leavingIds.size, toggledId, settlingRef);

  return (
    <section>
      <SectionHeader title={view.title} subtitle={view.subtitle} to="/tarefas" />

      <div className="mt-4">
        {query.isPending ? (
          <div className="space-y-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : query.isError ? (
          <ErrorState
            message={friendlyError(query.error, 'Não foi possível carregar as tarefas.')}
            onRetry={() => void query.refetch()}
          />
        ) : rows.length === 0 ? (
          <p className="border-y border-stone-200 py-8 text-center text-sm text-stone-500 dark:border-stone-800 dark:text-stone-400">
            Nenhuma tarefa por aqui. Que tal criar a primeira?
          </p>
        ) : (
          <ul ref={listRef} className="relative divide-y divide-stone-200 border-y border-stone-200 dark:divide-stone-800 dark:border-stone-800">
            {rows.map((task) => {
              const assignee = pickAssignee(task, profile, partner);
              return (
                <TaskListRow
                  key={task.id}
                  task={task}
                  leaving={leavingIds.has(task.id)}
                  fading={holding && task.id === toggledId}
                  assigneeName={assignee?.name ?? null}
                  assigneeTone={assignee?.tone ?? 'partner'}
                  canToggle={canToggleTask(task, myId)}
                  onToggle={() => {
                    const id = task.id;
                    setToggledId(id);
                    window.setTimeout(() => setToggledId((cur) => (cur === id ? null : cur)), 1500);
                    updateTask.mutate({ base: task, changes: { is_done: !task.is_done } });
                  }}
                  to="/tarefas"
                />
              );
            })}
          </ul>
        )}
      </div>

      <Link
        to="/tarefas"
        className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-rose-600 transition hover:text-rose-500 dark:text-rose-400"
      >
        <Plus className="h-4 w-4" />
        Adicionar tarefa
      </Link>
    </section>
  );
}
