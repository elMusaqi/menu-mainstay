const http = require('http');
const https = require('https');
const dns = require('dns').promises;
const net = require('net');

const MAX_BYTES = 1024 * 1024; // 1 MB
const REQUEST_TIMEOUT_MS = 6500;
const MAX_REDIRECTS = 3;
const MAX_URL_LENGTH = 2048;
const PREVIEW_RATE_WINDOW_MS = 60 * 1000;
const PREVIEW_RATE_MAX_REQUESTS = 20;
const _previewRateBuckets = new Map();

function checkPreviewRateLimit(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = forwarded || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = _previewRateBuckets.get(ip);
  if (!bucket || now - bucket.start > PREVIEW_RATE_WINDOW_MS) {
    if (_previewRateBuckets.size > 500) {
      for (const [k, v] of _previewRateBuckets.entries()) {
        if (now - v.start > PREVIEW_RATE_WINDOW_MS) _previewRateBuckets.delete(k);
      }
    }
    _previewRateBuckets.set(ip, { start: now, count: 1 });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= PREVIEW_RATE_MAX_REQUESTS;
}

function isPrivateIp(ip) {
  if (!ip) return true;
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const norm = ip.toLowerCase();
    if (norm === '::1' || norm === '::' || norm.startsWith('fc') || norm.startsWith('fd') || norm.startsWith('fe80:')) {
      return true;
    }
    if (norm.startsWith('::ffff:')) {
      return isPrivateIp(norm.slice(7));
    }
    return false;
  }
  return true;
}

async function validatePublicUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch (_) {
    return { ok: false, error: 'URL tidak valid. Pastikan diawali https:// atau http://.' };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Hanya protokol http:// dan https:// yang didukung.' };
  }
  const host = parsed.hostname.toLowerCase();
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    return { ok: false, error: 'Host lokal/privat tidak diizinkan.' };
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) return { ok: false, error: 'Alamat IP privat tidak diizinkan.' };
    return { ok: true, url: parsed };
  }
  try {
    const records = await dns.lookup(host, { all: true });
    if (!records.length || records.some((r) => isPrivateIp(r.address))) {
      return { ok: false, error: 'Domain mengarah ke alamat privat yang tidak diizinkan.' };
    }
  } catch (_) {
    return { ok: false, error: 'Domain tidak dapat ditemukan atau tidak terjangkau.' };
  }
  return { ok: true, url: parsed };
}

function decodeHtmlEntities(str) {
  if (!str) return '';
  return String(str)
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCharCode(n) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) ? String.fromCharCode(n) : '';
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMeta(html, finalUrl) {
  const metaMap = {};
  const metaRegex = /<meta\s+([^>]*?)>/gi;
  let match;
  while ((match = metaRegex.exec(html)) !== null) {
    const attrs = match[1];
    const keyMatch = attrs.match(/(?:property|name)\s*=\s*["']([^"']+)["']/i);
    const contentMatch = attrs.match(/content\s*=\s*["']([^"']*)["']/i);
    if (keyMatch && contentMatch) {
      const k = keyMatch[1].toLowerCase().trim();
      const v = decodeHtmlEntities(contentMatch[1]);
      if (v && !metaMap[k]) metaMap[k] = v;
    }
  }

  let pageTitle = '';
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) pageTitle = decodeHtmlEntities(titleMatch[1]);

  let imageUrl = metaMap['og:image:secure_url'] || metaMap['og:image'] || metaMap['twitter:image'] || metaMap['twitter:image:src'] || '';
  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) {
    try {
      imageUrl = new URL(imageUrl, finalUrl).href;
    } catch (_) {
      imageUrl = '';
    }
  }
  if (imageUrl) {
    try {
      const imgParsed = new URL(imageUrl);
      const imgHost = imgParsed.hostname.toLowerCase();
      if (
        (imgParsed.protocol !== 'http:' && imgParsed.protocol !== 'https:') ||
        imgHost === 'localhost' ||
        imgHost.endsWith('.localhost') ||
        imgHost.endsWith('.local') ||
        imgHost.endsWith('.internal') ||
        (net.isIP(imgHost) && isPrivateIp(imgHost))
      ) {
        imageUrl = '';
      }
    } catch (_) {
      imageUrl = '';
    }
  }

  const title = (metaMap['og:title'] || metaMap['twitter:title'] || pageTitle || '').slice(0, 120);
  const summary = (metaMap['og:description'] || metaMap['twitter:description'] || metaMap['description'] || '').slice(0, 220);
  const siteName = (metaMap['og:site_name'] || '').slice(0, 40);

  let hostLabel = '';
  try {
    hostLabel = new URL(finalUrl).hostname.replace(/^www\./i, '');
  } catch (_) {}

  return {
    title,
    summary,
    imageUrl,
    siteName: siteName || hostLabel,
    url: finalUrl
  };
}

