import { Link } from 'react-router-dom';
import { SectionHeader } from './SectionHeader';
import { ActivityAvatar } from '../activities/ActivityAvatar';
import { ErrorState } from '../ui/ErrorState';
import { Skeleton } from '../ui/Skeleton';
import { useActivities } from '../../hooks/useActivities';
import { useAuth } from '../../hooks/useAuth';
import {
  actorLabel,
  actorPerson,
  activityLink,
  describeActivity,
} from '../../lib/activities';
import { friendlyError } from '../../lib/errors';
import { formatRelative } from '../../utils/relativeTime';

// "Atividade recente": o que vocês dois fizeram por último.
export function ActivitySection() {
  const query = useActivities();
  const { profile, partner } = useAuth();
  const activities = (query.data ?? []).slice(0, 4);

  return (
    <section>
      <SectionHeader
        title="Atividade recente"
        subtitle="Atualizações de vocês"
        to="/atividades"
        linkLabel="Histórico"
      />

      <div className="mt-4">
        {query.isPending ? (
          <div className="space-y-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : query.isError ? (
          <ErrorState
            message={friendlyError(query.error, 'Não foi possível carregar as atividades.')}
            onRetry={() => void query.refetch()}
          />
        ) : activities.length === 0 ? (
          <p className="border-y border-stone-200 py-8 text-center text-sm text-stone-500 dark:border-stone-800 dark:text-stone-400">
            Nenhuma atividade ainda. Criem uma tarefa, lista ou anotação!
          </p>
        ) : (
          <ul className="divide-y divide-stone-200 border-y border-stone-200 dark:divide-stone-800 dark:border-stone-800">
            {activities.map((activity) => {
              const person = actorPerson(activity.actor_id, profile, partner);
              const link = activityLink(activity);
              const content = (
                <>
                  <ActivityAvatar
                    name={person.name}
                    tone={person.tone}
                    entityType={activity.entity_type}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm">
                      <span className="font-semibold">
                        {actorLabel(activity.actor_id, profile, partner)}
                      </span>{' '}
                      {describeActivity(activity)}
                    </span>
                    <span className="mt-1 block text-xs text-stone-400 dark:text-stone-500">
                      {formatRelative(activity.created_at)}
                    </span>
                  </span>
                </>
              );
              const rowClass = 'flex items-center gap-4 px-1 py-4';
              return (
                <li key={activity.id}>
                  {link ? (
                    <Link
                      to={link}
                      className={`${rowClass} transition hover:bg-stone-100/60 dark:hover:bg-white/5`}
                    >
                      {content}
                    </Link>
                  ) : (
                    <div className={rowClass}>{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}