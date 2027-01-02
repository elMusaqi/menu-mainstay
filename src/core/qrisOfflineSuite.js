// QRIS Static/Dynamic EMVCo Toggle & Offline POS IndexedDB Queue Suite (14 Poin)
// Kompatibel dengan Firebase RTDB (multi-cabang), IndexedDB (`mainstay_pos_db` v1), dan UI Mainstay POS.

import { dialogService } from './dialogService.js';
import { securityService } from './securityService.js';

let _rtdb = { ref: null, get: null, set: null, update: null, query: null, orderByChild: null, equalTo: null, onValue: null };
export function setRtdbApi(api = {}) {
    if (api && typeof api === 'object') {
        _rtdb = { ..._rtdb, ...api };
    }
}
const ref = (...args) => _rtdb.ref(...args);
const get = (...args) => _rtdb.get(...args);
const set = (...args) => _rtdb.set(...args);
const update = (...args) => _rtdb.update(...args);
const query = (...args) => _rtdb.query(...args);
const orderByChild = (...args) => _rtdb.orderByChild(...args);
const equalTo = (...args) => _rtdb.equalTo(...args);
const onValue = (...args) => _rtdb.onValue(...args);

// ============================================================================
// KONFIGURASI TOGGLE QRIS (ON / OFF)
// Default `false` agar QRIS statis resmi DANA tampil apa adanya (aman ToS).
// ============================================================================
export const ENABLE_DYNAMIC_QRIS = false;
export const STATIC_QRIS_PAYLOAD = '';
const STATIC_QRIS_IMAGE = 'qris-mainstay.png';
const IDB_NAME = 'mainstay_pos_db';
const IDB_VERSION = 1;
const IDB_STORE = 'pending_orders';
const PRUNE_GUARD_KEY = 'mainstay_last_idb_prune_date_v1';
const DEFAULT_RETENTION_DAYS = 7;

let _runtimeDynamicFlag = ENABLE_DYNAMIC_QRIS;
let _runtimeStaticPayload = STATIC_QRIS_PAYLOAD;
let _isReplaying = false;
const _inFlightOrderIds = new Set();
const _busyOrderActions = new Set();
let _queueSyncBound = false;
let _queuePollTimer = null;
let _midnightCheckTimer = null;
let _pendingBadgeUnsub = null;
let _pendingBadgeBatchKey = '';
let _pendingActionsBound = false;
let _masterPruneBound = false;
let _cachedDbRt = null;
let _pinFailCount = 0;
let _pinLockUntilMs = 0;
const _pendingOrderMetaById = new Map();

