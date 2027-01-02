import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Connect, type Plugin } from 'vite';
/// <reference types="vitest/config" />
import { VitePWA } from 'vite-plugin-pwa';

// dev and preview need the same /app/* rewrite that vercel.json does in production
const appRewrite: Connect.NextHandleFunction = (req, _res, next) => {
  const path = req.url?.split('?')[0] ?? '';
  if (/^\/app(\/[^.]*)?$/.test(path)) req.url = '/app/index.html';
  next();
};
const appRoutes: Plugin = {
  name: 'app-routes',
  configureServer: (server) => void server.middlewares.use(appRewrite),
  configurePreviewServer: (server) => void server.middlewares.use(appRewrite),
};

// `--mode native` builds only the app, for the Android shell: no landing pages, no service worker
export default defineConfig(({ mode }) => ({
  appType: 'mpa',
  build:
    mode === 'native'
      ? { outDir: 'dist-native', rolldownOptions: { input: { app: 'app/index.html' } } }
      : { rolldownOptions: { input: { landing: 'index.html', landingEn: 'en/index.html', app: 'app/index.html' } } },
  test: { include: ['src/**/*.test.ts'] },
  plugins: [
    appRoutes,
    react(),
    tailwindcss(),
    VitePWA({
      disable: mode === 'native',
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
        globIgnores: ['og.png'],
        navigateFallback: '/app/index.html',
        navigateFallbackAllowlist: [/^\/app/],
      },
      manifest: {
        id: '/app/',
        start_url: '/app/',
        // no trailing slash: the home route is /app, and outside the scope Chrome shows its address bar
        scope: '/app',
        name: 'فورة',
        short_name: 'فورة',
        lang: 'ar-EG',
        dir: 'rtl',
        display: 'standalone',
        theme_color: '#10261c',
        background_color: '#10261c',
        icons: [
          { src: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
}));
