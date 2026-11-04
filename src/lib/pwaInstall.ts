// Estado da instalação do app. Fica fora do React para não perder o aviso do
// navegador (o evento pode chegar enquanto a pessoa está em outra página).

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface InstallState {
  // O navegador oferece a instalação agora (Chrome, Edge, Android)
  canInstall: boolean;
  // Já está rodando como app instalado
  standalone: boolean;
  // iPhone/iPad: a instalação é manual, pelo menu Compartilhar
  ios: boolean;
}

function detectStandalone(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return window.matchMedia('(display-mode: standalone)').matches || iosStandalone;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let snapshot: InstallState = { canInstall: false, standalone: false, ios: false };
const listeners = new Set<() => void>();

function update(next: Partial<InstallState>): void {
  snapshot = { ...snapshot, ...next };
  for (const listener of listeners) listener();
}

// Chamado uma vez, antes de o app aparecer.
export function initInstall(): void {
  snapshot = {
    canInstall: false,
    standalone: detectStandalone(),
    ios: /iphone|ipad|ipod/i.test(navigator.userAgent),
  };

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    update({ canInstall: true });
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    update({ canInstall: false, standalone: true });
  });
}

export function subscribeInstall(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getInstallSnapshot(): InstallState {
  return snapshot;
}

// Abre a janela de instalação do navegador.
export async function promptInstall(): Promise<void> {
  if (!deferredPrompt) return;
  const event = deferredPrompt;
  deferredPrompt = null;
  update({ canInstall: false });
  await event.prompt();
  await event.userChoice;
}