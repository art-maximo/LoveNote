import { registerSW } from 'virtual:pwa-register';
import { toast } from 'sonner';

// Registra o service worker (só existe na versão publicada, não no npm run dev).
export function registerServiceWorker(): void {
  const updateServiceWorker = registerSW({
    immediate: true,

    // Há uma versão nova pronta: a pessoa escolhe quando atualizar.
    onNeedRefresh() {
      toast('Nova versão disponível', {
        id: 'pwa-update',
        description: 'Atualize para usar as novidades.',
        duration: Infinity,
        closeButton: true,
        action: {
          label: 'Atualizar',
          onClick: () => {
            void updateServiceWorker(true);
          },
        },
      });
    },

    // Ao voltar para o app (principalmente no celular), confere se há versão nova.
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          void registration.update();
        }
      });
    },

    onRegisterError(error) {
      if (import.meta.env.DEV) console.error('[pwa]', error);
    },
  });
}