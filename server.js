const http = require('http');
const fs = require('fs');
const path = require('path');

// Lightweight zero-dependency .env loader (does not overwrite existing env vars)
(function loadEnvFile() {
  try {
    const envPath = path.join(__dirname, '.env');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = line.slice(0, eqIdx).trim();
      if (!/^[A-Z0-9_]+$/i.test(key) || Object.prototype.hasOwnProperty.call(process.env, key)) continue;
      let val = line.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      process.env[key] = val;
    }
  } catch (_) {}
})();

const { handleWebhookRequest } = require('./webhookHandler');
const { handleLinkPreviewRequest } = require('./linkPreviewHandler');

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp'
};

// Check if production build in dist exists
const distDir = path.join(__dirname, 'dist');
const hasDist = fs.existsSync(distDir) && fs.existsSync(path.join(distDir, 'index.html'));
const primaryDir = hasDist ? distDir : __dirname;
const publicDir = path.join(__dirname, 'public');

function safeResolve(baseDir, requestPath) {
  const safePath = path.normalize(requestPath).replace(/^(\.\.[\/\\])+/, '');
  const resolved = path.resolve(baseDir, '.' + path.sep + safePath);
  const resolvedBase = path.resolve(baseDir);
  if (resolved !== resolvedBase && !resolved.startsWith(resolvedBase + path.sep)) {
    return null;
  }
  return resolved;
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), geolocation=(self), microphone=()');
  res.setHeader('Content-Security-Policy', "object-src 'none'; base-uri 'self'; frame-ancestors 'self' https://*.google.com https://*.googleapis.com https://*.run.app;");
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  if (forwardedProto === 'https' || (req.socket && req.socket.encrypted)) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  let url;
  let pathname;
  try {
    url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    pathname = decodeURIComponent(url.pathname);
  } catch (_) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  // Universal Merchant Webhook API (tanpa wildcard CORS)
  if (pathname.startsWith('/api/webhooks/')) {
    try {
      const handled = await handleWebhookRequest(req, res);
      if (handled) return;
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: 'Kesalahan internal handler webhook.' }));
      return;
    }
  }

  // API Ambil Metadata Berita / Artikel Eksternal (Judul, Ringkasan, Thumbnail)
  if (pathname === '/api/fetch-link-preview') {
    try {
      const handled = await handleLinkPreviewRequest(req, res);
      if (handled) return;
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: 'Gagal memproses pratinjau link.' }));
      return;
    }
  }

  // CORS hanya untuk aset statis publik (bukan HTML / endpoint API)
  const reqExt = path.extname(pathname).toLowerCase();
  const isPublicStaticAsset = Boolean(reqExt && reqExt !== '.html');
  if (isPublicStaticAsset) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Health check
  if (pathname === '/health' || pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', time: new Date().toISOString() }));
    return;
  }

  // Determine potential file path
  let candidateFile = null;

  const isBlockedFile = (p) => {
    const base = path.basename(p).toLowerCase();
    const ext = path.extname(base);
    if (base.startsWith('.') && !p.includes(`${path.sep}.well-known${path.sep}`)) return true;
    const blockedNames = new Set([
      'server.js',
      'webhookhandler.js',
      'linkpreviewhandler.js',
      'package.json',
      'package-lock.json',
      'bun.lock',
      'bun.lockb',
      'vite.config.js',
      'eslint.config.mjs',
      'capacitor.config.json',
      'firebase-blueprint.json',
      'firebase-applet-config.json',
      'firestore.rules',
      'metadata.json'
    ]);
    if (blockedNames.has(base)) return true;
    if (ext === '.rules' || ext === '.md' || ext === '.env' || ext === '.gradle' || ext === '.keystore' || ext === '.jks') return true;
    return false;
  };

  if (pathname === '/' || pathname === '') {
    candidateFile = path.join(primaryDir, 'index.html');
  } else {
    // 1. Check in primaryDir (dist or root)
    const p1 = safeResolve(primaryDir, pathname);
    if (p1 && !isBlockedFile(p1) && fs.existsSync(p1) && fs.statSync(p1).isFile()) {
      candidateFile = p1;
    }
    // 2. Check in publicDir
    if (!candidateFile && fs.existsSync(publicDir)) {
      const p2 = safeResolve(publicDir, pathname);
      if (p2 && !isBlockedFile(p2) && fs.existsSync(p2) && fs.statSync(p2).isFile()) {
        candidateFile = p2;
      }
    }
    // 3. Check in root dir
    if (!candidateFile) {
      const p3 = safeResolve(__dirname, pathname);
      if (p3 && !isBlockedFile(p3) && fs.existsSync(p3) && fs.statSync(p3).isFile()) {
        candidateFile = p3;
      }
    }
  }

  // SPA fallback for HTML requests or unmatched routes
  if (!candidateFile) {
    const indexPath = path.join(primaryDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      candidateFile = indexPath;
    } else {
      const rootIndex = path.join(__dirname, 'index.html');
      if (fs.existsSync(rootIndex)) {
        candidateFile = rootIndex;
      }
    }
  }

  if (candidateFile && fs.existsSync(candidateFile)) {
    const ext = path.extname(candidateFile).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const stat = fs.statSync(candidateFile);

    const baseName = path.basename(candidateFile).toLowerCase();
    const isNoCache = (
      ext === '.html' ||
      ext === '.webmanifest' ||
      baseName === 'sw.js' ||
      baseName === 'sw-custom.js' ||
      baseName === 'manifest.json'
    );

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'Cache-Control': isNoCache ? 'no-cache, no-store, must-revalidate' : 'public, max-age=31536000, immutable'
    });

    const stream = fs.createReadStream(candidateFile);
    stream.pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Mainstay Drink POS server running on http://${HOST}:${PORT}`);
});
