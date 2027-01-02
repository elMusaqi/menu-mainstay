// Universal Merchant Order Webhook Handler (GrabFood, GoFood, ShopeeFood)
// Zero-dependency CommonJS module mounted by both Vite dev/preview server and server.js.

const crypto = require('crypto');

const RTDB_BASE_URL = (process.env.FIREBASE_RTDB_URL || 'https://mainstay-pos-default-rtdb.asia-southeast1.firebasedatabase.app').replace(/\/+$/, '');
const MAX_BODY_BYTES = 256 * 1024; // 256 KB strict cap
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const DEDUP_TTL_MS = 24 * 60 * 60 * 1000;

const _rateBuckets = new Map();
const _recentExternalIds = new Map();

function sanitizeText(val, maxLen = 120) {
  return String(val ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeBranchId(raw) {
  const cleaned = String(raw || 'pusat').trim();
  return /^[a-zA-Z0-9_-]{1,48}$/.test(cleaned) ? cleaned : 'pusat';
}

function clampNumber(val, min, max, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function safeTimingEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufB.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isSameOriginRequest(req) {
  const origin = String(req.headers.origin || '').trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch (_) {}
  }
  const reqWith = String(req.headers['x-requested-with'] || '').trim();
  return reqWith === 'MainstayPOS';
}

function checkRateLimit(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = forwarded || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = _rateBuckets.get(ip);
  if (!bucket || now - bucket.start > RATE_LIMIT_WINDOW_MS) {
    if (_rateBuckets.size > 500) {
      for (const [k, v] of _rateBuckets.entries()) {
        if (now - v.start > RATE_LIMIT_WINDOW_MS) _rateBuckets.delete(k);
      }
    }
    _rateBuckets.set(ip, { start: now, count: 1 });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= RATE_LIMIT_MAX_REQUESTS;
}

function detectChannel(rawChannel, payload) {
  const candidates = [
    rawChannel,
    payload?.channel,
    payload?.platform,
    payload?.merchantChannel,
    payload?.provider,
    payload?.source,
    payload?.order?.channel,
    payload?.order?.platform,
    payload?.data?.channel,
    payload?.data?.platform
  ];
  for (const c of candidates) {
    const low = String(c || '').toLowerCase().trim();
    if (!low) continue;
    if (/(grab|grabfood|grb)/.test(low)) return 'grab';
    if (/(gofood|go-food|gojek|gobiz|gfd)/.test(low)) return 'gofood';
    if (/(shopee|shopeefood|shp)/.test(low)) return 'shopee';
  }
  if (payload?.grabOrderId || payload?.merchantID && payload?.shortOrderNumber) return 'grab';
  if (payload?.order_no || payload?.gobiz_order_id || payload?.gofoodOrderId) return 'gofood';
  if (payload?.shopee_order_id || payload?.order_sn) return 'shopee';
  return '';
}

function getChannelMeta(channel) {
  if (channel === 'grab') {
    return { codePrefix: 'GRB', label: 'GrabFood', payMethod: 'GrabFood (Online)' };
  }
  if (channel === 'gofood') {
    return { codePrefix: 'GFD', label: 'GoFood', payMethod: 'GoFood (Online)' };
  }
  return { codePrefix: 'SHP', label: 'ShopeeFood', payMethod: 'ShopeeFood (Online)' };
}

function formatDateIdParts(ts) {
  const dt = new Date(ts);
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(dt);
    const map = {};
    for (const p of parts) map[p.type] = p.value;
    const dd = map.day || '01';
    const mm = map.month || '01';
    const yyyy = map.year || String(dt.getFullYear());
    const hh = map.hour === '24' ? '00' : (map.hour || '00');
    const min = map.minute || '00';
    return { ddmm: `${dd}${mm}`, tanggal: `${dd}/${mm}/${yyyy}`, waktu: `${hh}:${min}` };
  } catch (_) {
    const dd = String(dt.getDate()).padStart(2, '0');
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const yyyy = dt.getFullYear();
    const hh = String(dt.getHours()).padStart(2, '0');
    const min = String(dt.getMinutes()).padStart(2, '0');
    return { ddmm: `${dd}${mm}`, tanggal: `${dd}/${mm}/${yyyy}`, waktu: `${hh}:${min}` };
  }
}

function buildOrderCode(prefix, externalId, ts) {
  const { ddmm } = formatDateIdParts(ts);
  const hash = crypto.createHash('sha1').update(`${prefix}:${externalId}:${ts}`).digest('hex').slice(0, 4).toUpperCase();
  return `${prefix}-${ddmm}${hash}`;
}

function normalizeWebhookOrder(rawPayload, forcedChannel = '', options = {}) {
  if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    throw new Error('Payload webhook harus berupa objek JSON.');
  }

  const root = (rawPayload.order && typeof rawPayload.order === 'object' && !Array.isArray(rawPayload.order))
    ? rawPayload.order
    : ((rawPayload.data && typeof rawPayload.data === 'object' && !Array.isArray(rawPayload.data)) ? rawPayload.data : rawPayload);

  const channel = detectChannel(forcedChannel, rawPayload);
  if (!channel) {
    throw new Error('Kanal merchant tidak dikenali. Gunakan nilai "grab", "gofood", atau "shopee".');
  }

  const meta = getChannelMeta(channel);
  const now = Date.now();
  const { tanggal, waktu } = formatDateIdParts(now);

  const externalOrderId = sanitizeText(
    root.externalOrderId || root.orderId || root.order_id || root.order_sn || root.shortOrderNumber ||
    root.order_no || root.grabOrderId || root.gobiz_order_id || root.gofoodOrderId || root.shopee_order_id ||
    rawPayload.externalOrderId || rawPayload.orderId || `EXT-${now}`,
    64
  );

  const branchId = sanitizeBranchId(root.branchId || rawPayload.branchId || options.branchId || 'pusat');
  const rawItems = Array.isArray(root.items) ? root.items
    : (Array.isArray(root.order_items) ? root.order_items
      : (Array.isArray(root.line_items) ? root.line_items
        : (Array.isArray(root.lineItems) ? root.lineItems
          : (Array.isArray(root.products) ? root.products
            : (Array.isArray(root.cart) ? root.cart
              : (Array.isArray(root.menu) ? root.menu : []))))));

  if (rawItems.length === 0) {
    throw new Error('Pesanan webhook wajib memiliki minimal 1 item menu.');
  }

  const items = rawItems.slice(0, 100).map((it) => {
    const qty = Math.round(clampNumber(it?.qty ?? it?.quantity ?? it?.count ?? 1, 1, 999, 1));
    const unitPrice = Math.round(clampNumber(it?.price ?? it?.harga ?? it?.unitPrice ?? it?.unit_price ?? 0, 0, 100_000_000, 0));
    const rawMods = Array.isArray(it?.modifiers) ? it.modifiers
      : (Array.isArray(it?.variants) ? it.variants
        : (Array.isArray(it?.toppings) ? it.toppings : []));
    const modList = rawMods
      .slice(0, 15)
      .map((m) => sanitizeText(typeof m === 'object' ? (m?.name || m?.label || '') : m, 60))
      .filter(Boolean);
    const noteStr = sanitizeText(it?.note || it?.notes || it?.catatan || it?.specifications || '', 160);
    return {
      name: sanitizeText(it?.name || it?.nama || it?.item_name || it?.title || 'Item Online', 100),
      qty,
      price: unitPrice,
      subtotal: qty * unitPrice,
      varian: sanitizeText(it?.varian || it?.variant || '', 60),
      toppings: modList,
      catatan: noteStr
    };
  });

  const computedSubtotal = items.reduce((sum, it) => sum + (it.price * it.qty), 0);
  const rawSubtotal = clampNumber(root.subtotal ?? root.sub_total ?? computedSubtotal, 0, 200_000_000, computedSubtotal);
  const rawDiscount = clampNumber(root.discount ?? root.diskon ?? root.promoDiscount ?? 0, 0, 200_000_000, 0);
  const rawTotal = clampNumber(root.total ?? root.totalAmount ?? root.grand_total ?? (rawSubtotal - rawDiscount), 0, 200_000_000, Math.max(0, rawSubtotal - rawDiscount));
  const rawCommission = clampNumber(root.commission ?? root.komisi ?? 0, 0, 200_000_000, 0);
  const driverName = sanitizeText(root.driverName || root.driver?.name || root.courier?.name || '', 80);
  const driverPhone = sanitizeText(root.driverPhone || root.driver?.phone || root.courier?.phone || '', 32);
  const pinCode = sanitizeText(root.pin || root.pickupCode || root.shortOrderNumber || root.short_id || '', 24);
  const cleanExtShort = externalOrderId.replace(/[^a-zA-Z0-9]/g, '').slice(-6) || externalOrderId.slice(-4);
  const customerName = sanitizeText(
    root.customerName || root.customer_name || root.customer?.name || root.buyer?.name || `${meta.label} #${pinCode || cleanExtShort}`,
    80
  );
  const customerPhone = sanitizeText(root.customerPhone || root.customer?.phone || root.buyer?.phone || '', 32);
  const notes = sanitizeText(root.notes || root.note || root.catatan || root.specialInstructions || '', 240);
  const orderCode = buildOrderCode(meta.codePrefix, externalOrderId, now);
  const isSimulated = Boolean(options.isSimulated);

  const normalized = {
    id: orderCode,
    orderId: orderCode,
    externalOrderId,
    pickupCode: pinCode,
    branchId,
    channel,
    merchantChannel: channel,
    tipePesanan: meta.label,
    source: isSimulated ? 'webhook_test' : 'webhook',
    sumber: isSimulated ? `Simulasi Webhook ${meta.label}` : `Webhook ${meta.label}`,
    aggregator: sanitizeText(rawPayload.aggregator || rawPayload.provider || 'universal', 40),
    isWebhookOrder: true,
    isSimulated,
    status: 'pending',
    paymentStatus: 'lunas',
    isPaid: true,
    paymentMethod: meta.payMethod,
    metode: meta.label,
    customerName: isSimulated ? `[TEST] ${customerName}` : customerName,
    customerPhone,
    driverName,
    driverPhone,
    kasir: meta.label,
    inputBy: `Webhook ${meta.label}`,
    items,
    subtotal: Math.round(rawSubtotal),
    diskonNominal: Math.round(rawDiscount),
    discount: Math.round(rawDiscount),
    total: Math.round(rawTotal),
    totalAmount: Math.round(rawTotal),
    merchantCommission: Math.round(rawCommission),
    catatan: notes,
    notes,
    tanggal,
    waktu,
    timestamp: now,
    updatedAt: now
  };

  return normalized;
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        const err = new Error('Ukuran payload melebihi batas 256 KB.');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, bodyObj, extraHeaders = {}) {
  const payload = JSON.stringify(bodyObj);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(payload);
}

function verifyWebhookAuth(req, rawBodyBuffer) {
  const configuredSecret = String(process.env.MERCHANT_WEBHOOK_SECRET || '').trim();
  if (!configuredSecret) {
    return { ok: false, statusCode: 503, error: 'MERCHANT_WEBHOOK_SECRET belum dikonfigurasi pada server.' };
  }

  const secretHeader = String(req.headers['x-webhook-secret'] || '').trim();
  if (secretHeader && safeTimingEqual(secretHeader, configuredSecret)) {
    return { ok: true, mode: 'header_secret' };
  }

  const authHeader = String(req.headers.authorization || '').trim();
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (safeTimingEqual(token, configuredSecret)) {
      return { ok: true, mode: 'bearer' };
    }
  }

  const sigHeader = String(req.headers['x-webhook-signature'] || req.headers['x-hub-signature-256'] || '').trim();
  if (sigHeader) {
    const providedHex = sigHeader.replace(/^sha256=/i, '').trim().toLowerCase();
    const expectedHex = crypto.createHmac('sha256', configuredSecret).update(rawBodyBuffer).digest('hex').toLowerCase();
    if (safeTimingEqual(providedHex, expectedHex)) {
      return { ok: true, mode: 'hmac_sha256' };
    }
  }

  return { ok: false, statusCode: 401, error: 'Signature atau secret webhook tidak valid.' };
}