function escHtml(v) {
    return String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatIdr(n) {
    const val = Math.max(0, Math.round(Number(n) || 0));
    return `Rp ${val.toLocaleString('id-ID')}`;
}

function getActiveRole() {
    if (typeof window.getCurrentRole === 'function') return window.getCurrentRole();
    if (window.currentRole) return window.currentRole;
    try {
        return localStorage.getItem('mainstay_session_role') || 'customer';
    } catch (_) {
        return 'customer';
    }
}

function isCancelledStatusStr(st) {
    const s = String(st || '').toLowerCase().trim();
    return s === 'batal' || s === 'dibatalkan' || s === 'cancelled' || s === 'canceled'
        || s === 'dibatalkan_pelanggan' || s === 'expired' || s === 'kedaluwarsa';
}

function isPaidPayStatus(paySt, ord) {
    const s = String(paySt || '').toLowerCase().trim();
    if (s === 'paid' || s === 'lunas') return true;
    if (isCancelledStatusStr(s) || isCancelledStatusStr(ord?.status)) return false;
    return ord?.isPaid === true && s !== 'pending_verify' && s !== 'menunggu_konfirmasi';
}

function isPendingVerifyOrder(ord) {
    if (!ord || typeof ord !== 'object') return false;
    const st = String(ord.status || '').toLowerCase().trim();
    const paySt = String(ord.paymentStatus || '').toLowerCase().trim();
    if (isCancelledStatusStr(st) || isCancelledStatusStr(paySt)) return false;
    if (st === 'selesai' || st === 'completed' || st === 'done' || st === 'siap' || st === 'ready') return false;
    if (paySt === 'paid' || paySt === 'lunas') return false;
    if (paySt === 'pending_verify' || paySt === 'menunggu_konfirmasi') return true;
    return ord.isPaid === false && ord.requiresPaymentVerify === true;
}

function isTerminalOrderState(ord) {
    if (!ord || typeof ord !== 'object') return false;
    const st = String(ord.status || '').toLowerCase().trim();
    const paySt = String(ord.paymentStatus || '').toLowerCase().trim();
    if (isCancelledStatusStr(st) || isCancelledStatusStr(paySt)) return true;
    if (paySt === 'paid' || paySt === 'lunas') return true;
    return false;
}

function normalizeRemotePaymentStatus(ord) {
    const st = String(ord?.status || '').toLowerCase().trim();
    const paySt = String(ord?.paymentStatus || '').toLowerCase().trim();
    if (paySt === 'paid' || paySt === 'lunas') return 'paid';
    if (paySt === 'expired' || paySt === 'kedaluwarsa') return 'expired';
    if (paySt === 'cancelled' || paySt === 'dibatalkan' || paySt === 'dibatalkan_pelanggan' || isCancelledStatusStr(st)) return 'cancelled';
    return 'pending_verify';
}

function getQrisAmountForOrder(ord) {
    if (!ord || typeof ord !== 'object') return 0;
    const splitQris = Number(ord.splitPayment?.qrisAmount ?? ord.splitPayment?.qris ?? 0);
    if (Number.isFinite(splitQris) && splitQris > 0) return Math.round(splitQris);
    const methodStr = `${ord.preOrderSubPay || ''} ${ord.paymentMethod || ord.metode || ''}`.toLowerCase();
    const isQrisLike = /qris|dana|gopay|ovo|shopeepay|ewallet|e-wallet|transfer|non\s*tunai|non-tunai/.test(methodStr);
    if (!isQrisLike) return 0;
    return Math.max(0, Math.round(Number(ord.grandTotal ?? ord.totalAmount ?? ord.total ?? 0)));
}

function resolveOrderRtdbKey(orderId, ordHint = null) {
    const rawId = String(orderId || '').trim();
    if (ordHint?.firebaseKey) return String(ordHint.firebaseKey).trim();
    const meta = _pendingOrderMetaById.get(rawId);
    if (meta?.firebaseKey) return String(meta.firebaseKey).trim();
    const all = window.globalOrders || {};
    if (all[rawId]) return String(all[rawId].firebaseKey || rawId);
    const found = Object.entries(all).find(([, o]) => o && (
        String(o.orderId || '').trim() === rawId
        || String(o.id || '').trim() === rawId
        || String(o.firebaseKey || '').trim() === rawId
    ));
    if (found) return String(found[1]?.firebaseKey || found[0]);
    return rawId;
}

function getEffectiveStaticPayload() {
    if (_runtimeStaticPayload && String(_runtimeStaticPayload).trim()) {
        return String(_runtimeStaticPayload).trim();
    }
    const fromSettings = window.storeSettings?.qris_static_payload || window.pusatStoreSettings?.qris_static_payload || '';
    return String(fromSettings || '').trim();
}

export function setDynamicQrisEnabled(enabled) {
    _runtimeDynamicFlag = Boolean(enabled);
    return _runtimeDynamicFlag;
}

export function setStaticQrisPayload(payload) {
    _runtimeStaticPayload = String(payload || '').trim();
    return _runtimeStaticPayload;
}

export function isDynamicQrisEnabled() {
    if (typeof window.ENABLE_DYNAMIC_QRIS === 'boolean') return window.ENABLE_DYNAMIC_QRIS;
    return _runtimeDynamicFlag;
}

// ============================================================================
// POIN 1 — crc16Ccitt(str)
// Polynomial 0x1021, Init 0xFFFF, output 4 karakter HEX kapital.
// ============================================================================
export function crc16Ccitt(str) {
    const input = String(str ?? '');
    let crc = 0xFFFF;
    for (let i = 0; i < input.length; i++) {
        crc ^= input.charCodeAt(i) << 8;
        for (let b = 0; b < 8; b++) {
            if (crc & 0x8000) {
                crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
            } else {
                crc = (crc << 1) & 0xFFFF;
            }
        }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
}

// Parser TLV EMVCo ketat agar penghapusan/penyisipan tag 54 & 63 selalu akurat
function parseEmvTlv(payload) {
    const tags = [];
    let i = 0;
    while (i + 4 <= payload.length) {
        const tag = payload.slice(i, i + 2);
        const lenStr = payload.slice(i + 2, i + 4);
        if (!/^\d{2}$/.test(tag) || !/^\d{2}$/.test(lenStr)) {
            return null;
        }
        const len = parseInt(lenStr, 10);
        const startVal = i + 4;
        const endVal = startVal + len;
        if (endVal > payload.length) return null;
        tags.push({ tag, value: payload.slice(startVal, endVal) });
        i = endVal;
    }
    if (i !== payload.length) return null;
    return tags;
}

function serializeEmvTlv(tags) {
    return tags
        .map(({ tag, value }) => `${tag}${String(value.length).padStart(2, '0')}${value}`)
        .join('');
}

// ============================================================================
// POIN 2 — buildDynamicQris(staticPayload, amount)
// 010211 -> 010212, hapus 6304 lama & tag 54 duplikat, sisip tag 54 sebelum 5802ID,
// validasi CRC16 bawaan bila ada di posisi akhir, lalu hitung ulang CRC16-CCITT.
// ============================================================================
export function buildDynamicQris(staticPayload, amount) {
    const raw = String(staticPayload || '').trim();
    const numericAmount = Math.round(Number(amount));
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        throw new Error('Nominal QRIS dinamis harus lebih besar dari 0.');
    }
    const amountStr = String(numericAmount);
    if (amountStr.length > 13) {
        throw new Error('Nominal QRIS dinamis melebihi batas panjang EMVCo.');
    }
    if (!raw || raw.length < 24 || !raw.startsWith('000201')) {
        throw new Error('Payload QRIS statis belum dikonfigurasi atau tidak valid.');
    }

    // Potong hanya jika tag CRC `6304XXXX` tepat berada di 8 karakter paling akhir
    let bodyWithoutCrc = raw;
    if (raw.slice(-8, -4) === '6304') {
        const providedCrc = raw.slice(-4).toUpperCase();
        const computedCrc = crc16Ccitt(raw.slice(0, -4));
        if (!/^[0-9A-F]{4}$/.test(providedCrc) || providedCrc !== computedCrc) {
            throw new Error('Checksum CRC16 pada payload QRIS statis tidak valid.');
        }
        bodyWithoutCrc = raw.slice(0, -8);
    }

    const tlv = parseEmvTlv(bodyWithoutCrc);
    if (!tlv || tlv.length < 3) {
        throw new Error('Struktur TLV payload QRIS statis tidak valid.');
    }

    const cleaned = [];
    for (const entry of tlv) {
        if (entry.tag === '54' || entry.tag === '63') continue; // hapus tag 54 duplikat & CRC lama
        if (entry.tag === '01' && entry.value === '11') {
            cleaned.push({ tag: '01', value: '12' }); // statis -> dinamis
        } else {
            cleaned.push(entry);
        }
    }

    const countryIdx = cleaned.findIndex((t) => t.tag === '58' && t.value === 'ID');
    const tag54 = { tag: '54', value: amountStr };
    if (countryIdx >= 0) {
        cleaned.splice(countryIdx, 0, tag54);
    } else {
        cleaned.push(tag54);
    }

    const withoutCrc = `${serializeEmvTlv(cleaned)}6304`;
    const crc = crc16Ccitt(withoutCrc);
    return `${withoutCrc}${crc}`;
}

// ============================================================================
// POIN 3 — openQrisModal(grandTotal) & closeQrisModal()
// ============================================================================
export async function openQrisModal(grandTotal = 0) {
    const modal = document.getElementById('modal-qris-full');
    const imgEl = document.getElementById('modal-qris-full-img');
    const lockedEl = document.getElementById('qrisLockedAmount');
    const dynamicWrap = document.getElementById('qrisDynamicCanvasWrap');
    const debugEl = document.getElementById('qrisPayloadDebug');

    let parsedTotal = Number(grandTotal);
    if (!Number.isFinite(parsedTotal) || parsedTotal <= 0) {
        const posTotalEl = document.getElementById('pos-total-tagihan');
        const digits = posTotalEl ? String(posTotalEl.textContent || '').replace(/[^\d]/g, '') : '';
        parsedTotal = digits ? Number(digits) : 0;
    }
    const safeTotal = Math.max(0, Math.round(parsedTotal || 0));

    if (lockedEl) {
        lockedEl.textContent = safeTotal > 0 ? `Nominal: ${formatIdr(safeTotal)}` : '';
        lockedEl.classList.toggle('hidden', safeTotal <= 0);
    }
    if (debugEl) {
        debugEl.textContent = '';
        debugEl.classList.add('hidden');
    }

    const showStaticFallback = () => {
        if (dynamicWrap) {
            dynamicWrap.innerHTML = '';
            dynamicWrap.classList.add('hidden');
        }
        if (imgEl) {
            imgEl.src = STATIC_QRIS_IMAGE;
            imgEl.classList.remove('hidden');
        }
    };

    const dynamicOn = isDynamicQrisEnabled();
    const staticPayload = getEffectiveStaticPayload();

    if (dynamicOn && safeTotal > 0 && staticPayload) {
        try {
            const dynamicPayload = buildDynamicQris(staticPayload, safeTotal);
            const qrMod = await import('qrcode');
            const QRCode = qrMod?.default || qrMod;
            if (!QRCode || typeof QRCode.toCanvas !== 'function') {
                throw new Error('Library qrcode tidak tersedia.');
            }
            if (dynamicWrap) {
                dynamicWrap.innerHTML = '';
                const canvas = document.createElement('canvas');
                canvas.className = 'mx-auto rounded-lg bg-white';
                await QRCode.toCanvas(canvas, dynamicPayload, { width: 280, margin: 2, errorCorrectionLevel: 'M' });
                dynamicWrap.appendChild(canvas);
                dynamicWrap.classList.remove('hidden');
                if (imgEl) imgEl.classList.add('hidden');
            } else if (imgEl && typeof QRCode.toDataURL === 'function') {
                imgEl.src = await QRCode.toDataURL(dynamicPayload, { width: 320, margin: 2, errorCorrectionLevel: 'M' });
                imgEl.classList.remove('hidden');
            }
            if (debugEl) {
                debugEl.textContent = dynamicPayload;
            }
        } catch (err) {
            console.warn('[QRIS] Gagal membuat QR dinamis, fallback ke QRIS statis:', err?.message || err);
            showStaticFallback();
        }
    } else {
        showStaticFallback();
    }

    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

export function closeQrisModal() {
    const modal = document.getElementById('modal-qris-full');
    const imgEl = document.getElementById('modal-qris-full-img');
    const dynamicWrap = document.getElementById('qrisDynamicCanvasWrap');
    const debugEl = document.getElementById('qrisPayloadDebug');

    if (dynamicWrap) {
        dynamicWrap.innerHTML = '';
        dynamicWrap.classList.add('hidden');
    }
    if (imgEl) {
        imgEl.src = STATIC_QRIS_IMAGE;
        imgEl.classList.remove('hidden');
    }
    if (debugEl) {
        debugEl.textContent = '';
        debugEl.classList.add('hidden');
    }
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

// ============================================================================
// POIN 4 — openMainstayDb() & txPromise(tx)
// IndexedDB `mainstay_pos_db` v1, store `pending_orders` (`keyPath: 'orderId'`, index `syncStatus`)
// ============================================================================
export function txPromise(tx) {
    return new Promise((resolve, reject) => {
        if (!tx) {
            reject(new Error('Transaksi IndexedDB tidak valid.'));
            return;
        }
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error || new Error('Transaksi IndexedDB gagal.'));
        tx.onabort = () => reject(tx.error || new Error('Transaksi IndexedDB dibatalkan.'));
    });
}

export function openMainstayDb() {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB tidak didukung browser ini.'));
            return;
        }
        const req = indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = (ev) => {
            const idb = ev.target.result;
            let store;
            if (!idb.objectStoreNames.contains(IDB_STORE)) {
                store = idb.createObjectStore(IDB_STORE, { keyPath: 'orderId' });
            } else {
                store = req.transaction.objectStore(IDB_STORE);
            }
            if (!store.indexNames.contains('syncStatus')) {
                store.createIndex('syncStatus', 'syncStatus', { unique: false });
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Gagal membuka IndexedDB mainstay_pos_db.'));
    });
}

function reqPromise(req) {
    return new Promise((resolve, reject) => {
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Operasi IndexedDB gagal.'));
    });
}

// ============================================================================
// POIN 7 — toLocalDateKey(input)
// Format tanggal batch lokal YYYY-MM-DD (WIB / Asia/Jakarta)
// ============================================================================
export function toLocalDateKey(input = Date.now()) {
    const dt = input instanceof Date ? input : new Date(input || Date.now());
    const validDt = Number.isNaN(dt.getTime()) ? new Date() : dt;
    try {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Jakarta',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(validDt);
        const y = parts.find((p) => p.type === 'year')?.value;
        const m = parts.find((p) => p.type === 'month')?.value;
        const d = parts.find((p) => p.type === 'day')?.value;
        if (y && m && d) return `${y}-${m}-${d}`;
    } catch (_) {}
    const wib = new Date(validDt.getTime() + 7 * 3600000);
    return wib.toISOString().slice(0, 10);
}

// Helper simpan antrean offline QRIS ke IndexedDB
export async function enqueuePendingOrderInIdb(orderPayload) {
    if (!orderPayload || !orderPayload.orderId) return null;
    const nowMs = Date.now();
    const createdAt = Number(orderPayload.createdAt || orderPayload.timestamp || nowMs);
    const totalVal = Math.max(0, Math.round(Number(orderPayload.grandTotal ?? orderPayload.totalAmount ?? orderPayload.total ?? 0)));
    const record = {
        ...orderPayload,
        orderId: String(orderPayload.orderId).trim(),
        source: (orderPayload.source === 'self_order' || orderPayload.tipePesanan === 'csh' || orderPayload.channel === 'csh')
            ? 'self_order'
            : 'pos',
        grandTotal: totalVal,
        total: totalVal,
        paymentStatus: orderPayload.paymentStatus || 'pending_verify',
        syncStatus: orderPayload.syncStatus || 'pending_verify',
        reconciledBatchDate: orderPayload.reconciledBatchDate || toLocalDateKey(createdAt),
        createdAt,
        timestamp: Number(orderPayload.timestamp || createdAt),
        retryCount: Number(orderPayload.retryCount || 0)
    };
    const idb = await openMainstayDb();
    try {
        const tx = idb.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(record);
        await txPromise(tx);
        return record;
    } finally {
        idb.close();
    }
}

// ============================================================================
// POIN 5 — updateLocalQueueStatus(idb, orderId, patch) & replayPendingOrdersToFirebase(dbRt, opts)
// ============================================================================
export async function updateLocalQueueStatus(idb, orderId, patch = {}) {
    const key = String(orderId || '').trim();
    if (!idb || !key) return null;
    const tx = idb.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    const existing = await reqPromise(store.get(key));
    if (!existing) {
        await txPromise(tx);
        return null;
    }
    const next = {
        ...existing,
        ...patch,
        orderId: key,
        updatedAt: Date.now()
    };
    store.put(next);
    await txPromise(tx);
    return next;
}

export async function replayPendingOrdersToFirebase(dbRt, opts = {}) {
    const activeDb = dbRt || _cachedDbRt || window.db || null;
    if (!activeDb || !navigator.onLine || _isReplaying) {
        return { replayed: 0, conflicts: 0, failed: 0, skipped: true };
    }
    const maxRetries = Math.max(1, Number(opts.maxRetries) || 5);
    _isReplaying = true;
    let idb = null;
    let replayed = 0;
    let conflicts = 0;
    let failed = 0;

    try {
        idb = await openMainstayDb();
        const readTx = idb.transaction(IDB_STORE, 'readonly');
        const store = readTx.objectStore(IDB_STORE);
        const idx = store.index('syncStatus');
        const pendingList = (await reqPromise(idx.getAll('pending_verify'))) || [];
        await txPromise(readTx);

        if (pendingList.length === 0) {
            return { replayed: 0, conflicts: 0, failed: 0, skipped: false };
        }

        // FIFO berdasarkan waktu pembuatan
        pendingList.sort((a, b) => Number(a.createdAt || 0) - Number(b.createdAt || 0));

        for (const rec of pendingList) {
            const oid = String(rec?.orderId || '').trim();
            if (!oid || _inFlightOrderIds.has(oid)) continue;

            if (Number(rec.retryCount || 0) >= maxRetries) {
                await updateLocalQueueStatus(idb, oid, {
                    syncStatus: 'failed',
                    lastError: rec.lastError || `Gagal sinkron setelah ${maxRetries} percobaan.`
                }).catch(() => {});
                failed += 1;
                if (typeof window.tampilkanNotifikasi === 'function') {
                    window.tampilkanNotifikasi(`Antrean offline #${oid} gagal tersinkron (${maxRetries}x). Perlu cek koneksi/ulang.`, 'error');
                }
                continue;
            }

            _inFlightOrderIds.add(oid);
            try {
                const targetKey = resolveOrderRtdbKey(oid, rec);
                const orderRef = ref(activeDb, `orders/${targetKey}`);
                const snap = await get(orderRef);

                if (snap && snap.exists()) {
                    const remote = snap.val() || {};
                    if (isTerminalOrderState(remote)) {
                        await updateLocalQueueStatus(idb, oid, {
                            syncStatus: 'synced',
                            paymentStatus: normalizeRemotePaymentStatus(remote),
                            conflictResolved: true,
                            lastError: null
                        });
                        conflicts += 1;
                        continue;
                    }
                    // Pastikan record remote benar-benar milik order ini sebelum ditandai synced
                    const remId = String(remote.orderId || remote.id || targetKey).trim();
                    if (remId === oid) {
                        await updateLocalQueueStatus(idb, oid, {
                            syncStatus: 'synced',
                            lastError: null,
                            syncedAt: Date.now()
                        });
                        replayed += 1;
                        continue;
                    }
                }

                const totalVal = Math.max(0, Math.round(Number(rec.grandTotal ?? rec.totalAmount ?? rec.total ?? 0)));
                const createdAt = Number(rec.createdAt || rec.timestamp || Date.now());
                const payload = {
                    ...rec,
                    orderId: oid,
                    firebaseKey: targetKey,
                    source: rec.source === 'self_order' ? 'self_order' : 'pos',
                    grandTotal: totalVal,
                    total: totalVal,
                    totalAmount: totalVal,
                    paymentStatus: rec.paymentStatus || 'menunggu_konfirmasi',
                    reconciledBatchDate: rec.reconciledBatchDate || toLocalDateKey(createdAt),
                    createdAt,
                    timestamp: Number(rec.timestamp || createdAt),
                    replayedAt: Date.now()
                };
                delete payload.syncStatus;
                delete payload.retryCount;
                delete payload.lastError;
                await set(orderRef, payload);
                await updateLocalQueueStatus(idb, oid, {
                    syncStatus: 'synced',
                    firebaseKey: targetKey,
                    lastError: null,
                    syncedAt: Date.now()
                });
                replayed += 1;
            } catch (err) {
                const errMsg = String(err?.message || err || 'Gagal replay').slice(0, 140);
                const nextRetry = Number(rec.retryCount || 0) + 1;
                await updateLocalQueueStatus(idb, oid, {
                    retryCount: nextRetry,
                    syncStatus: nextRetry >= maxRetries ? 'failed' : 'pending_verify',
                    lastError: errMsg
                }).catch(() => {});
                if (nextRetry >= maxRetries) {
                    failed += 1;
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(`Antrean offline #${oid} gagal tersinkron setelah ${maxRetries}x percobaan.`, 'error');
                    }
                }
                if (/rate|quota|too many|resource-exhausted/i.test(errMsg)) {
                    break;
                }
            } finally {
                _inFlightOrderIds.delete(oid);
            }
        }
        return { replayed, conflicts, failed, skipped: false };
    } catch (err) {
        console.warn('[QRIS Queue] Replay warning:', err?.message || err);
        return { replayed, conflicts, failed, error: err?.message || String(err) };
    } finally {
        if (idb) idb.close();
        _isReplaying = false;
    }
}

