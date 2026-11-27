import { describe, expect, it } from 'vitest';
import { isBusy, runSerial } from '../lib/rowQueue';

describe('rowQueue', () => {
  it('executa alterações do mesmo registro na ordem', async () => {
    const order: number[] = [];
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    const first = runSerial('x', async () => {
      await wait(20);
      order.push(1);
    });
    const second = runSerial('x', async () => {
      order.push(2);
    });

    expect(isBusy('x')).toBe(true);
    await Promise.all([first, second]);
    expect(order).toEqual([1, 2]);
    expect(isBusy('x')).toBe(false);
  });

  it('um erro não trava as alterações seguintes', async () => {
    const failing = runSerial('y', () => Promise.reject(new Error('falhou')));
    const next = runSerial('y', () => Promise.resolve('ok'));
    await expect(failing).rejects.toThrow('falhou');
    await expect(next).resolves.toBe('ok');
    expect(isBusy('y')).toBe(false);
  });
});
