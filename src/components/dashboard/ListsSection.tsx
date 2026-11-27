import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, List } from 'lucide-react';
import { SectionHeader } from './SectionHeader';
import { ErrorState } from '../ui/ErrorState';
import { Skeleton } from '../ui/Skeleton';
import { useItems } from '../../hooks/useListItems';
import { useLists } from '../../hooks/useLists';
import { friendlyError } from '../../lib/errors';

// "Listas recentes": as três mexidas há menos tempo (contando os itens também).
export function ListsSection() {
  const listsQuery = useLists();
  const itemsQuery = useItems();
  const lists = listsQuery.data;
  const items = itemsQuery.data;

  const rows = useMemo(() => {
    const stats = new Map<string, { total: number; done: number; touched: string }>();
    for (const item of items ?? []) {
      const current = stats.get(item.list_id) ?? { total: 0, done: 0, touched: '' };
      current.total += 1;
      if (item.is_done) current.done += 1;
      if (item.updated_at > current.touched) current.touched = item.updated_at;
      stats.set(item.list_id, current);
    }
    return (lists ?? [])
      .map((list) => {
        const stat = stats.get(list.id);
        const touched = stat && stat.touched > list.updated_at ? stat.touched : list.updated_at;
        return { list, total: stat?.total ?? 0, done: stat?.done ?? 0, touched };
      })
      .sort((a, b) => b.touched.localeCompare(a.touched))
      .slice(0, 3);
  }, [lists, items]);

  const pending = listsQuery.isPending || itemsQuery.isPending;
  const failed = listsQuery.isError || itemsQuery.isError;

  return (
    <section>
      <SectionHeader
        title="Listas recentes"
        subtitle="Continuem de onde pararam"
        to="/listas"
      />

      <div className="mt-4">
        {pending ? (
          <div className="space-y-2">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        ) : failed ? (
          <ErrorState
            message={friendlyError(listsQuery.error ?? itemsQuery.error, 'Não foi possível carregar as listas.')}
            onRetry={() => {
              void listsQuery.refetch();
              void itemsQuery.refetch();
            }}
          />
        ) : rows.length === 0 ? (
          <p className="border-y border-stone-200 py-8 text-center text-sm text-stone-500 dark:border-stone-800 dark:text-stone-400">
            Nenhuma lista ainda.
          </p>
        ) : (
          <ul className="divide-y divide-stone-200 border-y border-stone-200 dark:divide-stone-800 dark:border-stone-800">
            {rows.map(({ list, total, done }) => {
              const percent = total === 0 ? 0 : Math.round((done / total) * 100);
              return (
                <li key={list.id}>
                  <Link
                    to={`/listas/${list.id}`}
                    className="group flex items-center gap-4 px-1 py-4"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-rose-600 dark:bg-stone-900 dark:text-rose-400">
                      <List className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.9375rem] font-semibold">{list.title}</span>
                      <span className="mt-0.5 block text-xs text-stone-500 dark:text-stone-400">
                        {total === 0 ? 'Sem itens' : `${done} de ${total} itens`}
                      </span>
                      <span className="mt-2 block h-1 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                        <span
                          className="block h-full rounded-full bg-linear-to-r from-rose-400 to-rose-500"
                          style={{ width: `${percent}%` }}
                        />
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-stone-400 transition group-hover:translate-x-0.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}