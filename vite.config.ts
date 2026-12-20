import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallbackDenylist: [/^\/studio\//, /^\/qr-test\//, /^\/ui-wireframe\//],
      },
      manifest: {
        name: 'Smart X-Ray',
        short_name: 'SmartXRay',
        description:
          'Offline-first, crash-aware vehicle extrication & post-crash hazard cockpit for Indian Fire & Rescue (101) and NHAI Patrol (1033).',
        theme_color: '#FFFFFF',
        background_color: '#F8FAFC',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
});