function pruneDedupCache() {
  const now = Date.now();
  if (_recentExternalIds.size > 1000) {
    for (const [k, ts] of _recentExternalIds.entries()) {
      if (now - ts > DEDUP_TTL_MS) _recentExternalIds.delete(k);
    }
  }
}

async function pushOrderToFirebaseRtdb(orderObj) {
  const branchPrefix = orderObj.branchId && orderObj.branchId !== 'pusat'
    ? `/branch_data/${encodeURIComponent(orderObj.branchId)}`
    : '';
  const authToken = String(process.env.FIREBASE_DATABASE_AUTH_TOKEN || '').trim();
  const qs = authToken ? `?auth=${encodeURIComponent(authToken)}` : '';
  const targetUrl = `${RTDB_BASE_URL}${branchPrefix}/orders.json${qs}`;

  const resp = await fetch(targetUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderObj)
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    const err = new Error(`Gagal menulis ke database antrean (${resp.status})${errText ? ': ' + errText.slice(0, 120) : ''}`);
    err.statusCode = 502;
    throw err;
  }

  const data = await resp.json().catch(() => ({}));
  return { firebaseKey: data?.name || '' };
}

function logSecurityEvent(eventType, req, pathname, detail = '') {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = forwarded || req.socket?.remoteAddress || 'unknown';
  console.warn(`[SecurityEvent] ${new Date().toISOString()} type=${eventType} ip=${ip} path=${pathname}${detail ? ` detail=${detail}` : ''}`);
}

