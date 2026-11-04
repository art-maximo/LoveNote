import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { useInstall } from '../hooks/useInstall';

const STORAGE_KEY = 'lovenote-install-dismissed';
const SNOOZE_MS = 14 * 24 * 60 * 60 * 1000; // 14 dias

function isSnoozed(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw !== null && Date.now() - Number(raw) < SNOOZE_MS;
  } catch {
    return false;
  }
}

function snooze(): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Sem acesso ao localStorage (modo privado, por exemplo): ignora.
  }
}

// Convite para instalar o app. Só aparece quando faz sentido.
export function InstallBanner() {
  const { canInstall, standalone, ios, install } = useInstall();
  const [hidden, setHidden] = useState(() => isSnoozed());

  if (hidden || standalone) return null;
  if (!canInstall && !ios) return null;

  function dismiss() {
    snooze();
    setHidden(true);
  }

  return (
    <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500 text-white">
        <Download className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="font-medium">Instale o LoveNote</p>
        {canInstall ? (
          <>
            <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-400">
              Abra direto da tela inicial, em tela cheia, como um aplicativo.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => void install()}
                className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-600"
              >
                Instalar
              </button>
              <button
                type="button"
                onClick={dismiss}
                className="rounded-xl px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-rose-100 dark:text-stone-300 dark:hover:bg-rose-500/20"
              >
                Agora não
              </button>
            </div>
          </>
        ) : (
          <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-400">
            No iPhone, toque em <strong>Compartilhar</strong> (o quadrado com a seta) e depois em{' '}
            <strong>Adicionar à Tela de Início</strong>.
          </p>
        )}
      </div>

      {!canInstall && (
        <button
          type="button"
          onClick={dismiss}
          aria-label="Fechar"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-stone-400 transition hover:bg-rose-100 hover:text-stone-700 dark:hover:bg-rose-500/20"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}