// ============================================================================
// POIN 6 — bindOrderQueueSync(dbRt)
// Trigger otomatis saat online, visibilitychange (visible), dan polling 30 detik.
// ============================================================================
export function bindOrderQueueSync(dbRt) {
    if (dbRt) _cachedDbRt = dbRt;
    if (_queuePollTimer) {
        clearInterval(_queuePollTimer);
        _queuePollTimer = null;
    }
    const trigger = () => {
        if (!navigator.onLine || document.hidden || !_cachedDbRt) return;
        replayPendingOrdersToFirebase(_cachedDbRt).catch(() => {});
    };
    if (!_queueSyncBound) {
        _queueSyncBound = true;
        window.addEventListener('online', trigger);
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') trigger();
        });
    }
    _queuePollTimer = setInterval(trigger, 30000);
}

// ============================================================================
// POIN 8 — computeDailyQrisReconciliation(ordersSnapshot, dateKey, danaSettlementTotal)
// Hanya menghitung pesanan QRIS / non-tunai (atau porsi QRIS dari split payment).
// ============================================================================
export function computeDailyQrisReconciliation(ordersSnapshot = {}, dateKey = toLocalDateKey(), danaSettlementTotal = 0) {
    const entries = Array.isArray(ordersSnapshot)
        ? ordersSnapshot
        : (ordersSnapshot && typeof ordersSnapshot === 'object' ? Object.values(ordersSnapshot) : []);

    let posPaidTotal = 0;
    let selfOrderPaidTotal = 0;
    let pendingVerifyCount = 0;
    let paidOrderCount = 0;

    for (const ord of entries) {
        if (!ord || typeof ord !== 'object') continue;
        const batch = ord.reconciledBatchDate || toLocalDateKey(ord.createdAt || ord.timestamp || 0);
        if (dateKey && batch !== dateKey) continue;

        const qrisAmt = getQrisAmountForOrder(ord);
        if (qrisAmt <= 0) continue; // jangan campur pesanan Tunai ke rekonsiliasi QRIS/DANA

        const src = String(ord.source || '').toLowerCase().trim();
        const isSelf = src === 'self_order'
            || String(ord.tipePesanan || '').toLowerCase() === 'csh'
            || String(ord.channel || '').toLowerCase() === 'csh'
            || String(ord.orderSource || '').toLowerCase() === 'self';

        if (isPendingVerifyOrder(ord)) {
            pendingVerifyCount += 1;
        } else if (isPaidPayStatus(ord.paymentStatus, ord)) {
            paidOrderCount += 1;
            if (isSelf) selfOrderPaidTotal += qrisAmt;
            else posPaidTotal += qrisAmt;
        }
    }

    posPaidTotal = Math.round(posPaidTotal);
    selfOrderPaidTotal = Math.round(selfOrderPaidTotal);
    const systemPaidTotal = posPaidTotal + selfOrderPaidTotal;
    const settlement = Math.max(0, Math.round(Number(danaSettlementTotal) || 0));
    const discrepancy = settlement - systemPaidTotal;

    return {
        dateKey,
        danaSettlementTotal: settlement,
        posPaidTotal,
        selfOrderPaidTotal,
        systemPaidTotal,
        pendingVerifyCount,
        paidOrderCount,
        discrepancy,
        updatedAt: Date.now()
    };
}

