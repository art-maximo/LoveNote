import { describe, expect, it } from 'vitest';
import { canEditTask, canToggleTask, compareTasks } from '../utils/tasks';
import type { Task } from '../types';

function task(overrides: Partial<Task> = {}): Task {
  return {
    id: 't',
    workspace_id: 'w',
    title: 'Tarefa',
    description: null,
    is_done: false,
    completed_at: null,
    priority: 'medium',
    due_date: null,
    assignee_id: null,
    allow_partner_edit: false,
    created_by: 'me',
    deleted_at: null,
    version: 1,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('compareTasks', () => {
  it('coloca pendentes antes das concluídas', () => {
    const list = [task({ id: 'a', is_done: true }), task({ id: 'b' })];
    expect(list.sort(compareTasks).map((t) => t.id)).toEqual(['b', 'a']);
  });

  it('ordena pendentes por prazo, com "sem prazo" no fim', () => {
    const list = [
      task({ id: 'sem' }),
      task({ id: 'tarde', due_date: '2026-05-10' }),
      task({ id: 'cedo', due_date: '2026-05-01' }),
    ];
    expect(list.sort(compareTasks).map((t) => t.id)).toEqual(['cedo', 'tarde', 'sem']);
  });

  it('desempata por prioridade e depois por antiguidade', () => {
    const list = [
      task({ id: 'baixa', priority: 'low' }),
      task({ id: 'alta-nova', priority: 'high', created_at: '2026-02-01T00:00:00Z' }),
      task({ id: 'alta-velha', priority: 'high' }),
    ];
    expect(list.sort(compareTasks).map((t) => t.id)).toEqual([
      'alta-velha',
      'alta-nova',
      'baixa',
    ]);
  });

  it('mostra a concluída mais recente primeiro', () => {
    const list = [
      task({ id: 'velha', is_done: true, completed_at: '2026-03-01T00:00:00Z' }),
      task({ id: 'nova', is_done: true, completed_at: '2026-04-01T00:00:00Z' }),
    ];
    expect(list.sort(compareTasks).map((t) => t.id)).toEqual(['nova', 'velha']);
  });
});

describe('permissões de tarefa', () => {
  it('criador sempre edita', () => {
    expect(canEditTask(task(), 'me')).toBe(true);
  });

  it('parceiro só edita se o criador permitiu', () => {
    expect(canEditTask(task(), 'other')).toBe(false);
    expect(canEditTask(task({ allow_partner_edit: true }), 'other')).toBe(true);
  });

  it('responsável pode apenas marcar como concluída', () => {
    const t = task({ assignee_id: 'other' });
    expect(canEditTask(t, 'other')).toBe(false);
    expect(canToggleTask(t, 'other')).toBe(true);
    expect(canToggleTask(task(), 'other')).toBe(false);
  });
});
