import { useMemo, useState } from 'react';
import { List as ListIcon, Plus } from 'lucide-react';
import { ListGridCard } from '../components/lists/ListGridCard';
import { NewListModal } from '../components/lists/NewListModal';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { PageHeader } from '../components/ui/PageHeader';
import { SearchField } from '../components/ui/SearchField';
import { Skeleton } from '../components/ui/Skeleton';
import { useItems } from '../hooks/useListItems';
import { useDeleteList } from '../hooks/useListMutations';
import { useLists } from '../hooks/useLists';
import { friendlyError } from '../lib/errors';
import type { List, ListItem } from '../types';

type SortKey = 'updated' | 'name' | 'created';

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'updated', label: 'Atualização' },
  { value: 'name', label: 'Nome' },
  { value: 'created', label: 'Criação' },
];

function isSortKey(value: string): value is SortKey {
  return value === 'updated' || value === 'name' || value === 'created';
}

export function ListsPage() {
  const listsQuery = useLists();
  const itemsQuery = useItems();
  const deleteList = useDeleteList();

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('updated');
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<List | null>(null);

  const lists = listsQuery.data;
  const items = itemsQuery.data;

  const cards = useMemo(() => {
    const byList = new Map<string, ListItem[]>();
    for (const item of items ?? []) {
      const group = byList.get(item.list_id);
      if (group) {
        group.push(item);
      } else {
        byList.set(item.list_id, [item]);
      }
    }

    const term = search.trim().toLowerCase();
    const rows = (lists ?? [])
      .filter((list) => term === '' || list.title.toLowerCase().includes(term))
      .map((list) => {
        const listItems = (byList.get(list.id) ?? []).sort((a, b) => a.position - b.position);
        let touched = list.updated_at;
        for (const item of listItems) {
          if (item.updated_at > touched) touched = item.updated_at;
        }
        return {
          list,
          items: listItems,
          done: listItems.filter((item) => item.is_done).length,
          touched,
        };
      });

    rows.sort((a, b) => {
      if (sort === 'name') return a.list.title.localeCompare(b.list.title, 'pt-BR');
      if (sort === 'created') return b.list.created_at.localeCompare(a.list.created_at);
      return b.touched.localeCompare(a.touched);
    });
    return rows;
  }, [lists, items, search, sort]);

  const pending = listsQuery.isPending || itemsQuery.isPending;
  const failed = listsQuery.isError || itemsQuery.isError;
  const totalLists = lists?.length ?? 0;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Listas"
        subtitle="Tudo o que vocês precisam, reunido e sempre à mão."
        action={
          <Button icon={<Plus className="h-[18px] w-[18px]" />} onClick={() => setCreating(true)}>
            Criar novo
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-4">
        <SearchField
          className="min-w-0 flex-1 basis-64"
          value={search}
          onChange={setSearch}
          placeholder="Buscar listas"
        />
        <label className="flex items-center gap-2 text-sm text-stone-500 dark:text-stone-400">
          <span>Ordenar por</span>
          <select
            value={sort}
            onChange={(event) => {
              const value = event.target.value;
              if (isSortKey(value)) setSort(value);
            }}
            className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-sm font-medium text-stone-900 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-500/15 dark:border-stone-800 dark:bg-stone-900/50 dark:text-white"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {pending ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-72 rounded-3xl" />
          <Skeleton className="h-72 rounded-3xl" />
          <Skeleton className="h-72 rounded-3xl" />
        </div>
      ) : failed ? (
        <ErrorState
          message={friendlyError(
            listsQuery.error ?? itemsQuery.error,
            'Não foi possível carregar as listas.',
          )}
          onRetry={() => {
            void listsQuery.refetch();
            void itemsQuery.refetch();
          }}
        />
      ) : totalLists === 0 ? (
        <EmptyState
          icon={ListIcon}
          title="Nenhuma lista ainda"
          description="Criem a primeira. Por exemplo: Compras da semana."
        >
          <Button onClick={() => setCreating(true)} icon={<Plus className="h-4 w-4" />}>
            Criar lista
          </Button>
        </EmptyState>
      ) : cards.length === 0 ? (
        <EmptyState
          icon={ListIcon}
          title="Nada encontrado"
          description="Nenhuma lista combina com a sua busca."
        />
      ) : (
        <div className="stagger grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map(({ list, items: listItems, done, touched }) => (
            <ListGridCard
              key={list.id}
              list={list}
              items={listItems}
              done={done}
              touched={touched}
              onDelete={() => setToDelete(list)}
            />
          ))}
        </div>
      )}

      <NewListModal open={creating} onClose={() => setCreating(false)} />

      <ConfirmDialog
        open={toDelete !== null}
        title="Excluir lista"
        message={`Tem certeza que deseja excluir a lista "${toDelete?.title ?? ''}"?`}
        confirmLabel="Excluir"
        loading={deleteList.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (!toDelete) return;
          deleteList.mutate(toDelete.id, { onSettled: () => setToDelete(null) });
        }}
      />
    </div>
  );
}
