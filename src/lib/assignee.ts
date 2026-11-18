import type { Profile, Task } from '../types';

export interface AssigneeInfo {
  name: string;
  tone: 'me' | 'partner';
}

// Quem é o responsável por uma tarefa (null = ninguém ou desconhecido).
export function pickAssignee(
  task: Task,
  me: Profile | null,
  partner: Profile | null,
): AssigneeInfo | null {
  if (task.assignee_id === null) return null;
  if (me && task.assignee_id === me.id) return { name: me.display_name, tone: 'me' };
  if (partner && task.assignee_id === partner.id) {
    return { name: partner.display_name, tone: 'partner' };
  }
  return null;
}