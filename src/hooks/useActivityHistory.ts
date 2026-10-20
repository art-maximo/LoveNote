import { useEffect, useMemo, useRef } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryKeys';
import { fetchActivityPage } from '../services/activitiesService';
import type { ActivityFilters } from '../services/activitiesService';
import type { Activity } from '../types/activity';
import { useActivities } from './useActivities';
import { useWorkspaceId } from './useWorkspaceId';

const PAGE_SIZE = 30;

// Histórico completo, carregado por partes (da mais nova para a mais antiga).
export function useActivityHistory(filters: ActivityFilters) {
  const workspaceId = useWorkspaceId();
  const queryClient = useQueryClient();
  // As atividades mais recentes, mantidas em dia pelo Realtime
  const recent = useActivities();

  const query = useInfiniteQuery({
    queryKey: queryKeys.activitiesHistory(
      workspaceId,
      filters.actorId,
      filters.entityTypes?.join(',') ?? 'all',
    ),
    queryFn: ({ pageParam }) => fetchActivityPage(workspaceId, filters, pageParam, PAGE_SIZE),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage: Activity[]) =>
      lastPage.length === PAGE_SIZE ? lastPage[lastPage.length - 1].created_at : undefined,
  });

  // Junta as páginas, sem repetidas, da mais nova para a mais antiga.
  const pages = query.data?.pages;
  const activities = useMemo(() => {
    const seen = new Set<string>();
    const merged: Activity[] = [];
    for (const page of pages ?? []) {
      for (const activity of page) {
        if (seen.has(activity.id)) continue;
        seen.add(activity.id);
        merged.push(activity);
      }
    }
    return merged.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [pages]);

  // Quando chega uma atividade nova pelo Realtime, o histórico é atualizado.
  // O pequeno atraso agrupa várias atividades seguidas em uma só atualização.
  const latest = recent.data?.[0];
  const stamp = latest ? `${latest.id}|${latest.created_at}` : null;
  const lastStampRef = useRef<string | null>(null);

  useEffect(() => {
    if (stamp === null) return;
    if (lastStampRef.current === null) {
      lastStampRef.current = stamp;
      return;
    }
    if (lastStampRef.current === stamp) return;
    lastStampRef.current = stamp;

    const timer = window.setTimeout(() => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.activitiesHistoryAll(workspaceId),
      });
    }, 600);
    return () => window.clearTimeout(timer);
  }, [stamp, queryClient, workspaceId]);

  return { query, activities };
}