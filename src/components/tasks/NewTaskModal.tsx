import { useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '../ui/Button';
import { AvatarStack } from '../ui/Avatar';
import { Modal } from '../ui/Modal';
import { useAuth } from '../../hooks/useAuth';
import { useCreateTaskWithDetails } from '../../hooks/useCreateTaskWithDetails';
import type { TaskPriority } from '../../types';
import { todayISO } from '../../utils/dates';
import { PRIORITY_LABELS, PRIORITY_OPTIONS, isTaskPriority } from '../../utils/tasks';

interface NewTaskModalProps {
  open: boolean;
  onClose: () => void;
}

const fieldClass =
  'w-full rounded-xl border border-stone-300 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-stone-400 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/15 dark:border-stone-700 dark:bg-stone-950/40 dark:placeholder:text-stone-500';

const labelClass = 'mb-1.5 block text-xs font-semibold text-stone-600 dark:text-stone-300';

function NewTaskForm({ onClose }: { onClose: () => void }) {
  const { profile, partner } = useAuth();
  const create = useCreateTaskWithDetails();
  const [title, setTitle] = useState('');
  // Começa com a data de hoje, como no protótipo; dá para tirar com "Sem prazo".
  const [dueDate, setDueDate] = useState(() => todayISO());
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (create.isPending) return;

    const value = title.trim();
    if (value === '') {
      setError('Dê um título para a tarefa.');
      return;
    }
    if (dueDate !== '') {
      const year = Number(dueDate.slice(0, 4));
      if (year < 2000 || year > 2100) {
        setError('Escolha uma data válida.');
        return;
      }
    }

    setError(null);
    create.mutate(
      { title: value, priority, dueDate: dueDate === '' ? null : dueDate },
      {
        onSuccess: () => {
          toast.success('Tarefa criada.');
          onClose();
        },
      },
    );
  }

  const names =
    profile && partner
      ? `${profile.display_name} e ${partner.display_name}`
      : (profile?.display_name ?? '');

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-5">
        <div>
          <label htmlFor="new-task-title" className={labelClass}>
            Título
          </label>
          <input
            id="new-task-title"
            type="text"
            data-autofocus
            value={title}
            maxLength={200}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ex.: Comprar ingressos"
            className={fieldClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="new-task-due" className={labelClass}>
                Prazo
              </label>
              {dueDate !== '' && (
                <button
                  type="button"
                  onClick={() => setDueDate('')}
                  className="mb-1.5 text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                >
                  Sem prazo
                </button>
              )}
            </div>
            <input
              id="new-task-due"
              type="date"
              min="2000-01-01"
              max="2100-12-31"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="new-task-priority" className={labelClass}>
              Prioridade
            </label>
            <select
              id="new-task-priority"
              value={priority}
              onChange={(event) => {
                const value = event.target.value;
                if (isTaskPriority(value)) setPriority(value);
              }}
              className={fieldClass}
            >
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {PRIORITY_LABELS[option]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {profile && (
          <div className="flex items-center gap-3 rounded-xl bg-stone-100 px-4 py-3 dark:bg-white/5">
            <AvatarStack
              me={profile.display_name}
              partner={partner?.display_name ?? null}
              size="sm"
            />
            <span className="text-sm text-stone-500 dark:text-stone-400">
              Visível para {names}
            </span>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300"
          >
            {error}
          </p>
        )}
      </div>

      <div className="mt-7 flex items-center justify-end gap-3 border-t border-stone-200 pt-5 dark:border-stone-800">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" loading={create.isPending}>
          Criar
        </Button>
      </div>
    </form>
  );
}

// O modal "Nova tarefa" do protótipo.
export function NewTaskModal({ open, onClose }: NewTaskModalProps) {
  return (
    <Modal open={open} onClose={onClose} eyebrow="Criar" title="Nova tarefa">
      <NewTaskForm onClose={onClose} />
    </Modal>
  );
}
