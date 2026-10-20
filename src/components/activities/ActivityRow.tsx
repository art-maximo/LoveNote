import { Link } from 'react-router-dom';
import { activityIcon, activityLink, describeActivity } from '../../lib/activities';
import type { Activity } from '../../types/activity';
import { formatTime } from '../../utils/dayLabel';

interface ActivityRowProps {
  activity: Activity;
  // Quem fez a ação ("Você", "Maria"...)
  actor: string;
}

const rowClass = 'flex items-center gap-3 rounded-xl px-2 py-2.5';

export function ActivityRow({ activity, actor }: ActivityRowProps) {
  const Icon = activityIcon(activity.entity_type);
  const link = activityLink(activity);

  const content = (
    <>
      <span className="w-11 shrink-0 text-xs tabular-nums text-stone-400">
        {formatTime(activity.created_at)}
      </span>
      <Icon className="h-4 w-4 shrink-0 text-stone-400" />
      <span className="min-w-0 flex-1 break-words text-sm">
        <span className="font-medium">{actor}</span> {describeActivity(activity)}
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
        className={`${rowClass} transition hover:bg-stone-50 dark:hover:bg-stone-800/50`}
      >
        {content}
      </Link>
    </li>
  );
}