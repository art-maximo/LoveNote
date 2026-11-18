import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { PriorityBadge } from './PriorityBadge';
import { TaskCheckbox } from './TaskCheckbox';
import type { Task } from '../../types';
import { formatTaskDue } from '../../utils/dateLabels';
import { isOverdue } from '../../utils/dates';
import { formatRelative } from '../../utils/relativeTime';

interface TaskListRowProps {
  task: Task;
  assigneeName: string | null;
  assigneeTone: 'me' | 'partner';
  canToggle: boolean;
  onToggle: () => void;
  // O título leva a esta rota...
  to?: string;
  // ...ou abre algo (ex.: o editor da tarefa)
  onOpen?: () => void;
  // Botões extras à direita (ex.: editar e excluir)
  actions?: ReactNode;
}

// Uma linha de tarefa, como no protótipo: quadradinho, título, prazo,
// prioridade e responsável.
export function TaskListRow({
  task,
  assigneeName,
  assigneeTone,
  canToggle,
  onToggle,
  to,
  onOpen,
  actions,
}: TaskListRowProps) {
  const overdue = isOverdue(task.due_date, task.is_done);

  let meta = 'Sem prazo';
  if (task.is_done) {
    meta = task.completed_at ? `Concluída ${formatRelative(task.completed_at)}` : 'Concluída';
  } else if (task.due_date) {
    meta = overdue
      ? `${formatTaskDue(task.due_date)} · atrasada`
      : formatTaskDue(task.due_date);
  }

  const titleClass = `block max-w-full truncate text-left text-[15px] font-semibold ${
    task.is_done ? 'text-stone-400 line-through dark:text-stone-500' : ''
  }`;

  let title: ReactNode = <span className={titleClass}>{task.title}</span>;
  if (onOpen) {
    title = (
      <button type="button" onClick={onOpen} className={titleClass}>
        {task.title}
      </button>
    );
  } else if (to) {
    title = (
      <Link to={to} className={`${titleClass} hover:underline`}>
        {task.title}
      </Link>
    );
  }

  return (
    <li className="group flex items-center gap-3 px-1 py-4 sm:gap-4">
      <TaskCheckbox checked={task.is_done} disabled={!canToggle} onToggle={onToggle} />

      <div className="min-w-0 flex-1">
        {title}
        <p
          className={`mt-1 flex items-center gap-1.5 text-xs ${
            overdue ? 'text-red-500 dark:text-red-400' : 'text-stone-500 dark:text-stone-400'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          {meta}
        </p>
      </div>

      <PriorityBadge priority={task.priority} />
      {assigneeName && <Avatar name={assigneeName} tone={assigneeTone} size="sm" />}
      {actions}
    </li>
  );
}