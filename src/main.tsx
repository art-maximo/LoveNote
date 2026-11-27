import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/playfair-display';
import './index.css';
import App from './App';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { AppToaster } from './components/ui/AppToaster';
import { SessionCacheGuard } from './components/SessionCacheGuard';
import { queryClient } from './lib/queryClient';
import { registerServiceWorker } from './lib/pwa';
import { initInstall } from './lib/pwaInstall';
import { initPrefs } from './lib/prefs';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Elemento #root não encontrado no index.html');
}

initPrefs();

// PWA: aviso de instalação e service worker (este só existe na versão publicada)
initInstall();
registerServiceWorker();

createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <SessionCacheGuard />
            <App />
            <AppToaster />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
);