// ============================================================================
// POIN 9 — fetchOrdersByBatchDate(dbRt, dateKey) & syncDailyQrisReconciliation(...)
// ============================================================================
export async function fetchOrdersByBatchDate(dbRt, dateKey = toLocalDateKey()) {
    const activeDb = dbRt || _cachedDbRt || window.db || null;
    if (!activeDb) return {};
    try {
        const q = query(ref(activeDb, 'orders'), orderByChild('reconciledBatchDate'), equalTo(dateKey));
        const snap = await get(q);
        const remoteVal = snap && snap.exists() ? (snap.val() || {}) : {};
        if (Object.keys(remoteVal).length > 0) return remoteVal;
        // Fallback baca memori lokal untuk order lama yang belum punya field reconciledBatchDate
        const rawOrders = (window.globalOrders && typeof window.globalOrders === 'object') ? window.globalOrders : {};
        const filtered = {};
        Object.entries(rawOrders).forEach(([k, v]) => {
            if (v && (v.reconciledBatchDate || toLocalDateKey(v.createdAt || v.timestamp || 0)) === dateKey) {
                filtered[k] = v;
            }
        });
        return filtered;
    } catch (err) {
        console.warn('[QRIS Recon] Fallback baca order tanpa index:', err?.message || err);
        const rawOrders = (window.globalOrders && typeof window.globalOrders === 'object') ? window.globalOrders : {};
        const filtered = {};
        Object.entries(rawOrders).forEach(([k, v]) => {
            if (v && (v.reconciledBatchDate || toLocalDateKey(v.createdAt || v.timestamp || 0)) === dateKey) {
                filtered[k] = v;
            }
        });
        return filtered;
    }
}

