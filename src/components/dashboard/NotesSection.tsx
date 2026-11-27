import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { SectionHeader } from './SectionHeader';
import { ErrorState } from '../ui/ErrorState';
import { Skeleton } from '../ui/Skeleton';
import { useNotes } from '../../hooks/useNotes';
import { friendlyError } from '../../lib/errors';
import { noteAccent } from '../../utils/noteAccent';
import { formatRelative } from '../../utils/relativeTime';

// "Anotações recentes": os dois cartões com a faixa colorida na lateral.
export function NotesSection() {
  const query = useNotes();
  const notes = query.data;

  const recent = useMemo(
    () =>
      [...(notes ?? [])]
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
        .slice(0, 2),
    [notes],
  );

  return (
    <section>
      <SectionHeader
        title="Anotações recentes"
        subtitle="Ideias e lembretes compartilhados"
        to="/notas"
      />

      <div className="mt-4">
        {query.isPending ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        ) : query.isError ? (
          <ErrorState
            message={friendlyError(query.error, 'Não foi possível carregar as anotações.')}
            onRetry={() => void query.refetch()}
          />
        ) : recent.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 py-8 text-center text-sm text-stone-500 dark:border-stone-700 dark:text-stone-400">
            Nenhuma anotação ainda.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {recent.map((note) => {
              const accent = noteAccent(note.id);
              const body = note.content.replace(/\s+/g, ' ').trim();
              return (
                <Link
                  key={note.id}
                  to={`/notas/${note.id}`}
                  className={`flex min-h-40 flex-col rounded-2xl border border-l-4 border-stone-200 ${accent.border} bg-white p-5 transition hover:shadow-md dark:border-stone-800 dark:bg-stone-900/60`}
                >
                  <span className="block truncate text-[0.9375rem] font-semibold">
                    {note.title.trim() === '' ? 'Sem título' : note.title}
                  </span>
                  <span className="mt-2 line-clamp-3 text-sm text-stone-500 dark:text-stone-400">
                    {body === '' ? 'Anotação vazia' : body}
                  </span>
                  <span className="mt-auto pt-4 text-xs text-stone-400 dark:text-stone-500">
                    Editada {formatRelative(note.updated_at)}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}