function fetchHtmlWithRedirects(urlObj, redirectsLeft = MAX_REDIRECTS) {
  return new Promise((resolve, reject) => {
    const client = urlObj.protocol === 'https:' ? https : http;
    const req = client.request(
      urlObj,
      {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MainstayPOSLinkPreview/1.0)',
          'Accept': 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
          'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8'
        },
        timeout: REQUEST_TIMEOUT_MS
      },
      async (resp) => {
        const status = resp.statusCode || 0;
        if (status >= 300 && status < 400 && resp.headers.location && redirectsLeft > 0) {
          resp.resume();
          try {
            const nextUrl = new URL(resp.headers.location, urlObj.href);
            const check = await validatePublicUrl(nextUrl.href);
            if (!check.ok) return reject(new Error(check.error));
            return resolve(fetchHtmlWithRedirects(check.url, redirectsLeft - 1));
          } catch (err) {
            return reject(err);
          }
        }
        if (status < 200 || status >= 300) {
          resp.resume();
          return reject(new Error(`Halaman sumber merespons status ${status}.`));
        }
        const ctype = String(resp.headers['content-type'] || '').toLowerCase();
        if (ctype && !ctype.includes('text/html') && !ctype.includes('application/xhtml')) {
          resp.resume();
          return reject(new Error('URL bukan halaman artikel HTML yang bisa dibaca.'));
        }
        const chunks = [];
        let totalBytes = 0;
        resp.on('data', (chunk) => {
          totalBytes += chunk.length;
          if (totalBytes <= MAX_BYTES) {
            chunks.push(chunk);
          } else {
            resp.destroy();
          }
        });
        resp.on('end', () => resolve({ html: Buffer.concat(chunks).toString('utf8'), finalUrl: urlObj.href }));
        resp.on('close', () => {
          if (totalBytes > MAX_BYTES) {
            resolve({ html: Buffer.concat(chunks).toString('utf8'), finalUrl: urlObj.href });
          }
        });
        resp.on('error', reject);
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('Waktu mengambil link habis. Coba lagi atau isi manual.'));
    });
    req.on('error', reject);
    req.end();
  });
}

async function handleLinkPreviewRequest(req, res) {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (reqUrl.pathname !== '/api/fetch-link-preview') return false;

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.writeHead(405);
    res.end(JSON.stringify({ ok: false, error: 'Gunakan metode GET.' }));
    return true;
  }

  if (!checkPreviewRateLimit(req)) {
    res.writeHead(429);
    res.end(JSON.stringify({ ok: false, error: 'Terlalu banyak permintaan pratinjau link. Coba lagi sebentar.' }));
    return true;
  }

  const target = reqUrl.searchParams.get('url') || '';
  if (target.length > MAX_URL_LENGTH) {
    res.writeHead(400);
    res.end(JSON.stringify({ ok: false, error: 'URL terlalu panjang.' }));
    return true;
  }
  const check = await validatePublicUrl(target);
  if (!check.ok) {
    res.writeHead(400);
    res.end(JSON.stringify({ ok: false, error: check.error }));
    return true;
  }

  try {
    const { html, finalUrl } = await fetchHtmlWithRedirects(check.url);
    const meta = extractMeta(html, finalUrl);
    if (!meta.title && !meta.summary && !meta.imageUrl) {
      res.writeHead(422);
      res.end(JSON.stringify({ ok: false, error: 'Halaman tidak menyediakan metadata judul/gambar yang bisa diambil otomatis.' }));
      return true;
    }
    res.writeHead(200);
    res.end(JSON.stringify({ ok: true, data: meta }));
  } catch (err) {
    res.writeHead(502);
    res.end(JSON.stringify({ ok: false, error: err?.message || 'Gagal mengambil info dari link sumber.' }));
  }
  return true;
}

module.exports = { handleLinkPreviewRequest };