export async function syncDailyQrisReconciliation(dbRt, dateKey = toLocalDateKey(), overrideDanaSettlement = undefined) {
    const activeDb = dbRt || _cachedDbRt || window.db || null;
    if (!activeDb) return null;

    const reconRef = ref(activeDb, `qris_reconciliation/${dateKey}`);
    let effectiveSettlement = overrideDanaSettlement;

    if (effectiveSettlement === null || effectiveSettlement === undefined) {
        try {
            const curSnap = await get(reconRef);
            const existing = curSnap && curSnap.exists() ? (curSnap.val() || {}) : {};
            effectiveSettlement = Number(existing.danaSettlementTotal || 0);
        } catch (_) {
            effectiveSettlement = 0;
        }
    }

    const ordersSnap = await fetchOrdersByBatchDate(activeDb, dateKey);
    const result = computeDailyQrisReconciliation(ordersSnap, dateKey, effectiveSettlement);

    try {
        await set(reconRef, {
            danaSettlementTotal: result.danaSettlementTotal,
            posPaidTotal: result.posPaidTotal,
            selfOrderPaidTotal: result.selfOrderPaidTotal,
            systemPaidTotal: result.systemPaidTotal,
            pendingVerifyCount: result.pendingVerifyCount,
            paidOrderCount: result.paidOrderCount,
            discrepancy: result.discrepancy,
            updatedAt: result.updatedAt
        });
    } catch (err) {
        console.warn('[QRIS Recon] Gagal menulis qris_reconciliation:', err?.message || err);
    }

    return result;
}

// ============================================================================
// POIN 10 — subscribeDailyPendingVerifyBadge(dbRt, opts) & initKasirPendingBadge(dbRt, batchDateKey)
// Otomatis ikut berpindah tanggal ketika melewati 00:00 WIB.
// ============================================================================
function applyPendingVerifySnapshot(valObj, batchDateKey, onUpdate) {
    _pendingOrderMetaById.clear();
    const list = [];
    const seen = new Set();

    Object.entries(valObj || {}).forEach(([fbKey, o]) => {
        if (!o || typeof o !== 'object') return;
        const dKey = o.reconciledBatchDate || toLocalDateKey(o.createdAt || o.timestamp || 0);
        if (batchDateKey && dKey !== batchDateKey) return;
        if (!isPendingVerifyOrder(o)) return;
        if (getQrisAmountForOrder(o) <= 0) return;

        const oid = String(o.orderId || o.id || fbKey).trim();
        if (seen.has(oid)) return;
        seen.add(oid);
        const resolvedFbKey = String(o.firebaseKey || fbKey).trim();
        const enriched = { ...o, orderId: oid, firebaseKey: resolvedFbKey };
        _pendingOrderMetaById.set(oid, enriched);
        list.push(enriched);
    });

    const badge = document.getElementById('qrisPendingBadge');
    if (badge) {
        badge.textContent = list.length > 0 ? `QRIS ${list.length}` : '0';
        badge.classList.toggle('hidden', list.length === 0);
    }
    if (typeof onUpdate === 'function') {
        onUpdate(list, list.length);
    }
    if (document.getElementById('pendingVerifyList')) {
        renderPendingVerifyList(list, list.length);
    }
}

export function subscribeDailyPendingVerifyBadge(dbRt, opts = {}) {
    const activeDb = dbRt || _cachedDbRt || window.db || null;
    const batchDateKey = opts.batchDateKey || toLocalDateKey();
    if (!activeDb) return () => {};

    if (typeof _pendingBadgeUnsub === 'function') {
        try { _pendingBadgeUnsub(); } catch (_) {}
        _pendingBadgeUnsub = null;
    }
    _pendingBadgeBatchKey = batchDateKey;

    const ordersQuery = query(ref(activeDb, 'orders'), orderByChild('reconciledBatchDate'), equalTo(batchDateKey));
    const unsub = onValue(
        ordersQuery,
        (snap) => {
            const remoteVal = snap && snap.exists() ? snap.val() : {};
            // Gabungkan dengan order lokal hari ini agar order lama tanpa reconciledBatchDate tetap terpantau
            const merged = { ...remoteVal };
            const localOrders = window.globalOrders || {};
            Object.entries(localOrders).forEach(([k, v]) => {
                if (!v || typeof v !== 'object') return;
                if (!merged[k]) merged[k] = v;
            });
            applyPendingVerifySnapshot(merged, batchDateKey, opts.onUpdate);
        },
        (err) => {
            console.warn('[QRIS Badge] Listener warning:', err?.message || err);
            applyPendingVerifySnapshot(window.globalOrders || {}, batchDateKey, opts.onUpdate);
        }
    );

    _pendingBadgeUnsub = unsub;

    if (_midnightCheckTimer) clearInterval(_midnightCheckTimer);
    _midnightCheckTimer = setInterval(() => {
        const todayNow = toLocalDateKey();
        if (todayNow !== _pendingBadgeBatchKey && _cachedDbRt) {
            const roleNow = getActiveRole();
            if (roleNow === 'kasir' || roleNow === 'owner') {
                subscribeDailyPendingVerifyBadge(_cachedDbRt, { ...opts, batchDateKey: todayNow });
            }
        }
    }, 60000);

    return unsub;
}

export function initKasirPendingBadge(dbRt, batchDateKey = toLocalDateKey()) {
    if (_pendingBadgeBatchKey === batchDateKey && typeof _pendingBadgeUnsub === 'function') {
        return _pendingBadgeUnsub;
    }
    return subscribeDailyPendingVerifyBadge(dbRt, { batchDateKey });
}

export function refreshPendingVerifyBadgeFromLocal() {
    const batchKey = _pendingBadgeBatchKey || toLocalDateKey();
    applyPendingVerifySnapshot(window.globalOrders || {}, batchKey, null);
}

