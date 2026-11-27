import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { friendlyError } from '../lib/errors';
import { queryKeys } from '../lib/queryKeys';
import { createTask } from '../services/tasksService';
import type { Task, TaskPriority } from '../types';
import { upsertById } from '../utils/cache';
import { assertOnline } from '../utils/network';
import { useWorkspaceId } from './useWorkspaceId';

interface CreateTaskInput {
  title: string;
  priority: TaskPriority;
  // AAAA-MM-DD ou null (sem prazo)
  dueDate: string | null;
}

// Criar tarefa já com prioridade e prazo (usado pelo modal "Nova tarefa").
export function useCreateTaskWithDetails() {
  const queryClient = useQueryClient();
  const workspaceId = useWorkspaceId();
  const key = queryKeys.tasks(workspaceId);

  return useMutation({
    mutationFn: async (input: CreateTaskInput) => {
      assertOnline();
      return createTask(workspaceId, input.title, {
        priority: input.priority,
        dueDate: input.dueDate,
      });
    },
    onSuccess: (row) => {
      queryClient.setQueryData<Task[]>(key, (old) => upsertById(old, row));
    },
    onError: (error) => {
      toast.error(friendlyError(error, 'Não foi possível criar a tarefa.'));
    },
  });
}
