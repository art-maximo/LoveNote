import { useMemo, useRef, useState } from 'react';
import { CircleCheckBig, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import { NewTaskModal } from '../components/tasks/NewTaskModal';
import { TaskEditor } from '../components/tasks/TaskEditor';
import type { TaskMember } from '../components/tasks/TaskEditor';
import { TaskFilterMenu } from '../components/tasks/TaskFilterMenu';
import type { AssigneeFilter } from '../components/tasks/TaskFilterMenu';
import { TaskListRow } from '../components/tasks/TaskListRow';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { PageHeader } from '../components/ui/PageHeader';
import { SearchField } from '../components/ui/SearchField';
import { Segmented } from '../components/ui/Segmented';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useFlip, useIntro, useLingering } from '../hooks/useListMotion';
import { useDeleteTask, useTasks, useUpdateTask } from '../hooks/useTasks';
import { pickAssignee } from '../lib/assignee';
import { friendlyError } from '../lib/errors';
import type { Task } from '../types';
import { plural } from '../utils/plural';
import { canEditTask, canToggleTask, compareTasks } from '../utils/tasks';

type StatusFilter = 'all' | 'pending' | 'done' | 'high';

const STATUS_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendentes' },
  { value: 'done', label: 'Concluídas' },
  { value: 'high', label: 'Alta' },
];

function matchesStatus(task: Task, status: StatusFilter): boolean {
  switch (status) {
    case 'pending':
      return !task.is_done;
    case 'done':
      return task.is_done;
    case 'high':
      return task.priority === 'high';
    default:
      return true;
  }
}

function matchesAssignee(
  task: Task,
  filter: AssigneeFilter,
  myId: string | null,
  partnerId: string | null,
): boolean {
  if (filter === 'mine') return task.assignee_id === myId;
  if (filter === 'partner') return task.assignee_id === partnerId;
  return true;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function TasksPage() {
  const { profile, partner } = useAuth();
  const tasksQuery = useTasks();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<AssigneeFilter>('all');
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  // Última tarefa marcada/desmarcada (ela reaparece suavemente no novo lugar)
  const [toggledId, setToggledId] = useState<string | null>(null);

  const myId = profile?.id ?? null;
  const partnerId = partner?.id ?? null;
  const tasks = tasksQuery.data;

  const members = useMemo<TaskMember[]>(() => {
    const list: TaskMember[] = [];
    if (profile) list.push({ id: profile.id, name: profile.display_name });
    if (partner) list.push({ id: partner.id, name: partner.display_name });
    return list;
  }, [profile, partner]);

  // Números do topo (independem dos filtros)
  const { pendingTotal, doneThisWeek } = useMemo(() => {
    const all = tasks ?? [];
    const weekAgo = Date.now() - WEEK_MS;
    return {
      pendingTotal: all.filter((task) => !task.is_done).length,
      doneThisWeek: all.filter(
        (task) =>
          task.is_done &&
          task.completed_at !== null &&
          new Date(task.completed_at).getTime() >= weekAgo,
      ).length,
    };
  }, [tasks]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (tasks ?? [])
      .filter((task) => matchesAssignee(task, assigneeFilter, myId, partnerId))
      .filter((task) => matchesStatus(task, status))
      .filter(
        (task) =>
          term === '' ||
          task.title.toLowerCase().includes(term) ||
          (task.description ?? '').toLowerCase().includes(term),
      )
      .sort(compareTasks);
  }, [tasks, assigneeFilter, status, search, myId, partnerId]);

  // Tarefa que sai da lista (ex.: concluída em "Pendentes") se recolhe devagar,
  // e as que mudam de ordem deslizam até o novo lugar.
  const motionKey = `${status}|${assigneeFilter}|${search}`;
  const { rows, leavingIds, settlingRef, holding } = useLingering(visible, motionKey, (id) =>
    tasks?.find((task) => task.id === id),
  );
  const listRef = useRef<HTMLUListElement>(null);
  const intro = useIntro();
  useFlip(listRef, motionKey, rows.map((task) => task.id).join(','), leavingIds.size, toggledId, settlingRef);

  const editingTask = tasks?.find((task) => task.id === editingId) ?? null;
  const total = tasks?.length ?? 0;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Tarefas"
        subtitle="Organizem as responsabilidades sem perder o ritmo."
        action={
          <Button icon={<Plus className="h-[18px] w-[18px]" />} onClick={() => setCreating(true)}>
            Criar novo
          </Button>
        }
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchField
            className="min-w-0 flex-1 basis-64"
            value={search}
            onChange={setSearch}
            placeholder="Buscar tarefas"
          />
          <Segmented
            ariaLabel="Filtrar tarefas"
            value={status}
            options={STATUS_OPTIONS}
            onChange={setStatus}
          />
          <TaskFilterMenu
            value={assigneeFilter}
            onChange={setAssigneeFilter}
            partnerName={partner?.display_name ?? null}
          />
        </div>

        {tasks !== undefined && (
          <p className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-stone-500 dark:text-stone-400">
            <span>
              <span className="font-bold text-rose-600 dark:text-rose-400">{pendingTotal}</span>{' '}
              {pendingTotal === 1 ? 'pendente' : 'pendentes'}
            </span>
            <span>{plural(doneThisWeek, 'concluída', 'concluídas')} esta semana</span>
          </p>
        )}
      </div>

      <section>
        {tasksQuery.isPending ? (
          <div className="space-y-2">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        ) : tasksQuery.isError ? (
          <ErrorState
            message={friendlyError(tasksQuery.error, 'Não foi possível carregar as tarefas.')}
            onRetry={() => void tasksQuery.refetch()}
          />
        ) : total === 0 ? (
          <EmptyState
            icon={CircleCheckBig}
            title="Nenhuma tarefa ainda"
            description="Criem a primeira. Por exemplo: Reservar o restaurante."
          >
            <Button onClick={() => setCreating(true)} icon={<Plus className="h-4 w-4" />}>
              Criar tarefa
            </Button>
          </EmptyState>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={CircleCheckBig}
            title="Nada encontrado"
            description="Nenhuma tarefa combina com esses filtros."
          />
        ) : (
          <ul
            ref={listRef}
            className={`${intro ? 'stagger' : ''} relative divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-900/40`}
          >
            {rows.map((task) => {
              const assignee = pickAssignee(task, profile, partner);
              const canEdit = canEditTask(task, myId);
              return (
                <TaskListRow
                  key={task.id}
                  task={task}
                  inset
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
                  onOpen={() => setEditingId(task.id)}
                  actions={
                    <div className="flex w-20 shrink-0 items-center justify-end gap-1 md:opacity-0 md:transition md:focus-within:opacity-100 md:group-hover:opacity-100">
                      {!canEdit && (
                        <Lock
                          className="mr-1 h-4 w-4 text-stone-400"
                          aria-label="Somente leitura"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingId(task.id)}
                        aria-label="Abrir tarefa"
                        title="Abrir tarefa"
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => deleteTask.mutate(task)}
                          aria-label="Excluir tarefa"
                          title="Excluir tarefa"
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-rose-600 dark:hover:bg-white/5"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  }
                />
              );
            })}
          </ul>
        )}
      </section>

      <NewTaskModal open={creating} onClose={() => setCreating(false)} />

      <TaskEditor
        task={editingTask}
        members={members}
        currentUserId={myId}
        onClose={() => setEditingId(null)}
        onChange={(base, changes) => updateTask.mutate({ base, changes })}
        onDelete={(task) => deleteTask.mutate(task)}
      />
    </div>
  );
}
