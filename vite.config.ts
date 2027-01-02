import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        // Manual registration in src/main.tsx (update checks + reload on new worker)
        injectRegister: false,
        devOptions: {
          enabled: false
        },
        includeAssets: [
          'favicon.ico',
          'favicon.svg',
          'favicon-32x32.png',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png'
        ],
        manifest: {
          id: '/',
          name: 'Typing Wallah — Hindi & English Exam Typing Practice',
          short_name: 'TypingWallah',
          description:
            'Offline-ready Hindi (Mangal Remington GAIL, CBI & InScript) and English typing practice for MP CPCT, SSC, RRB, and High Court exams.',
          theme_color: '#0b1f3a',
          background_color: '#0b1f3a',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            }
          ]
        },
        workbox: {
          cacheId: 'typingwallah-v18',
          globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
          // Do NOT precache large optional PDF/DOCX vendor assets; the small filePassageParser chunk IS precached with the page/modal chunks that statically import it, so TXT import never depends on a lazy chunk fetch
          globIgnores: ['**/pdf.worker*.mjs', '**/vendor-pdfjs*.js', '**/vendor-fflate*.js'],
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/api(\/|$)/i,
            /^\/__\/auth\//i,
            /^\/sitemap\.xml$/i,
            /^\/sitemap-images\.xml$/i,
            /^\/robots\.txt$/i,
            /^\/llms\.txt$/i
          ],
          runtimeCaching: [
            // Explicitly NEVER cache auth, Firebase, Firestore, private APIs, or analytics
            {
              urlPattern:
                /^\/api(\/|$)|^\/__\/auth\/|firestore\.googleapis\.com|identitytoolkit\.googleapis\.com|securetoken\.googleapis\.com|firebase\.googleapis\.com|firebaseinstallations\.googleapis\.com|firebaseio\.com|firebasestorage\.googleapis\.com|google-analytics\.com|googletagmanager\.com/i,
              handler: 'NetworkOnly'
            },
            // Cache optional PDF/DOCX parser chunks lazily ONLY after a user opens document import
            {
              urlPattern: /\/assets\/(vendor-pdfjs|vendor-fflate|pdf\.worker).*\.(js|mjs)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'tw-v17-doc-import',
                expiration: { maxEntries: 8, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] }
              }
            },
            // Cache Google Fonts stylesheets & static font files for crisp offline Hindi/English rendering
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'tw-v17-google-fonts-css',
                expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 30 }
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'tw-v17-google-fonts-files',
                expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] }
              }
            }
          ]
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (
                id.includes('@firebase/firestore') ||
                id.includes('firebase/firestore') ||
                id.includes('@firebase/webchannel-wrapper') ||
                id.includes('@grpc')
              ) {
                return 'vendor-firebase-firestore';
              }
              if (id.includes('@firebase/auth') || id.includes('firebase/auth')) {
                return 'vendor-firebase-auth';
              }
              if (id.includes('firebase') || id.includes('@firebase')) {
                return 'vendor-firebase-core';
              }
              if (id.includes('lucide-react')) return 'vendor-icons';
              if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
              if (id.includes('motion')) return 'vendor-motion';
              if (id.includes('pdfjs-dist')) return 'vendor-pdfjs';
              if (id.includes('fflate')) return 'vendor-fflate';
              return 'vendor-misc';
            }
            if (id.includes('/src/data/touchTypingCourseCurriculum') || id.includes('/src/data/touchTypingData')) {
              return 'data-curriculum';
            }
            if (id.includes('/src/utils/passageLanguage') || id.includes('/src/utils/passageLength')) {
              // Shared with eager daily-challenge code: keep out of the
              // heavy data-passages chunk so homepage does not preload it.
              return 'utils-passage-meta';
            }
            if (id.includes('/src/data/expandedPassages')) {
              return 'data-passages-expanded';
            }
            if (id.includes('/src/data/passages')) {
              return 'data-passages';
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
