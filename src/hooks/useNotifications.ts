import { useCallback, useMemo, useState } from 'react';
import { useActivities } from './useActivities';
import { useAuth } from './useAuth';

// Guarda só "até quando já vi as novidades" neste aparelho (preferência local).
const STORAGE_KEY = 'lovenote-notifications-seen';

function readSeen(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function writeSeen(value: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Sem acesso ao localStorage (modo privado, por exemplo): ignora.
  }
}

// Novidades = as ações mais recentes da OUTRA pessoa.
export function useNotifications() {
  const { partner } = useAuth();
  const query = useActivities();
  const [seenAt, setSeenAt] = useState<string>(() => readSeen());

  const items = useMemo(() => {
    if (!partner) return [];
    return (query.data ?? []).filter((activity) => activity.actor_id === partner.id).slice(0, 8);
  }, [query.data, partner]);

  const hasUnread = items.some((activity) => activity.created_at > seenAt);

  const markSeen = useCallback(() => {
    const latest = items[0]?.created_at;
    if (!latest) return;
    setSeenAt(latest);
    writeSeen(latest);
  }, [items]);

  return { items, hasUnread, seenAt, markSeen };
}