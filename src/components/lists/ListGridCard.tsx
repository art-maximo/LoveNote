import { Link } from 'react-router-dom';
import { Check, List as ListIcon, Trash2 } from 'lucide-react';
import type { List, ListItem } from '../../types';
import { formatRelative } from '../../utils/relativeTime';

interface ListGridCardProps {
  list: List;
  // Itens da lista, na ordem (só os três primeiros aparecem na prévia)
  items: ListItem[];
  done: number;
  // Quando a lista (ou algum item dela) foi mexida pela última vez
  touched: string;
  onDelete: () => void;
}

const PREVIEW_COUNT = 3;

// Cartão de lista do protótipo: prévia dos itens, contagem, porcentagem e barra.
export function ListGridCard({ list, items, done, touched, onDelete }: ListGridCardProps) {
  const total = items.length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const preview = items.slice(0, PREVIEW_COUNT);

  return (
    <article className="group relative rounded-3xl border border-stone-200 bg-white transition hover:border-rose-300 hover:shadow-md dark:border-stone-800 dark:bg-stone-900/50 dark:hover:border-rose-500/40">
      <Link to={`/listas/${list.id}`} className="flex h-full flex-col rounded-3xl p-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
          <ListIcon className="h-5 w-5" />
        </span>

        <h2 className="mt-5 truncate font-serif text-xl font-bold tracking-tight">{list.title}</h2>
        <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">
          Atualizada {formatRelative(touched)}
        </p>

        {preview.length === 0 ? (
          <p className="mt-5 text-sm text-stone-400 dark:text-stone-500">Lista vazia</p>
        ) : (
          <ul className="mt-5 space-y-2.5">
            {preview.map((item) => (
              <li key={item.id} className="flex items-center gap-2.5 text-sm">
                <span
                  aria-hidden="true"
                  className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border-2 ${
                    item.is_done
                      ? 'border-rose-500 bg-rose-500 text-white'
                      : 'border-stone-300 dark:border-stone-600'
                  }`}
                >
                  {item.is_done && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
                <span className="truncate">{item.text}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-6">
          <div className="flex items-center justify-between text-xs">
            <span className="text-stone-500 dark:text-stone-400">
              {total === 0 ? 'Sem itens' : `${done} de ${total} itens`}
            </span>
            {total > 0 && (
              <span className="font-bold text-rose-600 dark:text-rose-400">{percent}%</span>
            )}
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
            <div
              className="h-full rounded-full bg-linear-to-r from-rose-400 to-rose-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={onDelete}
        aria-label={`Excluir a lista ${list.title}`}
        title="Excluir lista"
        className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-rose-600 dark:hover:bg-white/5"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </article>
  );
}