// ============================================================================
// POIN 12 — syncLocalOrderStatusInIdb(orderId, patch)
// ============================================================================
export async function syncLocalOrderStatusInIdb(orderId, patch = {}) {
    const key = String(orderId || '').trim();
    if (!key) return { updated: false, missingInLocalStore: true };
    let idb = null;
    try {
        idb = await openMainstayDb();
        const existing = await updateLocalQueueStatus(idb, key, patch);
        if (!existing) {
            return { updated: false, missingInLocalStore: true };
        }
        return { updated: true, missingInLocalStore: false, record: existing };
    } catch (err) {
        console.warn('[QRIS IDB] syncLocalOrderStatusInIdb warning:', err?.message || err);
        return { updated: false, missingInLocalStore: true, error: err?.message || String(err) };
    } finally {
        if (idb) idb.close();
    }
}

// Helper verifikasi PIN role ('staff' atau 'master') dengan lockout anti brute-force
async function verifyPinForRole(requiredRole = 'staff', actionLabel = 'Verifikasi QRIS') {
    const now = Date.now();
    if (_pinLockUntilMs > now) {
        const waitSec = Math.ceil((_pinLockUntilMs - now) / 1000);
        return { ok: false, role: null, message: `Terlalu banyak percobaan salah. Tunggu ${waitSec} detik.` };
    }

    const pin = await dialogService.promptPin(
        requiredRole === 'master' ? 'Verifikasi PIN Master Owner' : 'Verifikasi PIN Staf / Owner',
        requiredRole === 'master'
            ? `Masukkan PIN Master Owner untuk ${actionLabel}.`
            : `Masukkan PIN Staf atau Owner untuk ${actionLabel}.`
    );
    const cleanPin = String(pin || '').trim();
    if (!cleanPin) return { ok: false, cancelled: true };

    const recordFail = (msg) => {
        _pinFailCount += 1;
        if (_pinFailCount >= 5) {
            _pinLockUntilMs = Date.now() + 30000;
            _pinFailCount = 0;
            return { ok: false, role: null, message: 'PIN salah 5x. Dikunci sementara 30 detik.' };
        }
        return { ok: false, role: null, message: msg };
    };

    // 1. Cek Master Owner (dukung bentuk `{ valid: true }` dari verifyOwnerPinFast maupun `{ ok: true }`)
    if (typeof window.verifyOwnerPinFast === 'function') {
        const ownerCheck = await window.verifyOwnerPinFast(cleanPin).catch(() => ({ valid: false }));
        if (ownerCheck && (ownerCheck.valid === true || ownerCheck.ok === true)) {
            _pinFailCount = 0;
            return { ok: true, role: 'master', staffName: ownerCheck.ownerName || 'Owner' };
        }
    } else {
        const secRes = await securityService.verifyOwnerPin(cleanPin, actionLabel, '').catch(() => ({ ok: false }));
        if (secRes && (secRes.ok === true || secRes.valid === true)) {
            _pinFailCount = 0;
            return { ok: true, role: 'master', staffName: 'Owner' };
        }
    }

    if (requiredRole === 'master') {
        return recordFail('PIN Master Owner salah. Akses ditolak.');
    }

    // 2. Cek PIN staf cabang aktif (fallback ke globalStaff)
    const staffMap = typeof window.getEffectiveBranchStaffMap === 'function'
        ? (window.getEffectiveBranchStaffMap() || {})
        : (window.globalStaff || {});
    const matchedStaff = Object.values(staffMap).find((st) => {
        if (!st || st.active === false) return false;
        const sPin = String(st.pin || st.password || st.pass || '').trim();
        return sPin && sPin === cleanPin;
    });
    if (matchedStaff) {
        _pinFailCount = 0;
        return { ok: true, role: 'staff', staffName: matchedStaff.name || 'Staf' };
    }

    return recordFail('PIN staf / master tidak valid.');
}

