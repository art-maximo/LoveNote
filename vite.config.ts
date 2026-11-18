import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Avisa e deixa a pessoa escolher quando atualizar (ver src/lib/pwa.ts)
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: '/',
        name: 'LoveNote',
        short_name: 'LoveNote',
        description: 'O espaço de vocês dois: listas, tarefas, anotações e planos em tempo real.',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#130a0d',
        theme_color: '#c93a62',
        categories: ['productivity', 'lifestyle'],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        shortcuts: [
          { name: 'Tarefas', short_name: 'Tarefas', url: '/tarefas' },
          { name: 'Listas', short_name: 'Listas', url: '/listas' },
          { name: 'Anotações', short_name: 'Notas', url: '/notas' },
        ],
      },
      workbox: {
        // Só os arquivos do app (inclui as fontes). Não há cache de dados:
        // nenhuma chamada ao Supabase passa pelo service worker.
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest,woff2}'],
        // Alfabetos que o app não usa não precisam ser guardados antecipadamente.
        globIgnores: ['**/*vietnamese*.woff2', '**/*cyrillic*.woff2', '**/*latin-ext*.woff2'],
        // Abrir qualquer rota sem internet carrega a casca do app.
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});