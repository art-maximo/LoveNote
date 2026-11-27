import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { ActivityAvatar } from '../activities/ActivityAvatar';
import { useAuth } from '../../hooks/useAuth';
import { useDismiss } from '../../hooks/useDismiss';
import { useNotifications } from '../../hooks/useNotifications';
import { activityLink, describeActivity } from '../../lib/activities';
import { formatRelative } from '../../utils/relativeTime';

interface NotificationsMenuProps {
  // "sidebar" = linha do menu lateral (computador); "header" = só o sino (celular)
  variant: 'sidebar' | 'header';
  // Menu lateral recolhido: só o ícone
  collapsed?: boolean;
}

// Novidades da outra pessoa. O pontinho rosa avisa quando há algo que você ainda não viu.
export function NotificationsMenu({ variant, collapsed = false }: NotificationsMenuProps) {
  const { partner } = useAuth();
  const { items, hasUnread, seenAt, markSeen } = useNotifications();
  const [open, setOpen] = useState(false);
  // O que já tinha sido visto ANTES de abrir (para destacar as novidades no painel)
  const [baseline, setBaseline] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  function toggle() {
    if (!open) {
      setBaseline(seenAt);
      markSeen();
    }
    setOpen((value) => !value);
  }

  const panelPosition =
    variant === 'sidebar'
      ? collapsed
        ? 'absolute bottom-0 left-full ml-3 w-80'
        : 'absolute bottom-full left-3 mb-2 w-80'
      : 'absolute right-0 top-full mt-2 w-[min(20rem,calc(100vw-2rem))]';

  const partnerName = partner?.display_name ?? 'Alguém';

  return (
    <div ref={ref} className="relative">
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={toggle}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={collapsed ? 'Notificações' : undefined}
          title={collapsed ? 'Notificações' : undefined}
          className={`relative flex w-full items-center rounded-xl py-3 text-[0.9375rem] font-medium text-stone-600 transition hover:bg-stone-200/50 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/5 dark:hover:text-stone-100 ${
            collapsed ? 'justify-center' : 'gap-3.5 px-4'
          }`}
        >
          <Bell className="h-5 w-5" />
          {!collapsed && <span className="flex-1 text-left">Notificações</span>}
          {hasUnread && (
            <span
              className={`h-2 w-2 rounded-full bg-rose-400 ${
                collapsed ? 'absolute right-3 top-2.5' : ''
              }`}
              aria-label="Há novidades"
            />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={toggle}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label="Notificações"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-200/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/5 dark:hover:text-stone-100"
        >
          <Bell className="h-5 w-5" />
          {hasUnread && (
            <span
              className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-400"
              aria-label="Há novidades"
            />
          )}
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Novidades"
          className={`animate-fade-in z-40 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl dark:border-stone-700 dark:bg-stone-900 ${panelPosition}`}
        >
          <p className="px-3 py-2 text-sm font-semibold">Novidades de {partnerName}</p>

          {items.length === 0 ? (
            <p className="px-3 pb-3 text-sm text-stone-500 dark:text-stone-400">
              Nada de novo por aqui ainda.
            </p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {items.map((activity) => {
                const link = activityLink(activity);
                const unread = activity.created_at > baseline;
                const content = (
                  <>
                    <ActivityAvatar
                      name={partnerName}
                      tone="partner"
                      entityType={activity.entity_type}
                      size="sm"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-sm">
                        <span className="font-semibold">{partnerName}</span>{' '}
                        {describeActivity(activity)}
                      </span>
                      <span className="mt-0.5 block text-xs text-stone-400">
                        {formatRelative(activity.created_at)}
                      </span>
                    </span>
                    {unread && <span className="h-2 w-2 shrink-0 rounded-full bg-rose-400" />}
                  </>
                );
                const rowClass = 'flex items-center gap-3 rounded-xl px-3 py-2.5';
                return (
                  <li key={activity.id}>
                    {link ? (
                      <Link
                        to={link}
                        onClick={close}
                        className={`${rowClass} transition hover:bg-stone-100 dark:hover:bg-white/5`}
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

          <Link
            to="/atividades"
            onClick={close}
            className="mt-1 block rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-stone-100 dark:text-rose-400 dark:hover:bg-white/5"
          >
            Ver histórico completo
          </Link>
        </div>
      )}
    </div>
  );
}