// Unified Custom Modal Service: GPU-accelerated fade/scale transitions, Alert, Confirm (async spinner), Prompt, PIN & Toast

const MODAL_ID = 'mainstay-core-prompt-modal';
const ALERT_MODAL_ID = 'mainstay-core-alert-modal';
const CONFIRM_MODAL_ID = 'popup-konfirmasi-global';
const _alertQueue = [];
let _alertShowing = false;
let _lastAlertKey = '';
let _lastAlertAt = 0;

function prefersReducedMotion() {
    return typeof window !== 'undefined'
        && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const ENTER_OVERLAY_CLS = ['opacity-0'];
const ENTER_CARD_CLS = ['opacity-0', 'scale-[0.94]', 'translate-y-3', 'sm:scale-[0.96]', 'sm:translate-y-0'];
const OPEN_CARD_CLS = ['opacity-100', 'scale-100', 'translate-y-0'];
const EXIT_CARD_CLS = ['opacity-0', 'scale-[0.95]', 'translate-y-2', 'sm:scale-[0.97]', 'sm:translate-y-0'];

function animateModalIn(overlay, cardEl) {
    if (!overlay) return;
    if (prefersReducedMotion()) {
        overlay.classList.remove(...ENTER_OVERLAY_CLS);
        if (cardEl) {
            cardEl.classList.remove(...ENTER_CARD_CLS);
            cardEl.classList.add(...OPEN_CARD_CLS);
        }
        return;
    }
    overlay.style.willChange = 'opacity';
    if (cardEl) cardEl.style.willChange = 'transform, opacity';
    // Double-rAF menjamin frame awal sempat di-paint di mobile Safari/Android sebelum transisi dimulai
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            overlay.classList.remove(...ENTER_OVERLAY_CLS);
            if (cardEl) {
                cardEl.classList.remove(...ENTER_CARD_CLS);
                cardEl.classList.add(...OPEN_CARD_CLS);
            }
            setTimeout(() => {
                overlay.style.willChange = 'auto';
                if (cardEl) cardEl.style.willChange = 'auto';
            }, 260);
        });
    });
}

function animateModalOut(overlay, cardEl, onDone) {
    if (!overlay) {
        if (typeof onDone === 'function') onDone();
        return;
    }
    // Kunci pointer-events seketika agar ketukan ganda saat fading tidak memicu ulang tombol
    overlay.classList.add('pointer-events-none');
    if (prefersReducedMotion()) {
        overlay.remove();
        if (typeof onDone === 'function') onDone();
        return;
    }
    overlay.classList.remove('duration-200', 'ease-[cubic-bezier(0.22,1,0.36,1)]');
    overlay.classList.add('duration-150', 'ease-in', 'opacity-0');
    if (cardEl) {
        cardEl.style.willChange = 'transform, opacity';
        cardEl.classList.remove('duration-200', 'ease-[cubic-bezier(0.22,1,0.36,1)]', ...OPEN_CARD_CLS);
        cardEl.classList.add('duration-150', 'ease-in', ...EXIT_CARD_CLS);
    }
    let finished = false;
    const finish = () => {
        if (finished) return;
        finished = true;
        overlay.remove();
        if (typeof onDone === 'function') onDone();
    };
    const timer = setTimeout(finish, 180);
    if (cardEl) {
        cardEl.addEventListener('transitionend', () => {
            clearTimeout(timer);
            finish();
        }, { once: true });
    }
}

