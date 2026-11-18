import { AvatarStack } from '../ui/Avatar';
import type { ConnectionStatus } from '../../contexts/realtime-context';
import { useAuth } from '../../hooks/useAuth';
import { useConnection } from '../../hooks/useConnection';

const DOT: Record<ConnectionStatus, string> = {
  connecting: 'bg-amber-400',
  connected: 'bg-emerald-500',
  synced: 'bg-emerald-500',
  reconnecting: 'bg-amber-400',
  offline: 'bg-red-500',
};

const LABEL: Record<ConnectionStatus, string> = {
  connecting: 'Conectando...',
  connected: 'Espaço compartilhado',
  synced: 'Sincronizado',
  reconnecting: 'Reconectando...',
  offline: 'Sem conexão',
};

// O cartão "Artur & Ana" do menu lateral. O pontinho mostra a conexão.
export function CoupleCard() {
  const { profile, partner } = useAuth();
  const { status, partnerOnline } = useConnection();

  if (!profile) return null;

  const names = partner ? `${profile.display_name} & ${partner.display_name}` : profile.display_name;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-3.5 border-y border-stone-200 px-6 py-4 dark:border-stone-800/80"
    >
      <AvatarStack
        me={profile.display_name}
        partner={partner?.display_name ?? null}
        partnerOnline={partnerOnline}
        size="md"
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{names}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
          <span className={`h-1.5 w-1.5 rounded-full ${DOT[status]}`} aria-hidden="true" />
          {LABEL[status]}
        </p>
      </div>
    </div>
  );
}