import { supabase } from '../lib/supabaseClient';
import { withTimeout } from '../utils/async';

const TABLES = ['lists', 'list_items', 'tasks', 'notes', 'plans'] as const;

// Busca tudo o que ainda existe no espaço do casal (itens apagados ficam de fora).
// O RLS garante que só voltam dados do próprio espaço.
export async function buildBackup(workspaceId: string): Promise<string> {
  const entries = await Promise.all(
    TABLES.map(async (table) => {
      // Itens de lista são apagados de vez (sem deleted_at); os demais usam lixeira.
      const base = supabase.from(table).select('*').eq('workspace_id', workspaceId);
      const { data, error } = await withTimeout(
        table === 'list_items' ? base : base.is('deleted_at', null),
        30000,
      );
      if (error) throw error;
      return [table, data ?? []] as const;
    }),
  );

  return JSON.stringify(
    {
      app: 'LoveNote',
      exported_at: new Date().toISOString(),
      ...Object.fromEntries(entries),
    },
    null,
    2,
  );
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
