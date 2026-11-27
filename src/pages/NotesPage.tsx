import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Plus } from 'lucide-react';
import { NoteCard } from '../components/notes/NoteCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { PageHeader } from '../components/ui/PageHeader';
import { SearchField } from '../components/ui/SearchField';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useCreateNote, useNotes } from '../hooks/useNotes';
import { friendlyError } from '../lib/errors';

export function NotesPage() {
  const navigate = useNavigate();
  const { profile, partner } = useAuth();
  const notesQuery = useNotes();
  const createNote = useCreateNote();
  const [search, setSearch] = useState('');

  const notes = notesQuery.data;

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (notes ?? [])
      .filter(
        (note) =>
          term === '' ||
          note.title.toLowerCase().includes(term) ||
          note.content.toLowerCase().includes(term),
      )
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }, [notes, search]);

  function editorName(id: string | null): string {
    if (id && id === profile?.id) return 'você';
    if (id && id === partner?.id) return partner.display_name;
    return 'alguém';
  }

  function handleCreate() {
    createNote.mutate(undefined, {
      onSuccess: (note) => navigate(`/notas/${note.id}`),
    });
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Anotações"
        subtitle="Ideias, planos e lembretes, escritos juntos."
        action={
          <Button
            icon={<Plus className="h-[18px] w-[18px]" />}
            loading={createNote.isPending}
            onClick={handleCreate}
          >
            Criar nova
          </Button>
        }
      />

      {(notes ?? []).length > 0 && (
        <SearchField value={search} onChange={setSearch} placeholder="Buscar nas anotações" />
      )}

      {notesQuery.isPending ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      ) : notesQuery.isError ? (
        <ErrorState
          message={friendlyError(notesQuery.error, 'Não foi possível carregar as anotações.')}
          onRetry={() => void notesQuery.refetch()}
        />
      ) : (notes ?? []).length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Nenhuma anotação ainda"
          description="Criem a primeira. Por exemplo: Ideias para nossa viagem."
        >
          <Button
            icon={<Plus className="h-4 w-4" />}
            loading={createNote.isPending}
            onClick={handleCreate}
          >
            Criar anotação
          </Button>
        </EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Nada encontrado"
          description="Nenhuma anotação combina com a sua busca."
        />
      ) : (
        <div className="stagger grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((note) => (
            <NoteCard key={note.id} note={note} editorName={editorName(note.updated_by)} />
          ))}
        </div>
      )}
    </div>
  );
}
