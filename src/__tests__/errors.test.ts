import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TIMEOUT_MESSAGE, friendlyError } from '../lib/errors';

describe('friendlyError', () => {
  beforeEach(() => {
    vi.stubGlobal('navigator', { onLine: true });
  });

  it('traduz credenciais inválidas', () => {
    expect(friendlyError({ code: 'invalid_credentials' })).toBe('Usuário ou senha incorretos.');
  });

  it('traduz timeout e falha de rede', () => {
    expect(friendlyError(new Error(TIMEOUT_MESSAGE))).toContain('demorou demais');
    expect(friendlyError(new Error('Failed to fetch'))).toContain('conectar ao servidor');
  });

  it('usa o texto padrão para erros desconhecidos', () => {
    expect(friendlyError({ code: 'zzz' }, 'padrão')).toBe('padrão');
  });
});

describe('friendlyError sem internet', () => {
  it('avisa quando o navegador está offline', () => {
    vi.stubGlobal('navigator', { onLine: false });
    expect(friendlyError(new Error('qualquer'))).toBe('Você está sem conexão com a internet.');
  });
});
