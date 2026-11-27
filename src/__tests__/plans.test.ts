import { describe, expect, it } from 'vitest';
import { REMOVE_KEY, applyPlanPatch, mergeData, sameValue } from '../lib/plans/patch';
import type { Plan } from '../types';

describe('mergeData', () => {
  it('altera só as chaves informadas', () => {
    const next = mergeData({ a: 1, b: 2 }, { b: 3 });
    expect(next).toEqual({ a: 1, b: 3 });
  });

  it('remove chaves marcadas e não muda o original', () => {
    const base = { a: 1, b: 2 };
    expect(mergeData(base, { a: REMOVE_KEY })).toEqual({ b: 2 });
    expect(base).toEqual({ a: 1, b: 2 });
  });
});

describe('applyPlanPatch', () => {
  const plan = {
    id: 'p',
    title: 'Viagem',
    data: { place: 'Rio' },
    starts_on: null,
  } as unknown as Plan;

  it('aplica título, dados e data de início', () => {
    const next = applyPlanPatch(plan, {
      title: 'Viagem ao Rio',
      data: { place: 'Niterói' },
      starts_on: '2026-07-01',
    });
    expect(next.title).toBe('Viagem ao Rio');
    expect(next.data).toEqual({ place: 'Niterói' });
    expect(next.starts_on).toBe('2026-07-01');
  });

  it('permite limpar a data de início com null', () => {
    const withDate = { ...plan, starts_on: '2026-07-01' } as Plan;
    expect(applyPlanPatch(withDate, { starts_on: null }).starts_on).toBeNull();
  });

  it('mantém o que não foi alterado', () => {
    expect(applyPlanPatch(plan, {})).toEqual(plan);
  });
});

describe('sameValue', () => {
  it('ignora a ordem das chaves', () => {
    expect(sameValue({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 })).toBe(true);
  });

  it('diferencia valores diferentes', () => {
    expect(sameValue({ a: 1 }, { a: 2 })).toBe(false);
    expect(sameValue([1, 2], [2, 1])).toBe(false);
    expect(sameValue(null, undefined)).toBe(false);
  });
});
