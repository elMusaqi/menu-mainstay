// Modular UI Dialog, Toast & Sanitization Service (Android / iPhone / Tablet friendly)

const MODAL_ID = 'mainstay-core-prompt-modal';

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

export function inferToastType(message) {
    const lower = String(message || '').toLowerCase();
    if (/gagal|error|ditolak|salah|tidak valid|tidak ditemukan|korup|penuh|kedaluwarsa/.test(lower)) {
        return 'error';
    }
    if (/peringatan|harap|wajib|belum|kosong|kurang|habis|tunggu/.test(lower)) {
        return 'warning';
    }
    if (/berhasil|sukses|tersimpan|selesai|aktif|diperbarui|terverifikasi/.test(lower)) {
        return 'success';
    }
    return 'info';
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
        host.className = 'fixed top-4 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none';
        document.body.appendChild(host);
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
        if (typeof window.tampilkanKonfirmasiGlobal === 'function') {
            window.tampilkanKonfirmasiGlobal({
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
            // Pengaman jika modal ditutup via tombol silang/esc tanpa callback onCancel
            const modalEl = document.getElementById('modal-konfirmasi-global');
            if (modalEl) {
                const observer = new MutationObserver(() => {
                    if (modalEl.classList.contains('hidden')) {
                        observer.disconnect();
                        setTimeout(() => finish(false), 60);
                    }
                });
                observer.observe(modalEl, { attributes: true, attributeFilter: ['class'] });
            }
            return;
        }
        // Fallback modal internal jika tampilkanKonfirmasiGlobal belum terpasang
        showPrompt({
            title,
            message: subtext ? `${message}\n${subtext}` : message,
            confirmText,
            cancelText,
            hideInput: true,
            isDanger
        }).then((res) => finish(res !== null));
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
        const existing = document.getElementById(MODAL_ID);
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = MODAL_ID;
        overlay.className = 'fixed inset-0 z-[9990] bg-slate-950/65 flex items-end sm:items-center justify-center p-3 sm:p-4';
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
            <div class="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
                <div class="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-2">
                    <h3 class="text-sm font-black tracking-wide truncate">${safeTitle}</h3>
                    <button type="button" data-dlg-cancel class="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer" aria-label="Tutup">
                        <i class="fa-solid fa-xmark text-sm"></i>
                    </button>
                </div>
                <form data-dlg-form class="p-4 space-y-3">
                    ${safeMessage ? `<p class="text-xs font-medium text-slate-600 leading-relaxed max-h-40 overflow-y-auto">${safeMessage}</p>` : ''}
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
                        <button type="button" data-dlg-cancel class="min-h-[44px] px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition cursor-pointer">
                            ${escapeHtml(cancelText)}
                        </button>
                        <button type="submit" class="min-h-[44px] px-3 py-2 rounded-xl text-xs font-black transition shadow-xs cursor-pointer ${btnColor}">
                            ${escapeHtml(confirmText)}
                        </button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(overlay);
        const inputEl = overlay.querySelector('[data-dlg-input]');
        const formEl = overlay.querySelector('[data-dlg-form]');
        const cancelBtns = overlay.querySelectorAll('[data-dlg-cancel]');

        let done = false;
        const cleanup = (result) => {
            if (done) return;
            done = true;
            document.removeEventListener('keydown', onKey);
            overlay.remove();
            resolve(result);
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
                    inputEl.focus();
                    if (readOnly || defaultValue) inputEl.select();
                } catch (_) {}
            }, 30);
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
        showToast(String(msg ?? ''), inferToastType(msg), 3800);
    };
}

export const dialogService = {
    escapeHtml,
    safeUrl,
    inferToastType,
    toast: showToast,
    confirm: showConfirm,
    prompt: showPrompt,
    promptPin,
    installAlertBridge
};
