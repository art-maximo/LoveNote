// Chaves do cache. O Realtime usa as mesmas chaves.
export const queryKeys = {
  lists: (workspaceId: string) => ['lists', workspaceId] as const,
  listItems: (workspaceId: string) => ['list_items', workspaceId] as const,
  tasks: (workspaceId: string) => ['tasks', workspaceId] as const,
  notes: (workspaceId: string) => ['notes', workspaceId] as const,
  plans: (workspaceId: string) => ['plans', workspaceId] as const,
  // As atividades mais recentes (dashboard), mantidas pelo Realtime
  activities: (workspaceId: string) => ['activities', workspaceId] as const,
  // Histórico completo e paginado, uma entrada para cada combinação de filtros
  activitiesHistory: (workspaceId: string, actor: string | null, types: string) =>
    ['activities-history', workspaceId, actor ?? 'all', types] as const,
  activitiesHistoryAll: (workspaceId: string) => ['activities-history', workspaceId] as const,
};