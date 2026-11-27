import { describe, expect, it } from 'vitest';
import { positionBetween } from '../utils/ordering';

describe('positionBetween', () => {
  it('fica entre dois vizinhos', () => {
    expect(positionBetween(1, 2)).toBe(1.5);
  });

  it('vai antes do primeiro e depois do último', () => {
    expect(positionBetween(undefined, 5)).toBe(4);
    expect(positionBetween(5, undefined)).toBe(6);
  });

  it('lista vazia gera uma posição válida', () => {
    expect(Number.isFinite(positionBetween(undefined, undefined))).toBe(true);
  });
});
