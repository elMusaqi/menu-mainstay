import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { handleWebhookRequest } = require('./webhookHandler.js');

function mainstayWebhookPlugin() {
  const attach = (middlewares) => {
    middlewares.use((req, res, next) => {
      if (!req.url || !req.url.startsWith('/api/webhooks/')) return next();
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
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      manifest: false,
      devOptions: {
        enabled: true,
        type: 'classic'
      },
      workbox: {
        globPatterns: [
          'index.html',
          'assets/app-*.js',
          'assets/index-*.js',
          'assets/*.css',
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
          'notif-mainstay.mp3'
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
        navigateFallbackDenylist: [/^\/api\//],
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
          {
            urlPattern: ({ url }) =>
              ((url.hostname.includes('firebasedatabase.app') || url.hostname.includes('firebaseio.com')) &&
                /\/(menus|master_kategori|master_topping|master_varian|store_settings|inventory_raw)\.json$/i.test(url.pathname)) ||
              /\/(menus|inventory|stok|master_topping|master_kategori|master_varian|store_settings)(\.json)?$/i.test(url.pathname) ||
              url.pathname.endsWith('menus.json') ||
              url.pathname.endsWith('inventory_raw.json'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'mainstay-pos-menu-catalog-swr',
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 7
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: ({ request, url }) =>
              request.destination === 'image' ||
              url.hostname.includes('firebasestorage.googleapis.com') ||
              url.hostname.includes('firebasestorage.app'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'mainstay-pos-images-cache',
              expiration: {
                maxEntries: 180,
                maxAgeSeconds: 60 * 60 * 24 * 30
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: ({ url }) =>
              url.hostname.includes('cdn.tailwindcss.com') ||
              url.hostname.includes('cdnjs.cloudflare.com') ||
              url.hostname.includes('d3js.org') ||
              url.hostname.includes('fonts.googleapis.com') ||
              url.hostname.includes('fonts.gstatic.com') ||
              url.hostname.includes('gstatic.com'),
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
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      'Pragma': 'no-cache',
      'Expires': '0'
    }
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true
  },
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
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
