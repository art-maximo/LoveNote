import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useCreateList } from '../../hooks/useListMutations';

interface NewListModalProps {
  open: boolean;
  onClose: () => void;
}

function NewListForm({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const create = useCreateList();
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (create.isPending) return;

    const value = title.trim();
    if (value === '') {
      setError('Dê um nome para a lista.');
      return;
    }

    setError(null);
    create.mutate(value, {
      onSuccess: (list) => {
        onClose();
        navigate(`/listas/${list.id}`);
      },
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label
          htmlFor="new-list-title"
          className="mb-1.5 block text-xs font-semibold text-stone-600 dark:text-stone-300"
        >
          Nome
        </label>
        <input
          id="new-list-title"
          type="text"
          data-autofocus
          value={title}
          maxLength={200}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ex.: Compras da semana"
          className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-stone-400 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/15 dark:border-stone-700 dark:bg-stone-950/40 dark:placeholder:text-stone-500"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300"
        >
          {error}
        </p>
      )}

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

export function NewListModal({ open, onClose }: NewListModalProps) {
  return (
    <Modal open={open} onClose={onClose} eyebrow="Criar" title="Nova lista">
      <NewListForm onClose={onClose} />
    </Modal>
  );
}
