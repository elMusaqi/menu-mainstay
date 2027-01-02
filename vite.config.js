import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { handleWebhookRequest } = require('./webhookHandler.js');
const { handleLinkPreviewRequest } = require('./linkPreviewHandler.js');

function mainstayWebhookPlugin() {
  const attach = (middlewares) => {
    middlewares.use((req, res, next) => {
      if (!req.url) return next();
      if (req.url.startsWith('/api/fetch-link-preview')) {
        handleLinkPreviewRequest(req, res)
          .then((handled) => {
            if (!handled) next();
          })
          .catch(() => {
            if (!res.headersSent) {
              res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
              res.end(JSON.stringify({ ok: false, error: 'Gagal mengambil pratinjau link.' }));
            }
          });
        return;
      }
      if (!req.url.startsWith('/api/webhooks/')) return next();
      handleWebhookRequest(req, res)
        .then((handled) => {
          if (!handled) next();
        })
        .catch(() => {
          if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ ok: false, error: 'Kesalahan internal webhook middleware.' }));
          }
        });
    });
  };
  return {
    name: 'mainstay-merchant-webhook-plugin',
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    }
  };
}

export default defineConfig(({ command }) => {
  const rawBase =
    command === 'serve'
      ? '/'
      : (process.env.VITE_BASE_PATH || (process.env.GITHUB_ACTIONS ? '/menu-mainstay/' : '/'));
  const basePath = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

  return {
  base: basePath,
  plugins: [
    mainstayWebhookPlugin(),
    {
      name: 'skip-large-app-js-dev-sourcemap',
      apply: 'serve',
      enforce: 'post',
      transform(code, id) {
        if (id.split('?')[0].endsWith('/app.js')) {
          return { code, map: { mappings: '' } };
        }
        return null;
      }
    },
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      manifest: false,
      devOptions: {
        enabled: false,
        type: 'classic'
      },
      workbox: {
        globPatterns: [
          'index.html',
          'assets/index-*.js',
          'assets/core-apk-bridge-*.js',
          'assets/core-qris-offline-*.js',
          'assets/core-pos-pro-*.js',
          'assets/core-shift-sync-*.js',
          'assets/core-ui-utils-*.js',
          'assets/vite-preload-*.js',
          'assets/workbox-window*.js',
          'vendor/*.js',
          'fontawesome/css/*.css',
          'fontawesome/webfonts/*.woff2',
          'manifest.json',
          'sw-custom.js',
          'logo-192.png',
          'logo-512.png',
          'pwa-maskable-512x512.png',
          'apple-touch-icon.png',
          'banner*.png',
          'qris-mainstay.png',
          'notif-mainstay.mp3',
          'mainstay-drink.mp3'
        ],
        globIgnores: [
          'assets/aistudio/**',
          'assets/vendor-jspdf-*.js',
          'assets/vendor-qr-scanner-*.js',
          'assets/vendor-d3-*.js',
          'assets/vendor-qrcode-*.js',
          'assets/core-workspace-*.js',
          'assets/core-qr-meja-*.js',
          'assets/core-charts-*.js',
          'assets/core-pdf-export-*.js',
          'assets/core-analytics-*.js',
          'assets/html2canvas*.js',
          'assets/purify*.js',
          'assets/index.es-*.js',
          'sw.js',
          'workbox-*.js'
        ],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        navigateFallback: `${basePath}index.html`,
        navigateFallbackDenylist: [/^\/api\//, /^\/__\//, /^\/assets\//],
        importScripts: [`${basePath}sw-custom.js`],
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              /\/assets\/(vendor-jspdf|vendor-qr-scanner|vendor-d3|vendor-qrcode|core-workspace|core-qr-meja|core-charts|core-pdf-export|core-analytics|html2canvas|purify|index\.es)-.*\.js$/i.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'mainstay-pos-lazy-chunks-cache',
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 30
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          // Catatan: Caching SWR untuk katalog menu & gambar dikelola terpusat di public/sw-custom.js
          // (mainstay-pos-menu-catalog-swr-v2 & mainstay-pos-menu-images-swr-v1) agar tidak terjadi duplikasi cache.
          {
            urlPattern: ({ url }) =>
              url.hostname.includes('cdn.tailwindcss.com') ||
              url.hostname.includes('cdnjs.cloudflare.com') ||
              url.hostname.includes('d3js.org') ||
              url.hostname.includes('fonts.googleapis.com') ||
              url.hostname.includes('fonts.gstatic.com') ||
              (url.hostname.includes('gstatic.com') && !url.pathname.includes('/firebasejs/')),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'mainstay-pos-cdn-cache',
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 30
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: ({ url }) => url.pathname.endsWith('.mp3'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'mainstay-pos-audio-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          }
        ]
      }
    })
  ],
  server: {
    port: 3000,
    host: '0.0.0.0',
    strictPort: true,
    allowedHosts: true,
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
    headers: {
      'Cache-Control': 'no-cache'
    }
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true
  },
  publicDir: 'public',
  esbuild: {
    legalComments: 'none'
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2020',
    minify: 'esbuild',
    cssMinify: true,
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('vite/preload-helper')) return 'vite-preload';
          if (id.includes('src/core/androidApkBridge.js')) return 'core-apk-bridge';
          if (id.includes('src/core/qrisOfflineSuite.js')) return 'core-qris-offline';
          if (id.includes('src/core/posProFeatures.js')) return 'core-pos-pro';
          if (id.includes('src/core/shiftSyncService.js')) return 'core-shift-sync';
          if (
            id.includes('src/core/dialogService.js') ||
            id.includes('src/core/securityService.js') ||
            id.includes('src/core/backupIntegrity.js') ||
            id.includes('src/core/posTransition.js')
          ) return 'core-ui-utils';
          if (id.includes('src/core/googleWorkspaceSuite.js')) return 'core-workspace';
          if (id.includes('src/core/laporanCharts.js')) return 'core-charts';
          if (id.includes('src/core/laporanPdfExport.js')) return 'core-pdf-export';
          if (id.includes('src/core/usageAnalytics.js')) return 'core-analytics';
          if (id.includes('qrMejaGenerator.js')) return 'core-qr-meja';
          if (id.includes('node_modules')) {
            if (id.includes('jspdf')) return 'vendor-jspdf';
            if (id.includes('html5-qrcode')) return 'vendor-qr-scanner';
            if (id.includes('d3')) return 'vendor-d3';
            if (id.includes('qrcode')) return 'vendor-qrcode';
          }
        }
      }
    }
  }
  };
});