// ============================================================================
// POIN 11 — renderPendingVerifyList(...) & bindPendingVerifyActions(dbRt, opts)
// ============================================================================
export function renderPendingVerifyList(pendingOrders = [], pendingCount = pendingOrders.length) {
    const container = document.getElementById('pendingVerifyList');
    if (!container) return;

    const list = Array.isArray(pendingOrders) ? pendingOrders : [];
    if (list.length === 0) {
        container.innerHTML = '';
        container.classList.add('hidden');
        return;
    }

    container.classList.remove('hidden');
    container.innerHTML = `
        <div class="rounded-2xl border border-amber-300 bg-amber-50/90 p-3 shadow-xs space-y-2">
            <div class="flex items-center justify-between gap-2">
                <p class="text-[11px] font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                    <i class="fa-solid fa-qrcode text-amber-600"></i>
                    <span>Antrean Verifikasi QRIS (${Number(pendingCount) || list.length})</span>
                </p>
            </div>
            <div class="space-y-2">
                ${list.map((ord) => {
                    const oid = escHtml(ord.orderId || ord.id || '');
                    const fbKey = escHtml(ord.firebaseKey || ord.orderId || ord.id || '');
                    const total = formatIdr(getQrisAmountForOrder(ord) || ord.grandTotal || ord.total || 0);
                    const srcLabel = (ord.source === 'self_order' || ord.tipePesanan === 'csh') ? 'Self-Order' : 'POS';
                    const cust = escHtml(ord.customerName || ord.namaPelanggan || 'Pelanggan');
                    return `
                        <div data-qris-order-id="${oid}" data-qris-fb-key="${fbKey}" class="p-2.5 rounded-xl border border-amber-200 bg-white flex items-center justify-between gap-2 flex-wrap">
                            <div class="min-w-0">
                                <p class="text-xs font-black text-slate-900">${oid} · ${cust}</p>
                                <p class="text-[11px] font-bold text-slate-600">${srcLabel} · ${total}</p>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                <button type="button" data-qris-action="verify" data-order-id="${oid}" data-fb-key="${fbKey}" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black cursor-pointer">Verifikasi Lunas</button>
                                <button type="button" data-qris-action="cancel" data-order-id="${oid}" data-fb-key="${fbKey}" class="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold cursor-pointer">Batalkan</button>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

export function bindPendingVerifyActions(dbRt, opts = {}) {
    if (dbRt) _cachedDbRt = dbRt;
    if (_pendingActionsBound) return;
    _pendingActionsBound = true;

    document.addEventListener('click', async (ev) => {
        const btn = ev.target?.closest?.('[data-qris-action][data-order-id]');
        if (!btn) return;
        const container = btn.closest('#pendingVerifyList');
        if (!container) return;

        const action = btn.getAttribute('data-qris-action');
        const orderId = String(btn.getAttribute('data-order-id') || '').trim();
        const attrFbKey = String(btn.getAttribute('data-fb-key') || '').trim();
        if (!orderId || _busyOrderActions.has(orderId)) return;

        const activeDb = _cachedDbRt || window.db || null;
        if (!activeDb) return;

        const targetFbKey = attrFbKey || resolveOrderRtdbKey(orderId);
        _busyOrderActions.add(orderId);
        btn.disabled = true;

        try {
            // Verifikasi keberadaan & status terbaru di RTDB supaya tidak bikin node hantu / menimpa order batal
            const orderRef = ref(activeDb, `orders/${targetFbKey}`);
            let remoteOrder = null;
            if (navigator.onLine) {
                try {
                    const snap = await get(orderRef);
                    if (!snap || !snap.exists()) {
                        if (typeof window.tampilkanNotifikasi === 'function') {
                            window.tampilkanNotifikasi(`Order #${orderId} tidak ditemukan di server.`, 'warning');
                        }
                        return;
                    }
                    remoteOrder = snap.val() || {};
                } catch (_) {}
            }

            if (action === 'verify') {
                if (remoteOrder && isTerminalOrderState(remoteOrder)) {
                    const norm = normalizeRemotePaymentStatus(remoteOrder);
                    await syncLocalOrderStatusInIdb(orderId, { paymentStatus: norm, syncStatus: 'synced' });
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(`Order #${orderId} sudah berstatus ${norm === 'paid' ? 'LUNAS' : 'BATAL/KEDALUWARSA'}.`, 'warning');
                    }
                    refreshPendingVerifyBadgeFromLocal();
                    return;
                }

                const auth = await verifyPinForRole('staff', `verifikasi lunas #${orderId}`);
                if (!auth.ok) {
                    if (!auth.cancelled && window.tampilkanNotifikasi) {
                        window.tampilkanNotifikasi(auth.message || 'PIN tidak valid.', 'error');
                    }
                    return;
                }

                const nowMs = Date.now();
                const batchDate = remoteOrder?.reconciledBatchDate || toLocalDateKey(remoteOrder?.createdAt || remoteOrder?.timestamp || nowMs);
                const patch = {
                    paymentStatus: 'lunas',
                    isPaid: true,
                    preOrderPaymentConfirmed: true,
                    paymentExpiresAt: null,
                    status: 'proses',
                    paymentVerifiedBy: auth.staffName || auth.role || 'Staff',
                    paymentVerifiedAt: nowMs,
                    paidAt: nowMs,
                    updatedAt: nowMs
                };
                await update(orderRef, patch);
                await syncLocalOrderStatusInIdb(orderId, { ...patch, paymentStatus: 'paid', syncStatus: 'synced' });
                if (window.globalOrders && window.globalOrders[targetFbKey]) {
                    Object.assign(window.globalOrders[targetFbKey], patch);
                }
                await syncDailyQrisReconciliation(activeDb, opts.batchDateKey || batchDate, undefined);
                if (typeof window.renderKasirOrders === 'function') window.renderKasirOrders();
                refreshPendingVerifyBadgeFromLocal();
                if (typeof window.tampilkanNotifikasi === 'function') {
                    window.tampilkanNotifikasi(`Order #${orderId} terverifikasi LUNAS & diteruskan ke dapur.`, 'success');
                }
            } else if (action === 'cancel') {
                const ok = await dialogService.confirm({
                    title: 'Batalkan Antrean QRIS?',
                    message: `Yakin membatalkan order #${orderId} dari antrean verifikasi?`,
                    confirmText: 'Ya, Batalkan',
                    cancelText: 'Kembali',
                    isDanger: true
                });
                if (!ok) return;

                const nowMs = Date.now();
                const batchDate = remoteOrder?.reconciledBatchDate || toLocalDateKey(remoteOrder?.createdAt || remoteOrder?.timestamp || nowMs);
                const patch = {
                    paymentStatus: 'cancelled',
                    status: 'batal',
                    cancelReason: 'Dibatalkan oleh kasir dari antrean verifikasi QRIS',
                    cancelledBy: 'kasir',
                    cancelledAt: nowMs,
                    updatedAt: nowMs
                };
                await update(orderRef, patch);
                await syncLocalOrderStatusInIdb(orderId, { ...patch, syncStatus: 'synced' });
                if (window.globalOrders && window.globalOrders[targetFbKey]) {
                    Object.assign(window.globalOrders[targetFbKey], patch);
                }
                await syncDailyQrisReconciliation(activeDb, opts.batchDateKey || batchDate, undefined);
                if (typeof window.renderKasirOrders === 'function') window.renderKasirOrders();
                refreshPendingVerifyBadgeFromLocal();
                if (typeof window.tampilkanNotifikasi === 'function') {
                    window.tampilkanNotifikasi(`Order #${orderId} dibatalkan.`, 'info');
                }
            }
        } catch (err) {
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi(`Gagal memproses #${orderId}: ${err?.message || err}`, 'error');
            }
        } finally {
            _busyOrderActions.delete(orderId);
            btn.disabled = false;
        }
    });
}

// ============================================================================
// POIN 13 — pruneSyncedPendingOrdersInIdb(opts) & maybePruneSyncedPendingOrders(retentionDays)
// Auto-prune record `synced` > 7 hari; lindungi `pending_verify`, `failed`, & record tanpa tanggal valid.
// ============================================================================
function getSafeRecordDateKey(rec) {
    if (rec?.reconciledBatchDate && /^\d{4}-\d{2}-\d{2}$/.test(String(rec.reconciledBatchDate))) {
        return String(rec.reconciledBatchDate);
    }
    const ts = Number(rec?.createdAt || rec?.timestamp || 0);
    if (!Number.isFinite(ts) || ts <= 0) return ''; // lindungi record tanpa tanggal valid
    return toLocalDateKey(ts);
}

export async function pruneSyncedPendingOrdersInIdb(opts = {}) {
    const retentionDays = Math.max(0, Number(opts.retentionDays ?? DEFAULT_RETENTION_DAYS));
    const cutoffMs = Date.now() - retentionDays * 86400000;
    const cutoffDateKey = toLocalDateKey(cutoffMs);
    let idb = null;
    let deleted = 0;

    try {
        idb = await openMainstayDb();
        const tx = idb.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        const all = (await reqPromise(store.getAll())) || [];
        for (const rec of all) {
            if (!rec || !rec.orderId) continue;
            if (rec.syncStatus !== 'synced') continue;
            if (isPendingVerifyOrder(rec)) continue;
            const recDate = getSafeRecordDateKey(rec);
            if (recDate && recDate < cutoffDateKey) {
                store.delete(rec.orderId);
                deleted += 1;
            }
        }
        await txPromise(tx);
        return { deleted, cutoffDateKey };
    } finally {
        if (idb) idb.close();
    }
}

export async function maybePruneSyncedPendingOrders(retentionDays = DEFAULT_RETENTION_DAYS) {
    const todayKey = toLocalDateKey();
    try {
        if (localStorage.getItem(PRUNE_GUARD_KEY) === todayKey) {
            return { skipped: true, deleted: 0 };
        }
    } catch (_) {}
    const res = await pruneSyncedPendingOrdersInIdb({ retentionDays });
    try {
        localStorage.setItem(PRUNE_GUARD_KEY, todayKey);
    } catch (_) {}
    return { skipped: false, ...res };
}