export function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function safeUrl(url, fallback = '#') {
    const raw = String(url ?? '').trim();
    if (!raw) return fallback;
    if (/^(https?:|mailto:|tel:|\/|\.\/|#)/i.test(raw)) return raw;
    return fallback;
}

export function safeIconClass(icon, fallback = 'fa-circle-info') {
    const raw = String(icon ?? '').trim();
    if (!raw) return `fa-solid ${fallback}`;
    const cleaned = raw.replace(/[^a-zA-Z0-9\-\s]/g, '').trim();
    if (!cleaned) return `fa-solid ${fallback}`;
    if (/\bfa-(solid|regular|brands)\b/.test(cleaned)) return cleaned;
    return `fa-solid ${cleaned}`;
}

export function inferToastType(message) {
    const lower = String(message || '').toLowerCase();
    if (/⛔|gagal|error|ditolak|salah|tidak valid|tidak ditemukan|korup|penuh|kedaluwarsa|tutup/.test(lower)) {
        return 'error';
    }
    if (/⚠|peringatan|harap|wajib|belum|kosong|kurang|habis|tunggu/.test(lower)) {
        return 'warning';
    }
    if (/✅|🎉|berhasil|sukses|tersimpan|selesai|aktif|diperbarui|terverifikasi|selamat|diberikan/.test(lower)) {
        return 'success';
    }
    return 'info';
}

function getAlertMeta(type) {
    switch (type) {
        case 'error':
            return {
                title: 'Terjadi Kendala',
                icon: 'fa-circle-exclamation',
                iconBg: 'bg-rose-500/20 text-rose-300',
                btnCls: 'bg-rose-600 hover:bg-rose-700 text-white'
            };
        case 'warning':
            return {
                title: 'Perhatian',
                icon: 'fa-triangle-exclamation',
                iconBg: 'bg-amber-400/20 text-amber-300',
                btnCls: 'bg-amber-500 hover:bg-amber-600 text-slate-950'
            };
        case 'success':
            return {
                title: 'Berhasil',
                icon: 'fa-circle-check',
                iconBg: 'bg-emerald-400/20 text-emerald-300',
                btnCls: 'bg-emerald-600 hover:bg-emerald-700 text-white'
            };
        default:
            return {
                title: 'Informasi',
                icon: 'fa-circle-info',
                iconBg: 'bg-indigo-400/20 text-indigo-300',
                btnCls: 'bg-slate-900 hover:bg-slate-800 text-white'
            };
    }
}

function drainAlertQueue() {
    if (_alertShowing || _alertQueue.length === 0) return;
    if (typeof document === 'undefined' || !document.body) return;
    _alertShowing = true;
    const item = _alertQueue.shift();
    const { title, message, type, icon, confirmText, resolve } = item;
    const tone = type || inferToastType(message);
    const meta = getAlertMeta(tone);
    const finalTitle = title || meta.title;
    const finalIconClass = safeIconClass(icon || meta.icon, meta.icon);
    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const existing = document.getElementById(ALERT_MODAL_ID);
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = ALERT_MODAL_ID;
    overlay.className = 'fixed inset-0 z-[999999] bg-slate-950/70 flex items-end sm:items-center justify-center p-3 sm:p-4 opacity-0 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]';
    overlay.setAttribute('role', 'alertdialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', `${ALERT_MODAL_ID}-title`);
    overlay.setAttribute('aria-describedby', `${ALERT_MODAL_ID}-desc`);

    const safeTitle = escapeHtml(finalTitle);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');
    const safeBtn = escapeHtml(confirmText || 'Mengerti');

    overlay.innerHTML = `
        <div data-alert-card class="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden transform ${ENTER_CARD_CLS.join(' ')} transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] mb-[env(safe-area-inset-bottom)]">
            <div class="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-8 h-8 rounded-xl ${meta.iconBg} flex items-center justify-center text-sm shrink-0">
                        <i class="${escapeHtml(finalIconClass)}"></i>
                    </span>
                    <h3 id="${ALERT_MODAL_ID}-title" class="text-sm font-black tracking-wide truncate">${safeTitle}</h3>
                </div>
                <button type="button" data-alert-close class="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer touch-manipulation" aria-label="Tutup">
                    <i class="fa-solid fa-xmark text-sm"></i>
                </button>
            </div>
            <div class="p-4 space-y-4">
                <p id="${ALERT_MODAL_ID}-desc" class="text-xs font-semibold text-slate-700 leading-relaxed max-h-60 overflow-y-auto break-words">${safeMessage}</p>
                <button type="button" data-alert-ok class="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-black transition-transform shadow-xs cursor-pointer touch-manipulation active:scale-[0.98] ${meta.btnCls}">
                    ${safeBtn}
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
    const cardEl = overlay.querySelector('[data-alert-card]');
    const okBtn = overlay.querySelector('[data-alert-ok]');
    const closeBtn = overlay.querySelector('[data-alert-close]');

    animateModalIn(overlay, cardEl);

    let done = false;
    const cleanup = () => {
        if (done) return;
        done = true;
        document.removeEventListener('keydown', onKey);
        animateModalOut(overlay, cardEl, () => {
            _alertShowing = false;
            try { prevFocus?.focus?.({ preventScroll: true }); } catch (_) {}
            resolve();
            if (_alertQueue.length > 0) {
                setTimeout(drainAlertQueue, 16);
            }
        });
    };
    const onKey = (ev) => {
        if (ev.key === 'Escape' || ev.key === 'Enter') {
            ev.preventDefault();
            cleanup();
        }
    };
    document.addEventListener('keydown', onKey);

    overlay.addEventListener('click', (ev) => {
        if (ev.target === overlay) cleanup();
    });
    okBtn?.addEventListener('click', cleanup);
    closeBtn?.addEventListener('click', cleanup);

    setTimeout(() => {
        try { okBtn?.focus({ preventScroll: true }); } catch (_) {}
    }, 30);
}

export function showAlert(input, options = {}) {
    const cfg = (input && typeof input === 'object')
        ? input
        : { message: String(input ?? ''), ...options };
    const message = String(cfg.message ?? '').trim();
    if (!message) return Promise.resolve();
    const now = Date.now();
    const key = `${cfg.title || ''}|${message}`;
    if (key === _lastAlertKey && now - _lastAlertAt < 300) {
        return Promise.resolve();
    }
    _lastAlertKey = key;
    _lastAlertAt = now;
    return new Promise((resolve) => {
        _alertQueue.push({
            title: cfg.title || '',
            message,
            type: cfg.type || '',
            icon: cfg.icon || '',
            confirmText: cfg.confirmText || 'Mengerti',
            resolve
        });
        drainAlertQueue();
    });
}

export function showToast(message, type = '', durationMs = 3600) {
    const text = String(message ?? '').trim();
    if (!text) return;
    const tone = type || inferToastType(text);
    if (typeof window.tampilkanNotifikasi === 'function') {
        window.tampilkanNotifikasi(text, tone, durationMs);
        return;
    }
    let host = document.getElementById('mainstay-fallback-toast-host');
    if (!host) {
        host = document.createElement('div');
        host.id = 'mainstay-fallback-toast-host';
        host.className = 'fixed top-[max(1rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none';
        document.body.appendChild(host);
    }
    while (host.children.length >= 3) {
        host.firstElementChild?.remove();
    }
    const palette = tone === 'error'
        ? 'bg-rose-600 text-white border-rose-500'
        : (tone === 'warning'
            ? 'bg-amber-500 text-slate-950 border-amber-400'
            : (tone === 'success'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-slate-900 text-white border-slate-700'));
    const el = document.createElement('div');
    el.className = `pointer-events-auto px-3.5 py-2.5 rounded-2xl border shadow-xl text-xs font-bold leading-snug ${palette}`;
    el.textContent = text;
    host.appendChild(el);
    setTimeout(() => {
        el.remove();
    }, durationMs);
}

/**
 * Menampilkan modal konfirmasi kustom yang serasi dengan tema Mainstay POS.
 * Transisi GPU-accelerated (fade + scale), aman XSS, mendukung async spinner & Escape/backdrop close.
 */
export function openConfirmModal({
    title = 'Konfirmasi Tindakan',
    message = 'Apakah Anda yakin ingin melanjutkan tindakan ini?',
    subtext = '',
    icon = 'fa-circle-question',
    confirmText = 'Ya, Lanjutkan',
    cancelText = 'Batal',
    isDanger = true,
    onConfirm = null,
    onCancel = null
} = {}) {
    if (typeof document === 'undefined' || !document.body) {
        if (typeof onCancel === 'function') onCancel();
        return;
    }
    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const modalLama = document.getElementById(CONFIRM_MODAL_ID);
    if (modalLama) modalLama.remove();

    const safeTitle = escapeHtml(title);
    const safeMsg = escapeHtml(message).replace(/\n/g, '<br>');
    const safeSub = subtext ? escapeHtml(subtext).replace(/\n/g, '<br>') : '';
    const safeConfirm = escapeHtml(confirmText || 'Ya, Lanjutkan');
    const safeCancel = cancelText ? escapeHtml(cancelText) : '';
    const iconClass = safeIconClass(icon, isDanger ? 'fa-triangle-exclamation' : 'fa-circle-question');

    const headerAccent = isDanger
        ? 'bg-rose-500/20 text-rose-300'
        : 'bg-amber-400/20 text-amber-300';
    const confirmBtnClass = isDanger
        ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
        : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm';

    const modal = document.createElement('div');
    modal.id = CONFIRM_MODAL_ID;
    modal.className = 'fixed inset-0 z-[999999] bg-slate-950/70 flex items-end sm:items-center justify-center p-3 sm:p-4 opacity-0 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', `${CONFIRM_MODAL_ID}-title`);

    modal.innerHTML = `
        <div data-cfm-card class="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden transform ${ENTER_CARD_CLS.join(' ')} transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] mb-[env(safe-area-inset-bottom)]">
            <div class="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-8 h-8 rounded-xl ${headerAccent} flex items-center justify-center text-sm shrink-0">
                        <i class="${escapeHtml(iconClass)}"></i>
                    </span>
                    <h3 id="${CONFIRM_MODAL_ID}-title" class="text-sm font-black tracking-wide truncate">${safeTitle}</h3>
                </div>
                ${safeCancel ? `
                <button type="button" data-cfm-cancel class="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer touch-manipulation" aria-label="Tutup">
                    <i class="fa-solid fa-xmark text-sm"></i>
                </button>` : ''}
            </div>
            <div class="p-4 space-y-4">
                <div class="space-y-1.5 max-h-60 overflow-y-auto">
                    <p class="text-xs font-bold text-slate-700 leading-relaxed break-words">${safeMsg}</p>
                    ${safeSub ? `<p class="text-[11px] font-medium text-slate-500 leading-relaxed break-words">${safeSub}</p>` : ''}
                </div>
                <div class="flex gap-2">
                    ${safeCancel ? `
                    <button id="btn-global-modal-cancel" type="button" data-cfm-cancel class="flex-1 min-h-[44px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-black py-2.5 px-3 rounded-xl transition-transform text-xs tracking-wide active:scale-[0.98] cursor-pointer touch-manipulation">
                        ${safeCancel}
                    </button>` : ''}
                    <button id="btn-global-modal-confirm" type="button" class="${safeCancel ? 'flex-1' : 'w-full'} min-h-[44px] ${confirmBtnClass} font-black py-2.5 px-3 rounded-xl transition-transform text-xs tracking-wide active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation">
                        <i class="${escapeHtml(iconClass)} text-xs"></i> <span>${safeConfirm}</span>
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    const cardEl = modal.querySelector('[data-cfm-card]');
    const confirmBtn = modal.querySelector('#btn-global-modal-confirm');
    const cancelBtns = modal.querySelectorAll('[data-cfm-cancel]');

    animateModalIn(modal, cardEl);

    let closed = false;
    let busy = false;
    const closeSelf = () => {
        if (closed) return;
        closed = true;
        document.removeEventListener('keydown', onKey);
        animateModalOut(modal, cardEl, () => {
            try { prevFocus?.focus?.({ preventScroll: true }); } catch (_) {}
        });
    };

    const handleCancel = () => {
        if (busy || closed) return;
        closeSelf();
        if (typeof onCancel === 'function') onCancel();
    };

    const onKey = (ev) => {
        if (ev.key === 'Escape' && !busy) {
            ev.preventDefault();
            handleCancel();
        }
    };
    document.addEventListener('keydown', onKey);
    modal.addEventListener('click', (ev) => {
        if (ev.target === modal && !busy) handleCancel();
    });
    cancelBtns.forEach((btn) => btn.addEventListener('click', handleCancel));

    confirmBtn?.addEventListener('click', async () => {
        if (busy || closed) return;
        busy = true;
        const originalHtml = confirmBtn.innerHTML;
        confirmBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin text-xs"></i> <span>Memproses...</span>';
        confirmBtn.disabled = true;
        cancelBtns.forEach((b) => { b.disabled = true; });

        try {
            if (typeof onConfirm === 'function') {
                await onConfirm();
            }
            closeSelf();
        } catch (err) {
            console.error('Konfirmasi Error:', err);
            busy = false;
            confirmBtn.innerHTML = originalHtml;
            confirmBtn.disabled = false;
            cancelBtns.forEach((b) => { b.disabled = false; });
        }
    });

    setTimeout(() => {
        try { confirmBtn?.focus({ preventScroll: true }); } catch (_) {}
    }, 30);
}

export function showConfirm({
    title = 'Konfirmasi Tindakan',
    message = 'Apakah Anda yakin ingin melanjutkan?',
    subtext = '',
    confirmText = 'Ya, Lanjutkan',
    cancelText = 'Batal',
    isDanger = false,
    icon = 'fa-circle-question'
} = {}) {
    return new Promise((resolve) => {
        let settled = false;
        const finish = (val) => {
            if (settled) return;
            settled = true;
            resolve(Boolean(val));
        };
        openConfirmModal({
            title,
            message,
            subtext,
            icon,
            confirmText,
            cancelText,
            isDanger,
            onConfirm: () => finish(true),
            onCancel: () => finish(false)
        });
    });
}

export function showPrompt({
    title = 'Input Data',
    message = '',
    defaultValue = '',
    placeholder = '',
    inputType = 'text',
    inputMode = '',
    confirmText = 'Lanjutkan',
    cancelText = 'Batal',
    maxLength = 200,
    isPin = false,
    isDanger = false,
    readOnly = false,
    hideInput = false
} = {}) {
    return new Promise((resolve) => {
        const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const existing = document.getElementById(MODAL_ID);
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = MODAL_ID;
        overlay.className = 'fixed inset-0 z-[999999] bg-slate-950/70 flex items-end sm:items-center justify-center p-3 sm:p-4 opacity-0 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');

        const safeTitle = escapeHtml(title);
        const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');
        const safeDefault = escapeHtml(defaultValue);
        const safePlaceholder = escapeHtml(placeholder);
        const effType = isPin ? 'password' : inputType;
        const effMode = isPin ? 'numeric' : inputMode;
        const btnColor = isDanger
            ? 'bg-rose-600 hover:bg-rose-700 text-white'
            : 'bg-amber-500 hover:bg-amber-600 text-slate-950';

        overlay.innerHTML = `
            <div data-dlg-card class="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden transform ${ENTER_CARD_CLS.join(' ')} transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] mb-[env(safe-area-inset-bottom)]">
                <div class="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-2">
                    <h3 class="text-sm font-black tracking-wide truncate">${safeTitle}</h3>
                    <button type="button" data-dlg-cancel class="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer touch-manipulation" aria-label="Tutup">
                        <i class="fa-solid fa-xmark text-sm"></i>
                    </button>
                </div>
                <form data-dlg-form class="p-4 space-y-3">
                    ${safeMessage ? `<p class="text-xs font-medium text-slate-600 leading-relaxed max-h-40 overflow-y-auto break-words">${safeMessage}</p>` : ''}
                    ${hideInput ? '' : `
                        <input
                            data-dlg-input
                            type="${escapeHtml(effType)}"
                            ${effMode ? `inputmode="${escapeHtml(effMode)}"` : ''}
                            ${isPin ? 'autocomplete="one-time-code"' : 'autocomplete="off"'}
                            ${readOnly ? 'readonly' : ''}
                            maxlength="${Number(maxLength) || 200}"
                            value="${safeDefault}"
                            placeholder="${safePlaceholder}"
                            class="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm font-bold text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200 ${isPin ? 'tracking-[0.35em] text-center' : ''}"
                        />
                    `}
                    <div class="grid grid-cols-2 gap-2 pt-1">
                        <button type="button" data-dlg-cancel class="min-h-[44px] px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition-transform active:scale-[0.98] cursor-pointer touch-manipulation">
                            ${escapeHtml(cancelText)}
                        </button>
                        <button type="submit" class="min-h-[44px] px-3 py-2 rounded-xl text-xs font-black transition-transform active:scale-[0.98] shadow-xs cursor-pointer touch-manipulation ${btnColor}">
                            ${escapeHtml(confirmText)}
                        </button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(overlay);
        const cardEl = overlay.querySelector('[data-dlg-card]');
        const inputEl = overlay.querySelector('[data-dlg-input]');
        const formEl = overlay.querySelector('[data-dlg-form]');
        const cancelBtns = overlay.querySelectorAll('[data-dlg-cancel]');

        animateModalIn(overlay, cardEl);

        let done = false;
        const cleanup = (result) => {
            if (done) return;
            done = true;
            document.removeEventListener('keydown', onKey);
            animateModalOut(overlay, cardEl, () => {
                try { prevFocus?.focus?.({ preventScroll: true }); } catch (_) {}
                resolve(result);
            });
        };
        const onKey = (ev) => {
            if (ev.key === 'Escape') cleanup(null);
        };
        document.addEventListener('keydown', onKey);

        overlay.addEventListener('click', (ev) => {
            if (ev.target === overlay) cleanup(null);
        });
        cancelBtns.forEach(btn => btn.addEventListener('click', () => cleanup(null)));
        formEl?.addEventListener('submit', (ev) => {
            ev.preventDefault();
            cleanup(hideInput ? 'ok' : (inputEl ? inputEl.value : ''));
        });

        if (inputEl) {
            setTimeout(() => {
                try {
                    inputEl.focus({ preventScroll: true });
                    if (readOnly || defaultValue) inputEl.select();
                } catch (_) {}
            }, 35);
        }
    });
}

export function promptPin(title = 'Verifikasi PIN Owner', message = 'Masukkan PIN Owner untuk melanjutkan tindakan ini.') {
    return showPrompt({
        title,
        message,
        placeholder: '••••••',
        isPin: true,
        maxLength: 12,
        confirmText: 'Verifikasi',
        cancelText: 'Batal'
    });
}

export function installAlertBridge() {
    if (window._mainstayAlertBridgeInstalled) return;
    window._mainstayAlertBridgeInstalled = true;
    const nativeAlert = typeof window.alert === 'function' ? window.alert.bind(window) : null;
    window._nativeAlertFallback = nativeAlert;
    window.alert = (msg) => {
        showAlert({
            message: String(msg ?? ''),
            type: inferToastType(msg)
        });
    };
}

export const dialogService = {
    escapeHtml,
    safeUrl,
    safeIconClass,
    inferToastType,
    animateIn: animateModalIn,
    animateOut: animateModalOut,
    alert: showAlert,
    toast: showToast,
    confirm: showConfirm,
    openConfirmModal,
    prompt: showPrompt,
    promptPin,
    installAlertBridge
};
