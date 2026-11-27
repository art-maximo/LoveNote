import { Link } from 'react-router-dom';
import type { Note } from '../../types';
import { noteAccent } from '../../utils/noteAccent';
import { formatRelative } from '../../utils/relativeTime';

interface NoteCardProps {
  note: Note;
  // Nome de quem fez a última edição ("você", "Maria"...)
  editorName: string;
}

// Cartão de anotação do protótipo: faixa colorida na lateral, título e prévia.
export function NoteCard({ note, editorName }: NoteCardProps) {
  const title = note.title.trim() === '' ? 'Sem título' : note.title;
  const snippet = note.content.replace(/\s+/g, ' ').trim();
  const accent = noteAccent(note.id);

  return (
    <Link
      to={`/notas/${note.id}`}
      className={`flex min-h-44 flex-col rounded-2xl border border-l-4 border-stone-200 ${accent.border} bg-white p-5 transition hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/20 dark:border-stone-800 dark:bg-stone-900/60`}
    >
      <h2 className="truncate font-serif text-lg font-bold tracking-tight">{title}</h2>
      <p className="mt-2 line-clamp-4 break-words text-sm text-stone-500 dark:text-stone-400">
        {snippet === '' ? 'Anotação vazia' : snippet}
      </p>
      <p className="mt-auto pt-4 text-xs text-stone-400 dark:text-stone-500">
        Editada {formatRelative(note.updated_at)} · {editorName}
      </p>
    </Link>
  );
}