// ============================================================================
// POIN 14 — previewPrunablePendingOrdersInIdb(opts), manualPruneCacheIdbForMaster(opts),
// & bindMasterPruneCacheButton(opts)
// ============================================================================
export async function previewPrunablePendingOrdersInIdb(opts = {}) {
    const retentionDays = Math.max(0, Number(opts.retentionDays ?? DEFAULT_RETENTION_DAYS));
    const cutoffDateKey = toLocalDateKey(Date.now() - retentionDays * 86400000);
    let idb = null;
    try {
        idb = await openMainstayDb();
        const tx = idb.transaction(IDB_STORE, 'readonly');
        const all = (await reqPromise(tx.objectStore(IDB_STORE).getAll())) || [];
        await txPromise(tx);
        let prunableCount = 0;
        let protectedCount = 0;
        for (const rec of all) {
            if (!rec) continue;
            const recDate = getSafeRecordDateKey(rec);
            const isProtected = rec.syncStatus !== 'synced' || isPendingVerifyOrder(rec) || !recDate;
            if (!isProtected && recDate < cutoffDateKey) prunableCount += 1;
            else protectedCount += 1;
        }
        return { totalCount: all.length, prunableCount, protectedCount, cutoffDateKey };
    } finally {
        if (idb) idb.close();
    }
}

export async function manualPruneCacheIdbForMaster(opts = {}) {
    const auth = await verifyPinForRole('master', 'bersihkan cache offline IndexedDB');
    if (!auth.ok) {
        if (!auth.cancelled && typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi(auth.message || 'Hanya PIN Master Owner yang diizinkan.', 'error');
        }
        return { ok: false, deleted: 0 };
    }
    const retentionDays = Math.max(0, Number(opts.retentionDays ?? DEFAULT_RETENTION_DAYS));
    const preview = await previewPrunablePendingOrdersInIdb({ retentionDays });
    if (preview.prunableCount === 0) {
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi(`Tidak ada data cache lama untuk dihapus (${preview.protectedCount} record aktif tetap terlindungi).`, 'info');
        }
        return { ok: true, deleted: 0, preview };
    }
    const confirmed = await dialogService.confirm({
        title: 'Bersihkan Cache Offline?',
        message: `Ditemukan ${preview.prunableCount} record lama (sebelum ${preview.cutoffDateKey}) yang sudah tersinkron. ${preview.protectedCount} record aktif/pending tetap terlindungi.`,
        confirmText: `Hapus ${preview.prunableCount} Record`,
        cancelText: 'Batal',
        isDanger: true
    });
    if (!confirmed) return { ok: false, cancelled: true, deleted: 0, preview };
    const result = await pruneSyncedPendingOrdersInIdb({ retentionDays });
    if (typeof window.tampilkanNotifikasi === 'function') {
        window.tampilkanNotifikasi(`Cache offline dibersihkan: ${result.deleted} record lama dihapus.`, 'success');
    }
    return { ok: true, ...result, preview };
}

export function bindMasterPruneCacheButton(opts = {}) {
    if (_masterPruneBound) return;
    const selector = opts.selector || '#btnMasterPruneIdbCache, [data-action="master-prune-idb"]';
    _masterPruneBound = true;
    document.addEventListener('click', (ev) => {
        const btn = ev.target?.closest?.(selector);
        if (!btn) return;
        manualPruneCacheIdbForMaster(opts).catch(() => {});
    });
}

// Inisialisasi terpadu untuk Mainstay POS
export function initQrisOfflineSuite(dbRt, rtdbApi = null) {
    if (rtdbApi) setRtdbApi(rtdbApi);
    if (dbRt) _cachedDbRt = dbRt;
    bindOrderQueueSync(_cachedDbRt);
    bindPendingVerifyActions(_cachedDbRt);
    bindMasterPruneCacheButton();
    maybePruneSyncedPendingOrders(DEFAULT_RETENTION_DAYS).catch(() => {});
    const roleNow = getActiveRole();
    if (_cachedDbRt && (roleNow === 'kasir' || roleNow === 'owner')) {
        initKasirPendingBadge(_cachedDbRt, toLocalDateKey());
    }
}

export const qrisOfflineSuite = {
    ENABLE_DYNAMIC_QRIS,
    STATIC_QRIS_PAYLOAD,
    setRtdbApi,
    isDynamicQrisEnabled,
    setDynamicQrisEnabled,
    setStaticQrisPayload,
    crc16Ccitt,
    buildDynamicQris,
    openQrisModal,
    closeQrisModal,
    openMainstayDb,
    txPromise,
    toLocalDateKey,
    enqueuePendingOrderInIdb,
    updateLocalQueueStatus,
    replayPendingOrdersToFirebase,
    bindOrderQueueSync,
    computeDailyQrisReconciliation,
    fetchOrdersByBatchDate,
    syncDailyQrisReconciliation,
    subscribeDailyPendingVerifyBadge,
    initKasirPendingBadge,
    refreshPendingVerifyBadgeFromLocal,
    renderPendingVerifyList,
    bindPendingVerifyActions,
    syncLocalOrderStatusInIdb,
    pruneSyncedPendingOrdersInIdb,
    maybePruneSyncedPendingOrders,
    previewPrunablePendingOrdersInIdb,
    manualPruneCacheIdbForMaster,
    bindMasterPruneCacheButton,
    initQrisOfflineSuite
};

if (typeof window !== 'undefined') {
    window.ENABLE_DYNAMIC_QRIS = ENABLE_DYNAMIC_QRIS;
    window.STATIC_QRIS_PAYLOAD = STATIC_QRIS_PAYLOAD;
    window.qrisOfflineSuite = qrisOfflineSuite;
    window.crc16Ccitt = crc16Ccitt;
    window.buildDynamicQris = buildDynamicQris;
    window.openQrisModal = openQrisModal;
    window.closeQrisModal = closeQrisModal;
    window.openMainstayDb = openMainstayDb;
    window.txPromise = txPromise;
    window.toLocalDateKey = toLocalDateKey;
    window.enqueuePendingOrderInIdb = enqueuePendingOrderInIdb;
    window.updateLocalQueueStatus = updateLocalQueueStatus;
    window.replayPendingOrdersToFirebase = replayPendingOrdersToFirebase;
    window.bindOrderQueueSync = bindOrderQueueSync;
    window.computeDailyQrisReconciliation = computeDailyQrisReconciliation;
    window.fetchOrdersByBatchDate = fetchOrdersByBatchDate;
    window.syncDailyQrisReconciliation = syncDailyQrisReconciliation;
    window.subscribeDailyPendingVerifyBadge = subscribeDailyPendingVerifyBadge;
    window.initKasirPendingBadge = initKasirPendingBadge;
    window.refreshPendingVerifyBadgeFromLocal = refreshPendingVerifyBadgeFromLocal;
    window.renderPendingVerifyList = renderPendingVerifyList;
    window.bindPendingVerifyActions = bindPendingVerifyActions;
    window.syncLocalOrderStatusInIdb = syncLocalOrderStatusInIdb;
    window.pruneSyncedPendingOrdersInIdb = pruneSyncedPendingOrdersInIdb;
    window.maybePruneSyncedPendingOrders = maybePruneSyncedPendingOrders;
    window.previewPrunablePendingOrdersInIdb = previewPrunablePendingOrdersInIdb;
    window.manualPruneCacheIdbForMaster = manualPruneCacheIdbForMaster;
    window.bindMasterPruneCacheButton = bindMasterPruneCacheButton;
}