async function handleWebhookRequest(req, res) {
  let parsedUrl;
  try {
    parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  } catch (_) {
    sendJson(res, 400, { ok: false, error: 'URL permintaan tidak valid.' });
    return true;
  }
  const pathname = parsedUrl.pathname;

  if (!pathname.startsWith('/api/webhooks/')) {
    return false;
  }

  if (req.method === 'OPTIONS') {
    const origin = String(req.headers.origin || '').trim();
    const allowHeaders = {};
    if (origin && isSameOriginRequest(req)) {
      allowHeaders['Access-Control-Allow-Origin'] = origin;
      allowHeaders['Vary'] = 'Origin';
    }
    res.writeHead(204, {
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Webhook-Secret, X-Webhook-Signature, X-Hub-Signature-256, X-Requested-With',
      ...allowHeaders
    });
    res.end();
    return true;
  }

  // 1. Endpoint status / health konfigurasi (tanpa membocorkan secret)
  if ((pathname === '/api/webhooks/status' || pathname === '/api/webhooks/health') && req.method === 'GET') {
    if (!checkRateLimit(req)) {
      logSecurityEvent('webhook_rate_limited', req, pathname);
      sendJson(res, 429, { ok: false, error: 'Terlalu banyak permintaan. Coba lagi dalam 1 menit.' });
      return true;
    }
    const configured = Boolean(String(process.env.MERCHANT_WEBHOOK_SECRET || '').trim());
    sendJson(res, 200, {
      ok: true,
      status: 'ok',
      hasSecretConfigured: configured,
      hasRtdbAuthConfigured: Boolean(String(process.env.FIREBASE_DATABASE_AUTH_TOKEN || '').trim()),
      channels: ['grab', 'gofood', 'shopee'],
      endpoint: '/api/webhooks/merchant-orders',
      channelEndpoints: {
        grab: '/api/webhooks/merchant-orders/grab',
        gofood: '/api/webhooks/merchant-orders/gofood',
        shopee: '/api/webhooks/merchant-orders/shopee'
      },
      authHeaders: ['X-Webhook-Secret', 'X-Webhook-Signature (sha256=...)', 'Authorization: Bearer <secret>']
    });
    return true;
  }

  // 2. Simulasi / uji normalisasi JSON untuk panel Pengaturan (same-origin only)
  if (pathname === '/api/webhooks/test' && req.method === 'POST') {
    if (!checkRateLimit(req)) {
      sendJson(res, 429, { ok: false, error: 'Terlalu banyak permintaan. Coba lagi dalam 1 menit.' });
      return true;
    }
    if (!isSameOriginRequest(req)) {
      sendJson(res, 403, { ok: false, error: 'Permintaan simulasi hanya diizinkan dari aplikasi toko.' });
      return true;
    }
    try {
      const rawBuf = await readRawBody(req);
      const parsedBody = JSON.parse(rawBuf.toString('utf8') || '{}');
      const normalized = normalizeWebhookOrder(parsedBody, parsedBody.channel || '', {
        branchId: parsedBody.branchId || 'pusat',
        isSimulated: true
      });
      sendJson(res, 200, {
        ok: true,
        simulated: true,
        order: normalized
      });
    } catch (err) {
      sendJson(res, err.statusCode || 400, { ok: false, error: err.message || 'Payload simulasi tidak valid.' });
    }
    return true;
  }

  // 3. Endpoint utama webhook universal multi-kanal:
  //    POST /api/webhooks/merchant-orders
  //    POST /api/webhooks/merchant-orders/:channel (grab | gofood | shopee)
  const matchMain = pathname.match(/^\/api\/webhooks\/merchant-orders(?:\/(grab|grabfood|gofood|gojek|shopee|shopeefood))?\/?$/i);
  if (matchMain && req.method === 'GET') {
    sendJson(res, 200, {
      ok: true,
      message: 'Endpoint webhook aktif. Kirim request HTTP POST dengan body JSON dan header X-Webhook-Secret atau X-Webhook-Signature.',
      channel: matchMain[1] || 'auto',
      expectedFields: ['channel', 'externalOrderId', 'items[{name, qty, price}]']
    });
    return true;
  }
  if (matchMain && req.method === 'POST') {
    if (!checkRateLimit(req)) {
      logSecurityEvent('webhook_rate_limited', req, pathname);
      sendJson(res, 429, { ok: false, error: 'Terlalu banyak permintaan webhook.' });
      return true;
    }

    let rawBuf;
    try {
      rawBuf = await readRawBody(req);
    } catch (err) {
      sendJson(res, err.statusCode || 400, { ok: false, error: err.message || 'Gagal membaca payload.' });
      return true;
    }

    const auth = verifyWebhookAuth(req, rawBuf);
    if (!auth.ok) {
      logSecurityEvent('webhook_auth_denied', req, pathname, `status=${auth.statusCode}`);
      sendJson(res, auth.statusCode, { ok: false, error: auth.error });
      return true;
    }

    let parsedBody;
    try {
      parsedBody = JSON.parse(rawBuf.toString('utf8') || '{}');
    } catch (_) {
      sendJson(res, 400, { ok: false, error: 'Format body harus JSON valid.' });
      return true;
    }

    try {
      const forcedChannel = matchMain[1] || parsedUrl.searchParams.get('channel') || '';
      const branchParam = parsedUrl.searchParams.get('branch') || '';
      const orderObj = normalizeWebhookOrder(parsedBody, forcedChannel, {
        branchId: branchParam || undefined,
        isSimulated: false
      });

      pruneDedupCache();
      const dedupKey = `${orderObj.branchId}:${orderObj.channel}:${orderObj.externalOrderId}`;
      const prevTs = _recentExternalIds.get(dedupKey);
      if (prevTs && (Date.now() - prevTs < DEDUP_TTL_MS)) {
        sendJson(res, 200, {
          ok: true,
          duplicate: true,
          orderId: orderObj.orderId,
          externalOrderId: orderObj.externalOrderId,
          channel: orderObj.channel,
          message: 'Pesanan ini sudah pernah diterima (anti-duplikat aktif).'
        });
        return true;
      }

      const dbRes = await pushOrderToFirebaseRtdb(orderObj);
      _recentExternalIds.set(dedupKey, Date.now());

      sendJson(res, 201, {
        ok: true,
        duplicate: false,
        orderId: orderObj.orderId,
        firebaseKey: dbRes.firebaseKey,
        channel: orderObj.channel,
        branchId: orderObj.branchId,
        totalAmount: orderObj.totalAmount
      });
    } catch (err) {
      sendJson(res, err.statusCode || 400, { ok: false, error: err.message || 'Gagal memproses webhook pesanan.' });
    }
    return true;
  }

  sendJson(res, 404, { ok: false, error: 'Endpoint webhook tidak ditemukan.' });
  return true;
}

module.exports = {
  handleWebhookRequest,
  normalizeWebhookOrder,
  detectChannel
};
