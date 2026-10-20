import { supabase } from '../lib/supabaseClient';
import type { Activity } from '../types/activity';

// As atividades mais recentes do workspace (da mais nova para a mais antiga).
export async function fetchActivities(workspaceId: string, limit = 30): Promise<Activity[]> {
  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as Activity[];
}

export interface ActivityFilters {
  // Só as ações desta pessoa (null = todas)
  actorId: string | null;
  // Só estes tipos de item, ex.: ['task'] (null = todos)
  entityTypes: string[] | null;
}

// Uma página do histórico. `before` é a data da última atividade da página
// anterior (null = primeira página). Usa "menor ou igual" para nunca pular
// atividades que tenham a mesma hora; as repetidas são descartadas depois.
export async function fetchActivityPage(
  workspaceId: string,
  filters: ActivityFilters,
  before: string | null,
  limit: number,
): Promise<Activity[]> {
  let query = supabase.from('activities').select('*').eq('workspace_id', workspaceId);

  if (filters.actorId) query = query.eq('actor_id', filters.actorId);
  if (filters.entityTypes) query = query.in('entity_type', filters.entityTypes);
  if (before) query = query.lte('created_at', before);

  const { data, error } = await query.order('created_at', { ascending: false }).limit(limit);
  if (error) throw error;
  return (data ?? []) as Activity[];
}