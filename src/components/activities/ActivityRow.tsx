import { Link } from 'react-router-dom';
import { ActivityAvatar } from './ActivityAvatar';
import { activityLink, describeActivity } from '../../lib/activities';
import type { Activity } from '../../types/activity';
import { formatTime } from '../../utils/dayLabel';

interface ActivityRowProps {
  activity: Activity;
  // Quem fez a ação ("Você", "Maria"...)
  actor: string;
  // Nome real e cor do avatar de quem fez a ação
  person: { name: string; tone: 'me' | 'partner' };
}

const rowClass = 'flex items-center gap-4 px-1 py-4';

export function ActivityRow({ activity, actor, person }: ActivityRowProps) {
  const link = activityLink(activity);

  const content = (
    <>
      <ActivityAvatar name={person.name} tone={person.tone} entityType={activity.entity_type} />
      <span className="min-w-0 flex-1 break-words text-sm">
        <span className="font-semibold">{actor}</span> {describeActivity(activity)}
      </span>
      <span className="shrink-0 text-xs tabular-nums text-stone-400 dark:text-stone-500">
        {formatTime(activity.created_at)}
      </span>
    </>
  );

  if (link === null) {
    return (
      <li>
        <div className={rowClass}>{content}</div>
      </li>
    );
  }

  return (
    <li>
      <Link
        to={link}
        className={`${rowClass} transition hover:bg-stone-100/60 dark:hover:bg-white/5`}
      >
        {content}
      </Link>
    </li>
  );
}
