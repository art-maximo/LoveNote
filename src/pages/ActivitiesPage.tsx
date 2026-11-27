import { useMemo, useState } from 'react';
import { History } from 'lucide-react';
import { ActivityRow } from '../components/activities/ActivityRow';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { PageHeader } from '../components/ui/PageHeader';
import { Segmented } from '../components/ui/Segmented';
import { Skeleton } from '../components/ui/Skeleton';
import { Spinner } from '../components/ui/Spinner';
import { useActivityHistory } from '../hooks/useActivityHistory';
import { useAuth } from '../hooks/useAuth';
import { actorLabel, actorPerson } from '../lib/activities';
import { friendlyError } from '../lib/errors';
import type { ActivityFilters } from '../services/activitiesService';
import type { Activity } from '../types/activity';
import { dayKey, formatDayHeading } from '../utils/dayLabel';

type PersonFilter = 'all' | 'mine' | 'partner';
type TypeFilter = 'all' | 'lists' | 'tasks' | 'notes' | 'plans';

// Quais tipos de item cada filtro inclui
const TYPE_ENTITIES: Record<TypeFilter, string[] | null> = {
  all: null,
  lists: ['list', 'list_item'],
  tasks: ['task'],
  notes: ['note'],
  plans: ['plan'],
};

const TYPE_OPTIONS: Array<{ value: TypeFilter; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'lists', label: 'Listas' },
  { value: 'tasks', label: 'Tarefas' },
  { value: 'notes', label: 'Anotações' },
  { value: 'plans', label: 'Planejamentos' },
];

export function ActivitiesPage() {
  const { profile, partner } = useAuth();
  const [person, setPerson] = useState<PersonFilter>('all');
  const [type, setType] = useState<TypeFilter>('all');

  const myId = profile?.id ?? null;
  const partnerId = partner?.id ?? null;

  const filters = useMemo<ActivityFilters>(
    () => ({
      actorId: person === 'mine' ? myId : person === 'partner' ? partnerId : null,
      entityTypes: TYPE_ENTITIES[type],
    }),
    [person, type, myId, partnerId],
  );

  const { query, activities } = useActivityHistory(filters);

  // Agrupa por dia, mantendo a ordem (da mais nova para a mais antiga).
  const groups = useMemo(() => {
    const map = new Map<string, Activity[]>();
    for (const activity of activities) {
      const key = dayKey(activity.created_at);
      const list = map.get(key);
      if (list) {
        list.push(activity);
      } else {
        map.set(key, [activity]);
      }
    }
    return Array.from(map.entries());
  }, [activities]);

  const personOptions: Array<{ value: PersonFilter; label: string }> = [
    { value: 'all', label: 'Todas' },
    { value: 'mine', label: 'Minhas' },
    { value: 'partner', label: partner ? `De ${partner.display_name}` : 'Do parceiro' },
  ];

  const filtering = person !== 'all' || type !== 'all';

  return (
    <div className="space-y-8">
      <PageHeader
        title="Atividades"
        subtitle="O histórico de tudo que vocês fizeram no app."
      />

      <div className="flex flex-wrap items-center gap-3">
        {partner && (
          <Segmented
            ariaLabel="Filtrar por pessoa"
            value={person}
            options={personOptions}
            onChange={setPerson}
          />
        )}
        <Segmented
          ariaLabel="Filtrar por tipo"
          value={type}
          options={TYPE_OPTIONS}
          onChange={setType}
        />
      </div>

      <div>
        {query.isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : query.isError && activities.length === 0 ? (
          <ErrorState
            message={friendlyError(query.error, 'Não foi possível carregar o histórico.')}
            onRetry={() => void query.refetch()}
          />
        ) : activities.length === 0 ? (
          <EmptyState
            icon={History}
            title={filtering ? 'Nada encontrado' : 'Nenhuma atividade ainda'}
            description={
              filtering
                ? 'Nenhuma atividade combina com esses filtros.'
                : 'Crie uma tarefa, uma lista ou uma anotação e o histórico começa a aparecer aqui.'
            }
          />
        ) : (
          <div className="space-y-10">
            {groups.map(([key, items]) => (
              <section key={key}>
                <h2 className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-rose-600 dark:text-rose-400">
                  {formatDayHeading(key)}
                </h2>
                <ul className="stagger divide-y divide-stone-200 border-y border-stone-200 dark:divide-stone-800 dark:border-stone-800">
                  {items.map((activity) => (
                    <ActivityRow
                      key={activity.id}
                      activity={activity}
                      actor={actorLabel(activity.actor_id, profile, partner)}
                      person={actorPerson(activity.actor_id, profile, partner)}
                    />
                  ))}
                </ul>
              </section>
            ))}

            <div className="flex flex-col items-center gap-2 pb-2">
              {query.isFetchNextPageError && (
                <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
                  Não foi possível carregar mais atividades.
                </p>
              )}
              {query.hasNextPage ? (
                <button
                  type="button"
                  onClick={() => void query.fetchNextPage()}
                  disabled={query.isFetchingNextPage}
                  className="inline-flex items-center gap-2 rounded-xl border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 disabled:opacity-60 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                >
                  {query.isFetchingNextPage && <Spinner className="h-4 w-4" />}
                  Carregar mais
                </button>
              ) : (
                <p className="text-xs text-stone-400">Fim do histórico.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}