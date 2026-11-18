import { Avatar } from '../ui/Avatar';
import { activityIcon } from '../../lib/activities';

interface ActivityAvatarProps {
  name: string;
  tone: 'me' | 'partner';
  // Tipo do item ("task", "list", "note"...), que define o ícone do selinho
  entityType: string;
  size?: 'sm' | 'md' | 'lg';
}

// Avatar de quem fez a ação, com um selinho do tipo de item no canto.
export function ActivityAvatar({ name, tone, entityType, size = 'md' }: ActivityAvatarProps) {
  const Icon = activityIcon(entityType);

  return (
    <span className="relative inline-flex shrink-0">
      <Avatar name={name} tone={tone} size={size} />
      <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-rose-600 ring-2 ring-stone-50 dark:bg-stone-900 dark:text-rose-400 dark:ring-stone-950">
        <Icon className="h-3 w-3" />
      </span>
    </span>
  );
}