// Modular Security Service: Salted SHA-256 PIN verification, progressive lockout, branch guard & audit log

const OWNER_PIN_STORE_KEY = 'mainstay_owner_pin_hash_v1';
const LOCKOUT_STORE_KEY = 'mainstay_pin_lockout_v1';
const AUDIT_LOG_KEY = 'mainstay_security_audit_v1';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 1000;
const MAX_AUDIT_ENTRIES = 60;

function generateSaltHex(byteLen = 16) {
    const arr = new Uint8Array(byteLen);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        crypto.getRandomValues(arr);
    } else {
        for (let i = 0; i < byteLen; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqualStr(a, b) {
    const s1 = String(a || '');
    const s2 = String(b || '');
    if (s1.length !== s2.length) return false;
    let diff = 0;
    for (let i = 0; i < s1.length; i++) {
        diff |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
    }
    return diff === 0;
}

export async function hashPin(pin, salt) {
    const cleanPin = String(pin || '').trim();
    const cleanSalt = String(salt || '');
    const input = new TextEncoder().encode(`${cleanSalt}:${cleanPin}:mainstay-v1`);
    if (typeof crypto !== 'undefined' && crypto.subtle && crypto.subtle.digest) {
        const digest = await crypto.subtle.digest('SHA-256', input);
        return Array.from(new Uint8Array(digest))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }
    // Fallback deterministik ringan hanya jika Web Crypto tidak tersedia (perangkat sangat lama)
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
        h ^= input[i];
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
}

function readLockoutState() {
    try {
        const parsed = JSON.parse(localStorage.getItem(LOCKOUT_STORE_KEY) || '{}');
        return {
            fails: Number(parsed.fails || 0),
            lockedUntil: Number(parsed.lockedUntil || 0)
        };
    } catch (_) {
        return { fails: 0, lockedUntil: 0 };
    }
}

function writeLockoutState(state) {
    try {
        localStorage.setItem(LOCKOUT_STORE_KEY, JSON.stringify(state));
    } catch (_) {}
}

export function getLockoutRemainingSeconds() {
    const st = readLockoutState();
    const rem = Math.ceil((st.lockedUntil - Date.now()) / 1000);
    return rem > 0 ? rem : 0;
}

export function recordFailedAttempt() {
    const st = readLockoutState();
    const nextFails = st.fails + 1;
    const lockedUntil = nextFails >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_DURATION_MS : 0;
    writeLockoutState({
        fails: lockedUntil ? 0 : nextFails,
        lockedUntil
    });
    return {
        fails: nextFails,
        lockedUntil,
        remainingSeconds: lockedUntil ? Math.ceil(LOCKOUT_DURATION_MS / 1000) : 0
    };
}

export function clearLockout() {
    writeLockoutState({ fails: 0, lockedUntil: 0 });
}

export function getOwnerPinMeta() {
    try {
        const raw = localStorage.getItem(OWNER_PIN_STORE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.hash && parsed.salt) return parsed;
        return null;
    } catch (_) {
        return null;
    }
}

export function hasCustomOwnerPin() {
    return Boolean(getOwnerPinMeta());
}

export function sanitizeBranchId(raw) {
    const clean = String(raw || 'pusat').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    return clean || 'pusat';
}

export function assertBranchScope(targetBranchId) {
    const active = sanitizeBranchId(window.ACTIVE_BRANCH_ID || 'pusat');
    const target = sanitizeBranchId(targetBranchId || active);
    const role = String(window.currentRole || localStorage.getItem('mainstay_session_role') || 'customer');
    if (role !== 'owner' && active !== target) {
        return {
            ok: false,
            error: `Akses ditolak: sesi aktif terkunci pada cabang "${active}".`
        };
    }
    return { ok: true, branchId: target };
}

export function getAuditLogs(limit = 30) {
    try {
        const arr = JSON.parse(localStorage.getItem(AUDIT_LOG_KEY) || '[]');
        if (!Array.isArray(arr)) return [];
        return arr.slice(0, limit);
    } catch (_) {
        return [];
    }
}

export function recordAuditEvent({ action = 'aksi', actor = '', branchId = '', detail = '', status = 'ok' } = {}) {
    const entry = {
        id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        at: Date.now(),
        action: String(action || 'aksi').slice(0, 60),
        actor: String(actor || localStorage.getItem('mainstay_staff_name') || localStorage.getItem('mainstay_session_role') || 'sistem').slice(0, 50),
        branchId: sanitizeBranchId(branchId || window.ACTIVE_BRANCH_ID || 'pusat'),
        detail: String(detail || '').slice(0, 180),
        status: status === 'error' || status === 'blocked' ? status : 'ok'
    };
    try {
        const list = getAuditLogs(MAX_AUDIT_ENTRIES);
        list.unshift(entry);
        localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(list.slice(0, MAX_AUDIT_ENTRIES)));
    } catch (_) {}
    if (typeof window._onMainstayAuditEvent === 'function') {
        try { window._onMainstayAuditEvent(entry); } catch (_) {}
    }
    return entry;
}

export async function verifyOwnerPin(pin, actionLabel = 'Aksi Sensitif', legacyFallbackPin = '') {
    const remSec = getLockoutRemainingSeconds();
    if (remSec > 0) {
        recordAuditEvent({ action: actionLabel, status: 'blocked', detail: `Terkunci sementara (${remSec} dtk tersisa)` });
        return { ok: false, locked: true, error: `Terlalu banyak percobaan PIN salah. Coba lagi dalam ${remSec} detik.` };
    }
    const cleanPin = String(pin || '').trim();
    if (!cleanPin) {
        return { ok: false, error: 'PIN Owner wajib diisi.' };
    }

    const custom = getOwnerPinMeta();
    let matched = false;
    let usedLegacy = false;

    if (custom) {
        const candidateHash = await hashPin(cleanPin, custom.salt);
        matched = timingSafeEqualStr(candidateHash, custom.hash);
    } else if (legacyFallbackPin) {
        matched = timingSafeEqualStr(cleanPin, String(legacyFallbackPin).trim());
        usedLegacy = matched;
    }

    if (matched) {
        clearLockout();
        recordAuditEvent({
            action: actionLabel,
            status: 'ok',
            detail: usedLegacy ? 'Terverifikasi (PIN bawaan transisi)' : 'Terverifikasi (PIN hash kustom)'
        });
        return { ok: true, usedLegacy };
    }

    const failInfo = recordFailedAttempt();
    recordAuditEvent({
        action: actionLabel,
        status: 'error',
        detail: failInfo.remainingSeconds > 0
            ? `PIN salah — dikunci ${failInfo.remainingSeconds} dtk`
            : `PIN salah (percobaan ${failInfo.fails}/${MAX_FAILED_ATTEMPTS})`
    });
    const msg = failInfo.remainingSeconds > 0
        ? `PIN Owner salah ${MAX_FAILED_ATTEMPTS} kali. Akses sensitif dikunci ${failInfo.remainingSeconds} detik.`
        : `PIN Owner salah (sisa ${Math.max(0, MAX_FAILED_ATTEMPTS - failInfo.fails)} percobaan).`;
    return { ok: false, error: msg };
}

export async function setCustomOwnerPin(currentPin, newPin, legacyFallbackPin = '') {
    const auth = await verifyOwnerPin(currentPin, 'Ganti PIN Owner', legacyFallbackPin);
    if (!auth.ok) return auth;

    const cleanNew = String(newPin || '').trim();
    if (!/^\d{4,10}$/.test(cleanNew)) {
        return { ok: false, error: 'PIN baru harus berupa 4–10 digit angka.' };
    }
    const salt = generateSaltHex(16);
    const hash = await hashPin(cleanNew, salt);
    const meta = {
        algo: 'SHA-256',
        salt,
        hash,
        updatedAt: Date.now()
    };
    try {
        localStorage.setItem(OWNER_PIN_STORE_KEY, JSON.stringify(meta));
    } catch (_) {
        return { ok: false, error: 'Gagal menyimpan PIN baru di perangkat ini.' };
    }
    recordAuditEvent({ action: 'Ganti PIN Owner', status: 'ok', detail: 'PIN Owner kustom ter-hash diperbarui' });
    return { ok: true, updatedAt: meta.updatedAt };
}

export function clearCustomOwnerPinForReset(verified) {
    if (!verified) return;
    try { localStorage.removeItem(OWNER_PIN_STORE_KEY); } catch (_) {}
}

export const securityService = {
    hashPin,
    hasCustomOwnerPin,
    getOwnerPinMeta,
    getLockoutRemainingSeconds,
    sanitizeBranchId,
    assertBranchScope,
    getAuditLogs,
    recordAuditEvent,
    verifyOwnerPin,
    setCustomOwnerPin,
    clearCustomOwnerPinForReset
};
