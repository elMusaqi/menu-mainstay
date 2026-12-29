// ============================================================================
// MODUL GENERATOR QR CODE MEJA & SELF-ORDER STANDEE / STIKER AKRILIK MEJA
// 12 Tema Desain Berbeda • Masing-Masing Tema Bisa Diedit Tipe & Palet Warnanya
// Mendukung Preview Live, Cetak Single, Cetak Batch A4, dan Unduh PNG HD
// ============================================================================

import QRCode from "qrcode";

if (typeof window !== 'undefined') {
    window.QRCode = QRCode;
}

const QR_MEJA_COLOR_STORAGE_KEY = 'mainstay_qr_meja_theme_colors_v1';
const QR_MEJA_CUSTOM_PALETTES_KEY = 'mainstay_qr_meja_custom_palettes_v1';
const QR_MEJA_TEXT_DESIGN_KEY = 'mainstay_qr_meja_text_design_v1';
const QR_MEJA_MANUAL_TEXT_KEY = 'mainstay_qr_meja_manual_text_v1';

export const QR_MEJA_TEMPLATES = [
    {
        id: 'mainstay_gold',
        name: '1. Classic Acrylic',
        shortName: 'Classic',
        icon: 'fa-crown',
        badge: 'Klasik 1:1',
        defaultColors: { bg: '#f59e0b', primary: '#0f172a', accent: '#fbbf24', ink: '#0f172a', preset: 'default' }
    },
    {
        id: 'gacoan_cyan',
        name: '2. Vibrant Ribbon',
        shortName: 'Ribbon Pop',
        icon: 'fa-bolt',
        badge: 'Ribbon 1:1',
        defaultColors: { bg: '#e0f7ff', primary: '#0284c7', accent: '#ff007f', ink: '#0c4a6e', preset: 'default' }
    },
    {
        id: 'waroeng_yellow',
        name: '3. Tent Card',
        shortName: 'Tent 3:4',
        icon: 'fa-sun',
        badge: 'Portrait 3:4',
        defaultColors: { bg: '#facc15', primary: '#0f172a', accent: '#0284c7', ink: '#0f172a', preset: 'default' }
    },
    {
        id: 'magenta_white',
        name: '4. Spine Timeline',
        shortName: 'Spine',
        icon: 'fa-gem',
        badge: 'Minimalis 1:1',
        defaultColors: { bg: '#ffffff', primary: '#e11d48', accent: '#0284c7', ink: '#0f172a', preset: 'default' }
    },
    {
        id: 'emerald_arch',
        name: '5. Cafe Arch',
        shortName: 'Cafe Arch',
        icon: 'fa-mug-saucer',
        badge: 'Arch 3:4',
        defaultColors: { bg: '#ecfdf5', primary: '#065f46', accent: '#d97706', ink: '#064e3b', preset: 'default' }
    },
    {
        id: 'neon_dark',
        name: '6. Dark Neon',
        shortName: 'Dark Neon',
        icon: 'fa-moon',
        badge: 'Dark Mode',
        defaultColors: { bg: '#0f172a', primary: '#06b6d4', accent: '#f43f5e', ink: '#f8fafc', preset: 'default' }
    },
    {
        id: 'retro_badge',
        name: '7. Retro Ticket',
        shortName: 'Retro',
        icon: 'fa-ticket',
        badge: 'Poster 3:4',
        defaultColors: { bg: '#fef3c7', primary: '#9a3412', accent: '#15803d', ink: '#431407', preset: 'default' }
    },
    {
        id: 'split_dual',
        name: '8. Split Dual',
        shortName: 'Split Dual',
        icon: 'fa-columns',
        badge: 'Landscape 4:3',
        defaultColors: { bg: '#ffffff', primary: '#1e1b4b', accent: '#f97316', ink: '#0f172a', preset: 'default' }
    },
    {
        id: 'editorial_cafe',
        name: '9. Editorial Menu',
        shortName: 'Editorial',
        icon: 'fa-feather-pointed',
        badge: 'Editorial 3:4',
        defaultColors: { bg: '#faf6ef', primary: '#292524', accent: '#b45309', ink: '#1c1917', preset: 'default' }
    },
    {
        id: 'nordic_minimal',
        name: '10. Nordic Minimal',
        shortName: 'Nordic',
        icon: 'fa-compass-drafting',
        badge: 'Minimal 1:1',
        defaultColors: { bg: '#f8fafc', primary: '#0f172a', accent: '#0d9488', ink: '#0f172a', preset: 'default' }
    },
    {
        id: 'luxury_frame',
        name: '11. Luxury Frame',
        shortName: 'Luxury',
        icon: 'fa-award',
        badge: 'Prestige 3:4',
        defaultColors: { bg: '#18181b', primary: '#d4af37', accent: '#f5e6a3', ink: '#fafaf9', preset: 'default' }
    },
    {
        id: 'botanical_arch',
        name: '12. Botanical Arch',
        shortName: 'Botanical',
        icon: 'fa-seedling',
        badge: 'Soft Cafe 3:4',
        defaultColors: { bg: '#f3f7f2', primary: '#2d5a43', accent: '#c26d4a', ink: '#1f3b2c', preset: 'default' }
    }
];

export const QR_MEJA_COLOR_TYPES = [
    { id: 'default', label: 'Bawaan Tema', bg: null, primary: null, accent: null, ink: null },
    { id: 'royal_gold', label: 'Emas Elegan', bg: '#f59e0b', primary: '#0f172a', accent: '#fef08a', ink: '#0f172a' },
    { id: 'ocean_pop', label: 'Biru & Pink', bg: '#e0f7ff', primary: '#0284c7', accent: '#ff007f', ink: '#0c4a6e' },
    { id: 'matcha_sage', label: 'Matcha Cafe', bg: '#ecfdf5', primary: '#065f46', accent: '#d97706', ink: '#064e3b' },
    { id: 'crimson_pro', label: 'Merah Marun', bg: '#fff1f2', primary: '#be123c', accent: '#0f172a', ink: '#1e293b' },
    { id: 'midnight_cyan', label: 'Gelap Neon', bg: '#0f172a', primary: '#06b6d4', accent: '#f43f5e', ink: '#f8fafc' },
    { id: 'violet_luxe', label: 'Ungu Luxe', bg: '#faf5ff', primary: '#6d28d9', accent: '#ec4899', ink: '#2e1065' },
    { id: 'mono_slate', label: 'Monokrom', bg: '#f8fafc', primary: '#0f172a', accent: '#475569', ink: '#0f172a' },
    { id: 'terracotta_warm', label: 'Terracotta', bg: '#fdf6f0', primary: '#9a3412', accent: '#d97706', ink: '#431407' },
    { id: 'espresso_cream', label: 'Espresso', bg: '#f7f1e8', primary: '#3b2416', accent: '#b47b44', ink: '#27170d' },
    { id: 'ocean_navy', label: 'Navy Gold', bg: '#0b192c', primary: '#1e3a5f', accent: '#fbbf24', ink: '#f8fafc' },
    { id: 'sunset_coral', label: 'Sunset Coral', bg: '#fff7ed', primary: '#ea580c', accent: '#be185d', ink: '#431407' },
    { id: 'lavender_mist', label: 'Lavender', bg: '#f5f3ff', primary: '#5b21b6', accent: '#0ea5e9', ink: '#2e1065' },
    { id: 'mint_fresh', label: 'Mint Segar', bg: '#f0fdfa', primary: '#0f766e', accent: '#f59e0b', ink: '#134e4a' },
    { id: 'charcoal_amber', label: 'Charcoal', bg: '#18181b', primary: '#f59e0b', accent: '#fde68a', ink: '#fafafa' },
    { id: 'pastel_rose', label: 'Rose Pastel', bg: '#fdf2f8', primary: '#9d174d', accent: '#db2777', ink: '#500724' }
];

export const QR_MEJA_SWATCH_PALETTE = [
    '#ffffff', '#f8fafc', '#fef3c7', '#fdf6f0', '#ecfdf5',
    '#e0f7ff', '#f5f3ff', '#fff1f2', '#0f172a', '#18181b',
    '#3b2416', '#9a3412', '#d97706', '#f59e0b', '#065f46',
    '#0d9488', '#0284c7', '#4f46e5', '#be123c', '#db2777'
];

export const QR_MEJA_FONT_OPTIONS = [
    { id: 'nunito', label: 'Nunito (Bulat Modern)', css: "'Nunito', system-ui, sans-serif", canvas: 'Nunito, sans-serif' },
    { id: 'serif', label: 'Georgia (Serif Elegan)', css: "Georgia, 'Times New Roman', serif", canvas: 'Georgia, serif' },
    { id: 'sans', label: 'Trebuchet (Humanis Santai)', css: "'Trebuchet MS', system-ui, sans-serif", canvas: "'Trebuchet MS', sans-serif" },
    { id: 'display', label: 'Impact / Bold (Tegas)', css: "'Arial Black', 'Segoe UI', system-ui, sans-serif", canvas: "'Arial Black', sans-serif" },
    { id: 'mono', label: 'Courier (Retro Ketik)', css: "'Courier New', Courier, monospace", canvas: "'Courier New', monospace" }
];

export const DEFAULT_QR_TEXT_DESIGN = {
    fontId: 'nunito',
    headlineScale: 1,
    headlineCase: 'uppercase',
    letterSpacing: 'normal',
    textAlign: 'auto',
    storeTitleCustom: '',
    qrCaption: '',
    tableLabelPrefix: ''
};

function _loadSavedQrMejaColors() {
    try {
        const raw = localStorage.getItem(QR_MEJA_COLOR_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (e) {
        return {};
    }
}

function _saveQrMejaColors(map) {
    try {
        localStorage.setItem(QR_MEJA_COLOR_STORAGE_KEY, JSON.stringify(map || {}));
    } catch (e) {}
}

function _loadCustomQrPalettes() {
    try {
        const raw = localStorage.getItem(QR_MEJA_CUSTOM_PALETTES_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}

function _saveCustomQrPalettes(list) {
    try {
        localStorage.setItem(QR_MEJA_CUSTOM_PALETTES_KEY, JSON.stringify(Array.isArray(list) ? list : []));
    } catch (e) {}
}

function _loadQrTextDesign() {
    try {
        const raw = localStorage.getItem(QR_MEJA_TEXT_DESIGN_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return { ...DEFAULT_QR_TEXT_DESIGN, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
    } catch (e) {
        return { ...DEFAULT_QR_TEXT_DESIGN };
    }
}

function _saveQrTextDesign(design) {
    try {
        localStorage.setItem(QR_MEJA_TEXT_DESIGN_KEY, JSON.stringify(design || DEFAULT_QR_TEXT_DESIGN));
    } catch (e) {}
}

function _loadQrManualText() {
    try {
        const raw = localStorage.getItem(QR_MEJA_MANUAL_TEXT_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        return (parsed && typeof parsed === 'object') ? parsed : null;
    } catch (e) {
        return null;
    }
}

function _saveQrManualText(data) {
    try {
        localStorage.setItem(QR_MEJA_MANUAL_TEXT_KEY, JSON.stringify(data || {}));
    } catch (e) {}
}

function _qrLocPinSvg(color = 'currentColor', size = 10) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${color}" aria-hidden="true" style="display:inline-block;vertical-align:-1px;flex-shrink:0;margin-right:3px;"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>`;
}

function _getQrFontMeta(fontId) {
    return QR_MEJA_FONT_OPTIONS.find(f => f.id === fontId) || QR_MEJA_FONT_OPTIONS[0];
}

function _escQrAttr(v) {
    return String(v ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function _normalizeHex(hex, fallback = '#0f172a') {
    const str = String(hex || '').trim();
    if (/^#[0-9a-fA-F]{6}$/.test(str)) return str.toLowerCase();
    if (/^#[0-9a-fA-F]{3}$/.test(str)) {
        return ('#' + str[1] + str[1] + str[2] + str[2] + str[3] + str[3]).toLowerCase();
    }
    return fallback;
}

function _hexToRgb(hex) {
    const clean = _normalizeHex(hex, '#0f172a').slice(1);
    return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16)
    };
}

function _hexAlpha(hex, alpha = 0.15) {
    const { r, g, b } = _hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function _mixHex(hexA, hexB, ratio = 0.5) {
    const a = _hexToRgb(hexA);
    const b = _hexToRgb(hexB);
    const mix = (x, y) => Math.round(x * (1 - ratio) + y * ratio);
    const toHex = (n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
    return `#${toHex(mix(a.r, b.r))}${toHex(mix(a.g, b.g))}${toHex(mix(a.b, b.b))}`;
}

function _isLightHex(hex) {
    const { r, g, b } = _hexToRgb(hex);
    const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luma > 0.6;
}

function _contrastOn(hex) {
    return _isLightHex(hex) ? '#0f172a' : '#ffffff';
}

function _loadSavedBatchCols() {
    try {
        const val = parseInt(localStorage.getItem('mainstay_qr_batch_cols') || '2', 10);
        return (val === 2 || val === 3 || val === 4) ? val : 2;
    } catch (e) {
        return 2;
    }
}

const _savedQrManualInit = _loadQrManualText();
window.qrMejaState = {
    template: 'mainstay_gold',
    nomorMeja: '01',
    mode: 'meja',
    namaCabang: _savedQrManualInit?.namaCabang ?? 'Cabang Sampangan - Menoreh',
    storeTitle: 'Mainstay Drink',
    customNomor: '',
    headline: _savedQrManualInit?.headline ?? 'PESAN DI SINI',
    subHeadline: _savedQrManualInit?.subHeadline ?? 'TANPA ANTRI',
    noticeText: _savedQrManualInit?.noticeText ?? 'Apabila sudah order MOHON UNTUK TIDAK PINDAH MEJA',
    wifiSsid: _savedQrManualInit?.wifiSsid ?? 'Mainstay Drink Free Wi-Fi',
    wifiPass: _savedQrManualInit?.wifiPass ?? 'ngopiasik123',
    hasSavedManualText: Boolean(_savedQrManualInit),
    showSteps: true,
    showPayment: true,
    showWifi: true,
    size: 'sticker_square',
    batchCols: _loadSavedBatchCols(),
    themeColors: _loadSavedQrMejaColors(),
    customPalettes: _loadCustomQrPalettes(),
    activeColorSlot: 'primary',
    textDesign: _loadQrTextDesign()
};

window.setQrBatchGridCols = (cols, triggerPreviewRefresh = true) => {
    const parsed = parseInt(cols, 10);
    const validCols = (parsed === 2 || parsed === 3 || parsed === 4) ? parsed : 2;
    window.qrMejaState.batchCols = validCols;
    try {
        localStorage.setItem('mainstay_qr_batch_cols', String(validCols));
    } catch (e) {}

    ['qr-batch-cols', 'universal-qr-batch-cols'].forEach(selId => {
        const selectEl = document.getElementById(selId);
        if (selectEl && String(selectEl.value) !== String(validCols)) {
            selectEl.value = String(validCols);
        }
    });

    ['qr-batch-cols-badge', 'universal-qr-batch-cols-badge'].forEach(badgeId => {
        const badgeEl = document.getElementById(badgeId);
        if (badgeEl) {
            badgeEl.innerText = `${validCols} Kolom A4`;
        }
    });

    const printSheet = document.getElementById('qr-meja-print-sheet');
    if (printSheet) {
        printSheet.style.setProperty('--qr-grid-cols', String(validCols));
        printSheet.querySelectorAll('.qr-batch-a4-grid').forEach(grid => {
            grid.style.setProperty('--qr-grid-cols', String(validCols));
            grid.style.gridTemplateColumns = `repeat(${validCols}, minmax(0, 1fr))`;
        });
    }

    const previewRoot = document.getElementById('universal-print-preview-content');
    if (previewRoot) {
        previewRoot.style.setProperty('--qr-grid-cols', String(validCols));
        previewRoot.querySelectorAll('.qr-batch-a4-grid').forEach(grid => {
            grid.style.setProperty('--qr-grid-cols', String(validCols));
            grid.style.gridTemplateColumns = `repeat(${validCols}, minmax(0, 1fr))`;
        });
    }

    if (triggerPreviewRefresh && window._activeQrBatchArgs) {
        const modal = document.getElementById('modal-cetak-universal');
        if (modal && !modal.classList.contains('hidden')) {
            const { fromNum, toNum, options } = window._activeQrBatchArgs;
            window.cetakBatchQrMeja(fromNum, toNum, { ...(options || {}), cols: validCols });
            return validCols;
        }
    }

    if (typeof window._fitUniversalA4Preview === 'function') {
        requestAnimationFrame(() => window._fitUniversalA4Preview());
    }
    return validCols;
};

window.getQrMejaTemplateMeta = (templateId) => {
    return QR_MEJA_TEMPLATES.find(t => t.id === templateId) || QR_MEJA_TEMPLATES[0];
};

window.getQrMejaActiveColors = (templateId) => {
    const tpl = window.getQrMejaTemplateMeta(templateId || window.qrMejaState.template);
    const saved = (window.qrMejaState.themeColors && window.qrMejaState.themeColors[tpl.id]) || {};
    const bg = _normalizeHex(saved.bg, tpl.defaultColors.bg);
    const primary = _normalizeHex(saved.primary, tpl.defaultColors.primary);
    const accent = _normalizeHex(saved.accent, tpl.defaultColors.accent);
    const ink = _normalizeHex(saved.ink, tpl.defaultColors.ink);
    const preset = saved.preset || 'default';

    return {
        bg,
        primary,
        accent,
        ink,
        preset,
        onBg: _contrastOn(bg),
        onPrimary: _contrastOn(primary),
        onAccent: _contrastOn(accent),
        bgLight: _mixHex(bg, '#ffffff', 0.35),
        bgDark: _mixHex(bg, '#000000', 0.12),
        primarySoft: _mixHex(primary, '#ffffff', 0.85),
        accentSoft: _mixHex(accent, '#ffffff', 0.85),
        isDarkBg: !_isLightHex(bg)
    };
};

// ============================================================================
// FUNGSI UTAMA RENDER PANEL QR MEJA (MASTER OWNER)
// ============================================================================
window.renderPanelQrMeja = async () => {
    const container = document.getElementById('owner-inner-panels-container');
    if (!container) return;

    const s = window.storeSettings || {};
    const storeTitle = s.store_title || 'Mainstay Drink';
    const storeAddress = s.receipt_address || s.footer_address || 'Sampangan, Semarang';

    const savedManual = _loadQrManualText();
    if (savedManual) {
        if (savedManual.namaCabang !== undefined) window.qrMejaState.namaCabang = savedManual.namaCabang;
        if (savedManual.headline !== undefined) window.qrMejaState.headline = savedManual.headline;
        if (savedManual.subHeadline !== undefined) window.qrMejaState.subHeadline = savedManual.subHeadline;
        if (savedManual.noticeText !== undefined) window.qrMejaState.noticeText = savedManual.noticeText;
        if (savedManual.wifiSsid !== undefined) window.qrMejaState.wifiSsid = savedManual.wifiSsid;
        if (savedManual.wifiPass !== undefined) window.qrMejaState.wifiPass = savedManual.wifiPass;
        window.qrMejaState.hasSavedManualText = true;
    } else {
        if (!window.qrMejaState.namaCabang || window.qrMejaState.namaCabang === 'Cabang Sampangan - Menoreh') {
            if (storeAddress.toLowerCase().includes('menoreh') || storeAddress.toLowerCase().includes('sampangan')) {
                window.qrMejaState.namaCabang = 'Cabang Sampangan - Menoreh';
            } else if (storeAddress) {
                window.qrMejaState.namaCabang = storeAddress.split(',')[0].trim();
            }
        }
        window.qrMejaState.wifiSsid = s.wifi_ssid || window.qrMejaState.wifiSsid || 'Mainstay Drink Free Wi-Fi';
        window.qrMejaState.wifiPass = s.wifi_password || window.qrMejaState.wifiPass || 'ngopiasik123';
    }
    window.qrMejaState.storeTitle = storeTitle;

    const isNoTable = window.isQrMejaNoTable(window.qrMejaState.nomorMeja);
    const activeTpl = window.getQrMejaTemplateMeta(window.qrMejaState.template);
    const activeColors = window.getQrMejaActiveColors(activeTpl.id);
    const qrMejaEnabled = typeof window.isQrMejaFeatureEnabled === 'function'
        ? window.isQrMejaFeatureEnabled()
        : (s.qr_meja_enabled !== false);

    container.innerHTML = `
        <div class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-[300] flex flex-col fade-in pb-safe overflow-hidden">
            <!-- Header Panel Generator QR Meja -->
            <header class="bg-slate-950 text-white shrink-0 shadow-lg border-b border-slate-800">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0 flex-1">
                        <button onclick="window.closePanel()" aria-label="Kembali" class="w-9 h-9 bg-slate-800 hover:bg-slate-700 rounded-xl transition flex items-center justify-center text-white active:scale-95 shadow-sm cursor-pointer shrink-0" title="Kembali ke Master Owner">
                            <i class="fa-solid fa-arrow-left text-sm"></i>
                        </button>
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2 flex-wrap">
                                <h2 class="font-black text-sm sm:text-base leading-snug text-white flex items-center gap-2 truncate">
                                    <i class="fa-solid fa-qrcode text-amber-400 shrink-0"></i> <span class="truncate">Generator QR Meja Self-Order</span>
                                </h2>
                                <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-500/20 text-amber-300 border border-amber-400/40 uppercase tracking-wider hidden sm:inline-flex shrink-0">
                                    ${QR_MEJA_TEMPLATES.length} Tema &bull; Custom Warna
                                </span>
                            </div>
                            <p class="text-[11px] text-slate-400 mt-0.5 leading-snug truncate">${QR_MEJA_TEMPLATES.length} desain akrilik &amp; tent card profesional &bull; Tanpa teks terpotong</p>
                        </div>
                    </div>

                    <button onclick="window.closePanel()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold transition inline-flex items-center gap-1.5 border border-slate-700 active:scale-95 cursor-pointer shrink-0 whitespace-nowrap">
                        <i class="fa-solid fa-xmark text-[11px]"></i>
                        <span class="hidden sm:inline">Tutup</span>
                    </button>
                </div>
            </header>

            <!-- Bar Status ON/OFF Ringkas Deteksi Nomor Meja -->
            <div class="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 py-2 shrink-0">
                <div class="max-w-7xl mx-auto flex items-center justify-between gap-3">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <span id="qr-meja-toggle-icon" class="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] shrink-0 ${qrMejaEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}">
                            <i class="fa-solid fa-chair"></i>
                        </span>
                        <span class="text-xs font-black text-slate-800 truncate">QR Meja Otomatis</span>
                        <span id="qr-meja-toggle-status-badge" class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase shrink-0 ${qrMejaEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}">
                            ${qrMejaEnabled ? 'ON' : 'OFF'}
                        </span>
                    </div>
                    <label class="inline-flex items-center gap-2 cursor-pointer shrink-0 select-none">
                        <input type="checkbox" id="toggle-qr-meja-enabled" class="sr-only peer" ${qrMejaEnabled ? 'checked' : ''} onchange="window.toggleQrMejaFeature && window.toggleQrMejaFeature(this.checked)">
                        <div class="w-10 h-5 bg-slate-300 rounded-full peer peer-checked:bg-emerald-500 relative transition after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5 shadow-inner"></div>
                    </label>
                </div>
            </div>

            <!-- Konten Utama: 2 Kolom -->
            <div class="flex-1 overflow-y-auto px-4 sm:px-6 py-5 bg-slate-100 flex flex-col lg:flex-row gap-5 max-w-7xl mx-auto w-full hide-scrollbar">

                <!-- KOLOM KIRI: PREVIEW LIVE & PILIHAN TEMA -->
                <div class="w-full lg:w-1/2 flex flex-col items-center">
                    <!-- Grid Selector Tema Desain -->
                    <div class="w-full max-w-lg mb-3.5 bg-white p-3.5 rounded-3xl shadow-xs border border-slate-200">
                        <div class="flex items-center justify-between gap-2 px-1 pb-2.5 flex-wrap">
                            <span class="text-[10px] font-black uppercase tracking-wider text-slate-500">Pilih 1 dari ${QR_MEJA_TEMPLATES.length} Tema Desain:</span>
                            <span id="qr-active-theme-badge" class="text-[10px] font-black text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">${activeTpl.name}</span>
                        </div>
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            ${QR_MEJA_TEMPLATES.map(tpl => {
                                const isSel = window.qrMejaState.template === tpl.id;
                                const tc = window.getQrMejaActiveColors(tpl.id);
                                return `
                                    <button type="button" onclick="window.switchQrMejaTemplate('${tpl.id}')" id="btn-tpl-${tpl.id}"
                                        class="py-2 px-2.5 text-[10px] font-black rounded-xl transition text-left flex items-center gap-1.5 border cursor-pointer ${isSel ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-amber-400' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">
                                        <span class="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15 shadow-2xs" style="background: linear-gradient(135deg, ${tc.primary} 50%, ${tc.accent} 50%);"></span>
                                        <span class="truncate">${tpl.shortName}</span>
                                    </button>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- Frame Preview Standee Meja Akrilik -->
                    <div class="w-full flex items-center justify-center py-2 px-1">
                        <div id="qr-meja-preview-wrapper" class="w-full max-w-[420px] sm:max-w-[440px] transition-all duration-300 flex justify-center">
                            <div class="p-8 text-center bg-white rounded-3xl shadow-md border border-slate-200 flex flex-col items-center justify-center w-full">
                                <i class="fa-solid fa-spinner fa-spin text-2xl text-amber-500 mb-2"></i>
                                <p class="text-xs font-bold text-slate-500">Merender stiker meja profesional...</p>
                            </div>
                        </div>
                    </div>

                    <!-- Tombol Aksi Cepat Cetak & Unduh -->
                    <div class="w-full max-w-lg grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-4">
                        <button type="button" onclick="window.cetakStandeeQrMeja()" class="py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20 transition cursor-pointer touch-manipulation">
                            <i class="fa-solid fa-print text-[11px]"></i>
                            <span id="btn-label-print-single">${isNoTable ? 'Cetak Poster Ini' : 'Cetak Meja Ini'}</span>
                        </button>
                        <button type="button" onclick="window.unduhGambarQrMeja()" class="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition cursor-pointer">
                            <i class="fa-solid fa-download text-[11px]"></i>
                            <span>Unduh PNG HD</span>
                        </button>
                        <button type="button" onclick="window.salinUrlQrMeja()" class="col-span-2 sm:col-span-1 py-2.5 px-3 bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer">
                            <i class="fa-solid fa-link text-[11px]"></i>
                            <span>Salin Link</span>
                        </button>
                    </div>

                    <!-- Link Preview Live Test Pelanggan -->
                    <div class="w-full max-w-lg mt-2.5 text-center">
                        <button type="button" onclick="window.bukaTestPelangganMeja()" class="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline inline-flex items-center gap-1.5 transition cursor-pointer">
                            <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                            <span>Buka &amp; Tes Tampilan Menu Self-Order di Tab Baru</span>
                        </button>
                    </div>
                </div>

                <!-- KOLOM KANAN: EDITOR TIPE WARNA PER TEMA, NOMOR MEJA & KONTEN -->
                <div class="w-full lg:w-1/2 flex flex-col gap-4">

                    <!-- 1. EDITOR TIPE WARNA & PALET CUSTOM UNTUK TEMA AKTIF -->
                    <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-3.5">
                        <div class="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-slate-100">
                            <h3 class="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-palette text-rose-500"></i> Edit Warna &amp; Palet (<span id="qr-color-editor-theme-name">${activeTpl.shortName}</span>)
                            </h3>
                            <button type="button" onclick="window.resetQrMejaThemeColor()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black transition cursor-pointer">
                                <i class="fa-solid fa-rotate-left mr-1"></i> Reset Warna
                            </button>
                        </div>

                        <!-- Preset Tipe Warna Instan (16 Palet + Palet Simpanan Sendiri) -->
                        <div>
                            <p class="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">Pilih Variasi Warna (${QR_MEJA_COLOR_TYPES.length} Palet Siap Pakai):</p>
                            <div id="qr-color-presets-container" class="flex flex-wrap gap-1.5">
                                ${QR_MEJA_COLOR_TYPES.map(ct => {
                                    const isActivePreset = activeColors.preset === ct.id;
                                    const pBg = ct.bg || activeTpl.defaultColors.bg;
                                    const pPri = ct.primary || activeTpl.defaultColors.primary;
                                    const pAcc = ct.accent || activeTpl.defaultColors.accent;
                                    return `
                                        <button type="button" onclick="window.setQrMejaColorTypePreset('${ct.id}')" data-color-preset="${ct.id}"
                                            class="px-2.5 py-1.5 rounded-xl text-[10px] font-black transition flex items-center gap-1.5 border cursor-pointer ${isActivePreset ? 'bg-slate-900 text-white border-slate-900 shadow-sm ring-2 ring-amber-400' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'}">
                                            <span class="flex items-center -space-x-1">
                                                <span class="w-3 h-3 rounded-full border border-white shadow-2xs" style="background:${pBg}"></span>
                                                <span class="w-3 h-3 rounded-full border border-white shadow-2xs" style="background:${pPri}"></span>
                                                <span class="w-3 h-3 rounded-full border border-white shadow-2xs" style="background:${pAcc}"></span>
                                            </span>
                                            <span>${ct.label}</span>
                                        </button>
                                    `;
                                }).join('')}
                            </div>
                            <div id="qr-saved-palettes-wrap" class="mt-2.5 ${(window.qrMejaState.customPalettes || []).length === 0 ? 'hidden' : ''}">
                                <p class="text-[9px] font-black text-indigo-600 uppercase tracking-wider mb-1">Palet Tersimpan Milik Anda:</p>
                                <div id="qr-saved-palettes-list" class="flex flex-wrap gap-1.5">
                                    ${(window.qrMejaState.customPalettes || []).map(cp => `
                                        <span class="inline-flex items-center rounded-xl border ${activeColors.preset === cp.id ? 'bg-slate-900 text-white border-slate-900 ring-2 ring-amber-400' : 'bg-indigo-50 text-indigo-900 border-indigo-200'} overflow-hidden">
                                            <button type="button" onclick="window.applySavedQrPalette('${_escQrAttr(cp.id)}')" class="px-2 py-1 text-[10px] font-black flex items-center gap-1.5 cursor-pointer">
                                                <span class="flex items-center -space-x-1">
                                                    <span class="w-2.5 h-2.5 rounded-full border border-white" style="background:${cp.bg}"></span>
                                                    <span class="w-2.5 h-2.5 rounded-full border border-white" style="background:${cp.primary}"></span>
                                                    <span class="w-2.5 h-2.5 rounded-full border border-white" style="background:${cp.accent}"></span>
                                                </span>
                                                <span>${_escQrAttr(cp.label)}</span>
                                            </button>
                                            <button type="button" onclick="window.deleteSavedQrPalette('${_escQrAttr(cp.id)}')" title="Hapus palet" class="px-1.5 py-1 text-[10px] opacity-70 hover:opacity-100 hover:bg-rose-500 hover:text-white transition cursor-pointer">&times;</button>
                                        </span>
                                    `).join('')}
                                </div>
                            </div>
                        </div>

                        <!-- 4 Color Picker Custom + Input Hex Langsung -->
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
                            ${[
                                { k: 'bg', label: 'Latar Kartu' },
                                { k: 'primary', label: 'Warna Utama' },
                                { k: 'accent', label: 'Warna Aksen' },
                                { k: 'ink', label: 'Teks Utama' }
                            ].map(slot => `
                                <div onclick="window.setQrActiveColorSlot('${slot.k}')" data-color-slot-card="${slot.k}" class="bg-slate-50 border rounded-xl p-2 flex flex-col gap-1 cursor-pointer transition ${window.qrMejaState.activeColorSlot === slot.k ? 'border-indigo-500 ring-1 ring-indigo-300' : 'border-slate-200 hover:border-slate-300'}">
                                    <span class="text-[9px] font-black text-slate-500 uppercase">${slot.label}</span>
                                    <div class="flex items-center gap-1.5">
                                        <input type="color" id="qr-col-${slot.k}" value="${activeColors[slot.k]}" oninput="window.updateQrMejaThemeColor('${slot.k}', this.value)" class="w-7 h-7 rounded-lg border-0 p-0 cursor-pointer bg-transparent shrink-0">
                                        <input type="text" id="qr-hex-${slot.k}" value="${activeColors[slot.k]}" maxlength="7" oninput="window.updateQrMejaHexText('${slot.k}', this.value)" class="w-full min-w-0 bg-white border border-slate-200 rounded-md px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-700 uppercase outline-none focus:border-indigo-500">
                                    </div>
                                </div>
                            `).join('')}
                        </div>

                        <!-- Strip Swatch Palet Cepat -->
                        <div class="pt-1 space-y-1.5">
                            <div class="flex items-center justify-between gap-2 flex-wrap">
                                <span class="text-[9px] font-black text-slate-500 uppercase tracking-wider">Pilih Cepat dari Palet untuk: <strong id="qr-active-slot-label" class="text-indigo-600">${({ bg: 'Latar Kartu', primary: 'Warna Utama', accent: 'Warna Aksen', ink: 'Teks Utama' })[window.qrMejaState.activeColorSlot || 'primary']}</strong></span>
                            </div>
                            <div class="grid grid-cols-10 gap-1.5">
                                ${QR_MEJA_SWATCH_PALETTE.map(hex => `
                                    <button type="button" title="${hex}" onclick="window.applyQrSwatchColor('${hex}')" class="w-full aspect-square rounded-lg border border-black/15 shadow-2xs hover:scale-110 transition cursor-pointer" style="background-color:${hex};"></button>
                                `).join('')}
                            </div>
                        </div>

                        <!-- Simpan Palet Sendiri -->
                        <div class="flex items-center gap-2 pt-2 border-t border-slate-100">
                            <input type="text" id="qr-custom-palette-name" placeholder="Nama palet (mis: Warna Brand Cabang)" maxlength="24" class="flex-1 min-w-0 px-2.5 py-1.5 text-[11px] font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                            <button type="button" onclick="window.saveCurrentQrPalette()" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black transition active:scale-95 cursor-pointer whitespace-nowrap shrink-0">
                                <i class="fa-solid fa-bookmark mr-1"></i> Simpan Palet
                            </button>
                        </div>
                    </div>

                    <!-- 2. PENGATURAN MODE & NOMOR MEJA -->
                    <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-3.5">
                        <div class="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-slate-100">
                            <h3 class="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-chair text-amber-500"></i> Mode Stiker &amp; Nomor Meja
                            </h3>
                            <span id="label-active-table" class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${isNoTable ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-teal-100 text-teal-800 border border-teal-300'} uppercase shrink-0">
                                ${isNoTable ? 'Tanpa Meja (Kasir / Tembok)' : `Meja ${window.qrMejaState.nomorMeja}`}
                            </span>
                        </div>

                        <div class="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200">
                            <button type="button" onclick="window.setQrMejaMode('meja')" id="btn-mode-meja" class="py-2 px-2 text-xs font-black rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${!isNoTable ? 'bg-white text-slate-900 shadow-sm font-black' : 'text-slate-600 hover:text-slate-900'}">
                                <i class="fa-solid fa-chair text-amber-500"></i>
                                <span>Dengan Nomor Meja</span>
                            </button>
                            <button type="button" onclick="window.setQrMejaMode('tanpa_meja')" id="btn-mode-tanpa-meja" class="py-2 px-2 text-xs font-black rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${isNoTable ? 'bg-amber-500 text-slate-950 shadow-sm font-black' : 'text-slate-600 hover:text-slate-900'}">
                                <i class="fa-solid fa-store"></i>
                                <span>Tanpa Meja (Kasir/Tembok)</span>
                            </button>
                        </div>

                        <div>
                            <p class="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">Pilih Cepat Nomor Meja:</p>
                            <div class="flex flex-wrap gap-1.5">
                                <button type="button" onclick="window.setQrMejaNomor('Tanpa Meja')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1 ${isNoTable ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400 font-extrabold' : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200'}">
                                    <i class="fa-solid fa-fire text-amber-600"></i>
                                    <span>Tanpa Meja (Bebas / Kasir)</span>
                                </button>
                                ${['01','02','03','04','05','06','07','08','09','10','11','12','15','20','31','46','VIP 1','Bar 1','Outdoor'].map(no => `
                                    <button type="button" onclick="window.setQrMejaNomor('${no}')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${window.qrMejaState.nomorMeja === no ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400 font-extrabold' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
                                        ${no}
                                    </button>
                                `).join('')}
                            </div>
                        </div>

                        <div class="flex items-center gap-2 mt-1">
                            <div class="relative flex-1">
                                <i class="fa-solid fa-pen-nib absolute left-3 top-3 text-slate-400 text-xs"></i>
                                <input type="text" id="input-custom-meja" placeholder="Ketik nomor/nama kustom (misal: 31, 46, VIP 2, Tembok A)" value="${window.qrMejaState.customNomor || ''}" oninput="window.setQrMejaNomorCustom(this.value)" class="w-full pl-9 pr-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-amber-500 text-slate-800 placeholder:text-slate-400">
                            </div>
                            <button type="button" onclick="window.setQrMejaNomorCustom(document.getElementById('input-custom-meja').value)" class="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black transition cursor-pointer">
                                Terapkan
                            </button>
                        </div>
                    </div>

                    <!-- 3. DESAIN TULISAN MANUAL & IDENTITAS KARTU -->
                    <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-3.5">
                        <div class="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-slate-100">
                            <h3 class="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-font text-indigo-500"></i> Edit Manual Desain Tulisan
                            </h3>
                            <button type="button" onclick="window.resetQrTextDesign()" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black transition cursor-pointer">
                                <i class="fa-solid fa-rotate-left mr-1"></i> Reset Tulisan
                            </button>
                        </div>

                        <!-- Kontrol Tipografi Manual -->
                        <div class="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 space-y-2.5">
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                    <label class="text-[9px] font-black text-slate-500 uppercase tracking-wider block mb-1">Jenis Font Kartu:</label>
                                    <select id="qr-design-font" onchange="window.updateQrTextDesign('fontId', this.value)" class="w-full px-2.5 py-1.5 text-xs font-bold bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                                        ${QR_MEJA_FONT_OPTIONS.map(f => `<option value="${f.id}" ${(window.qrMejaState.textDesign?.fontId || 'nunito') === f.id ? 'selected' : ''}>${f.label}</option>`).join('')}
                                    </select>
                                </div>
                                <div>
                                    <label class="text-[9px] font-black text-slate-500 uppercase tracking-wider block mb-1">Ukuran Teks Judul:</label>
                                    <select id="qr-design-scale" onchange="window.updateQrTextDesign('headlineScale', parseFloat(this.value))" class="w-full px-2.5 py-1.5 text-xs font-bold bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                                        <option value="0.86" ${Number(window.qrMejaState.textDesign?.headlineScale || 1) === 0.86 ? 'selected' : ''}>Kecil (Ringkas)</option>
                                        <option value="1" ${Number(window.qrMejaState.textDesign?.headlineScale || 1) === 1 ? 'selected' : ''}>Normal (Default)</option>
                                        <option value="1.14" ${Number(window.qrMejaState.textDesign?.headlineScale || 1) === 1.14 ? 'selected' : ''}>Besar (Tegas)</option>
                                        <option value="1.26" ${Number(window.qrMejaState.textDesign?.headlineScale || 1) === 1.26 ? 'selected' : ''}>Ekstra Besar</option>
                                    </select>
                                </div>
                            </div>
                            <div class="grid grid-cols-3 gap-2">
                                <div>
                                    <label class="text-[9px] font-black text-slate-500 uppercase tracking-wider block mb-1">Huruf Judul:</label>
                                    <select id="qr-design-case" onchange="window.updateQrTextDesign('headlineCase', this.value)" class="w-full px-2 py-1.5 text-[11px] font-bold bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                                        <option value="uppercase" ${(window.qrMejaState.textDesign?.headlineCase || 'uppercase') === 'uppercase' ? 'selected' : ''}>KAPITAL</option>
                                        <option value="none" ${(window.qrMejaState.textDesign?.headlineCase || 'uppercase') === 'none' ? 'selected' : ''}>Sesuai Ketik</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="text-[9px] font-black text-slate-500 uppercase tracking-wider block mb-1">Jarak Huruf:</label>
                                    <select id="qr-design-spacing" onchange="window.updateQrTextDesign('letterSpacing', this.value)" class="w-full px-2 py-1.5 text-[11px] font-bold bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                                        <option value="tight" ${(window.qrMejaState.textDesign?.letterSpacing || 'normal') === 'tight' ? 'selected' : ''}>Rapat</option>
                                        <option value="normal" ${(window.qrMejaState.textDesign?.letterSpacing || 'normal') === 'normal' ? 'selected' : ''}>Normal</option>
                                        <option value="wide" ${(window.qrMejaState.textDesign?.letterSpacing || 'normal') === 'wide' ? 'selected' : ''}>Lega</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="text-[9px] font-black text-slate-500 uppercase tracking-wider block mb-1">Perataan:</label>
                                    <select id="qr-design-align" onchange="window.updateQrTextDesign('textAlign', this.value)" class="w-full px-2 py-1.5 text-[11px] font-bold bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                                        <option value="auto" ${(window.qrMejaState.textDesign?.textAlign || 'auto') === 'auto' ? 'selected' : ''}>Bawaan</option>
                                        <option value="left" ${(window.qrMejaState.textDesign?.textAlign || 'auto') === 'left' ? 'selected' : ''}>Kiri</option>
                                        <option value="center" ${(window.qrMejaState.textDesign?.textAlign || 'auto') === 'center' ? 'selected' : ''}>Tengah</option>
                                        <option value="right" ${(window.qrMejaState.textDesign?.textAlign || 'auto') === 'right' ? 'selected' : ''}>Kanan</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                                <label class="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Nama Brand / Toko (Opsional):</label>
                                <input type="text" id="input-qr-brand" value="${_escQrAttr(window.qrMejaState.textDesign?.storeTitleCustom || '')}" oninput="window.updateQrTextDesign('storeTitleCustom', this.value)" placeholder="${_escQrAttr(window.qrMejaState.storeTitle || 'Mainstay Drink')}" class="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                            </div>
                            <div>
                                <label class="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">
                                    <i class="fa-solid fa-location-dot text-rose-500 mr-1"></i> Nama Cabang / Lokasi:
                                </label>
                                <input type="text" id="input-qr-branch" value="${_escQrAttr(window.qrMejaState.namaCabang)}" oninput="window.qrMejaState.namaCabang = this.value; window.markQrManualUnsaved(); window.updateQrMejaPreview();" placeholder="Contoh: Cabang Sampangan - Menoreh" class="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                            </div>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                                <label class="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Teks Utama (Header):</label>
                                <input type="text" id="input-qr-headline" value="${_escQrAttr(window.qrMejaState.headline)}" oninput="window.qrMejaState.headline = this.value; window.markQrManualUnsaved(); window.updateQrMejaPreview();" class="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                            </div>
                            <div>
                                <label class="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Banner Aksen (Sub-Header):</label>
                                <input type="text" id="input-qr-subheadline" value="${_escQrAttr(window.qrMejaState.subHeadline)}" oninput="window.qrMejaState.subHeadline = this.value; window.markQrManualUnsaved(); window.updateQrMejaPreview();" class="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                            </div>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                                <label class="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Teks Bawah QR (Opsional):</label>
                                <input type="text" id="input-qr-caption" value="${_escQrAttr(window.qrMejaState.textDesign?.qrCaption || '')}" oninput="window.updateQrTextDesign('qrCaption', this.value)" placeholder="Contoh: SCAN UNTUK MENU" class="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                            </div>
                            <div>
                                <label class="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Label Nomor Meja (Opsional):</label>
                                <input type="text" id="input-qr-table-prefix" value="${_escQrAttr(window.qrMejaState.textDesign?.tableLabelPrefix || '')}" oninput="window.updateQrTextDesign('tableLabelPrefix', this.value)" placeholder="Contoh: MEJA / TABLE / NO." class="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                            </div>
                        </div>

                        <div>
                            <label class="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Catatan Peringatan di Bawah (Footer Notice):</label>
                            <input type="text" id="input-qr-notice" value="${_escQrAttr(window.qrMejaState.noticeText)}" oninput="window.qrMejaState.noticeText = this.value; window.markQrManualUnsaved(); window.updateQrMejaPreview();" class="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                            <div>
                                <label class="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">
                                    <i class="fa-solid fa-wifi text-emerald-500 mr-1"></i> SSID Wi-Fi:
                                </label>
                                <input type="text" id="input-qr-wifi-ssid" value="${_escQrAttr(window.qrMejaState.wifiSsid)}" oninput="window.qrMejaState.wifiSsid = this.value; window.markQrManualUnsaved(); window.updateQrMejaPreview();" class="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                            </div>
                            <div>
                                <label class="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">
                                    <i class="fa-solid fa-key text-amber-500 mr-1"></i> Password Wi-Fi:
                                </label>
                                <input type="text" id="input-qr-wifi-pass" value="${_escQrAttr(window.qrMejaState.wifiPass)}" oninput="window.qrMejaState.wifiPass = this.value; window.markQrManualUnsaved(); window.updateQrMejaPreview();" class="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800">
                            </div>
                        </div>

                        <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 flex-wrap">
                            <span id="qr-manual-save-status" class="text-[10px] font-bold ${window.qrMejaState.hasSavedManualText ? 'text-emerald-600' : 'text-slate-400'}">
                                ${window.qrMejaState.hasSavedManualText ? 'Perubahan tersimpan permanen di perangkat ini.' : 'Klik Simpan agar perubahan tidak berubah lagi.'}
                            </span>
                            <button type="button" onclick="window.simpanQrManualDesign()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-sm transition active:scale-95 cursor-pointer flex items-center gap-1.5 shrink-0">
                                <i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan
                            </button>
                        </div>
                    </div>

                    <!-- 4. CETAK BATCH SEKALIGUS (LEMBAR A4 MULTI-STIKER CSS PRINT GRID) -->
                    <div class="bg-gradient-to-br from-indigo-950 via-slate-900 to-black text-white p-5 rounded-3xl shadow-md border border-indigo-800 flex flex-col gap-3.5">
                        <div class="flex items-center justify-between gap-2 flex-wrap">
                            <h3 class="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-print"></i> Cetak Massal 1 Lembar A4 (CSS Print Grid)
                            </h3>
                            <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-400 text-slate-950 uppercase shrink-0">
                                Rapi &amp; Siap Potong
                            </span>
                        </div>
                        <p class="text-[11px] text-indigo-200 leading-relaxed">
                            Susun banyak stiker QR secara otomatis ke dalam grid A4 presisi agar hemat kertas dan mudah digunting mengikuti garis potong.
                        </p>

                        <!-- Builder Custom Batch CSS Print Grid -->
                        <div class="bg-white/10 border border-white/15 rounded-2xl p-3 space-y-2.5">
                            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                <div>
                                    <label class="block text-[9px] font-black text-indigo-200 uppercase mb-1">Tipe Batch</label>
                                    <select id="qr-batch-mode" onchange="window.toggleQrBatchCustomMode()" class="w-full px-2.5 py-2 rounded-xl bg-slate-900/90 border border-white/20 text-[11px] font-black text-white outline-none focus:border-amber-400">
                                        <option value="range">Rentang No. Meja</option>
                                        <option value="tanpa_meja">Tanpa Meja (Counter)</option>
                                    </select>
                                </div>
                                <div id="qr-batch-from-wrap">
                                    <label class="block text-[9px] font-black text-indigo-200 uppercase mb-1">Dari Meja</label>
                                    <input type="number" id="qr-batch-from" value="1" min="1" max="99" class="w-full px-2.5 py-2 rounded-xl bg-slate-900/90 border border-white/20 text-xs font-black text-white outline-none focus:border-amber-400 tabular-nums">
                                </div>
                                <div id="qr-batch-to-wrap">
                                    <label id="qr-batch-to-label" class="block text-[9px] font-black text-indigo-200 uppercase mb-1">Sampai Meja</label>
                                    <input type="number" id="qr-batch-to" value="6" min="1" max="99" class="w-full px-2.5 py-2 rounded-xl bg-slate-900/90 border border-white/20 text-xs font-black text-white outline-none focus:border-amber-400 tabular-nums">
                                </div>
                                <div>
                                    <label class="block text-[9px] font-black text-indigo-200 uppercase mb-1">Grid A4</label>
                                    <select id="qr-batch-cols" onchange="window.setQrBatchGridCols(this.value)" class="w-full px-2.5 py-2 rounded-xl bg-slate-900/90 border border-white/20 text-[11px] font-black text-white outline-none focus:border-amber-400">
                                        <option value="2" ${Number(window.qrMejaState.batchCols || 2) === 2 ? 'selected' : ''}>2 Kolom (4–6/A4)</option>
                                        <option value="3" ${Number(window.qrMejaState.batchCols || 2) === 3 ? 'selected' : ''}>3 Kolom (6–9/A4)</option>
                                        <option value="4" ${Number(window.qrMejaState.batchCols || 2) === 4 ? 'selected' : ''}>4 Kolom (8–16/A4)</option>
                                    </select>
                                </div>
                            </div>
                            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <div class="flex flex-wrap items-center gap-2">
                                    <label class="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-100 cursor-pointer select-none">
                                        <input type="checkbox" id="qr-batch-cutlines" checked class="w-3.5 h-3.5 rounded accent-amber-400">
                                        <span>Tampilkan garis potong putus-putus</span>
                                    </label>
                                    <span id="qr-batch-cols-badge" class="px-2 py-0.5 rounded-lg bg-indigo-500/30 border border-indigo-400/40 text-[9px] font-black text-amber-300 uppercase">
                                        ${Number(window.qrMejaState.batchCols || 2)} Kolom A4
                                    </span>
                                </div>
                                <button type="button" onclick="window.cetakBatchQrMejaCustom()" class="w-full sm:w-auto py-2 px-4 bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-md cursor-pointer touch-manipulation">
                                    <i class="fa-solid fa-table-cells"></i>
                                    <span>Cetak Batch A4 (CSS Grid)</span>
                                </button>
                            </div>
                        </div>

                        <!-- Preset Cepat -->
                        <div class="grid grid-cols-2 gap-2">
                            <button type="button" onclick="window.cetakBatchQrMeja(1, 4, { cols: 2 })" class="py-2 px-3 bg-white/10 hover:bg-white/20 active:scale-95 border border-white/20 rounded-xl text-[11px] font-black text-white flex items-center justify-center gap-1.5 transition cursor-pointer touch-manipulation">
                                <i class="fa-solid fa-table-cells-large text-amber-400"></i>
                                <span>Meja 01–04 (2x2)</span>
                            </button>
                            <button type="button" onclick="window.cetakBatchQrMeja(1, 6, { cols: 2 })" class="py-2 px-3 bg-white/10 hover:bg-white/20 active:scale-95 border border-white/20 rounded-xl text-[11px] font-black text-white flex items-center justify-center gap-1.5 transition cursor-pointer touch-manipulation">
                                <i class="fa-solid fa-table-cells text-amber-400"></i>
                                <span>Meja 01–06 (2x3)</span>
                            </button>
                            <button type="button" onclick="window.cetakBatchQrMeja(1, 9, { cols: 3 })" class="py-2 px-3 bg-white/10 hover:bg-white/20 active:scale-95 border border-white/20 rounded-xl text-[11px] font-black text-white flex items-center justify-center gap-1.5 transition cursor-pointer touch-manipulation">
                                <i class="fa-solid fa-grip text-emerald-400"></i>
                                <span>Meja 01–09 (3x3 Hemat)</span>
                            </button>
                            <button type="button" onclick="window.cetakBatchQrMeja(1, 16, { cols: 4 })" class="py-2 px-3 bg-white/10 hover:bg-white/20 active:scale-95 border border-white/20 rounded-xl text-[11px] font-black text-white flex items-center justify-center gap-1.5 transition cursor-pointer touch-manipulation">
                                <i class="fa-solid fa-border-all text-sky-400"></i>
                                <span>Meja 01–16 (4x4 Mini)</span>
                            </button>
                            <button type="button" onclick="window.cetakBatchQrMeja('tanpa_meja', 4, { cols: Number(document.getElementById('qr-batch-cols')?.value || window.qrMejaState.batchCols || 2) })" class="col-span-2 py-2 px-3 bg-rose-600/90 hover:bg-rose-600 active:scale-95 text-white font-black rounded-xl text-[11px] flex items-center justify-center gap-1.5 transition shadow-md cursor-pointer touch-manipulation">
                                <i class="fa-solid fa-store text-white"></i>
                                <span>4x Tanpa Meja (Sesuai Grid A4)</span>
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    `;

    if (typeof window.setQrBatchGridCols === 'function') {
        window.setQrBatchGridCols(window.qrMejaState.batchCols || 2);
    }
    await window.updateQrMejaPreview();
};

// ============================================================================
// SYNC UI CONTROLS SAAT TEMA ATAU WARNA BERUBAH
// ============================================================================
window._syncQrColorControlsUI = () => {
    const activeTpl = window.getQrMejaTemplateMeta(window.qrMejaState.template);
    const c = window.getQrMejaActiveColors(activeTpl.id);

    const badge = document.getElementById('qr-active-theme-badge');
    if (badge) badge.innerText = activeTpl.name;
    const editorName = document.getElementById('qr-color-editor-theme-name');
    if (editorName) editorName.innerText = activeTpl.shortName;

    ['bg', 'primary', 'accent', 'ink'].forEach(k => {
        const inp = document.getElementById(`qr-col-${k}`);
        const hexInp = document.getElementById(`qr-hex-${k}`);
        if (inp) inp.value = c[k];
        if (hexInp && document.activeElement !== hexInp) {
            if (hexInp.tagName === 'INPUT') hexInp.value = c[k].toUpperCase();
            else hexInp.innerText = c[k].toUpperCase();
        }
    });

    const activeSlot = window.qrMejaState.activeColorSlot || 'primary';
    document.querySelectorAll('[data-color-slot-card]').forEach(card => {
        const k = card.getAttribute('data-color-slot-card');
        card.className = `bg-slate-50 border rounded-xl p-2 flex flex-col gap-1 cursor-pointer transition ${k === activeSlot ? 'border-indigo-500 ring-1 ring-indigo-300' : 'border-slate-200 hover:border-slate-300'}`;
    });
    const slotLbl = document.getElementById('qr-active-slot-label');
    if (slotLbl) slotLbl.innerText = ({ bg: 'Latar Kartu', primary: 'Warna Utama', accent: 'Warna Aksen', ink: 'Teks Utama' })[activeSlot] || 'Warna Utama';

    QR_MEJA_TEMPLATES.forEach(tpl => {
        const btn = document.getElementById(`btn-tpl-${tpl.id}`);
        if (!btn) return;
        const tc = window.getQrMejaActiveColors(tpl.id);
        const swatch = btn.querySelector('span');
        if (swatch) swatch.style.background = `linear-gradient(135deg, ${tc.primary} 50%, ${tc.accent} 50%)`;
        if (tpl.id === activeTpl.id) {
            btn.className = 'py-2 px-2.5 text-[10px] font-black rounded-xl transition text-left flex items-center gap-1.5 border cursor-pointer bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-amber-400';
        } else {
            btn.className = 'py-2 px-2.5 text-[10px] font-black rounded-xl transition text-left flex items-center gap-1.5 border cursor-pointer bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100';
        }
    });

    const presetBtns = document.querySelectorAll('[data-color-preset]');
    presetBtns.forEach(btn => {
        const pid = btn.getAttribute('data-color-preset');
        const isActive = c.preset === pid;
        btn.className = `px-2.5 py-1.5 rounded-xl text-[10px] font-black transition flex items-center gap-1.5 border cursor-pointer ${isActive ? 'bg-slate-900 text-white border-slate-900 shadow-sm ring-2 ring-amber-400' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'}`;
    });

    window._renderSavedQrPalettesUI();
};

window._renderSavedQrPalettesUI = () => {
    const wrap = document.getElementById('qr-saved-palettes-wrap');
    const listEl = document.getElementById('qr-saved-palettes-list');
    if (!wrap || !listEl) return;
    const savedList = window.qrMejaState.customPalettes || [];
    const activeTpl = window.getQrMejaTemplateMeta(window.qrMejaState.template);
    const activeColors = window.getQrMejaActiveColors(activeTpl.id);
    if (savedList.length === 0) {
        wrap.classList.add('hidden');
        listEl.innerHTML = '';
        return;
    }
    wrap.classList.remove('hidden');
    listEl.innerHTML = savedList.map(cp => `
        <span class="inline-flex items-center rounded-xl border ${activeColors.preset === cp.id ? 'bg-slate-900 text-white border-slate-900 ring-2 ring-amber-400' : 'bg-indigo-50 text-indigo-900 border-indigo-200'} overflow-hidden">
            <button type="button" onclick="window.applySavedQrPalette('${_escQrAttr(cp.id)}')" class="px-2 py-1 text-[10px] font-black flex items-center gap-1.5 cursor-pointer">
                <span class="flex items-center -space-x-1">
                    <span class="w-2.5 h-2.5 rounded-full border border-white" style="background:${cp.bg}"></span>
                    <span class="w-2.5 h-2.5 rounded-full border border-white" style="background:${cp.primary}"></span>
                    <span class="w-2.5 h-2.5 rounded-full border border-white" style="background:${cp.accent}"></span>
                </span>
                <span>${_escQrAttr(cp.label)}</span>
            </button>
            <button type="button" onclick="window.deleteSavedQrPalette('${_escQrAttr(cp.id)}')" title="Hapus palet" class="px-1.5 py-1 text-[10px] opacity-70 hover:opacity-100 hover:bg-rose-500 hover:text-white transition cursor-pointer">&times;</button>
        </span>
    `).join('');
};

window.setQrActiveColorSlot = (slotKey) => {
    if (!['bg', 'primary', 'accent', 'ink'].includes(slotKey)) return;
    window.qrMejaState.activeColorSlot = slotKey;
    window._syncQrColorControlsUI();
};

window.applyQrSwatchColor = (hexVal) => {
    const slotKey = window.qrMejaState.activeColorSlot || 'primary';
    window.updateQrMejaThemeColor(slotKey, hexVal);
};

window.updateQrMejaHexText = (colorKey, rawVal) => {
    const clean = String(rawVal || '').trim();
    const withHash = clean.startsWith('#') ? clean : `#${clean}`;
    if (/^#[0-9a-fA-F]{6}$/.test(withHash) || /^#[0-9a-fA-F]{3}$/.test(withHash)) {
        window.updateQrMejaThemeColor(colorKey, withHash);
    }
};

window.saveCurrentQrPalette = () => {
    const nameInp = document.getElementById('qr-custom-palette-name');
    const tpl = window.getQrMejaTemplateMeta(window.qrMejaState.template);
    const cur = window.getQrMejaActiveColors(tpl.id);
    const list = Array.isArray(window.qrMejaState.customPalettes) ? [...window.qrMejaState.customPalettes] : [];
    const label = String(nameInp?.value || '').trim() || `Palet ${list.length + 1}`;
    const newId = `custom_${Date.now()}`;
    list.unshift({
        id: newId,
        label,
        bg: cur.bg,
        primary: cur.primary,
        accent: cur.accent,
        ink: cur.ink
    });
    window.qrMejaState.customPalettes = list.slice(0, 12);
    _saveCustomQrPalettes(window.qrMejaState.customPalettes);
    if (!window.qrMejaState.themeColors) window.qrMejaState.themeColors = {};
    window.qrMejaState.themeColors[tpl.id] = { bg: cur.bg, primary: cur.primary, accent: cur.accent, ink: cur.ink, preset: newId };
    _saveQrMejaColors(window.qrMejaState.themeColors);
    if (nameInp) nameInp.value = '';
    window._syncQrColorControlsUI();
    if (typeof window.tampilkanNotifikasi === 'function') {
        window.tampilkanNotifikasi(`Palet "${label}" disimpan!`, 'success');
    }
};

window.applySavedQrPalette = (paletteId) => {
    const list = window.qrMejaState.customPalettes || [];
    const pal = list.find(p => p.id === paletteId);
    if (!pal) return;
    const tpl = window.getQrMejaTemplateMeta(window.qrMejaState.template);
    if (!window.qrMejaState.themeColors) window.qrMejaState.themeColors = {};
    window.qrMejaState.themeColors[tpl.id] = {
        bg: pal.bg,
        primary: pal.primary,
        accent: pal.accent,
        ink: pal.ink,
        preset: pal.id
    };
    _saveQrMejaColors(window.qrMejaState.themeColors);
    window._syncQrColorControlsUI();
    window.updateQrMejaPreview();
};

window.deleteSavedQrPalette = (paletteId) => {
    const list = window.qrMejaState.customPalettes || [];
    window.qrMejaState.customPalettes = list.filter(p => p.id !== paletteId);
    _saveCustomQrPalettes(window.qrMejaState.customPalettes);
    window._syncQrColorControlsUI();
};

window.markQrManualUnsaved = () => {
    const el = document.getElementById('qr-manual-save-status');
    if (el) {
        el.className = 'text-[10px] font-bold text-amber-600';
        el.innerText = 'Ada perubahan belum disimpan — klik Simpan Perubahan.';
    }
};

window.simpanQrManualDesign = () => {
    const payload = {
        namaCabang: String(document.getElementById('input-qr-branch')?.value ?? window.qrMejaState.namaCabang ?? '').trim(),
        headline: String(document.getElementById('input-qr-headline')?.value ?? window.qrMejaState.headline ?? 'PESAN DI SINI').trim(),
        subHeadline: String(document.getElementById('input-qr-subheadline')?.value ?? window.qrMejaState.subHeadline ?? 'TANPA ANTRI').trim(),
        noticeText: String(document.getElementById('input-qr-notice')?.value ?? window.qrMejaState.noticeText ?? '').trim(),
        wifiSsid: String(document.getElementById('input-qr-wifi-ssid')?.value ?? window.qrMejaState.wifiSsid ?? '').trim(),
        wifiPass: String(document.getElementById('input-qr-wifi-pass')?.value ?? window.qrMejaState.wifiPass ?? '').trim(),
        savedAt: Date.now()
    };
    window.qrMejaState.namaCabang = payload.namaCabang;
    window.qrMejaState.headline = payload.headline;
    window.qrMejaState.subHeadline = payload.subHeadline;
    window.qrMejaState.noticeText = payload.noticeText;
    window.qrMejaState.wifiSsid = payload.wifiSsid;
    window.qrMejaState.wifiPass = payload.wifiPass;
    window.qrMejaState.hasSavedManualText = true;
    _saveQrManualText(payload);
    _saveQrTextDesign(window.qrMejaState.textDesign || DEFAULT_QR_TEXT_DESIGN);
    const el = document.getElementById('qr-manual-save-status');
    if (el) {
        el.className = 'text-[10px] font-bold text-emerald-600';
        el.innerText = 'Tersimpan permanen! Tidak akan berubah lagi.';
    }
    window.updateQrMejaPreview();
    if (typeof window.tampilkanNotifikasi === 'function') {
        window.tampilkanNotifikasi('Pengaturan desain & teks QR Meja berhasil disimpan.', 'success');
    }
};

window.updateQrTextDesign = (field, value) => {
    if (!window.qrMejaState.textDesign) {
        window.qrMejaState.textDesign = { ...DEFAULT_QR_TEXT_DESIGN };
    }
    window.qrMejaState.textDesign[field] = value;
    _saveQrTextDesign(window.qrMejaState.textDesign);
    window.markQrManualUnsaved();
    window.updateQrMejaPreview();
};

window.resetQrTextDesign = () => {
    window.qrMejaState.textDesign = { ...DEFAULT_QR_TEXT_DESIGN };
    _saveQrTextDesign(window.qrMejaState.textDesign);
    try { localStorage.removeItem(QR_MEJA_MANUAL_TEXT_KEY); } catch (_) {}
    window.qrMejaState.hasSavedManualText = false;
    const f = document.getElementById('qr-design-font'); if (f) f.value = 'nunito';
    const sc = document.getElementById('qr-design-scale'); if (sc) sc.value = '1';
    const cs = document.getElementById('qr-design-case'); if (cs) cs.value = 'uppercase';
    const sp = document.getElementById('qr-design-spacing'); if (sp) sp.value = 'normal';
    const al = document.getElementById('qr-design-align'); if (al) al.value = 'auto';
    const br = document.getElementById('input-qr-brand'); if (br) br.value = '';
    const cp = document.getElementById('input-qr-caption'); if (cp) cp.value = '';
    const tp = document.getElementById('input-qr-table-prefix'); if (tp) tp.value = '';
    const st = document.getElementById('qr-manual-save-status');
    if (st) {
        st.className = 'text-[10px] font-bold text-slate-400';
        st.innerText = 'Direset ke bawaan. Klik Simpan Perubahan untuk menyimpan ulang.';
    }
    window.updateQrMejaPreview();
};

window.setQrMejaColorTypePreset = (presetId) => {
    const tpl = window.getQrMejaTemplateMeta(window.qrMejaState.template);
    const preset = QR_MEJA_COLOR_TYPES.find(p => p.id === presetId) || QR_MEJA_COLOR_TYPES[0];
    if (!window.qrMejaState.themeColors) window.qrMejaState.themeColors = {};

    if (preset.id === 'default') {
        delete window.qrMejaState.themeColors[tpl.id];
    } else {
        window.qrMejaState.themeColors[tpl.id] = {
            bg: preset.bg,
            primary: preset.primary,
            accent: preset.accent,
            ink: preset.ink,
            preset: preset.id
        };
    }
    _saveQrMejaColors(window.qrMejaState.themeColors);
    window._syncQrColorControlsUI();
    window.updateQrMejaPreview();
};

window.updateQrMejaThemeColor = (colorKey, hexVal) => {
    const tpl = window.getQrMejaTemplateMeta(window.qrMejaState.template);
    const current = window.getQrMejaActiveColors(tpl.id);
    if (!window.qrMejaState.themeColors) window.qrMejaState.themeColors = {};

    window.qrMejaState.themeColors[tpl.id] = {
        bg: current.bg,
        primary: current.primary,
        accent: current.accent,
        ink: current.ink,
        [colorKey]: _normalizeHex(hexVal, current[colorKey]),
        preset: 'custom'
    };
    _saveQrMejaColors(window.qrMejaState.themeColors);
    window._syncQrColorControlsUI();
    window.updateQrMejaPreview();
};

window.resetQrMejaThemeColor = () => {
    const tpl = window.getQrMejaTemplateMeta(window.qrMejaState.template);
    if (window.qrMejaState.themeColors) {
        delete window.qrMejaState.themeColors[tpl.id];
        _saveQrMejaColors(window.qrMejaState.themeColors);
    }
    window._syncQrColorControlsUI();
    window.updateQrMejaPreview();
};

// ============================================================================
// HELPER DETEKSI MODE TANPA MEJA
// ============================================================================
window.isQrMejaNoTable = (val) => {
    if (!val) return true;
    const str = String(val).toLowerCase().trim();
    return str === 'tanpa meja' || str.includes('tanpa') || str.includes('kasir') || str.includes('tembok') || str.includes('wall') || str.includes('express');
};

window.setQrMejaMode = (mode) => {
    window.qrMejaState.mode = mode;
    if (mode === 'tanpa_meja') {
        window.qrMejaState.nomorMeja = 'Tanpa Meja';
        window.qrMejaState.customNomor = '';
        window.qrMejaState.noticeText = 'Scan dari HP Anda • Ambil pesanan di kasir/counter saat dipanggil';
    } else {
        window.qrMejaState.nomorMeja = '01';
        window.qrMejaState.customNomor = '';
        window.qrMejaState.noticeText = 'Apabila sudah order MOHON UNTUK TIDAK PINDAH MEJA';
    }

    const inputNotice = document.getElementById('input-qr-notice');
    if (inputNotice) inputNotice.value = window.qrMejaState.noticeText;

    const label = document.getElementById('label-active-table');
    if (label) {
        if (mode === 'tanpa_meja') {
            label.innerText = 'Tanpa Meja (Kasir / Tembok)';
            label.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300 uppercase';
        } else {
            label.innerText = 'Meja 01';
            label.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-black bg-teal-100 text-teal-800 border border-teal-300 uppercase';
        }
    }

    const btnPrintSingle = document.getElementById('btn-label-print-single');
    if (btnPrintSingle) {
        btnPrintSingle.innerText = mode === 'tanpa_meja' ? 'Cetak Poster Ini' : 'Cetak Meja Ini';
    }

    const btnTanpa = document.getElementById('btn-mode-tanpa-meja');
    const btnMeja = document.getElementById('btn-mode-meja');
    if (btnTanpa && btnMeja) {
        if (mode === 'tanpa_meja') {
            btnTanpa.className = 'py-2 px-2 text-xs font-black rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer bg-amber-500 text-slate-950 shadow-sm font-black';
            btnMeja.className = 'py-2 px-2 text-xs font-black rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer text-slate-600 hover:text-slate-900';
        } else {
            btnMeja.className = 'py-2 px-2 text-xs font-black rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer bg-white text-slate-900 shadow-sm font-black';
            btnTanpa.className = 'py-2 px-2 text-xs font-black rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer text-slate-600 hover:text-slate-900';
        }
    }

    window.updateQrMejaPreview();
};

window.switchQrMejaTemplate = (templateName) => {
    window.qrMejaState.template = templateName;
    window._syncQrColorControlsUI();
    window.updateQrMejaPreview();
};

window.setQrMejaNomor = (no) => {
    window.qrMejaState.nomorMeja = String(no);
    window.qrMejaState.customNomor = '';
    const isNoTable = window.isQrMejaNoTable(no);
    window.qrMejaState.mode = isNoTable ? 'tanpa_meja' : 'meja';

    window.qrMejaState.noticeText = isNoTable
        ? 'Scan dari HP Anda • Ambil pesanan di kasir/counter saat dipanggil'
        : 'Apabila sudah order MOHON UNTUK TIDAK PINDAH MEJA';
    const inputNotice = document.getElementById('input-qr-notice');
    if (inputNotice) inputNotice.value = window.qrMejaState.noticeText;

    const label = document.getElementById('label-active-table');
    if (label) {
        label.innerText = isNoTable ? 'Tanpa Meja (Kasir / Tembok)' : `Meja ${no}`;
        label.className = isNoTable ? 'px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300 uppercase' : 'px-2.5 py-0.5 rounded-full text-[10px] font-black bg-teal-100 text-teal-800 border border-teal-300 uppercase';
    }
    const inp = document.getElementById('input-custom-meja');
    if (inp) inp.value = '';

    const btnPrintSingle = document.getElementById('btn-label-print-single');
    if (btnPrintSingle) {
        btnPrintSingle.innerText = isNoTable ? 'Cetak Poster Ini' : 'Cetak Meja Ini';
    }

    window.updateQrMejaPreview();
};

window.setQrMejaNomorCustom = (val) => {
    if (!val || val.trim() === '') return;
    const clean = val.trim();
    window.qrMejaState.nomorMeja = clean;
    window.qrMejaState.customNomor = clean;
    const isNoTable = window.isQrMejaNoTable(clean);
    window.qrMejaState.mode = isNoTable ? 'tanpa_meja' : 'meja';

    const label = document.getElementById('label-active-table');
    if (label) {
        label.innerText = isNoTable ? clean : (clean.toLowerCase().startsWith('meja') ? clean : `Meja ${clean}`);
    }
    window.updateQrMejaPreview();
};

window.getQrMejaTargetUrl = (tableNo) => {
    const table = tableNo !== undefined ? tableNo : (window.qrMejaState.nomorMeja || '01');
    const baseUrl = typeof window.getAppBaseUrl === 'function'
        ? window.getAppBaseUrl()
        : (() => {
            const origin = window.location.origin || (window.location.protocol + '//' + window.location.host);
            let pathname = window.location.pathname || '/';
            if (!pathname.endsWith('/')) pathname = pathname.replace(/\/[^/]*$/, '/') || '/';
            return origin + pathname;
        })();
    const isNoTable = window.isQrMejaNoTable(table);
    const bid = (window.ACTIVE_BRANCH_ID && window.ACTIVE_BRANCH_ID !== 'pusat') ? window.ACTIVE_BRANCH_ID : '';

    if (isNoTable) {
        return bid ? `${baseUrl}?cabang=${encodeURIComponent(bid)}` : `${baseUrl}`;
    }
    return bid
        ? `${baseUrl}?cabang=${encodeURIComponent(bid)}&meja=${encodeURIComponent(table)}`
        : `${baseUrl}?meja=${encodeURIComponent(table)}`;
};

// ============================================================================
// BUILD CARD HTML (12 DESAIN TEMA PROFESIONAL + WARNA DINAMIS, TANPA TRUNCATE)
// ============================================================================
function _applyQrTextDesignToHtml(rawHtml) {
    const d = { ...DEFAULT_QR_TEXT_DESIGN, ...(window.qrMejaState?.textDesign || {}) };
    const fontMeta = _getQrFontMeta(d.fontId);
    const scaleNum = Math.max(0.78, Math.min(1.35, Number(d.headlineScale || 1)));
    const letterSp = d.letterSpacing === 'tight' ? '-0.02em' : (d.letterSpacing === 'wide' ? '0.09em' : 'normal');
    const textCase = d.headlineCase === 'none' ? 'none' : 'uppercase';
    const alignRule = ['left', 'center', 'right'].includes(d.textAlign) ? `text-align: ${d.textAlign} !important;` : '';

    let html = String(rawHtml || '');
    const customCaption = String(d.qrCaption || '').trim();
    if (customCaption) {
        const safeCap = _escQrAttr(customCaption);
        html = html.replace(/(<(span|div)[^>]*class="[^"]*qr-meja-qr-tag[^"]*"[^>]*>)[\s\S]*?(<\/\2>)/g, `$1${safeCap}$3`);
    }
    const customTablePrefix = String(d.tableLabelPrefix || '').trim();
    if (customTablePrefix) {
        const safeTbl = _escQrAttr(customTablePrefix);
        html = html.replace(/(<span[^>]*class="[^"]*qr-meja-table-label[^"]*"[^>]*>)[\s\S]*?(<\/span>)/g, `$1${safeTbl}$2`);
    }

    const designStyleTag = `<style class="qr-design-override-style">
        .qr-standee-acrylic-card[data-qr-custom="1"],
        .qr-standee-acrylic-card[data-qr-custom="1"] *:not(i):not(.fa-solid):not(.fa-regular):not(.fa-brands):not(.fas):not(.far):not(.fab):not([class*="fa-"]) {
            font-family: ${fontMeta.css} !important;
        }
        .qr-standee-acrylic-card[data-qr-custom="1"] .fa-solid,
        .qr-standee-acrylic-card[data-qr-custom="1"] .fas {
            font-family: "Font Awesome 6 Free" !important;
            font-weight: 900 !important;
            font-style: normal !important;
            line-height: 1 !important;
            display: inline-block;
            vertical-align: middle;
        }
        .qr-standee-acrylic-card[data-qr-custom="1"] .fa-regular,
        .qr-standee-acrylic-card[data-qr-custom="1"] .far {
            font-family: "Font Awesome 6 Free" !important;
            font-weight: 400 !important;
            font-style: normal !important;
            line-height: 1 !important;
            display: inline-block;
            vertical-align: middle;
        }
        .qr-standee-acrylic-card[data-qr-custom="1"] .fa-brands,
        .qr-standee-acrylic-card[data-qr-custom="1"] .fab {
            font-family: "Font Awesome 6 Brands" !important;
            font-weight: 400 !important;
            font-style: normal !important;
            line-height: 1 !important;
            display: inline-block;
            vertical-align: middle;
        }
        .qr-standee-acrylic-card[data-qr-custom="1"]:not(.qr-card-print-mode) {
            width: 100% !important;
            max-width: 408px !important;
            box-shadow: 0 24px 52px -18px rgba(15, 23, 42, 0.30), 0 8px 20px -10px rgba(15, 23, 42, 0.16), 0 0 0 1px rgba(255, 255, 255, 0.55) inset !important;
            -webkit-font-smoothing: antialiased;
        }
        .qr-single-a4-sheet .qr-standee-acrylic-card[data-qr-custom="1"] {
            width: 404px !important;
            max-width: 404px !important;
            box-sizing: border-box !important;
            overflow-wrap: break-word;
            word-break: normal;
        }
        .qr-standee-acrylic-card[data-qr-custom="1"] .qr-meja-headline {
            text-transform: ${textCase} !important;
            letter-spacing: ${letterSp} !important;
            ${scaleNum !== 1 ? `font-size: calc(1.22rem * ${scaleNum}) !important;` : ''}
            ${alignRule}
        }
        ${alignRule ? `.qr-standee-acrylic-card[data-qr-custom="1"] .qr-meja-card-header { ${alignRule} }` : ''}
    </style>`;

    html = html.replace('class="qr-standee-acrylic-card', 'data-qr-custom="1" class="qr-standee-acrylic-card');
    return designStyleTag + html;
}

window.buildQrMejaCardHtml = (template, tableNo, qrDataUrl, isPrintMode = false) => {
    const html = _buildQrMejaCardHtmlRaw(template, tableNo, qrDataUrl, isPrintMode);
    return _applyQrTextDesignToHtml(html);
};

function _buildQrMejaCardHtmlRaw(template, tableNo, qrDataUrl, isPrintMode = false) {
    const s = window.storeSettings || {};
    const textDesign = window.qrMejaState.textDesign || DEFAULT_QR_TEXT_DESIGN;
    const rawStoreTitle = String(textDesign.storeTitleCustom || '').trim() || window.qrMejaState.storeTitle || s.store_title || 'Mainstay Drink';
    const storeTitle = textDesign.headlineCase === 'none' ? rawStoreTitle : rawStoreTitle.toUpperCase();
    const storeLogo = s.receipt_logo || s.store_logo || 'logo-192.png';
    const branchName = (window.qrMejaState.namaCabang || 'Cabang Sampangan - Menoreh').toUpperCase();
    const headlineRaw = window.qrMejaState.headline || 'PESAN DI SINI';
    const headline = textDesign.headlineCase === 'none' ? headlineRaw : headlineRaw.toUpperCase();
    const subHeadline = window.qrMejaState.subHeadline || 'TANPA ANTRI';
    const isNoTable = window.isQrMejaNoTable(tableNo);
    const noticeText = window.qrMejaState.noticeText || (isNoTable
        ? 'Scan dari HP Anda • Ambil pesanan di kasir/counter saat dipanggil'
        : 'Apabila sudah order MOHON UNTUK TIDAK PINDAH MEJA');
    const displayTableNumber = isNoTable ? '' : String(tableNo).replace(/^meja\s*/i, '').trim();
    const step3Title = isNoTable ? 'AMBIL' : 'DIANTAR';
    const step3Desc = isNoTable ? 'Di Counter' : 'Ke Meja';

    const c = window.getQrMejaActiveColors(template);

    const cardTextWrap = 'break-words whitespace-normal';

    // ------------------------------------------------------------------------
    // TEMA 9: EDITORIAL MENU (3:4 KERTAS KREM, GARIS HALUS, ESTETIKA MAJALAH)
    // ------------------------------------------------------------------------
    if (template === 'editorial_cafe') {
        const innerLine = _hexAlpha(c.primary, 0.28);
        return `
            <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[430px] max-w-[340px] sm:max-w-[365px] rounded-[24px] p-3 shadow-2xl border-2 flex flex-col justify-between select-none font-['Nunito',sans-serif]"
                style="background-color:${c.bg}; border-color:${c.primary}; color:${c.ink};">
                <div class="w-full h-full border rounded-[18px] p-3.5 sm:p-4 flex flex-col justify-between gap-2.5" style="border-color:${innerLine};">
                    <div class="qr-meja-card-header text-center border-b pb-2.5" style="border-color:${innerLine};">
                        <div class="flex items-center justify-center gap-2 mb-1.5">
                            <img src="${storeLogo}" alt="Logo" class="w-7 h-7 rounded-lg bg-white p-0.5 object-contain border shrink-0" style="border-color:${innerLine};" onerror="this.src='./logo-192.png';">
                            <span class="text-[10px] font-black uppercase tracking-[0.2em] leading-snug ${cardTextWrap}" style="color:${c.primary};">${storeTitle}</span>
                        </div>
                        <h3 class="qr-meja-headline font-black text-xl sm:text-[22px] leading-[1.08] uppercase tracking-tight ${cardTextWrap}" style="color:${c.ink};">${headline}</h3>
                        <p class="text-[8.5px] font-extrabold uppercase tracking-[0.14em] mt-1 leading-snug ${cardTextWrap}" style="color:${c.accent};">${subHeadline} &bull; ${_qrLocPinSvg(c.accent, 9)}${branchName}</p>
                    </div>

                    <div class="flex flex-col items-center justify-center py-1">
                        <div class="qr-meja-qr-box relative bg-white ${isPrintMode ? 'p-2 max-w-[225px]' : 'p-3 max-w-[198px]'} rounded-xl border w-full flex flex-col items-center shadow-sm" style="border-color:${innerLine};">
                            <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block rounded">
                            <span class="qr-meja-qr-tag mt-1.5 text-[8px] font-black uppercase tracking-[0.18em] text-center leading-tight" style="color:${c.accent};">SCAN UNTUK MENU</span>
                        </div>
                    </div>

                    <div class="grid grid-cols-3 gap-2 py-2 border-y text-center" style="border-color:${innerLine};">
                        ${[
                            { num: '01', t: 'SCAN', d: 'Kamera HP' },
                            { num: '02', t: 'BAYAR', d: 'QRIS / Tunai' },
                            { num: '03', t: step3Title, d: step3Desc }
                        ].map((st, i) => `
                            <div class="${i === 1 ? 'border-x px-1' : 'px-0.5'}" style="${i === 1 ? `border-color:${innerLine};` : ''}">
                                <span class="block text-[8px] font-black tracking-widest" style="color:${c.accent};">${st.num}</span>
                                <span class="block text-[9.5px] font-black uppercase leading-tight mt-0.5 ${cardTextWrap}" style="color:${c.ink};">${st.t}</span>
                                <span class="block text-[8px] font-bold leading-snug opacity-80 ${cardTextWrap}" style="color:${c.ink};">${st.d}</span>
                            </div>
                        `).join('')}
                    </div>

                    <div class="qr-meja-card-footer flex items-center justify-between gap-2.5">
                        <div class="flex-1 min-w-0">
                            <span class="inline-block px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider mb-1" style="background-color:${c.accent}; color:${c.onAccent};">QRIS &amp; TUNAI</span>
                            <p class="text-[8.5px] font-bold leading-snug opacity-90 ${cardTextWrap}" style="color:${c.ink};">${noticeText}</p>
                        </div>
                        ${!isNoTable ? `
                            <div class="qr-meja-table-badge px-3.5 py-2 rounded-xl text-center shrink-0 min-w-[78px]" style="background-color:${c.primary}; color:${c.onPrimary};">
                                <span class="qr-meja-table-label text-[7.5px] font-black uppercase tracking-[0.16em] opacity-85 block leading-none mb-1">MEJA</span>
                                <span class="qr-meja-table-num text-2xl sm:text-3xl font-black leading-none tabular-nums">${displayTableNumber}</span>
                            </div>
                        ` : `
                            <div class="px-3 py-2 rounded-xl text-center shrink-0 font-black text-[8.5px] uppercase tracking-wider" style="background-color:${c.primary}; color:${c.onPrimary};">COUNTER</div>
                        `}
                    </div>
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // TEMA 10: NORDIC MINIMAL (1:1 SWISS CLEAN GRID, RUANG NAFAS LEGA)
    // ------------------------------------------------------------------------
    if (template === 'nordic_minimal') {
        const lineClr = _hexAlpha(c.primary, 0.16);
        return `
            <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[370px] max-w-[380px] sm:max-w-[410px] rounded-[26px] p-4 sm:p-5 shadow-2xl border-2 flex flex-col justify-between gap-3 select-none font-['Nunito',sans-serif]"
                style="background-color:${c.bg}; border-color:${c.primary}; color:${c.ink};">
                <div class="qr-meja-card-header flex items-start justify-between gap-3 pb-2.5 border-b" style="border-color:${lineClr};">
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-1.5 mb-1">
                            <span class="w-2 h-2 rounded-full shrink-0" style="background-color:${c.accent};"></span>
                            <span class="text-[9px] font-black uppercase tracking-[0.16em] leading-snug ${cardTextWrap}" style="color:${c.accent};">${storeTitle} &bull; ${subHeadline}</span>
                        </div>
                        <h3 class="qr-meja-headline font-black text-xl sm:text-[22px] leading-[1.08] uppercase tracking-tight ${cardTextWrap}" style="color:${c.primary};">${headline}</h3>
                        <p class="text-[8.5px] font-bold uppercase tracking-wider mt-1 leading-snug opacity-75 flex items-start gap-0.5 ${cardTextWrap}" style="color:${c.ink};">${_qrLocPinSvg(c.primary, 10)}<span>${branchName}</span></p>
                    </div>
                    <div class="qr-meja-logo-box w-10 h-10 rounded-xl bg-white p-1.5 border shrink-0 flex items-center justify-center shadow-2xs" style="border-color:${lineClr};">
                        <img src="${storeLogo}" alt="Logo" class="w-full h-full object-contain" onerror="this.src='./logo-192.png';">
                    </div>
                </div>

                <div class="qr-meja-body-grid grid grid-cols-12 gap-3.5 items-center flex-1">
                    <div class="col-span-6 flex flex-col items-center min-w-0">
                        <div class="qr-meja-qr-box bg-white p-2 rounded-2xl border w-full shadow-xs flex flex-col items-center" style="border-color:${lineClr};">
                            <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block rounded-lg">
                            <span class="qr-meja-qr-tag mt-1.5 text-[7.5px] font-black uppercase tracking-[0.14em] text-center leading-tight" style="color:${c.primary};">SCAN QR MENU</span>
                        </div>
                    </div>
                    <div class="col-span-6 flex flex-col justify-center gap-2 min-w-0">
                        ${[
                            { num: '1', t: 'SCAN', d: 'Kamera HP Anda' },
                            { num: '2', t: 'BAYAR', d: 'QRIS / Di Kasir' },
                            { num: '3', t: step3Title, d: step3Desc }
                        ].map(st => `
                            <div class="qr-meja-step-item flex items-start gap-2 rounded-xl px-2.5 py-2 border" style="background-color:#ffffff; border-color:${lineClr};">
                                <span class="w-5 h-5 rounded-md font-black text-[9.5px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums" style="background-color:${c.accent}; color:${c.onAccent};">${st.num}</span>
                                <div class="min-w-0 flex-1">
                                    <span class="block text-[9.5px] font-black uppercase leading-tight ${cardTextWrap}" style="color:${c.primary};">${st.t}</span>
                                    <span class="block text-[8px] font-semibold leading-snug opacity-75 ${cardTextWrap}" style="color:${c.ink};">${st.d}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="qr-meja-card-footer pt-2.5 border-t flex items-center justify-between gap-2.5" style="border-color:${lineClr};">
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap mb-0.5">
                            <span class="px-1.5 py-0.5 rounded font-black text-[7.5px] uppercase tracking-wider" style="background-color:${c.primary}; color:${c.onPrimary};">QRIS</span>
                            <span class="text-[8px] font-extrabold uppercase tracking-wider opacity-75" style="color:${c.ink};">Self-Order</span>
                        </div>
                        <p class="text-[8.5px] font-bold leading-snug opacity-85 ${cardTextWrap}" style="color:${c.ink};">${noticeText}</p>
                    </div>
                    ${!isNoTable ? `
                        <div class="qr-meja-table-badge px-3.5 py-1.5 rounded-xl border-2 text-center shrink-0 min-w-[78px]" style="border-color:${c.accent}; background-color:${c.primary}; color:${c.onPrimary};">
                            <span class="qr-meja-table-label text-[7px] font-black uppercase tracking-[0.16em] opacity-85 block leading-none mb-0.5">NO. MEJA</span>
                            <span class="qr-meja-table-num text-2xl sm:text-3xl font-black leading-none tabular-nums">${displayTableNumber}</span>
                        </div>
                    ` : `
                        <div class="px-3 py-2 rounded-xl font-black text-[8.5px] uppercase tracking-wider shrink-0" style="background-color:${c.accent}; color:${c.onAccent};">COUNTER</div>
                    `}
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // TEMA 11: LUXURY FRAME (3:4 ELEGAN GELAP & EMAS, DOUBLE BORDER PRESTIGE)
    // ------------------------------------------------------------------------
    if (template === 'luxury_frame') {
        const frameLine = _hexAlpha(c.primary, 0.72);
        return `
            <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[430px] max-w-[340px] sm:max-w-[365px] rounded-[26px] p-3 shadow-2xl border-[3px] flex flex-col justify-between select-none font-['Nunito',sans-serif]"
                style="background-color:${c.bg}; border-color:${c.primary}; color:${c.ink};">
                <div class="w-full h-full border rounded-[18px] p-3.5 sm:p-4 flex flex-col justify-between gap-2.5" style="border-color:${frameLine};">
                    <div class="qr-meja-card-header text-center border-b pb-2.5" style="border-color:${_hexAlpha(c.primary, 0.3)};">
                        <div class="w-10 h-10 rounded-full bg-white p-1 mx-auto mb-1.5 border-2 flex items-center justify-center shadow-sm" style="border-color:${c.primary};">
                            <img src="${storeLogo}" alt="Logo" class="w-full h-full object-contain rounded-full" onerror="this.src='./logo-192.png';">
                        </div>
                        <span class="block text-[9px] font-black uppercase tracking-[0.22em] leading-snug ${cardTextWrap}" style="color:${c.primary};">${storeTitle}</span>
                        <h3 class="qr-meja-headline font-black text-xl sm:text-[22px] leading-[1.08] uppercase tracking-wide mt-1 ${cardTextWrap}" style="color:${c.ink};">${headline}</h3>
                        <p class="text-[8.5px] font-bold uppercase tracking-[0.14em] mt-1 leading-snug opacity-90 ${cardTextWrap}" style="color:${c.accent};">${subHeadline} &bull; ${_qrLocPinSvg(c.accent, 9)}${branchName}</p>
                    </div>

                    <div class="flex flex-col items-center justify-center py-1">
                        <div class="qr-meja-qr-box bg-white ${isPrintMode ? 'p-2 max-w-[225px]' : 'p-2.5 max-w-[198px]'} rounded-2xl border-2 w-full flex flex-col items-center shadow-lg" style="border-color:${c.primary};">
                            <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block rounded-md">
                            <span class="qr-meja-qr-tag mt-1.5 px-3 py-0.5 rounded-full text-[8px] font-black uppercase tracking-[0.16em] text-center" style="background-color:${c.bg}; color:${c.primary};">SCAN ORDER</span>
                        </div>
                    </div>

                    <div class="flex items-center justify-center gap-2 flex-wrap text-[8.5px] font-black uppercase tracking-wider px-2 py-1.5 rounded-xl border" style="border-color:${_hexAlpha(c.primary, 0.35)}; background-color:${_hexAlpha(c.primary, 0.08)}; color:${c.accent};">
                        <span>1. Scan</span><span>&bull;</span><span>2. Bayar</span><span>&bull;</span><span>3. ${step3Title}</span>
                    </div>

                    <div class="qr-meja-card-footer pt-2 border-t flex items-center justify-between gap-2.5" style="border-color:${_hexAlpha(c.primary, 0.3)};">
                        <div class="flex-1 min-w-0">
                            <span class="inline-block px-1.5 py-0.5 rounded text-[7.5px] font-black uppercase tracking-wider mb-1" style="background-color:${c.primary}; color:${_contrastOn(c.primary)};">QRIS &amp; CASH</span>
                            <p class="text-[8.5px] font-semibold leading-snug opacity-90 ${cardTextWrap}" style="color:${c.ink};">${noticeText}</p>
                        </div>
                        ${!isNoTable ? `
                            <div class="qr-meja-table-badge px-3.5 py-1.5 rounded-xl border-2 text-center shrink-0 min-w-[78px]" style="border-color:${c.primary}; background-color:${_hexAlpha(c.primary, 0.14)};">
                                <span class="qr-meja-table-label text-[7px] font-black uppercase tracking-[0.18em] block leading-none mb-0.5" style="color:${c.primary};">MEJA</span>
                                <span class="qr-meja-table-num text-2xl sm:text-3xl font-black leading-none tabular-nums" style="color:${c.ink};">${displayTableNumber}</span>
                            </div>
                        ` : `
                            <div class="px-3 py-2 rounded-xl border text-center shrink-0 font-black text-[8.5px] uppercase tracking-wider" style="border-color:${c.primary}; color:${c.primary};">COUNTER</div>
                        `}
                    </div>
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // TEMA 12: BOTANICAL ARCH (3:4 SAGE LEMBUT, KUBAH ORGANIK CAFE SPESIALTI)
    // ------------------------------------------------------------------------
    if (template === 'botanical_arch') {
        const softTint = _hexAlpha(c.primary, 0.12);
        return `
            <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[430px] max-w-[340px] sm:max-w-[365px] rounded-[28px] p-3.5 shadow-2xl border-[3px] flex flex-col justify-between gap-2.5 select-none font-['Nunito',sans-serif]"
                style="background-color:${c.bg}; border-color:${c.primary}; color:${c.ink};">
                <div class="qr-meja-card-header rounded-t-[60px] rounded-b-2xl px-4 pt-4 pb-3 text-center" style="background-color:${c.primary}; color:${c.onPrimary};">
                    <div class="w-10 h-10 rounded-full bg-white p-1 mx-auto mb-1.5 shadow-sm border-2 flex items-center justify-center" style="border-color:${c.accent};">
                        <img src="${storeLogo}" alt="Logo" class="w-full h-full object-contain rounded-full" onerror="this.src='./logo-192.png';">
                    </div>
                    <span class="block text-[9px] font-black uppercase tracking-[0.18em] opacity-90 leading-snug ${cardTextWrap}">${storeTitle}</span>
                    <h3 class="qr-meja-headline font-black text-xl leading-[1.08] uppercase tracking-tight mt-0.5 ${cardTextWrap}">${headline}</h3>
                    <span class="inline-block mt-1.5 px-3 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider leading-snug max-w-full ${cardTextWrap}" style="background-color:${c.accent}; color:${c.onAccent};">${subHeadline} &bull; ${_qrLocPinSvg(c.onAccent, 9)}${branchName}</span>
                </div>

                <div class="flex flex-col items-center justify-center py-0.5">
                    <div class="qr-meja-qr-box bg-white ${isPrintMode ? 'p-2 max-w-[225px]' : 'p-2.5 max-w-[198px]'} rounded-3xl border-2 w-full flex flex-col items-center shadow-md" style="border-color:${_hexAlpha(c.primary, 0.35)};">
                        <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block rounded-xl">
                        <span class="qr-meja-qr-tag mt-1.5 text-[8px] font-black uppercase tracking-[0.14em] text-center" style="color:${c.primary};">PESAN LANGSUNG DARI MEJA</span>
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-1.5">
                    ${[
                        { num: '1', t: 'SCAN', d: 'Kamera' },
                        { num: '2', t: 'BAYAR', d: 'QRIS' },
                        { num: '3', t: step3Title, d: step3Desc }
                    ].map(st => `
                        <div class="qr-meja-step-item rounded-xl px-1.5 py-1.5 text-center border" style="background-color:#ffffff; border-color:${softTint};">
                            <span class="w-5 h-5 rounded-full text-[8.5px] font-black inline-flex items-center justify-center mb-0.5" style="background-color:${c.accent}; color:${c.onAccent};">${st.num}</span>
                            <span class="block text-[8.5px] font-black uppercase leading-tight ${cardTextWrap}" style="color:${c.primary};">${st.t}</span>
                            <span class="block text-[7.5px] font-bold leading-snug opacity-80 ${cardTextWrap}" style="color:${c.ink};">${st.d}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="qr-meja-card-footer rounded-2xl p-2.5 flex items-center justify-between gap-2.5 border" style="background-color:#ffffff; border-color:${_hexAlpha(c.primary, 0.25)}; color:${c.ink};">
                    <div class="flex-1 min-w-0">
                        <span class="inline-block px-1.5 py-0.5 rounded text-[7.5px] font-black uppercase mb-0.5" style="background-color:${softTint}; color:${c.primary};">QRIS &amp; TUNAI</span>
                        <p class="text-[8.5px] font-bold leading-snug opacity-90 ${cardTextWrap}">${noticeText}</p>
                    </div>
                    ${!isNoTable ? `
                        <div class="qr-meja-table-badge px-3.5 py-1.5 rounded-xl text-center shrink-0 min-w-[76px]" style="background-color:${c.primary}; color:${c.onPrimary};">
                            <span class="qr-meja-table-label text-[7px] font-black uppercase tracking-widest block opacity-90 leading-none mb-0.5">MEJA</span>
                            <span class="qr-meja-table-num text-2xl sm:text-3xl font-black leading-none tabular-nums">${displayTableNumber}</span>
                        </div>
                    ` : `
                        <div class="px-3 py-2 rounded-xl text-center shrink-0 font-black text-[8.5px] uppercase" style="background-color:${c.primary}; color:${c.onPrimary};">COUNTER</div>
                    `}
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // TEMA 2: VIBRANT RIBBON (HEADER CERAH + QR KIRI + 3 PITA RIBBON KANAN)
    // ------------------------------------------------------------------------
    if (template === 'gacoan_cyan') {
        const dockBg = c.isDarkBg ? _mixHex(c.bg, '#ffffff', 0.08) : '#ffffff';
        const dockText = _contrastOn(dockBg);
        return `
            <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[370px] max-w-[380px] sm:max-w-[410px] rounded-[28px] shadow-2xl border-[3px] flex flex-col justify-between overflow-hidden select-none font-['Nunito',sans-serif]"
                style="background-color:${c.bg}; border-color:${c.primary}; color:${c.ink};">
                <div class="qr-meja-card-header px-4 pt-3.5 pb-3 shadow-sm" style="background: linear-gradient(135deg, ${c.primary}, ${_mixHex(c.primary, '#000000', 0.16)}); color:${c.onPrimary};">
                    <div class="flex items-start justify-between gap-2 mb-1.5">
                        <div class="flex items-center gap-2.5 min-w-0 flex-1">
                            <div class="w-9 h-9 rounded-xl bg-white p-1 shadow-sm shrink-0 flex items-center justify-center">
                                <img src="${storeLogo}" alt="Logo" class="w-full h-full object-contain rounded-lg" onerror="this.src='./logo-192.png';">
                            </div>
                            <div class="min-w-0 flex-1">
                                <span class="text-[9.5px] font-black uppercase tracking-widest opacity-95 block leading-tight ${cardTextWrap}">${storeTitle}</span>
                                <span class="text-[8.5px] font-bold opacity-95 flex items-start mt-0.5 leading-snug ${cardTextWrap}">${_qrLocPinSvg(c.onPrimary, 10)}<span>${branchName}</span></span>
                            </div>
                        </div>
                        <span class="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider shadow-xs shrink-0 border border-white/30 leading-tight text-center"
                            style="background-color:${c.accent}; color:${c.onAccent};">
                            ${subHeadline}
                        </span>
                    </div>
                    <h3 class="qr-meja-headline font-black text-xl sm:text-2xl leading-[1.08] uppercase tracking-tight text-center ${cardTextWrap}" style="color:${c.onPrimary};">
                        ${headline}
                    </h3>
                </div>

                <div class="qr-meja-body-grid grid grid-cols-12 gap-3 px-4 py-3 items-center flex-1">
                    <div class="${isPrintMode ? 'col-span-6' : 'col-span-6'} flex flex-col items-center">
                        <div class="qr-meja-qr-box bg-white ${isPrintMode ? 'p-1.5' : 'p-2.5'} rounded-2xl shadow-md border-2 w-full flex flex-col items-center" style="border-color:${c.accent};">
                            <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block rounded-md">
                            <div class="qr-meja-qr-tag w-full mt-1.5 py-1 px-1.5 rounded-lg font-black text-[7.5px] text-center uppercase tracking-wide leading-tight ${cardTextWrap}"
                                style="background-color:${c.accent}; color:${c.onAccent};">
                                SCAN UNTUK MENU
                            </div>
                        </div>
                    </div>

                    <div class="${isPrintMode ? 'col-span-6' : 'col-span-6'} flex flex-col justify-center gap-2">
                        ${[
                            { num: '1', t: 'SCAN', d: 'QR Code Menu' },
                            { num: '2', t: 'BAYAR', d: 'QRIS / Kasir' },
                            { num: '3', t: step3Title, d: step3Desc }
                        ].map(st => `
                            <div class="qr-meja-step-item py-2 px-2.5 rounded-xl shadow-xs flex items-center gap-2 border border-white/25"
                                style="background-color:${c.accent}; color:${c.onAccent};">
                                <span class="w-5 h-5 rounded-lg bg-white font-black text-[10px] flex items-center justify-center shrink-0 tabular-nums" style="color:${c.primary};">${st.num}</span>
                                <div class="min-w-0 leading-tight flex-1">
                                    <span class="font-black text-[9.5px] uppercase block ${cardTextWrap}">${st.t}</span>
                                    <span class="text-[8px] opacity-95 block leading-snug ${cardTextWrap}">${st.d}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="qr-meja-card-footer px-4 py-2.5 border-t flex items-center justify-between gap-2.5" style="background-color:${dockBg}; border-color:${_hexAlpha(c.primary, 0.2)}; color:${dockText};">
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap mb-0.5">
                            <span class="px-1.5 py-0.5 rounded font-black text-[8px] tracking-wider shrink-0" style="background-color:${c.primary}; color:${c.onPrimary};">QRIS</span>
                            <span class="text-[8px] font-black uppercase tracking-wider" style="color:${c.primary};">Pembayaran Instan</span>
                        </div>
                        <p class="text-[8.5px] font-extrabold leading-snug opacity-90 ${cardTextWrap}">${noticeText}</p>
                    </div>
                    ${!isNoTable ? `
                        <div class="qr-meja-table-badge px-3.5 py-1.5 rounded-2xl text-center shrink-0 min-w-[82px] shadow-sm tabular-nums" style="background-color:${c.primary}; color:${c.onPrimary};">
                            <span class="qr-meja-table-label text-[7.5px] font-black uppercase tracking-widest opacity-90 block leading-none mb-0.5">Meja No.</span>
                            <span class="qr-meja-table-num text-2xl sm:text-3xl font-black leading-none tracking-tight">${displayTableNumber}</span>
                        </div>
                    ` : `
                        <div class="px-2.5 py-1.5 rounded-xl border text-center shrink-0 flex items-center gap-1" style="background-color:${c.primarySoft}; border-color:${c.primary}; color:${c.primary};">
                            <i class="fa-solid fa-bolt text-xs" style="color:${c.accent};"></i>
                            <span class="text-[8px] font-black uppercase tracking-wider">Self-Order</span>
                        </div>
                    `}
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // TEMA 3: TENT CARD PORTRAIT (3:4 + TOP BAR + QR TENGAH + 3 STEP HORIZONTAL)
    // ------------------------------------------------------------------------
    if (template === 'waroeng_yellow') {
        const footerBg = c.isDarkBg ? _mixHex(c.bg, '#000000', 0.25) : _mixHex(c.bg, '#ffffff', 0.35);
        return `
            <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[430px] max-w-[340px] sm:max-w-[365px] rounded-[26px] shadow-2xl border-4 flex flex-col justify-between overflow-hidden select-none font-['Nunito',sans-serif]"
                style="background-color:${c.bg}; border-color:${c.primary}; color:${c.ink};">
                <div class="qr-meja-card-header px-4 py-2.5 flex items-center justify-between gap-2" style="background-color:${c.primary}; color:${c.onPrimary};">
                    <div class="flex items-center gap-2 min-w-0 flex-1">
                        <div class="w-8 h-8 rounded-xl bg-white p-1 shrink-0 flex items-center justify-center">
                            <img src="${storeLogo}" alt="Logo" class="w-full h-full object-contain" onerror="this.src='./logo-192.png';">
                        </div>
                        <span class="text-[10px] font-black uppercase tracking-wider leading-tight ${cardTextWrap}">${storeTitle}</span>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider shrink-0" style="background-color:${c.accent}; color:${c.onAccent};">
                        ${subHeadline}
                    </span>
                </div>

                <div class="px-4 pt-2.5 text-center">
                    <h3 class="qr-meja-headline font-black text-2xl leading-[1.08] uppercase tracking-tight ${cardTextWrap}" style="color:${c.ink};">${headline}</h3>
                    <p class="text-[9px] font-black mt-1 uppercase tracking-wider leading-snug opacity-85 ${cardTextWrap}" style="color:${c.ink};">
                        ${_qrLocPinSvg(c.ink, 10)}${branchName}
                    </p>
                </div>

                <div class="px-4 py-1.5 flex justify-center">
                    <div class="qr-meja-qr-box bg-white ${isPrintMode ? 'p-1.5 max-w-[225px]' : 'p-2.5 max-w-[198px]'} rounded-2xl shadow-lg border-2 w-full flex flex-col items-center" style="border-color:${c.primary};">
                        <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block">
                        <div class="qr-meja-qr-tag w-full mt-1.5 py-0.5 rounded-lg font-black text-[9px] text-center uppercase tracking-widest" style="background-color:${c.accent}; color:${c.onAccent};">
                            SCAN DI SINI
                        </div>
                    </div>
                </div>

                <div class="px-3.5 py-1.5 grid grid-cols-3 gap-1.5">
                    ${[
                        { num: '1', t: 'SCAN', d: 'Kamera HP' },
                        { num: '2', t: 'BAYAR', d: 'QRIS / Kasir' },
                        { num: '3', t: step3Title, d: step3Desc }
                    ].map(st => `
                        <div class="qr-meja-step-item bg-white/95 border rounded-xl p-1.5 text-center shadow-2xs" style="border-color:${_hexAlpha(c.primary, 0.25)};">
                            <span class="w-5 h-5 rounded-full font-black text-[9px] inline-flex items-center justify-center mb-0.5" style="background-color:${c.primary}; color:${c.onPrimary};">${st.num}</span>
                            <span class="block text-[9px] font-black text-slate-900 uppercase leading-tight ${cardTextWrap}">${st.t}</span>
                            <span class="block text-[8px] font-bold text-slate-600 mt-0.5 leading-snug ${cardTextWrap}">${st.d}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="qr-meja-card-footer px-4 py-2.5 border-t-2 border-dashed flex items-center justify-between gap-2.5"
                    style="background-color:${footerBg}; border-color:${_hexAlpha(c.primary, 0.35)}; color:${_contrastOn(footerBg)};">
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap mb-0.5">
                            <span class="px-1.5 py-0.5 rounded bg-white border font-black text-[8px] text-slate-900" style="border-color:${c.primary};">QRIS</span>
                            <span class="text-[8px] font-black uppercase">Cash &amp; Non-Tunai</span>
                        </div>
                        <p class="text-[8.5px] font-extrabold leading-snug opacity-90 ${cardTextWrap}">${noticeText}</p>
                    </div>
                    ${!isNoTable ? `
                        <div class="qr-meja-table-badge text-center shrink-0 px-3 py-1.5 rounded-xl border-2" style="background-color:${c.primary}; border-color:${c.accent}; color:${c.onPrimary};">
                            <span class="qr-meja-table-label text-[7.5px] font-black uppercase tracking-widest block leading-none opacity-90 mb-0.5">NO. MEJA</span>
                            <span class="qr-meja-table-num text-3xl font-black leading-none tracking-tighter tabular-nums">${displayTableNumber}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // TEMA 4: SPINE TIMELINE (SPINE VERTIKAL KIRI + TIMELINE + QR KANAN)
    // ------------------------------------------------------------------------
    if (template === 'magenta_white') {
        const headerCardBg = c.isDarkBg ? _mixHex(c.bg, '#ffffff', 0.08) : _mixHex(c.primary, '#ffffff', 0.92);
        return `
            <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[370px] max-w-[380px] sm:max-w-[410px] rounded-[28px] shadow-2xl border-2 flex overflow-hidden select-none font-['Nunito',sans-serif]"
                style="background-color:${c.bg}; border-color:${_hexAlpha(c.primary, 0.35)}; color:${c.ink};">
                <div class="w-3 sm:w-3.5 shrink-0" style="background: linear-gradient(180deg, ${c.primary}, ${c.accent});"></div>

                <div class="flex-1 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 min-w-0">
                    <div class="qr-meja-card-header border rounded-2xl p-2.5 flex items-start justify-between gap-2"
                        style="background-color:${headerCardBg}; border-color:${_hexAlpha(c.primary, 0.3)};">
                        <div class="flex items-center gap-2 min-w-0 flex-1">
                            <div class="w-9 h-9 rounded-xl bg-white p-1 shadow-xs border shrink-0 flex items-center justify-center" style="border-color:${_hexAlpha(c.primary, 0.3)};">
                                <img src="${storeLogo}" alt="Logo" class="w-full h-full object-contain" onerror="this.src='./logo-192.png';">
                            </div>
                            <div class="min-w-0 flex-1">
                                <h3 class="qr-meja-headline font-black text-base sm:text-lg leading-[1.08] uppercase tracking-tight ${cardTextWrap}" style="color:${c.primary};">
                                    ${headline}
                                </h3>
                                <p class="text-[8.5px] font-black uppercase tracking-wider mt-0.5 leading-snug opacity-80 flex items-start ${cardTextWrap}" style="color:${c.ink};">
                                    ${_qrLocPinSvg(c.primary, 10)}<span>${branchName}</span>
                                </p>
                            </div>
                        </div>
                        <span class="px-2 py-1 rounded-lg font-black text-[8.5px] uppercase tracking-wider shrink-0 shadow-xs"
                            style="background-color:${c.accent}; color:${c.onAccent};">
                            ${subHeadline}
                        </span>
                    </div>

                    <div class="qr-meja-body-grid grid grid-cols-12 gap-2.5 items-center flex-1">
                        <div class="col-span-5 flex flex-col justify-center gap-2.5 relative pl-1">
                            <div class="absolute left-[15px] top-3 bottom-3 w-0.5" style="background-color:${_hexAlpha(c.primary, 0.3)};"></div>
                            ${[
                                { num: '1', bg: c.primary, fg: c.onPrimary, t: 'SCAN', d: 'Kamera HP' },
                                { num: '2', bg: c.accent, fg: c.onAccent, t: 'BAYAR', d: 'QRIS / Kasir' },
                                { num: '3', bg: c.ink, fg: _contrastOn(c.ink), t: step3Title, d: step3Desc }
                            ].map(st => `
                                <div class="qr-meja-step-item relative z-10 flex items-center gap-2">
                                    <span class="w-6 h-6 rounded-full font-black text-[10px] flex items-center justify-center shrink-0 ring-2 ring-white shadow-xs"
                                        style="background-color:${st.bg}; color:${st.fg};">${st.num}</span>
                                    <div class="min-w-0 leading-tight flex-1">
                                        <span class="font-black text-[9.5px] uppercase block ${cardTextWrap}" style="color:${c.ink};">${st.t}</span>
                                        <span class="text-[8px] font-bold opacity-75 block leading-snug ${cardTextWrap}" style="color:${c.ink};">${st.d}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>

                        <div class="col-span-7 flex flex-col items-center">
                            <div class="qr-meja-qr-box bg-white ${isPrintMode ? 'p-1.5' : 'p-2'} rounded-2xl shadow-lg border-2 w-full flex flex-col items-center" style="border-color:${_hexAlpha(c.primary, 0.45)};">
                                <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block rounded-lg">
                                <div class="qr-meja-qr-tag w-full mt-1.5 py-0.5 px-1.5 rounded-md font-black text-[8px] text-center uppercase tracking-wide leading-tight ${cardTextWrap}"
                                    style="background: linear-gradient(90deg, ${c.primary}, ${c.accent}); color:${c.onPrimary};">
                                    ${storeTitle}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="qr-meja-card-footer border-t-2 border-dotted pt-2 flex items-center justify-between gap-2.5" style="border-color:${_hexAlpha(c.primary, 0.35)};">
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-1.5 flex-wrap mb-0.5">
                                <span class="px-1.5 py-0.5 rounded border font-black text-[8px]" style="background-color:${headerCardBg}; border-color:${c.primary}; color:${c.primary};">QRIS</span>
                                <span class="text-[8px] font-extrabold uppercase tracking-wider opacity-80" style="color:${c.ink};">Scan &amp; Pesan</span>
                            </div>
                            <p class="text-[8.5px] font-bold leading-snug opacity-90 ${cardTextWrap}" style="color:${c.ink};">${noticeText}</p>
                        </div>
                        ${!isNoTable ? `
                            <div class="qr-meja-table-badge px-3 py-1.5 rounded-xl border-2 text-center shrink-0 min-w-[78px]" style="background-color:${headerCardBg}; border-color:${c.primary};">
                                <span class="qr-meja-table-label text-[7.5px] font-black uppercase tracking-widest block mb-0.5" style="color:${c.primary};">NO. MEJA</span>
                                <span class="qr-meja-table-num text-2xl sm:text-3xl font-black leading-none tracking-tighter tabular-nums" style="color:${c.ink};">${displayTableNumber}</span>
                            </div>
                        ` : `
                            <div class="px-2.5 py-1.5 rounded-xl text-center shrink-0 flex items-center gap-1" style="background-color:${c.primary}; color:${c.onPrimary};">
                                <i class="fa-solid fa-qrcode text-[10px]"></i>
                                <span class="text-[8px] font-black uppercase tracking-wider">Counter</span>
                            </div>
                        `}
                    </div>
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // TEMA 5: CAFE ARCH (KUBAH LENGKUNG MODERN + KAPSUL MEJA)
    // ------------------------------------------------------------------------
    if (template === 'emerald_arch') {
        return `
            <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[430px] max-w-[340px] sm:max-w-[365px] rounded-[32px] shadow-2xl border-4 flex flex-col justify-between gap-2.5 overflow-hidden select-none font-['Nunito',sans-serif] p-3"
                style="background-color:${c.bg}; border-color:${c.primary}; color:${c.ink};">
                <div class="qr-meja-card-header rounded-t-[22px] rounded-b-xl p-3 text-center shadow-sm relative" style="background-color:${c.primary}; color:${c.onPrimary};">
                    <div class="flex items-center justify-center gap-2 mb-1">
                        <div class="w-7 h-7 rounded-full bg-white p-0.5 shrink-0 flex items-center justify-center shadow-xs">
                            <img src="${storeLogo}" alt="Logo" class="w-full h-full object-contain rounded-full" onerror="this.src='./logo-192.png';">
                        </div>
                        <span class="text-[10px] font-black uppercase tracking-widest leading-tight ${cardTextWrap}">${storeTitle}</span>
                    </div>
                    <h3 class="qr-meja-headline font-black text-xl leading-[1.08] uppercase tracking-tight ${cardTextWrap}">${headline}</h3>
                    <span class="inline-block mt-1.5 px-3 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider leading-snug max-w-full ${cardTextWrap}" style="background-color:${c.accent}; color:${c.onAccent};">
                        ${subHeadline} &bull; ${_qrLocPinSvg(c.onAccent, 9)}${branchName}
                    </span>
                </div>

                <div class="flex-1 flex flex-col items-center justify-center py-1">
                    <div class="qr-meja-qr-box bg-white ${isPrintMode ? 'p-2 max-w-[225px]' : 'p-3 max-w-[205px]'} rounded-t-[68px] rounded-b-2xl shadow-lg border-2 w-full flex flex-col items-center" style="border-color:${c.accent};">
                        <span class="qr-meja-qr-tag text-[8px] font-black uppercase tracking-widest mb-1.5" style="color:${c.primary};">MENU SELF-ORDER</span>
                        <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block rounded-lg">
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-1.5">
                    ${[
                        { num: '1', t: 'SCAN' },
                        { num: '2', t: 'BAYAR' },
                        { num: '3', t: step3Title }
                    ].map(st => `
                        <div class="qr-meja-step-item rounded-full py-1.5 px-2 flex items-center justify-center gap-1 shadow-2xs" style="background-color:${c.primary}; color:${c.onPrimary};">
                            <span class="w-4 h-4 rounded-full text-[8px] font-black flex items-center justify-center shrink-0" style="background-color:${c.accent}; color:${c.onAccent};">${st.num}</span>
                            <span class="text-[8.5px] font-black uppercase leading-tight ${cardTextWrap}">${st.t}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="qr-meja-card-footer rounded-2xl p-2.5 flex items-center justify-between gap-2.5 border" style="background-color:${c.isDarkBg ? _mixHex(c.bg, '#ffffff', 0.08) : '#ffffff'}; border-color:${_hexAlpha(c.primary, 0.25)}; color:${c.isDarkBg ? '#f8fafc' : c.ink};">
                    <div class="flex-1 min-w-0">
                        <span class="inline-block px-1.5 py-0.5 rounded text-[7.5px] font-black uppercase mb-0.5" style="background-color:${c.accent}; color:${c.onAccent};">QRIS &amp; TUNAI</span>
                        <p class="text-[8.5px] font-bold leading-snug opacity-90 ${cardTextWrap}">${noticeText}</p>
                    </div>
                    ${!isNoTable ? `
                        <div class="qr-meja-table-badge px-3 py-1.5 rounded-2xl text-center shrink-0 shadow-sm min-w-[74px]" style="background-color:${c.primary}; color:${c.onPrimary};">
                            <span class="qr-meja-table-label text-[7.5px] font-black uppercase tracking-widest block opacity-90 mb-0.5">MEJA</span>
                            <span class="qr-meja-table-num text-2xl font-black leading-none tabular-nums">${displayTableNumber}</span>
                        </div>
                    ` : `
                        <div class="px-2.5 py-1.5 rounded-xl text-center shrink-0 font-black text-[8px] uppercase" style="background-color:${c.primary}; color:${c.onPrimary};">COUNTER</div>
                    `}
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // TEMA 6: DARK NEON (BISTRO MODERN BERAKSEN MENYALA)
    // ------------------------------------------------------------------------
    if (template === 'neon_dark') {
        const panelBg = _mixHex(c.bg, '#ffffff', c.isDarkBg ? 0.08 : 0.06);
        return `
            <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[370px] max-w-[380px] sm:max-w-[410px] rounded-[28px] p-4 shadow-2xl border-4 flex flex-col justify-between gap-2.5 overflow-hidden select-none font-['Nunito',sans-serif]"
                style="background-color:${c.bg}; border-color:${c.primary}; color:${c.ink}; box-shadow: 0 0 28px ${_hexAlpha(c.primary, 0.35)};">
                <div class="qr-meja-card-header flex items-start justify-between gap-2.5 pb-2.5 border-b" style="border-color:${_hexAlpha(c.primary, 0.35)};">
                    <div class="flex items-start gap-2.5 min-w-0 flex-1">
                        <div class="w-10 h-10 rounded-xl bg-white p-1 shrink-0 shadow-md flex items-center justify-center border-2 mt-0.5" style="border-color:${c.primary};">
                            <img src="${storeLogo}" alt="Logo" class="w-full h-full object-contain" onerror="this.src='./logo-192.png';">
                        </div>
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2 flex-wrap">
                                <h3 class="qr-meja-headline font-black text-base sm:text-lg leading-[1.08] uppercase tracking-tight ${cardTextWrap}" style="color:${c.primary};">${headline}</h3>
                                <span class="px-2 py-0.5 rounded-md font-black text-[8px] uppercase tracking-wider shrink-0 shadow-sm" style="background-color:${c.accent}; color:${c.onAccent};">
                                    ${subHeadline}
                                </span>
                            </div>
                            <p class="text-[8.5px] font-bold uppercase tracking-wider mt-1 leading-snug opacity-85 flex items-start ${cardTextWrap}" style="color:${c.ink};">${_qrLocPinSvg(c.primary, 10)}<span>${branchName}</span></p>
                        </div>
                    </div>
                </div>

                <div class="qr-meja-body-grid grid grid-cols-12 gap-3 items-center flex-1">
                    <div class="${isPrintMode ? 'col-span-6' : 'col-span-6'} flex flex-col items-center">
                        <div class="qr-meja-qr-box bg-white ${isPrintMode ? 'p-1.5' : 'p-2'} rounded-2xl w-full flex flex-col items-center border-2 shadow-lg" style="border-color:${c.primary}; box-shadow: 0 0 18px ${_hexAlpha(c.primary, 0.35)};">
                            <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block rounded-md">
                            <span class="qr-meja-qr-tag mt-1.5 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wide w-full text-center leading-tight ${cardTextWrap}" style="background-color:${c.primary}; color:${c.onPrimary};">
                                ${storeTitle}
                            </span>
                        </div>
                    </div>

                    <div class="${isPrintMode ? 'col-span-6' : 'col-span-6'} flex flex-col justify-center gap-2">
                        ${[
                            { num: '01', t: 'SCAN QR', d: 'Buka Kamera HP' },
                            { num: '02', t: 'PILIH & BAYAR', d: 'QRIS / Tunai' },
                            { num: '03', t: step3Title, d: step3Desc }
                        ].map(st => `
                            <div class="qr-meja-step-item p-2 rounded-xl border flex items-center gap-2" style="background-color:${panelBg}; border-color:${_hexAlpha(c.primary, 0.4)};">
                                <span class="w-5 h-5 rounded-lg font-black text-[9px] flex items-center justify-center shrink-0" style="background-color:${c.accent}; color:${c.onAccent};">${st.num}</span>
                                <div class="min-w-0 leading-tight flex-1">
                                    <span class="font-black text-[9px] uppercase block ${cardTextWrap}" style="color:${c.ink};">${st.t}</span>
                                    <span class="text-[8px] opacity-85 block leading-snug ${cardTextWrap}" style="color:${c.ink};">${st.d}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="qr-meja-card-footer pt-2.5 border-t flex items-center justify-between gap-2.5" style="border-color:${_hexAlpha(c.primary, 0.35)};">
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap mb-0.5">
                            <span class="px-1.5 py-0.5 rounded text-[8px] font-black" style="background-color:${c.primary}; color:${c.onPrimary};">QRIS</span>
                            <span class="text-[8px] font-black uppercase tracking-wider opacity-85" style="color:${c.ink};">INSTANT ORDER</span>
                        </div>
                        <p class="text-[8.5px] font-bold leading-snug opacity-90 ${cardTextWrap}" style="color:${c.ink};">${noticeText}</p>
                    </div>
                    ${!isNoTable ? `
                        <div class="qr-meja-table-badge px-3 py-1.5 rounded-xl border-2 text-center shrink-0 min-w-[78px]" style="border-color:${c.accent}; background-color:${panelBg};">
                            <span class="qr-meja-table-label text-[7.5px] font-black uppercase tracking-widest block mb-0.5" style="color:${c.accent};">MEJA</span>
                            <span class="qr-meja-table-num text-2xl sm:text-3xl font-black leading-none tabular-nums" style="color:${c.ink};">${displayTableNumber}</span>
                        </div>
                    ` : `
                        <div class="px-2.5 py-1.5 rounded-xl font-black text-[8px] uppercase shrink-0" style="background-color:${c.accent}; color:${c.onAccent};">EXPRESS</div>
                    `}
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // TEMA 7: RETRO TICKET (POSTER DOUBLE-BORDER KLASIK + NOMOR MEJA TIKET)
    // ------------------------------------------------------------------------
    if (template === 'retro_badge') {
        return `
            <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[430px] max-w-[340px] sm:max-w-[365px] rounded-[24px] p-2.5 shadow-2xl border-4 flex flex-col justify-between overflow-hidden select-none font-['Nunito',sans-serif]"
                style="background-color:${c.bg}; border-color:${c.primary}; color:${c.ink};">
                <div class="w-full h-full border-2 border-dashed rounded-[18px] p-3 flex flex-col justify-between gap-2" style="border-color:${c.primary};">
                    <div class="qr-meja-card-header text-center border-b-2 pb-2" style="border-color:${_hexAlpha(c.primary, 0.35)};">
                        <div class="flex items-center justify-center gap-1.5 mb-1">
                            <img src="${storeLogo}" alt="Logo" class="w-6 h-6 rounded-md bg-white p-0.5 object-contain border shrink-0" style="border-color:${c.primary};" onerror="this.src='./logo-192.png';">
                            <span class="text-[9.5px] font-black uppercase tracking-widest leading-tight ${cardTextWrap}" style="color:${c.primary};">${storeTitle}</span>
                        </div>
                        <h3 class="qr-meja-headline font-black text-xl leading-[1.08] uppercase tracking-tight ${cardTextWrap}" style="color:${c.ink};">${headline}</h3>
                        <div class="mt-1.5 inline-block px-2.5 py-0.5 rounded-md text-[8px] font-black uppercase leading-snug max-w-full ${cardTextWrap}" style="background-color:${c.accent}; color:${c.onAccent};">
                            ${subHeadline} &bull; ${_qrLocPinSvg(c.onAccent, 9)}${branchName}
                        </div>
                    </div>

                    <div class="py-1 flex justify-center">
                        <div class="qr-meja-qr-box bg-white ${isPrintMode ? 'p-1.5 max-w-[225px]' : 'p-2 max-w-[192px]'} rounded-2xl shadow-md border-2 w-full flex flex-col items-center" style="border-color:${c.primary};">
                            <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block">
                        </div>
                    </div>

                    <div class="grid grid-cols-3 gap-1 text-center py-1.5 px-2 rounded-xl" style="background-color:${c.primary}; color:${c.onPrimary};">
                        <div>
                            <span class="block text-[9px] font-black leading-tight">1. SCAN</span>
                            <span class="block text-[7.5px] opacity-90">Kamera HP</span>
                        </div>
                        <div class="border-x border-white/25 px-1">
                            <span class="block text-[9px] font-black leading-tight">2. BAYAR</span>
                            <span class="block text-[7.5px] opacity-90">QRIS / Kasir</span>
                        </div>
                        <div>
                            <span class="block text-[9px] font-black leading-tight">3. ${step3Title}</span>
                            <span class="block text-[7.5px] opacity-90">${step3Desc}</span>
                        </div>
                    </div>

                    <div class="qr-meja-card-footer pt-2 border-t-2 border-dashed flex items-center justify-between gap-2.5" style="border-color:${_hexAlpha(c.primary, 0.4)};">
                        <p class="text-[8.5px] font-extrabold leading-snug flex-1 ${cardTextWrap}" style="color:${c.ink};">${noticeText}</p>
                        ${!isNoTable ? `
                            <div class="qr-meja-table-badge px-3 py-1.5 rounded-xl border-2 text-center shrink-0 min-w-[74px]" style="background-color:${c.accent}; border-color:${c.ink}; color:${c.onAccent};">
                                <span class="qr-meja-table-label text-[7.5px] font-black uppercase block leading-none mb-0.5">MEJA</span>
                                <span class="qr-meja-table-num text-2xl font-black leading-none tabular-nums">${displayTableNumber}</span>
                            </div>
                        ` : `
                            <div class="px-2.5 py-1.5 rounded-xl text-[8px] font-black uppercase shrink-0" style="background-color:${c.accent}; color:${c.onAccent};">KASIR</div>
                        `}
                    </div>
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // TEMA 8: SPLIT DUAL-PANEL (LANDSCAPE 4:3 — KIRI IDENTITAS + KANAN QR)
    // ------------------------------------------------------------------------
    if (template === 'split_dual') {
        return `
            <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[290px] max-w-[420px] sm:max-w-[450px] rounded-[26px] shadow-2xl border-2 flex overflow-hidden select-none font-['Nunito',sans-serif]"
                style="background-color:${c.bg}; border-color:${c.primary}; color:${c.ink};">
                <div class="${isPrintMode ? 'w-[44%] p-3' : 'w-[46%] p-4'} flex flex-col justify-between gap-3 shrink-0" style="background-color:${c.primary}; color:${c.onPrimary};">
                    <div>
                        <div class="flex items-center gap-2 mb-2">
                            <div class="w-8 h-8 rounded-xl bg-white p-1 shrink-0 shadow-sm flex items-center justify-center">
                                <img src="${storeLogo}" alt="Logo" class="w-full h-full object-contain" onerror="this.src='./logo-192.png';">
                            </div>
                            <span class="text-[9.5px] font-black uppercase tracking-wider leading-tight ${cardTextWrap}">${storeTitle}</span>
                        </div>
                        <span class="inline-block px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider mb-1.5" style="background-color:${c.accent}; color:${c.onAccent};">
                            ${subHeadline}
                        </span>
                        <h3 class="qr-meja-headline font-black text-lg sm:text-xl leading-[1.08] uppercase tracking-tight ${cardTextWrap}">${headline}</h3>
                        <p class="text-[8.5px] font-bold opacity-90 mt-1.5 leading-snug flex items-start ${cardTextWrap}">${_qrLocPinSvg(c.onPrimary, 10)}<span>${branchName}</span></p>
                    </div>

                    ${!isNoTable ? `
                        <div class="qr-meja-table-badge rounded-2xl p-2.5 text-center border-2 border-white/40" style="background-color:${c.accent}; color:${c.onAccent};">
                            <span class="qr-meja-table-label text-[7.5px] font-black uppercase tracking-widest block opacity-95 mb-0.5">NOMOR MEJA</span>
                            <span class="qr-meja-table-num text-3xl sm:text-4xl font-black leading-none tracking-tighter tabular-nums">${displayTableNumber}</span>
                        </div>
                    ` : `
                        <div class="rounded-xl p-2 text-center font-black text-[9px] uppercase tracking-wider" style="background-color:${c.accent}; color:${c.onAccent};">
                            <i class="fa-solid fa-store mr-1"></i> COUNTER ORDER
                        </div>
                    `}
                </div>

                <div class="flex-1 p-3.5 flex flex-col justify-between items-center gap-2 min-w-0">
                    <div class="qr-meja-qr-box bg-white ${isPrintMode ? 'p-1.5 max-w-full' : 'p-2 max-w-[172px]'} rounded-2xl shadow-md border-2 w-full flex flex-col items-center" style="border-color:${_hexAlpha(c.primary, 0.35)};">
                        <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block">
                    </div>

                    <div class="w-full">
                        <div class="flex items-center justify-center flex-wrap gap-x-1.5 gap-y-0.5 text-[8px] font-black uppercase px-2 py-1.5 rounded-lg text-center" style="background-color:${_hexAlpha(c.primary, 0.08)}; color:${c.ink};">
                            <span>1. Scan</span><span>&bull;</span><span>2. Bayar</span><span>&bull;</span><span>3. ${step3Title}</span>
                        </div>
                    </div>

                    <div class="w-full flex items-start gap-1.5 border-t pt-2" style="border-color:${_hexAlpha(c.primary, 0.2)};">
                        <span class="px-1.5 py-0.5 rounded font-black text-[7.5px] shrink-0 mt-0.5" style="background-color:${c.primary}; color:${c.onPrimary};">QRIS</span>
                        <p class="text-[8px] font-bold leading-snug ${cardTextWrap}" style="color:${c.ink};">${noticeText}</p>
                    </div>
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // TEMA 1 (DEFAULT): CLASSIC ACRYLIC (MODERN ARCHITECTURAL STAND)
    // ------------------------------------------------------------------------
    return `
        <div class="qr-standee-acrylic-card ${isPrintMode ? 'qr-card-print-mode' : ''} relative w-full min-h-[370px] max-w-[380px] sm:max-w-[410px] rounded-[28px] p-4 sm:p-5 shadow-2xl border-[3px] flex flex-col justify-between gap-2.5 overflow-hidden select-none font-['Nunito',sans-serif]"
            style="background: linear-gradient(145deg, ${c.bgLight}, ${c.bg}, ${c.bgDark}); border-color:${c.accent}; color:${c.ink};">
            <div class="absolute -top-10 -right-10 w-32 h-32 bg-white/15 rounded-full blur-2xl pointer-events-none"></div>

            <div class="qr-meja-card-header relative z-10 flex items-start justify-between gap-2.5 border-b pb-2.5" style="border-color:${_hexAlpha(c.ink, 0.14)};">
                <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <h3 class="qr-meja-headline font-black text-lg sm:text-xl leading-[1.08] uppercase tracking-tight ${cardTextWrap}" style="color:${c.onBg};">
                            ${headline}
                        </h3>
                        <span class="px-2 py-0.5 rounded-md font-black text-[9px] sm:text-[9.5px] tracking-wider uppercase shadow-2xs shrink-0"
                            style="background-color:${c.primary}; color:${c.accent};">
                            ${subHeadline}
                        </span>
                    </div>
                    <div class="flex items-start gap-1 mt-1 text-[8.5px] font-black uppercase tracking-wider leading-snug opacity-85" style="color:${c.ink};">
                        ${_qrLocPinSvg(c.primary, 11)}
                        <span class="${cardTextWrap}">${branchName}</span>
                    </div>
                </div>

                <div class="qr-meja-logo-box w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white p-1.5 shadow-sm border flex items-center justify-center shrink-0" style="border-color:${c.accent};">
                    <img src="${storeLogo}" alt="Mainstay Logo" class="w-full h-full object-contain" onerror="this.src='./logo-192.png';">
                </div>
            </div>

            <div class="qr-meja-body-grid relative z-10 grid grid-cols-12 gap-3 items-center flex-1 min-h-0">
                <div class="col-span-6 flex flex-col items-center min-w-0">
                    <div class="qr-meja-qr-box bg-white ${isPrintMode ? 'p-1.5' : 'p-2.5'} rounded-2xl shadow-md border w-full flex flex-col items-center" style="border-color:${_hexAlpha(c.primary, 0.2)};">
                        <img src="${qrDataUrl}" alt="QR Order" class="qr-meja-qr-img w-full aspect-square object-contain block rounded-md">
                        <div class="qr-meja-qr-tag w-full mt-1.5 py-0.5 px-1.5 rounded-md font-black text-[7.5px] text-center uppercase tracking-wide leading-tight ${cardTextWrap}"
                            style="background-color:${c.primary}; color:${c.accent};">
                            SCAN UNTUK MENU
                        </div>
                    </div>
                </div>

                <div class="col-span-6 flex flex-col justify-center gap-2 min-w-0">
                    ${[
                        { num: '1', t: 'SCAN', d: 'Kamera HP / QR' },
                        { num: '2', t: 'BAYAR', d: 'QRIS / Kasir' },
                        { num: '3', t: step3Title, d: step3Desc }
                    ].map(st => `
                        <div class="qr-meja-step-item p-2 rounded-xl flex items-center gap-2 shadow-2xs border min-w-0" style="background-color:${c.primary}; color:${c.onPrimary}; border-color:${_hexAlpha('#ffffff', 0.14)};">
                            <span class="w-5 h-5 rounded-lg font-black text-[9.5px] flex items-center justify-center shrink-0 tabular-nums" style="background-color:${c.accent}; color:${c.onAccent};">${st.num}</span>
                            <div class="min-w-0 leading-tight flex-1">
                                <span class="font-black text-[9px] uppercase tracking-wider block ${cardTextWrap}">${st.t}</span>
                                <span class="text-[8px] opacity-90 block leading-snug ${cardTextWrap}">${st.d}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="qr-meja-card-footer relative z-10 flex items-center justify-between gap-2.5 pt-2.5 border-t" style="border-color:${_hexAlpha(c.ink, 0.14)};">
                <div class="flex-1 min-w-0 pr-1">
                    <div class="flex items-center gap-1.5 flex-wrap mb-0.5">
                        <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white text-slate-900 border border-slate-300 font-black text-[8px] shadow-2xs shrink-0">QRIS</span>
                        <span class="text-[8px] font-black uppercase tracking-wider" style="color:${c.ink};">Pembayaran</span>
                    </div>
                    <p class="text-[8.5px] font-extrabold leading-snug opacity-90 ${cardTextWrap}" style="color:${c.ink};">${noticeText}</p>
                </div>

                ${!isNoTable ? `
                    <div class="qr-meja-table-badge px-3.5 py-1.5 rounded-2xl flex flex-col items-center justify-center shadow-sm shrink-0 text-center border-2 min-w-[82px] tabular-nums"
                        style="background-color:${c.primary}; color:${c.accent}; border-color:${_hexAlpha(c.accent, 0.75)};">
                        <span class="qr-meja-table-label text-[7.5px] font-black uppercase tracking-widest opacity-90 leading-none mb-0.5" style="color:${c.onPrimary};">NO. MEJA</span>
                        <span class="qr-meja-table-num font-black leading-none text-2xl sm:text-3xl tracking-tight">${displayTableNumber}</span>
                    </div>
                ` : `
                    <div class="px-2.5 py-1.5 rounded-xl border text-center shrink-0 flex items-center gap-1 shadow-xs whitespace-nowrap"
                        style="background-color:${c.primary}; color:${c.accent}; border-color:${_hexAlpha(c.accent, 0.5)};">
                        <i class="fa-solid fa-store text-[10px]"></i>
                        <span class="text-[8px] font-black uppercase tracking-wider">Counter</span>
                    </div>
                `}
            </div>
        </div>
    `;
};

// ============================================================================
// UPDATE PREVIEW CARD LIVE
// ============================================================================
window.updateQrMejaPreview = async () => {
    const wrapper = document.getElementById('qr-meja-preview-wrapper');
    if (!wrapper) return;

    const tableNo = window.qrMejaState.nomorMeja || '01';
    const targetUrl = window.getQrMejaTargetUrl(tableNo);
    const template = window.qrMejaState.template || 'mainstay_gold';

    try {
        let qrDataUrl = '';
        if (window.QRCode && typeof window.QRCode.toDataURL === 'function') {
            qrDataUrl = await window.QRCode.toDataURL(targetUrl, {
                width: 700,
                margin: 2,
                errorCorrectionLevel: 'H',
                color: { dark: '#000000', light: '#ffffff' }
            });
        } else {
            qrDataUrl = `https://api.qrserver.com/v1/create-qr-code/?size=450x450&data=${encodeURIComponent(targetUrl)}`;
        }

        window._latestActiveQrMejaDataUrl = qrDataUrl;
        wrapper.innerHTML = window.buildQrMejaCardHtml(template, tableNo, qrDataUrl);
    } catch (err) {
        console.error("Gagal generate preview QR meja:", err);
        wrapper.innerHTML = `
            <div class="p-6 bg-rose-50 text-rose-700 rounded-2xl border border-rose-200 text-center text-xs font-bold">
                <i class="fa-solid fa-triangle-exclamation text-rose-500 text-lg mb-1 block"></i>
                Gagal memuat QR Code. Silakan coba kembali.
            </div>
        `;
    }
};

window._generateQrDataUrlSync = (url, pxSize = 560) => {
    try {
        if (window.QRCode && typeof window.QRCode.create === 'function') {
            const qr = window.QRCode.create(url, { errorCorrectionLevel: 'H' });
            const modules = qr.modules;
            const size = modules.size;
            const margin = 1;
            const total = size + margin * 2;
            const scale = Math.max(5, Math.floor(pxSize / total));
            const canvas = document.createElement('canvas');
            canvas.width = total * scale;
            canvas.height = total * scale;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#000000';
            for (let r = 0; r < size; r++) {
                for (let c = 0; c < size; c++) {
                    if (modules.get(r, c)) {
                        ctx.fillRect((c + margin) * scale, (r + margin) * scale, scale, scale);
                    }
                }
            }
            return canvas.toDataURL('image/png');
        }
    } catch (e) {
        console.warn('Sync QR render fallback:', e);
    }
    return `https://api.qrserver.com/v1/create-qr-code/?size=${pxSize}x${pxSize}&data=${encodeURIComponent(url)}`;
};

window._cetakHtmlViaIframeQr = (title, bodyHtml) => {
    if (typeof window.eksekusiPrintA4Universal === 'function') {
        window.eksekusiPrintA4Universal({
            title: title || 'Stiker QR Meja Mainstay',
            htmlContent: bodyHtml
        });
        return;
    }

    const printSheet = document.getElementById('qr-meja-print-sheet');
    if (!printSheet) return;

    window._isPrintingNow = true;
    window._lastFocusSyncAt = Date.now();
    document.title = title || 'Stiker QR Meja Mainstay';

    printSheet.innerHTML = bodyHtml;
    document.body.classList.remove('is-printing-thermal');
    document.body.classList.add('is-printing-a4');

    let isCleaned = false;
    const onTouchOrPointerReturn = () => setTimeout(cleanup, 400);
    const cleanup = () => {
        if (isCleaned) return;
        isCleaned = true;
        document.body.classList.remove('is-printing-a4');
        window.removeEventListener('afterprint', cleanup);
        document.removeEventListener('touchstart', onTouchOrPointerReturn);
        document.removeEventListener('pointerdown', onTouchOrPointerReturn);
        setTimeout(() => {
            window._isPrintingNow = false;
            window._lastFocusSyncAt = Date.now();
        }, 1200);
    };

    window.addEventListener('afterprint', cleanup);
    setTimeout(() => {
        if (!isCleaned) {
            document.addEventListener('touchstart', onTouchOrPointerReturn, { once: true, passive: true });
            document.addEventListener('pointerdown', onTouchOrPointerReturn, { once: true, passive: true });
        }
    }, 600);

    try { window.print(); } catch (e) {}
    setTimeout(cleanup, 15000);
};

window.cetakStandeeQrMeja = () => {
    const tableNo = window.qrMejaState.nomorMeja || '01';
    const targetUrl = window.getQrMejaTargetUrl(tableNo);
    const template = window.qrMejaState.template || 'mainstay_gold';
    const qrDataUrl = window._latestActiveQrMejaDataUrl || window._generateQrDataUrlSync(targetUrl, 600);

    const bodyHtml = `
        <div class="qr-single-a4-sheet" style="width: 436px; max-width: 100%; margin: 0 auto; padding: 16px; display: flex; align-items: center; justify-content: center; background: #ffffff; box-sizing: border-box;">
            <div style="width: 404px; max-width: 100%; display: flex; justify-content: center;">
                ${window.buildQrMejaCardHtml(template, tableNo, qrDataUrl, true)}
            </div>
        </div>
    `;
    window._cetakHtmlViaIframeQr(`Stiker_Meja_${tableNo}`, bodyHtml);
};

window.toggleQrBatchCustomMode = () => {
    const mode = document.getElementById('qr-batch-mode')?.value || 'range';
    const fromWrap = document.getElementById('qr-batch-from-wrap');
    const toLabel = document.getElementById('qr-batch-to-label');
    const toInput = document.getElementById('qr-batch-to');
    if (mode === 'tanpa_meja') {
        if (fromWrap) fromWrap.classList.add('opacity-40', 'pointer-events-none');
        if (toLabel) toLabel.innerText = 'Jumlah Stiker';
        if (toInput && Number(toInput.value) > 18) toInput.value = '6';
    } else {
        if (fromWrap) fromWrap.classList.remove('opacity-40', 'pointer-events-none');
        if (toLabel) toLabel.innerText = 'Sampai Meja';
    }
};

window.cetakBatchQrMejaCustom = () => {
    const mode = document.getElementById('qr-batch-mode')?.value || 'range';
    const fromVal = Math.max(1, Math.min(99, parseInt(document.getElementById('qr-batch-from')?.value || '1', 10) || 1));
    const toRaw = Math.max(1, Math.min(99, parseInt(document.getElementById('qr-batch-to')?.value || '6', 10) || 6));
    const rawCols = parseInt(document.getElementById('qr-batch-cols')?.value || window.qrMejaState.batchCols || '2', 10);
    const cols = (rawCols === 2 || rawCols === 3 || rawCols === 4) ? rawCols : 2;
    const cutlines = document.getElementById('qr-batch-cutlines') ? document.getElementById('qr-batch-cutlines').checked : true;

    if (typeof window.setQrBatchGridCols === 'function') {
        window.setQrBatchGridCols(cols);
    }

    if (mode === 'tanpa_meja') {
        const count = Math.max(1, Math.min(18, toRaw));
        window.cetakBatchQrMeja('tanpa_meja', count, { cols, cutlines });
        return;
    }

    const start = Math.min(fromVal, toRaw);
    const end = Math.min(start + 23, Math.max(fromVal, toRaw)); // Maks 24 stiker per batch agar tetap responsif
    window.cetakBatchQrMeja(start, end, { cols, cutlines });
};

window.cetakBatchQrMeja = (fromNum, toNum, options = {}) => {
    const template = window.qrMejaState.template || 'mainstay_gold';
    const isNoTableBatch = fromNum === 'tanpa_meja';
    const startNum = isNoTableBatch ? 1 : Math.max(1, Number(fromNum) || 1);
    const endNum = isNoTableBatch ? Math.max(1, Math.min(18, Number(toNum) || 4)) : Math.max(startNum, Number(toNum) || startNum);
    const totalItems = isNoTableBatch ? endNum : (endNum - startNum + 1);

    const optCols = Number(options.cols);
    const fallbackCols = Number(window.qrMejaState.batchCols) || (totalItems > 6 ? 3 : 2);
    const cols = (optCols === 2 || optCols === 3 || optCols === 4)
        ? optCols
        : ((fallbackCols === 2 || fallbackCols === 3 || fallbackCols === 4) ? fallbackCols : 2);

    window._activeQrBatchArgs = { fromNum, toNum, options: { ...options, cols } };
    if (typeof window.setQrBatchGridCols === 'function') {
        window.setQrBatchGridCols(cols, false);
    }

    const showCutlines = options.cutlines !== false;
    const perPage = cols === 4 ? 16 : (cols === 3 ? 9 : (totalItems <= 4 ? 4 : 6));
    const cardMaxWidth = cols === 4 ? '44mm' : (cols === 3 ? '60mm' : '90mm');
    const cellPad = cols === 4 ? '4px' : (cols === 3 ? '5px' : '7px');
    const gridGapPx = cols === 4 ? '8px' : (cols === 3 ? '10px' : '14px');
    const gridGapMm = cols === 4 ? '2.5mm' : (cols === 3 ? '3.2mm' : '4.2mm');
    const tableFontPt = cols === 4 ? '14pt' : (cols === 3 ? '20pt' : '26pt');
    const cardPad = cols === 4 ? '6px' : (cols === 3 ? '8px' : '10px');
    const headerPad = cols === 4 ? '3px 4px' : (cols === 3 ? '4px 5px' : '6px 8px');
    const headlinePt = cols === 4 ? '8pt' : (cols === 3 ? '10pt' : '13pt');
    const logoBoxSz = cols === 4 ? '22px' : (cols === 3 ? '28px' : '36px');
    const bodyGap = cols === 4 ? '4px' : (cols === 3 ? '6px' : '9px');
    const bodyPad = cols === 4 ? '2px 2px' : (cols === 3 ? '3px 3px' : '5px 7px');
    const qrBoxPad = cols === 4 ? '2px' : (cols === 3 ? '3px' : '4px');
    const qrTagPt = cols === 4 ? '5.6pt' : (cols === 3 ? '6.4pt' : '7.5pt');
    const stepPad = cols === 4 ? '2.5px 4px' : (cols === 3 ? '3px 5px' : '4.5px 7px');
    const stepGap = cols === 4 ? '3px' : (cols === 3 ? '4px' : '6px');
    const stepIconSz = cols === 4 ? '12px' : (cols === 3 ? '14px' : '17px');
    const stepIconPt = cols === 4 ? '6pt' : (cols === 3 ? '7pt' : '8pt');
    const badgePad = cols === 4 ? '3px 6px' : (cols === 3 ? '4px 8px' : '5px 12px');
    const badgeMinW = cols === 4 ? '44px' : (cols === 3 ? '56px' : '76px');
    const badgeLabelPt = cols === 4 ? '5.8pt' : (cols === 3 ? '6.5pt' : '7.5pt');

    const cells = [];
    if (isNoTableBatch) {
        const url = window.getQrMejaTargetUrl('Tanpa Meja');
        const qrUrl = window._generateQrDataUrlSync(url, 560);
        for (let i = 0; i < totalItems; i++) {
            cells.push(`
                <div class="qr-batch-a4-cell" style="${showCutlines ? 'border: 1.25px dashed #64748b; background: #ffffff;' : 'border: 1.25px solid #cbd5e1; background: #ffffff;'} padding: ${cellPad}; border-radius: 10px; break-inside: avoid; page-break-inside: avoid; display: flex; flex-direction: column; align-items: stretch; justify-content: center; position: relative; box-sizing: border-box;">
                    ${showCutlines ? '<span style="position: absolute; top: 3px; right: 6px; font-size: 7px; color: #475569; font-weight: 800; z-index: 3; background: rgba(255,255,255,0.92); padding: 1px 4px; border-radius: 4px;">✂ Potong</span>' : ''}
                    <div class="qr-batch-a4-card-wrap" style="width: 100%; max-width: ${cardMaxWidth}; height: 100%; margin: 0 auto; display: flex; justify-content: center; align-items: stretch;">
                        ${window.buildQrMejaCardHtml(template, 'Tanpa Meja', qrUrl, true)}
                    </div>
                </div>
            `);
        }
    } else {
        for (let i = startNum; i <= endNum; i++) {
            const tableStr = String(i).padStart(2, '0');
            const url = window.getQrMejaTargetUrl(tableStr);
            const qrUrl = window._generateQrDataUrlSync(url, 560);
            cells.push(`
                <div class="qr-batch-a4-cell" style="${showCutlines ? 'border: 1.25px dashed #64748b; background: #ffffff;' : 'border: 1.25px solid #cbd5e1; background: #ffffff;'} padding: ${cellPad}; border-radius: 10px; break-inside: avoid; page-break-inside: avoid; display: flex; flex-direction: column; align-items: stretch; justify-content: center; position: relative; box-sizing: border-box;">
                    ${showCutlines ? '<span style="position: absolute; top: 3px; right: 6px; font-size: 7px; color: #475569; font-weight: 800; z-index: 3; background: rgba(255,255,255,0.92); padding: 1px 4px; border-radius: 4px;">✂ Potong</span>' : ''}
                    <div class="qr-batch-a4-card-wrap" style="width: 100%; max-width: ${cardMaxWidth}; height: 100%; margin: 0 auto; display: flex; justify-content: center; align-items: stretch;">
                        ${window.buildQrMejaCardHtml(template, tableStr, qrUrl, true)}
                    </div>
                </div>
            `);
        }
    }

    const pagesHtml = [];
    for (let idx = 0; idx < cells.length; idx += perPage) {
        const chunk = cells.slice(idx, idx + perPage);
        const isLast = idx + perPage >= cells.length;
        const pageNum = Math.floor(idx / perPage) + 1;
        const totalPages = Math.ceil(cells.length / perPage);
        pagesHtml.push(`
            <div class="qr-batch-a4-page" style="padding: 8px; background: #ffffff; font-family: 'Nunito', 'Plus Jakarta Sans', sans-serif; box-sizing: border-box; ${!isLast ? 'page-break-after: always; break-after: page;' : ''}">
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 6px;">
                    <div>
                        <h2 style="font-size: 13px; font-weight: 900; margin: 0; text-transform: uppercase; color: #0f172a;">
                            ${isNoTableBatch ? 'Lembar Batch QR Self-Order (Counter / Tembok)' : `Lembar Batch QR Meja ${String(startNum).padStart(2, '0')}–${String(endNum).padStart(2, '0')}`}
                        </h2>
                        <p style="font-size: 9px; color: #475569; margin: 2px 0 0 0;">Format CSS Print Grid A4 (${cols} Kolom • ${chunk.length} Stiker) • Margin aman printer 8mm</p>
                    </div>
                    <span style="font-size: 9.5px; font-weight: 800; color: #334155; background: #f1f5f9; padding: 3px 8px; border-radius: 6px; white-space: nowrap;">
                        Hal ${pageNum}/${totalPages}
                    </span>
                </div>
                <div class="qr-batch-a4-grid" style="--qr-grid-cols: ${cols}; display: grid; grid-template-columns: repeat(var(--qr-grid-cols, ${cols}), minmax(0, 1fr)); grid-auto-rows: 1fr; gap: ${gridGapPx}; align-items: stretch; justify-items: stretch; width: 100%; box-sizing: border-box;">
                    ${chunk.join('')}
                </div>
            </div>
        `);
    }

    const bodyHtml = `
        <style>
            .qr-batch-a4-sheet { width: 740px; min-width: 740px; max-width: 740px; margin: 0 auto; background: #ffffff; box-sizing: border-box; --qr-grid-cols: ${cols}; }
            .qr-batch-a4-page { width: 100%; box-sizing: border-box; }
            #qr-meja-print-sheet .qr-batch-a4-grid,
            .qr-batch-a4-grid {
                display: grid !important;
                grid-template-columns: repeat(var(--qr-grid-cols, ${cols}), minmax(0, 1fr)) !important;
                grid-auto-rows: 1fr !important;
                gap: ${gridGapPx} !important;
                align-items: stretch !important;
                justify-items: stretch !important;
                width: 100% !important;
                box-sizing: border-box !important;
            }
            #qr-meja-print-sheet .qr-batch-a4-grid .qr-batch-a4-cell,
            .qr-batch-a4-cell {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
                box-sizing: border-box !important;
                overflow: visible !important;
                width: 100% !important;
                height: 100% !important;
                min-width: 0 !important;
                min-height: 0 !important;
            }
            .qr-batch-a4-card-wrap { width: 100% !important; max-width: 100% !important; height: 100% !important; min-width: 0; }
            .qr-batch-a4-sheet .qr-standee-acrylic-card,
            .qr-batch-a4-sheet .qr-card-print-mode {
                width: 100% !important;
                max-width: 100% !important;
                min-width: 0 !important;
                aspect-ratio: auto !important;
                min-height: 0 !important;
                max-height: none !important;
                height: 100% !important;
                margin: 0 !important;
                padding: ${cardPad} !important;
                border-radius: ${cols === 4 ? '10px' : '14px'} !important;
                border-width: ${cols === 4 ? '1.5px' : '2px'} !important;
                box-shadow: none !important;
                box-sizing: border-box !important;
                overflow: visible !important;
                justify-content: space-between !important;
            }
            .qr-batch-a4-sheet .qr-standee-acrylic-card * {
                text-overflow: clip !important;
                -webkit-line-clamp: unset !important;
                overflow-wrap: anywhere !important;
            }
            .qr-batch-a4-sheet .qr-meja-card-header { padding: ${headerPad} !important; gap: ${cols === 4 ? '4px' : '6px'} !important; }
            .qr-batch-a4-sheet .qr-meja-logo-box { width: ${logoBoxSz} !important; height: ${logoBoxSz} !important; padding: ${cols === 4 ? '2px' : '4px'} !important; border-radius: ${cols === 4 ? '8px' : '10px'} !important; flex-shrink: 0 !important; }
            .qr-batch-a4-sheet .qr-meja-card-header > div:last-child img { max-width: 100% !important; max-height: 100% !important; object-fit: contain !important; }
            .qr-batch-a4-sheet .qr-meja-headline { font-size: ${headlinePt} !important; line-height: 1.12 !important; white-space: normal !important; }
            .qr-batch-a4-sheet .qr-meja-body-grid { gap: ${bodyGap} !important; padding: ${bodyPad} !important; margin: 2px 0 !important; }
            .qr-batch-a4-sheet .qr-meja-qr-box { padding: ${qrBoxPad} !important; border-radius: ${cols === 4 ? '8px' : '10px'} !important; width: 100% !important; max-width: 100% !important; box-sizing: border-box !important; }
            .qr-batch-a4-sheet .qr-meja-qr-img { width: 100% !important; height: auto !important; aspect-ratio: 1 / 1 !important; object-fit: contain !important; image-rendering: pixelated; image-rendering: crisp-edges; }
            .qr-batch-a4-sheet .qr-meja-qr-tag { font-size: ${qrTagPt} !important; margin-top: 2px !important; padding: 1.5px 4px !important; white-space: normal !important; line-height: 1.15 !important; }
            .qr-batch-a4-sheet .qr-meja-step-item { padding: ${stepPad} !important; border-radius: ${cols === 4 ? '6px' : '8px'} !important; gap: ${stepGap} !important; min-width: 0 !important; }
            .qr-batch-a4-sheet .qr-meja-step-item > span:first-child { width: ${stepIconSz} !important; height: ${stepIconSz} !important; font-size: ${stepIconPt} !important; }
            .qr-batch-a4-sheet .qr-meja-step-item span { line-height: 1.18 !important; white-space: normal !important; ${cols === 4 ? 'font-size: 6.2pt !important;' : ''} }
            .qr-batch-a4-sheet .qr-meja-card-footer { padding: ${headerPad} !important; gap: ${cols === 4 ? '4px' : '6px'} !important; align-items: center !important; }
            .qr-batch-a4-sheet .qr-meja-card-footer > div:first-child { overflow: visible !important; min-width: 0 !important; }
            .qr-batch-a4-sheet .qr-meja-card-footer p { white-space: normal !important; overflow: visible !important; line-height: 1.2 !important; ${cols === 4 ? 'font-size: 6pt !important;' : (cols === 3 ? 'font-size: 6.6pt !important;' : '')} }
            .qr-batch-a4-sheet .qr-meja-card-footer > div:last-child { max-width: 48% !important; flex-shrink: 0 !important; }
            .qr-batch-a4-sheet .qr-meja-table-badge {
                padding: ${badgePad} !important;
                min-width: ${badgeMinW} !important;
                border-radius: ${cols === 4 ? '8px' : '10px'} !important;
                border-width: ${cols === 4 ? '1.5px' : '2px'} !important;
                flex-shrink: 0 !important;
            }
            .qr-batch-a4-sheet .qr-meja-table-label { font-size: ${badgeLabelPt} !important; font-weight: 900 !important; letter-spacing: 0.08em !important; margin-bottom: 1px !important; line-height: 1.05 !important; }
            .qr-batch-a4-sheet .qr-meja-table-num { font-size: ${tableFontPt} !important; line-height: 0.98 !important; font-weight: 900 !important; letter-spacing: -0.02em !important; font-variant-numeric: tabular-nums !important; }
            @media print {
                @page { size: A4 portrait; margin: 8mm; }
                .qr-batch-a4-sheet { max-width: 100% !important; width: 100% !important; min-width: 0 !important; }
                .qr-batch-a4-page { padding: 0 !important; }
                #qr-meja-print-sheet .qr-batch-a4-grid,
                .qr-batch-a4-grid { display: grid !important; grid-template-columns: repeat(var(--qr-grid-cols, ${cols}), minmax(0, 1fr)) !important; grid-auto-rows: 1fr !important; gap: ${gridGapMm} !important; align-items: stretch !important; justify-items: stretch !important; }
                #qr-meja-print-sheet .qr-batch-a4-grid .qr-batch-a4-cell,
                .qr-batch-a4-cell { break-inside: avoid !important; page-break-inside: avoid !important; overflow: visible !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            }
        </style>
        <div class="qr-batch-a4-sheet">
            ${pagesHtml.join('')}
        </div>
    `;
    window._cetakHtmlViaIframeQr(
        isNoTableBatch ? 'Batch_QR_Tanpa_Meja_A4' : `Batch_QR_Meja_${String(startNum).padStart(2, '0')}_${String(endNum).padStart(2, '0')}_A4`,
        bodyHtml
    );
};

// ============================================================================
// HELPER CANVAS: LOAD GAMBAR & WRAP TEXT RAPI
// ============================================================================
const _loadCanvasImg = (src) => new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
});

// Helper menggambar pin lokasi vektor tajam (menggantikan emoji 📍 yang bergeser di Android/iOS Canvas)
const _drawCanvasLocPin = (ctx, cx, cy, size = 22, color = '#0f172a') => {
    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 24;
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.bezierCurveTo(-1, 9.5, -8.5, 2.2, -8.5, -2.5);
    ctx.arc(0, -2.5, 8.5, Math.PI, 0, false);
    ctx.bezierCurveTo(8.5, 2.2, 1, 9.5, 0, 11);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -2.5, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = _contrastOn(color) === '#ffffff' ? '#ffffff' : '#0f172a';
    ctx.fill();
    ctx.restore();
};

// Helper gambar teks lokasi dengan pin vektor rapi tanpa overlap
const _fitCanvasLocationText = (ctx, text, x, y, maxWidth, startSize, minSize = 14, weight = '800', color = '#0f172a', align = 'left', family = 'Nunito, sans-serif') => {
    const d = window.qrMejaState?.textDesign || DEFAULT_QR_TEXT_DESIGN;
    const fontMeta = _getQrFontMeta(d.fontId);
    const effectiveFamily = fontMeta ? fontMeta.canvas : family;
    const cleanText = String(text || '').replace(/📍/g, '').trim();
    if (!cleanText) return startSize;
    let size = Math.round(startSize);
    ctx.font = `${weight} ${size}px ${effectiveFamily}`;
    const pinW = Math.round(size * 0.95);
    const gap = Math.round(size * 0.35);
    while (size > minSize && (ctx.measureText(cleanText).width + pinW + gap) > maxWidth) {
        size -= 1;
        ctx.font = `${weight} ${size}px ${effectiveFamily}`;
    }
    const textW = ctx.measureText(cleanText).width;
    const curPinW = Math.round(size * 0.95);
    const curGap = Math.round(size * 0.35);
    const totalW = curPinW + curGap + textW;
    let startX = x;
    if (align === 'center') startX = x - totalW / 2;
    else if (align === 'right') startX = x - totalW;

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    _drawCanvasLocPin(ctx, startX + curPinW / 2, y, curPinW, color);
    ctx.fillStyle = color;
    ctx.fillText(cleanText, startX + curPinW + curGap, y);
    ctx.restore();
    return size;
};

// Auto-fit teks terpusat secara vertikal di tengah kotak/pill (baseline middle pasti akurat di semua OS)
const _fitCanvasTextMiddle = (ctx, text, x, y, maxWidth, startSize, minSize = 14, weight = '900', family = 'Nunito, sans-serif') => {
    const prevBaseline = ctx.textBaseline;
    ctx.textBaseline = 'middle';
    const sz = _fitCanvasText(ctx, text, x, y, maxWidth, startSize, minSize, weight, family);
    ctx.textBaseline = prevBaseline;
    return sz;
};

const _fitCanvasText = (ctx, text, x, y, maxWidth, startSize, minSize = 14, weight = '900', family = 'Nunito, sans-serif') => {
    const d = window.qrMejaState?.textDesign || DEFAULT_QR_TEXT_DESIGN;
    const fontMeta = _getQrFontMeta(d.fontId);
    const effectiveFamily = fontMeta ? fontMeta.canvas : family;
    const isHeadlineSize = startSize >= 42;
    const scaleMul = isHeadlineSize ? Math.max(0.8, Math.min(1.25, Number(d.headlineScale || 1))) : 1;
    const rawStr = String(text || '');
    const str = isHeadlineSize && d.headlineCase === 'none' ? rawStr : rawStr;
    let size = Math.round(startSize * scaleMul);
    ctx.font = `${weight} ${size}px ${effectiveFamily}`;
    while (size > minSize && ctx.measureText(str).width > maxWidth) {
        size -= 1;
        ctx.font = `${weight} ${size}px ${effectiveFamily}`;
    }
    ctx.fillText(str, x, y);
    return size;
};

const _wrapLines = (ctx, text, maxWidth) => {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = w;
        } else {
            line = test;
        }
    }
    if (line) lines.push(line);
    return lines;
};

// Auto-wrap TANPA ellipsis (..) — otomatis mengecilkan font jika melebihi maxLines agar teks selalu utuh
const _drawWrappedText = (ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) => {
    const d = window.qrMejaState?.textDesign || DEFAULT_QR_TEXT_DESIGN;
    const fontMeta = _getQrFontMeta(d.fontId);
    const fontMatch = String(ctx.font || '').match(/(\d+(?:\.\d+)?)px\s+(.+)$/);
    const weightMatch = String(ctx.font || '').match(/^(\d+|bold|normal)\s+/);
    let size = fontMatch ? parseFloat(fontMatch[1]) : 24;
    const family = fontMeta ? fontMeta.canvas : (fontMatch ? fontMatch[2] : 'Nunito, sans-serif');
    const weight = weightMatch ? weightMatch[1] : '800';
    const minSize = Math.max(12, Math.round(size * 0.52));

    ctx.font = `${weight} ${size}px ${family}`;
    let lines = _wrapLines(ctx, text, maxWidth);
    while (lines.length > maxLines && size > minSize) {
        size -= 1;
        ctx.font = `${weight} ${size}px ${family}`;
        lines = _wrapLines(ctx, text, maxWidth);
    }
    const effectiveLineHeight = Math.max(size * 1.24, lineHeight * (size / Math.max(1, fontMatch ? parseFloat(fontMatch[1]) : size)));
    lines.forEach((ln, idx) => {
        ctx.fillText(ln, x, y + idx * effectiveLineHeight);
    });
    return lines.length;
};

// ============================================================================
// UNDUH GAMBAR PNG HD (12 TEMA DESAIN + PALET WARNA TEREDIT + AUTO-FIT TEXT)
// ============================================================================
window.unduhGambarQrMeja = async () => {
    const tableNo = window.qrMejaState.nomorMeja || '01';
    const targetUrl = window.getQrMejaTargetUrl(tableNo);
    const template = window.qrMejaState.template || 'mainstay_gold';
    const c = window.getQrMejaActiveColors(template);
    const s = window.storeSettings || {};
    const dText = window.qrMejaState.textDesign || DEFAULT_QR_TEXT_DESIGN;
    const rawStoreTitle = String(dText.storeTitleCustom || '').trim() || window.qrMejaState.storeTitle || s.store_title || 'Mainstay Drink';
    const storeTitle = dText.headlineCase === 'none' ? rawStoreTitle : rawStoreTitle.toUpperCase();
    const storeLogoSrc = s.receipt_logo || s.store_logo || 'logo-192.png';
    const branchName = (window.qrMejaState.namaCabang || 'Cabang Sampangan - Menoreh').toUpperCase();
    const headlineRaw = window.qrMejaState.headline || 'PESAN DI SINI';
    const headline = dText.headlineCase === 'none' ? headlineRaw : headlineRaw.toUpperCase();
    const subHeadline = window.qrMejaState.subHeadline || 'TANPA ANTRI';
    const isNoTable = window.isQrMejaNoTable(tableNo);
    const noticeText = window.qrMejaState.noticeText || (isNoTable
        ? 'Scan dari HP Anda • Ambil pesanan di kasir/counter saat dipanggil'
        : 'Apabila sudah order MOHON UNTUK TIDAK PINDAH MEJA');
    const displayTableNumber = isNoTable ? '' : String(tableNo).replace(/^meja\s*/i, '').trim();
    const step3Title = isNoTable ? '3. AMBIL' : '3. DIANTAR';
    const step3Desc = isNoTable ? 'Pesanan di Counter' : 'Langsung ke Meja';

    try {
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi("Merender gambar HD stiker meja...", "info");
        }

        const qrDataUrl = await window.QRCode.toDataURL(targetUrl, {
            width: 800,
            margin: 2,
            errorCorrectionLevel: 'H'
        });

        const [qrImg, logoImgRaw] = await Promise.all([
            _loadCanvasImg(qrDataUrl),
            _loadCanvasImg(storeLogoSrc)
        ]);
        const logoImg = logoImgRaw || await _loadCanvasImg('./logo-192.png');

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        ctx.textBaseline = 'middle';
        const qrFontMeta = _getQrFontMeta(dText.fontId);
        const qrEffFamily = qrFontMeta ? qrFontMeta.canvas : 'Nunito, sans-serif';
        const qrCaptionText = String(dText.qrCaption || '').trim().toUpperCase() || 'SCAN UNTUK MENU';

        // --------------------------------------------------------------------
        // TEMA 3: TENT CARD PORTRAIT (1000 x 1340)
        // --------------------------------------------------------------------
        if (template === 'waroeng_yellow') {
            canvas.width = 1000;
            canvas.height = 1340;
            ctx.textBaseline = 'middle';

            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(0, 0, 1000, 1340, 64); ctx.fill();
            ctx.lineWidth = 16; ctx.strokeStyle = c.primary; ctx.stroke();

            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(0, 0, 1000, 130, [64, 64, 0, 0]); ctx.fill();

            if (logoImg) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.roundRect(45, 22, 86, 86, 20); ctx.fill();
                ctx.drawImage(logoImg, 53, 30, 70, 70);
            }
            ctx.font = `900 26px ${qrEffFamily}`;
            const subW = Math.min(340, Math.max(200, ctx.measureText(subHeadline).width + 48));
            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(955 - subW, 35, subW, 60, 14); ctx.fill();
            ctx.fillStyle = c.onAccent;
            ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, subHeadline, 955 - subW / 2, 65, subW - 30, 25, 15, '900');

            ctx.textAlign = 'left';
            ctx.fillStyle = c.onPrimary;
            _fitCanvasTextMiddle(ctx, storeTitle, 152, 65, 955 - subW - 178, 30, 18, '900');

            ctx.textAlign = 'center';
            ctx.fillStyle = c.ink;
            _fitCanvasTextMiddle(ctx, headline, 500, 206, 900, 62, 32, '900');
            _fitCanvasLocationText(ctx, branchName, 500, 268, 880, 24, 15, '900', c.ink, 'center');

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(225, 315, 550, 620, 36); ctx.fill();
            ctx.lineWidth = 6; ctx.strokeStyle = c.primary; ctx.stroke();

            if (qrImg) ctx.drawImage(qrImg, 255, 340, 490, 490);
            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(255, 845, 490, 64, 16); ctx.fill();
            ctx.fillStyle = c.onAccent;
            _fitCanvasTextMiddle(ctx, qrCaptionText || 'SCAN DI SINI', 500, 877, 450, 28, 16, '900');

            const hSteps = [
                { num: '1', t: 'SCAN', d: 'Kamera HP' },
                { num: '2', t: 'BAYAR', d: 'QRIS / Kasir' },
                { num: '3', t: isNoTable ? 'AMBIL' : 'DIANTAR', d: isNoTable ? 'Di Counter' : 'Ke Meja' }
            ];
            hSteps.forEach((st, idx) => {
                const bx = 48 + idx * 308;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.roundRect(bx, 975, 288, 145, 24); ctx.fill();
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.arc(bx + 144, 1018, 24, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = c.onPrimary;
                ctx.font = `900 26px ${qrEffFamily}`; ctx.textAlign = 'center';
                ctx.fillText(st.num, bx + 144, 1018);
                ctx.fillStyle = '#0f172a';
                ctx.font = `900 27px ${qrEffFamily}`;
                ctx.fillText(st.t, bx + 144, 1066);
                ctx.fillStyle = '#475569';
                ctx.font = `700 19px ${qrEffFamily}`;
                ctx.fillText(st.d, bx + 144, 1098);
            });

            const footBg = c.isDarkBg ? _mixHex(c.bg, '#000000', 0.25) : _mixHex(c.bg, '#ffffff', 0.35);
            const onFoot = _contrastOn(footBg);
            ctx.fillStyle = footBg;
            ctx.beginPath(); ctx.roundRect(0, 1150, 1000, 190, [0, 0, 64, 64]); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(48, 1178, 120, 44, 10); ctx.fill();
            ctx.lineWidth = 3; ctx.strokeStyle = c.primary; ctx.stroke();
            ctx.fillStyle = '#0f172a';
            ctx.font = `900 24px ${qrEffFamily}`; ctx.textAlign = 'center';
            ctx.fillText('QRIS', 108, 1200);

            ctx.textAlign = 'left'; ctx.fillStyle = onFoot;
            ctx.font = `900 24px ${qrEffFamily}`;
            ctx.fillText('CASH & NON-TUNAI', 184, 1200);
            ctx.font = `800 23px ${qrEffFamily}`;
            _drawWrappedText(ctx, noticeText, 48, 1255, isNoTable ? 900 : 620, 32, 2);

            if (!isNoTable) {
                ctx.textAlign = 'right'; ctx.fillStyle = onFoot;
                ctx.font = `900 22px ${qrEffFamily}`;
                ctx.fillText('NOMOR MEJA', 950, 1188);
                ctx.font = `900 98px ${qrEffFamily}`;
                ctx.fillText(displayTableNumber, 950, 1264);
            }
        }
        // --------------------------------------------------------------------
        // TEMA 2: VIBRANT RIBBON (1200 x 1200)
        // --------------------------------------------------------------------
        else if (template === 'gacoan_cyan') {
            canvas.width = 1200;
            canvas.height = 1200;

            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(0, 0, 1200, 1200, 72); ctx.fill();
            ctx.lineWidth = 16; ctx.strokeStyle = c.primary; ctx.stroke();

            const gradTop = ctx.createLinearGradient(0, 0, 1200, 0);
            gradTop.addColorStop(0, c.primary);
            gradTop.addColorStop(1, _mixHex(c.primary, '#000000', 0.16));
            ctx.fillStyle = gradTop;
            ctx.beginPath(); ctx.roundRect(0, 0, 1200, 265, [72, 72, 0, 0]); ctx.fill();

            if (logoImg) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(105, 86, 48, 0, Math.PI * 2); ctx.fill();
                ctx.drawImage(logoImg, 67, 48, 76, 76);
            }
            ctx.textBaseline = 'middle';
            ctx.font = `900 30px ${qrEffFamily}`;
            const pillW = Math.min(360, Math.max(220, ctx.measureText(subHeadline).width + 56));
            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(1140 - pillW, 44, pillW, 76, 38); ctx.fill();
            ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
            ctx.fillStyle = c.onAccent; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, subHeadline, 1140 - pillW / 2, 82, pillW - 36, 28, 16, '900');

            ctx.textAlign = 'left'; ctx.fillStyle = c.onPrimary;
            const maxHdrTextW = 1140 - pillW - 204;
            _fitCanvasTextMiddle(ctx, storeTitle, 174, 66, maxHdrTextW, 26, 17, '900');
            _fitCanvasLocationText(ctx, branchName, 174, 102, maxHdrTextW, 22, 14, '800', c.onPrimary, 'left');

            ctx.textAlign = 'center';
            let gHeadSize = 68;
            ctx.font = `900 ${gHeadSize}px ${qrEffFamily}`;
            while (gHeadSize > 34 && ctx.measureText(headline).width > 1060) {
                gHeadSize -= 2;
                ctx.font = `900 ${gHeadSize}px ${qrEffFamily}`;
            }
            ctx.lineWidth = 8; ctx.strokeStyle = c.accent; ctx.strokeText(headline, 600, 200);
            ctx.fillStyle = c.onPrimary; ctx.fillText(headline, 600, 200);

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(65, 310, 520, 585, 36); ctx.fill();
            ctx.lineWidth = 6; ctx.strokeStyle = c.accent; ctx.stroke();
            if (qrImg) ctx.drawImage(qrImg, 95, 335, 460, 460);

            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(90, 815, 470, 58, 16); ctx.fill();
            ctx.fillStyle = c.onAccent; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, qrCaptionText, 325, 844, 434, 24, 14, '900');

            [
                { num: '1', t: 'SCAN', d: 'QR Code Menu' },
                { num: '2', t: 'BAYAR', d: 'QRIS / Kasir' },
                { num: '3', t: step3Title.replace('3. ', ''), d: step3Desc }
            ].forEach((st, idx) => {
                const y = 340 + idx * 175;
                ctx.fillStyle = c.accent;
                ctx.beginPath(); ctx.roundRect(625, y, 575, 138, [69, 0, 0, 69]); ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(694, y + 69, 40, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = c.primary; ctx.font = `900 38px ${qrEffFamily}`; ctx.textAlign = 'center';
                ctx.fillText(st.num, 694, y + 69);
                ctx.textAlign = 'left'; ctx.fillStyle = c.onAccent;
                ctx.font = `900 36px ${qrEffFamily}`; ctx.fillText(st.t, 760, y + 52);
                ctx.font = `700 25px ${qrEffFamily}`; ctx.fillText(st.d, 760, y + 92);
            });

            const dockBg = c.isDarkBg ? _mixHex(c.bg, '#ffffff', 0.08) : '#ffffff';
            const onDock = _contrastOn(dockBg);
            ctx.fillStyle = dockBg;
            ctx.beginPath(); ctx.roundRect(0, 945, 1200, 255, [0, 0, 72, 72]); ctx.fill();
            ctx.fillStyle = _hexAlpha(c.primary, 0.25); ctx.fillRect(0, 945, 1200, 4);

            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(65, 985, 130, 50, 12); ctx.fill();
            ctx.fillStyle = c.onPrimary; ctx.font = `900 26px ${qrEffFamily}`; ctx.textAlign = 'center';
            ctx.fillText('QRIS', 130, 1010);

            ctx.textAlign = 'left'; ctx.fillStyle = c.primary;
            ctx.font = `900 26px ${qrEffFamily}`; ctx.fillText('PEMBAYARAN INSTAN', 215, 1010);
            ctx.fillStyle = onDock; ctx.font = `800 26px ${qrEffFamily}`;
            _drawWrappedText(ctx, noticeText, 65, 1072, isNoTable ? 830 : 750, 36, 2);

            if (!isNoTable) {
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(855, 975, 280, 190, 32); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onPrimary;
                ctx.font = `900 26px ${qrEffFamily}`; ctx.fillText('MEJA NO.', 995, 1015);
                ctx.font = `900 96px ${qrEffFamily}`; ctx.fillText(displayTableNumber, 995, 1098);
            } else {
                ctx.fillStyle = c.primarySoft;
                ctx.beginPath(); ctx.roundRect(920, 1005, 215, 96, 24); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.primary;
                ctx.font = `900 26px ${qrEffFamily}`; ctx.fillText('SELF-ORDER', 1027, 1053);
            }
        }
        // --------------------------------------------------------------------
        // TEMA 4: SPINE TIMELINE (1200 x 1200)
        // --------------------------------------------------------------------
        else if (template === 'magenta_white') {
            canvas.width = 1200;
            canvas.height = 1200;

            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(0, 0, 1200, 1200, 72); ctx.fill();
            ctx.lineWidth = 10; ctx.strokeStyle = _hexAlpha(c.primary, 0.35); ctx.stroke();

            const spineGrad = ctx.createLinearGradient(0, 0, 0, 1200);
            spineGrad.addColorStop(0, c.primary);
            spineGrad.addColorStop(1, c.accent);
            ctx.fillStyle = spineGrad;
            ctx.beginPath(); ctx.roundRect(0, 0, 56, 1200, [72, 0, 0, 72]); ctx.fill();

            const hdrBg = c.isDarkBg ? _mixHex(c.bg, '#ffffff', 0.08) : _mixHex(c.primary, '#ffffff', 0.92);
            ctx.fillStyle = hdrBg;
            ctx.beginPath(); ctx.roundRect(96, 48, 1052, 165, 32); ctx.fill();
            ctx.lineWidth = 3; ctx.strokeStyle = _hexAlpha(c.primary, 0.3); ctx.stroke();

            if (logoImg) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.roundRect(124, 72, 116, 116, 24); ctx.fill();
                ctx.drawImage(logoImg, 134, 82, 96, 96);
            }

            ctx.font = `900 28px ${qrEffFamily}`;
            const subPillW = Math.min(340, Math.max(200, ctx.measureText(subHeadline).width + 44));
            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(1120 - subPillW, 92, subPillW, 74, 18); ctx.fill();
            ctx.fillStyle = c.onAccent; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, subHeadline, 1120 - subPillW / 2, 129, subPillW - 28, 27, 16, '900');

            ctx.textAlign = 'left'; ctx.fillStyle = c.primary;
            const spineHdrW = 1120 - subPillW - 294;
            _fitCanvasTextMiddle(ctx, headline, 266, 110, spineHdrW, 54, 28, '900');
            ctx.fillStyle = c.ink;
            _fitCanvasTextMiddle(ctx, branchName, 266, 160, spineHdrW, 25, 15, '800');

            ctx.strokeStyle = _hexAlpha(c.primary, 0.3); ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(154, 340); ctx.lineTo(154, 760); ctx.stroke();

            [
                { num: '1', bg: c.primary, fg: c.onPrimary, t: 'SCAN', d: 'Kamera HP / QR' },
                { num: '2', bg: c.accent, fg: c.onAccent, t: 'BAYAR', d: 'QRIS / Kasir' },
                { num: '3', bg: c.ink, fg: _contrastOn(c.ink), t: step3Title.replace('3. ', ''), d: step3Desc }
            ].forEach((st, idx) => {
                const cy = 340 + idx * 210;
                ctx.fillStyle = st.bg;
                ctx.beginPath(); ctx.arc(154, cy, 44, 0, Math.PI * 2); ctx.fill();
                ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
                ctx.fillStyle = st.fg; ctx.font = `900 36px ${qrEffFamily}`; ctx.textAlign = 'center';
                ctx.fillText(st.num, 154, cy);
                ctx.textAlign = 'left'; ctx.fillStyle = c.ink;
                ctx.font = `900 38px ${qrEffFamily}`; ctx.fillText(st.t, 224, cy - 16);
                ctx.font = `700 25px ${qrEffFamily}`; ctx.fillText(st.d, 224, cy + 24);
            });

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(575, 260, 565, 610, 36); ctx.fill();
            ctx.lineWidth = 6; ctx.strokeStyle = _hexAlpha(c.primary, 0.45); ctx.stroke();
            if (qrImg) ctx.drawImage(qrImg, 615, 290, 485, 485);

            const barGrad = ctx.createLinearGradient(600, 0, 1110, 0);
            barGrad.addColorStop(0, c.primary);
            barGrad.addColorStop(1, c.accent);
            ctx.fillStyle = barGrad;
            ctx.beginPath(); ctx.roundRect(605, 795, 505, 52, 14); ctx.fill();
            ctx.fillStyle = c.onPrimary; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, storeTitle, 857, 821, 470, 24, 14, '900');

            ctx.setLineDash([12, 10]); ctx.strokeStyle = _hexAlpha(c.primary, 0.35); ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(96, 920); ctx.lineTo(1148, 920); ctx.stroke(); ctx.setLineDash([]);

            ctx.fillStyle = hdrBg;
            ctx.beginPath(); ctx.roundRect(96, 960, 130, 48, 12); ctx.fill();
            ctx.lineWidth = 3; ctx.strokeStyle = c.primary; ctx.stroke();
            ctx.fillStyle = c.primary; ctx.font = `900 26px ${qrEffFamily}`; ctx.textAlign = 'center';
            ctx.fillText('QRIS', 161, 984);

            ctx.textAlign = 'left'; ctx.fillStyle = c.ink;
            ctx.font = `800 24px ${qrEffFamily}`; ctx.fillText('SCAN & PESAN LANGSUNG', 244, 984);
            ctx.font = `800 26px ${qrEffFamily}`;
            _drawWrappedText(ctx, noticeText, 96, 1052, isNoTable ? 760 : 680, 36, 2);

            if (!isNoTable) {
                ctx.fillStyle = hdrBg;
                ctx.beginPath(); ctx.roundRect(840, 955, 308, 195, 28); ctx.fill();
                ctx.lineWidth = 6; ctx.strokeStyle = c.primary; ctx.stroke();
                ctx.textAlign = 'center'; ctx.fillStyle = c.primary;
                ctx.font = `900 26px ${qrEffFamily}`; ctx.fillText('NO. MEJA', 994, 996);
                ctx.fillStyle = c.ink;
                _fitCanvasTextMiddle(ctx, displayTableNumber, 994, 1078, 250, 98, 48, '900');
            } else {
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(910, 985, 238, 96, 24); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onPrimary;
                ctx.font = `900 28px ${qrEffFamily}`; ctx.fillText('COUNTER', 1029, 1033);
            }
        }
        // --------------------------------------------------------------------
        // TEMA 5: CAFE ARCH (1000 x 1340)
        // --------------------------------------------------------------------
        else if (template === 'emerald_arch') {
            canvas.width = 1000;
            canvas.height = 1340;

            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(0, 0, 1000, 1340, 72); ctx.fill();
            ctx.lineWidth = 16; ctx.strokeStyle = c.primary; ctx.stroke();

            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(45, 45, 910, 225, [56, 56, 24, 24]); ctx.fill();

            if (logoImg) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(330, 95, 32, 0, Math.PI * 2); ctx.fill();
                ctx.drawImage(logoImg, 306, 71, 48, 48);
            }
            ctx.textAlign = 'left'; ctx.fillStyle = c.onPrimary;
            _fitCanvasTextMiddle(ctx, storeTitle, 380, 95, 530, 28, 17, '900');

            ctx.textAlign = 'center'; ctx.fillStyle = c.onPrimary;
            _fitCanvasTextMiddle(ctx, headline, 500, 162, 860, 58, 30, '900');

            const pillTxt = `${subHeadline} • ${branchName}`;
            ctx.font = `900 22px ${qrEffFamily}`;
            const pW = Math.min(860, Math.max(280, ctx.measureText(pillTxt).width + 56));
            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(500 - pW / 2, 205, pW, 44, 22); ctx.fill();
            ctx.fillStyle = c.onAccent;
            _fitCanvasTextMiddle(ctx, pillTxt, 500, 227, pW - 36, 21, 13, '900');

            // Arch QR Container
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(210, 315, 580, 610, [240, 240, 36, 36]); ctx.fill();
            ctx.lineWidth = 6; ctx.strokeStyle = c.accent; ctx.stroke();
            ctx.fillStyle = c.primary; ctx.font = `900 24px ${qrEffFamily}`; ctx.textAlign = 'center';
            ctx.fillText('MENU SELF-ORDER', 500, 376);
            if (qrImg) ctx.drawImage(qrImg, 250, 405, 500, 500);

            // 3 Capsule Steps
            ['1. SCAN', '2. BAYAR', step3Title].forEach((lbl, idx) => {
                const sx = 50 + idx * 308;
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(sx, 970, 284, 72, 36); ctx.fill();
                ctx.fillStyle = c.onPrimary; ctx.font = `900 26px ${qrEffFamily}`; ctx.textAlign = 'center';
                ctx.fillText(lbl, sx + 142, 1006);
            });

            const dockBg = c.isDarkBg ? _mixHex(c.bg, '#ffffff', 0.08) : '#ffffff';
            const onDock = _contrastOn(dockBg);
            ctx.fillStyle = dockBg;
            ctx.beginPath(); ctx.roundRect(45, 1085, 910, 200, 32); ctx.fill();
            ctx.lineWidth = 3; ctx.strokeStyle = _hexAlpha(c.primary, 0.25); ctx.stroke();

            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(75, 1115, 195, 44, 10); ctx.fill();
            ctx.fillStyle = c.onAccent; ctx.font = `900 22px ${qrEffFamily}`; ctx.textAlign = 'center';
            ctx.fillText('QRIS & TUNAI', 172.5, 1137);

            ctx.textAlign = 'left'; ctx.fillStyle = onDock; ctx.font = `800 23px ${qrEffFamily}`;
            _drawWrappedText(ctx, noticeText, 75, 1190, isNoTable ? 680 : 600, 32, 2);

            if (!isNoTable) {
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(720, 1110, 205, 150, 28); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onPrimary;
                ctx.font = `900 22px ${qrEffFamily}`; ctx.fillText('MEJA', 822.5, 1142);
                _fitCanvasTextMiddle(ctx, displayTableNumber, 822.5, 1206, 175, 78, 40, '900');
            } else {
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(720, 1145, 205, 80, 24); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onPrimary;
                ctx.font = `900 26px ${qrEffFamily}`; ctx.fillText('COUNTER', 822.5, 1185);
            }
        }
        // --------------------------------------------------------------------
        // TEMA 6: DARK NEON (1200 x 1200)
        // --------------------------------------------------------------------
        else if (template === 'neon_dark') {
            canvas.width = 1200;
            canvas.height = 1200;
            const panelBg = _mixHex(c.bg, '#ffffff', 0.08);

            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(0, 0, 1200, 1200, 72); ctx.fill();
            ctx.lineWidth = 14; ctx.strokeStyle = c.primary; ctx.stroke();

            if (logoImg) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.roundRect(65, 55, 112, 112, 24); ctx.fill();
                ctx.lineWidth = 4; ctx.strokeStyle = c.primary; ctx.stroke();
                ctx.drawImage(logoImg, 77, 67, 88, 88);
            }
            ctx.font = `900 28px ${qrEffFamily}`;
            const pw = Math.min(340, Math.max(200, ctx.measureText(subHeadline).width + 44));
            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(1135 - pw, 68, pw, 68, 18); ctx.fill();
            ctx.fillStyle = c.onAccent; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, subHeadline, 1135 - pw / 2, 102, pw - 28, 27, 16, '900');

            ctx.textAlign = 'left'; ctx.fillStyle = c.primary;
            const neonHdrW = 1135 - pw - 228;
            _fitCanvasTextMiddle(ctx, headline, 200, 94, neonHdrW, 54, 28, '900');
            ctx.fillStyle = c.ink;
            _fitCanvasTextMiddle(ctx, branchName, 200, 144, neonHdrW, 24, 15, '800');

            ctx.strokeStyle = _hexAlpha(c.primary, 0.4); ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(65, 200); ctx.lineTo(1135, 200); ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(65, 240, 520, 595, 36); ctx.fill();
            ctx.lineWidth = 6; ctx.strokeStyle = c.primary; ctx.stroke();
            if (qrImg) ctx.drawImage(qrImg, 95, 265, 460, 460);
            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(95, 745, 460, 58, 29); ctx.fill();
            ctx.fillStyle = c.onPrimary; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, storeTitle, 325, 774, 420, 24, 14, '900');

            [
                { num: '01', t: 'SCAN QR', d: 'Buka Kamera HP' },
                { num: '02', t: 'PILIH & BAYAR', d: 'QRIS / Tunai' },
                { num: '03', t: step3Title.replace('3. ', ''), d: step3Desc }
            ].forEach((st, idx) => {
                const y = 250 + idx * 195;
                ctx.fillStyle = panelBg;
                ctx.beginPath(); ctx.roundRect(625, y, 510, 160, 28); ctx.fill();
                ctx.lineWidth = 3; ctx.strokeStyle = _hexAlpha(c.primary, 0.45); ctx.stroke();
                ctx.fillStyle = c.accent;
                ctx.beginPath(); ctx.roundRect(655, y + 38, 84, 84, 20); ctx.fill();
                ctx.fillStyle = c.onAccent; ctx.font = `900 34px ${qrEffFamily}`; ctx.textAlign = 'center';
                ctx.fillText(st.num, 697, y + 80);
                ctx.textAlign = 'left'; ctx.fillStyle = c.ink;
                ctx.font = `900 34px ${qrEffFamily}`; ctx.fillText(st.t, 765, y + 62);
                ctx.font = `700 24px ${qrEffFamily}`; ctx.fillText(st.d, 765, y + 102);
            });

            ctx.strokeStyle = _hexAlpha(c.primary, 0.4); ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(65, 875); ctx.lineTo(1135, 875); ctx.stroke();

            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(65, 915, 130, 50, 12); ctx.fill();
            ctx.fillStyle = c.onPrimary; ctx.font = `900 26px ${qrEffFamily}`; ctx.textAlign = 'center';
            ctx.fillText('QRIS', 130, 940);
            ctx.textAlign = 'left'; ctx.fillStyle = c.ink; ctx.font = `900 24px ${qrEffFamily}`;
            ctx.fillText('INSTANT ORDER', 214, 940);
            ctx.font = `800 26px ${qrEffFamily}`;
            _drawWrappedText(ctx, noticeText, 65, 1002, isNoTable ? 830 : 720, 36, 2);

            if (!isNoTable) {
                ctx.fillStyle = panelBg;
                ctx.beginPath(); ctx.roundRect(830, 910, 305, 225, 32); ctx.fill();
                ctx.lineWidth = 6; ctx.strokeStyle = c.accent; ctx.stroke();
                ctx.textAlign = 'center'; ctx.fillStyle = c.accent;
                ctx.font = `900 28px ${qrEffFamily}`; ctx.fillText('MEJA', 982.5, 956);
                ctx.fillStyle = c.ink;
                _fitCanvasTextMiddle(ctx, displayTableNumber, 982.5, 1048, 250, 104, 52, '900');
            } else {
                ctx.fillStyle = c.accent;
                ctx.beginPath(); ctx.roundRect(890, 965, 245, 100, 24); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onAccent;
                ctx.font = `900 30px ${qrEffFamily}`; ctx.fillText('EXPRESS', 1012.5, 1015);
            }
        }
        // --------------------------------------------------------------------
        // TEMA 7: RETRO TICKET (1000 x 1340)
        // --------------------------------------------------------------------
        else if (template === 'retro_badge') {
            canvas.width = 1000;
            canvas.height = 1340;

            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(0, 0, 1000, 1340, 56); ctx.fill();
            ctx.lineWidth = 14; ctx.strokeStyle = c.primary; ctx.stroke();

            ctx.setLineDash([14, 10]); ctx.lineWidth = 5; ctx.strokeStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(36, 36, 928, 1268, 38); ctx.stroke();
            ctx.setLineDash([]);

            if (logoImg) {
                ctx.drawImage(logoImg, 340, 68, 64, 64);
            }
            ctx.textAlign = 'left'; ctx.fillStyle = c.primary;
            _fitCanvasTextMiddle(ctx, storeTitle, 420, 100, 510, 30, 18, '900');

            ctx.textAlign = 'center'; ctx.fillStyle = c.ink;
            _fitCanvasTextMiddle(ctx, headline, 500, 180, 860, 62, 32, '900');

            const rtTxt = `${subHeadline} • ${branchName}`;
            ctx.font = `900 24px ${qrEffFamily}`;
            const rtW = Math.min(860, Math.max(280, ctx.measureText(rtTxt).width + 52));
            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(500 - rtW / 2, 224, rtW, 52, 14); ctx.fill();
            ctx.fillStyle = c.onAccent;
            _fitCanvasTextMiddle(ctx, rtTxt, 500, 250, rtW - 36, 22, 13, '900');

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(225, 315, 550, 550, 32); ctx.fill();
            ctx.lineWidth = 6; ctx.strokeStyle = c.primary; ctx.stroke();
            if (qrImg) ctx.drawImage(qrImg, 255, 345, 490, 490);

            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(72, 910, 856, 120, 24); ctx.fill();
            ctx.fillStyle = c.onPrimary; ctx.textAlign = 'center';
            ctx.font = `900 28px ${qrEffFamily}`;
            ctx.fillText('1. SCAN QR', 215, 952);
            ctx.fillText('2. BAYAR', 500, 952);
            ctx.fillText(step3Title, 785, 952);
            ctx.font = `700 20px ${qrEffFamily}`;
            ctx.fillText('Kamera HP', 215, 990);
            ctx.fillText('QRIS / Kasir', 500, 990);
            ctx.fillText(isNoTable ? 'Di Counter' : 'Ke Meja', 785, 990);

            ctx.setLineDash([12, 10]); ctx.strokeStyle = _hexAlpha(c.primary, 0.45); ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(72, 1075); ctx.lineTo(928, 1075); ctx.stroke(); ctx.setLineDash([]);

            ctx.textAlign = 'left'; ctx.fillStyle = c.ink; ctx.font = `800 25px ${qrEffFamily}`;
            _drawWrappedText(ctx, noticeText, 72, 1138, isNoTable ? 620 : 580, 34, 3);

            if (!isNoTable) {
                ctx.fillStyle = c.accent;
                ctx.beginPath(); ctx.roundRect(690, 1100, 238, 170, 24); ctx.fill();
                ctx.lineWidth = 5; ctx.strokeStyle = c.ink; ctx.stroke();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onAccent;
                ctx.font = `900 24px ${qrEffFamily}`; ctx.fillText('MEJA', 809, 1135);
                _fitCanvasTextMiddle(ctx, displayTableNumber, 809, 1205, 196, 86, 42, '900');
            } else {
                ctx.fillStyle = c.accent;
                ctx.beginPath(); ctx.roundRect(700, 1135, 228, 90, 20); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onAccent;
                ctx.font = `900 30px ${qrEffFamily}`; ctx.fillText('KASIR', 814, 1180);
            }
        }
        // --------------------------------------------------------------------
        // TEMA 8: SPLIT DUAL-PANEL (1400 x 1050 LANDSCAPE 4:3)
        // --------------------------------------------------------------------
        else if (template === 'split_dual') {
            canvas.width = 1400;
            canvas.height = 1050;

            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(0, 0, 1400, 1050, 64); ctx.fill();
            ctx.lineWidth = 10; ctx.strokeStyle = c.primary; ctx.stroke();

            // Left Panel
            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(0, 0, 630, 1050, [64, 0, 0, 64]); ctx.fill();

            if (logoImg) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.roundRect(56, 56, 116, 116, 26); ctx.fill();
                ctx.drawImage(logoImg, 68, 68, 92, 92);
            }
            ctx.textAlign = 'left'; ctx.fillStyle = c.onPrimary;
            ctx.font = `900 30px ${qrEffFamily}`; ctx.fillText(storeTitle, 192, 114);

            ctx.font = `900 26px ${qrEffFamily}`;
            const pw = Math.min(500, Math.max(210, ctx.measureText(subHeadline).width + 48));
            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(56, 220, pw, 56, 14); ctx.fill();
            ctx.fillStyle = c.onAccent; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, subHeadline, 56 + pw / 2, 248, pw - 28, 26, 15, '900');

            ctx.textAlign = 'left'; ctx.fillStyle = c.onPrimary;
            ctx.font = `900 60px ${qrEffFamily}`;
            _drawWrappedText(ctx, headline, 56, 338, 520, 70, 2);
            _fitCanvasLocationText(ctx, branchName, 56, 476, 518, 24, 15, '800', c.onPrimary, 'left');

            if (!isNoTable) {
                ctx.fillStyle = c.accent;
                ctx.beginPath(); ctx.roundRect(56, 680, 518, 290, 38); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onAccent;
                ctx.font = `900 30px ${qrEffFamily}`; ctx.fillText('NOMOR MEJA', 315, 738);
                _fitCanvasTextMiddle(ctx, displayTableNumber, 315, 855, 440, 140, 64, '900');
            } else {
                ctx.fillStyle = c.accent;
                ctx.beginPath(); ctx.roundRect(56, 760, 518, 120, 28); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onAccent;
                ctx.font = `900 36px ${qrEffFamily}`; ctx.fillText('COUNTER ORDER', 315, 820);
            }

            // Right Panel QR & Notice
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(735, 65, 570, 570, 36); ctx.fill();
            ctx.lineWidth = 6; ctx.strokeStyle = _hexAlpha(c.primary, 0.35); ctx.stroke();
            if (qrImg) ctx.drawImage(qrImg, 770, 100, 500, 500);

            ctx.fillStyle = _hexAlpha(c.primary, 0.1);
            ctx.beginPath(); ctx.roundRect(700, 680, 640, 76, 18); ctx.fill();
            ctx.fillStyle = c.ink; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, `1. SCAN  •  2. BAYAR  •  ${step3Title}`, 1020, 718, 600, 27, 16, '900');

            ctx.strokeStyle = _hexAlpha(c.primary, 0.25); ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(700, 800); ctx.lineTo(1340, 800); ctx.stroke();

            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(700, 845, 130, 52, 12); ctx.fill();
            ctx.fillStyle = c.onPrimary; ctx.font = `900 26px ${qrEffFamily}`; ctx.textAlign = 'center';
            ctx.fillText('QRIS', 765, 871);

            ctx.textAlign = 'left'; ctx.fillStyle = c.ink; ctx.font = `800 25px ${qrEffFamily}`;
            _drawWrappedText(ctx, noticeText, 855, 868, 485, 34, 3);
        }
        // --------------------------------------------------------------------
        // TEMA 9: EDITORIAL MENU (1000 x 1340 PORTRAIT)
        // --------------------------------------------------------------------
        else if (template === 'editorial_cafe') {
            canvas.width = 1000;
            canvas.height = 1340;
            const innerLine = _hexAlpha(c.primary, 0.28);

            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(0, 0, 1000, 1340, 56); ctx.fill();
            ctx.lineWidth = 10; ctx.strokeStyle = c.primary; ctx.stroke();
            ctx.lineWidth = 3; ctx.strokeStyle = innerLine;
            ctx.beginPath(); ctx.roundRect(38, 38, 924, 1264, 38); ctx.stroke();

            if (logoImg) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.roundRect(310, 74, 62, 62, 14); ctx.fill();
                ctx.lineWidth = 2; ctx.strokeStyle = innerLine; ctx.stroke();
                ctx.drawImage(logoImg, 316, 80, 50, 50);
            }
            ctx.textAlign = 'left'; ctx.fillStyle = c.primary;
            _fitCanvasTextMiddle(ctx, storeTitle, 390, 105, 510, 28, 18, '900');

            ctx.textAlign = 'center'; ctx.fillStyle = c.ink;
            _fitCanvasTextMiddle(ctx, headline, 500, 194, 820, 62, 32, '900');
            ctx.fillStyle = c.accent;
            _fitCanvasTextMiddle(ctx, `${subHeadline} • ${branchName}`, 500, 246, 820, 23, 14, '800');

            ctx.strokeStyle = innerLine; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(86, 288); ctx.lineTo(914, 288); ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(225, 330, 550, 585, 28); ctx.fill();
            ctx.lineWidth = 3; ctx.strokeStyle = innerLine; ctx.stroke();
            if (qrImg) ctx.drawImage(qrImg, 255, 355, 490, 490);
            ctx.fillStyle = c.accent; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, qrCaptionText, 500, 880, 480, 24, 15, '900');

            ctx.strokeStyle = innerLine; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(86, 956); ctx.lineTo(914, 956); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(86, 1084); ctx.lineTo(914, 1084); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(362, 976); ctx.lineTo(362, 1064); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(638, 976); ctx.lineTo(638, 1064); ctx.stroke();

            [
                { num: '01', t: 'SCAN', d: 'Kamera HP', x: 224 },
                { num: '02', t: 'BAYAR', d: 'QRIS / Tunai', x: 500 },
                { num: '03', t: step3Title.replace('3. ', ''), d: step3Desc, x: 776 }
            ].forEach(st => {
                ctx.textAlign = 'center';
                ctx.fillStyle = c.accent;
                ctx.font = `900 22px ${qrEffFamily}`; ctx.fillText(st.num, st.x, 988);
                ctx.fillStyle = c.ink;
                _fitCanvasTextMiddle(ctx, st.t, st.x, 1022, 240, 26, 16, '900');
                ctx.font = `700 20px ${qrEffFamily}`; ctx.fillText(st.d, st.x, 1054);
            });

            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(86, 1126, 196, 44, 10); ctx.fill();
            ctx.fillStyle = c.onAccent; ctx.textAlign = 'center';
            ctx.font = `900 21px ${qrEffFamily}`; ctx.fillText('QRIS & TUNAI', 184, 1148);

            ctx.textAlign = 'left'; ctx.fillStyle = c.ink;
            ctx.font = `700 24px ${qrEffFamily}`;
            _drawWrappedText(ctx, noticeText, 86, 1204, isNoTable ? 610 : 580, 32, 3);

            if (!isNoTable) {
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(700, 1118, 214, 152, 24); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onPrimary;
                ctx.font = `900 22px ${qrEffFamily}`; ctx.fillText('MEJA', 807, 1149);
                _fitCanvasTextMiddle(ctx, displayTableNumber, 807, 1212, 180, 78, 40, '900');
            } else {
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(700, 1152, 214, 88, 20); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onPrimary;
                ctx.font = `900 26px ${qrEffFamily}`; ctx.fillText('COUNTER', 807, 1196);
            }
        }
        // --------------------------------------------------------------------
        // TEMA 10: NORDIC MINIMAL (1200 x 1200 SQUARE)
        // --------------------------------------------------------------------
        else if (template === 'nordic_minimal') {
            canvas.width = 1200;
            canvas.height = 1200;
            const lineClr = _hexAlpha(c.primary, 0.16);

            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(0, 0, 1200, 1200, 68); ctx.fill();
            ctx.lineWidth = 12; ctx.strokeStyle = c.primary; ctx.stroke();

            if (logoImg) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.roundRect(995, 62, 130, 130, 28); ctx.fill();
                ctx.lineWidth = 3; ctx.strokeStyle = lineClr; ctx.stroke();
                ctx.drawImage(logoImg, 1013, 80, 94, 94);
            }
            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.arc(82, 86, 10, 0, Math.PI * 2); ctx.fill();
            ctx.textAlign = 'left'; ctx.fillStyle = c.accent;
            _fitCanvasTextMiddle(ctx, `${storeTitle} • ${subHeadline}`, 106, 86, 850, 24, 15, '900');
            ctx.fillStyle = c.primary;
            _fitCanvasTextMiddle(ctx, headline, 72, 140, 890, 56, 30, '900');
            ctx.fillStyle = _hexAlpha(c.ink, 0.78);
            _fitCanvasTextMiddle(ctx, branchName, 72, 190, 890, 24, 15, '800');

            ctx.strokeStyle = lineClr; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(72, 232); ctx.lineTo(1128, 232); ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(72, 274, 515, 565, 34); ctx.fill();
            ctx.lineWidth = 3; ctx.strokeStyle = lineClr; ctx.stroke();
            if (qrImg) ctx.drawImage(qrImg, 104, 300, 451, 451);
            ctx.fillStyle = c.primary; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, qrCaptionText, 329.5, 796, 440, 24, 15, '900');

            [
                { num: '1', t: 'SCAN', d: 'Kamera HP Anda' },
                { num: '2', t: 'BAYAR', d: 'QRIS / Di Kasir' },
                { num: '3', t: step3Title.replace('3. ', ''), d: step3Desc }
            ].forEach((st, i) => {
                const y = 294 + i * 176;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.roundRect(625, y, 503, 148, 24); ctx.fill();
                ctx.lineWidth = 3; ctx.strokeStyle = lineClr; ctx.stroke();
                ctx.fillStyle = c.accent;
                ctx.beginPath(); ctx.roundRect(655, y + 38, 72, 72, 18); ctx.fill();
                ctx.fillStyle = c.onAccent; ctx.textAlign = 'center';
                ctx.font = `900 34px ${qrEffFamily}`; ctx.fillText(st.num, 691, y + 74);
                ctx.textAlign = 'left'; ctx.fillStyle = c.primary;
                _fitCanvasTextMiddle(ctx, st.t, 752, y + 56, 350, 34, 20, '900');
                ctx.fillStyle = _hexAlpha(c.ink, 0.78);
                _fitCanvasTextMiddle(ctx, st.d, 752, y + 96, 350, 24, 16, '700');
            });

            ctx.strokeStyle = lineClr; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(72, 878); ctx.lineTo(1128, 878); ctx.stroke();

            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(72, 916, 130, 50, 12); ctx.fill();
            ctx.fillStyle = c.onPrimary; ctx.textAlign = 'center';
            ctx.font = `900 24px ${qrEffFamily}`; ctx.fillText('QRIS', 137, 941);
            ctx.textAlign = 'left'; ctx.fillStyle = _hexAlpha(c.ink, 0.75);
            ctx.font = `800 24px ${qrEffFamily}`; ctx.fillText('SELF-ORDER', 220, 941);
            ctx.fillStyle = c.ink; ctx.font = `700 26px ${qrEffFamily}`;
            _drawWrappedText(ctx, noticeText, 72, 1002, isNoTable ? 760 : 710, 36, 3);

            if (!isNoTable) {
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(825, 908, 303, 224, 30); ctx.fill();
                ctx.lineWidth = 6; ctx.strokeStyle = c.accent; ctx.stroke();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onPrimary;
                ctx.font = `900 26px ${qrEffFamily}`; ctx.fillText('NO. MEJA', 976.5, 954);
                _fitCanvasTextMiddle(ctx, displayTableNumber, 976.5, 1046, 250, 108, 52, '900');
            } else {
                ctx.fillStyle = c.accent;
                ctx.beginPath(); ctx.roundRect(880, 960, 248, 100, 24); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onAccent;
                ctx.font = `900 30px ${qrEffFamily}`; ctx.fillText('COUNTER', 1004, 1010);
            }
        }
        // --------------------------------------------------------------------
        // TEMA 11: LUXURY FRAME (1000 x 1340 PORTRAIT)
        // --------------------------------------------------------------------
        else if (template === 'luxury_frame') {
            canvas.width = 1000;
            canvas.height = 1340;
            const frameLine = _hexAlpha(c.primary, 0.72);

            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(0, 0, 1000, 1340, 60); ctx.fill();
            ctx.lineWidth = 12; ctx.strokeStyle = c.primary; ctx.stroke();
            ctx.lineWidth = 3; ctx.strokeStyle = frameLine;
            ctx.beginPath(); ctx.roundRect(36, 36, 928, 1268, 40); ctx.stroke();

            if (logoImg) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(500, 118, 48, 0, Math.PI * 2); ctx.fill();
                ctx.lineWidth = 4; ctx.strokeStyle = c.primary; ctx.stroke();
                ctx.drawImage(logoImg, 464, 82, 72, 72);
            }
            ctx.textAlign = 'center'; ctx.fillStyle = c.primary;
            _fitCanvasTextMiddle(ctx, storeTitle, 500, 198, 820, 26, 16, '900');
            ctx.fillStyle = c.ink;
            _fitCanvasTextMiddle(ctx, headline, 500, 252, 840, 58, 30, '900');
            ctx.fillStyle = c.accent;
            _fitCanvasTextMiddle(ctx, `${subHeadline} • ${branchName}`, 500, 304, 820, 23, 14, '800');

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(225, 355, 550, 585, 34); ctx.fill();
            ctx.lineWidth = 5; ctx.strokeStyle = c.primary; ctx.stroke();
            if (qrImg) ctx.drawImage(qrImg, 255, 382, 490, 490);
            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(335, 880, 330, 46, 23); ctx.fill();
            ctx.fillStyle = c.primary; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, qrCaptionText, 500, 903, 300, 21, 13, '900');

            ctx.fillStyle = _hexAlpha(c.primary, 0.1);
            ctx.beginPath(); ctx.roundRect(86, 980, 828, 72, 18); ctx.fill();
            ctx.lineWidth = 2; ctx.strokeStyle = _hexAlpha(c.primary, 0.35); ctx.stroke();
            ctx.fillStyle = c.accent; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, `1. SCAN   •   2. BAYAR   •   ${step3Title}`, 500, 1016, 780, 26, 16, '900');

            ctx.strokeStyle = _hexAlpha(c.primary, 0.32); ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(86, 1094); ctx.lineTo(914, 1094); ctx.stroke();

            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(86, 1126, 192, 44, 10); ctx.fill();
            ctx.fillStyle = _contrastOn(c.primary); ctx.textAlign = 'center';
            ctx.font = `900 20px ${qrEffFamily}`; ctx.fillText('QRIS & CASH', 182, 1148);

            ctx.textAlign = 'left'; ctx.fillStyle = c.ink;
            ctx.font = `600 24px ${qrEffFamily}`;
            _drawWrappedText(ctx, noticeText, 86, 1204, isNoTable ? 600 : 570, 32, 3);

            if (!isNoTable) {
                ctx.fillStyle = _hexAlpha(c.primary, 0.16);
                ctx.beginPath(); ctx.roundRect(694, 1120, 220, 152, 24); ctx.fill();
                ctx.lineWidth = 4; ctx.strokeStyle = c.primary; ctx.stroke();
                ctx.textAlign = 'center'; ctx.fillStyle = c.primary;
                ctx.font = `900 22px ${qrEffFamily}`; ctx.fillText('MEJA', 804, 1152);
                ctx.fillStyle = c.ink;
                _fitCanvasTextMiddle(ctx, displayTableNumber, 804, 1216, 180, 78, 40, '900');
            } else {
                ctx.strokeStyle = c.primary; ctx.lineWidth = 4;
                ctx.beginPath(); ctx.roundRect(694, 1152, 220, 88, 20); ctx.stroke();
                ctx.textAlign = 'center'; ctx.fillStyle = c.primary;
                ctx.font = `900 26px ${qrEffFamily}`; ctx.fillText('COUNTER', 804, 1196);
            }
        }
        // --------------------------------------------------------------------
        // TEMA 12: BOTANICAL ARCH (1000 x 1340 PORTRAIT)
        // --------------------------------------------------------------------
        else if (template === 'botanical_arch') {
            canvas.width = 1000;
            canvas.height = 1340;
            const softTint = _hexAlpha(c.primary, 0.14);

            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.roundRect(0, 0, 1000, 1340, 68); ctx.fill();
            ctx.lineWidth = 14; ctx.strokeStyle = c.primary; ctx.stroke();

            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(45, 45, 910, 285, [180, 180, 28, 28]); ctx.fill();

            if (logoImg) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(500, 112, 42, 0, Math.PI * 2); ctx.fill();
                ctx.lineWidth = 4; ctx.strokeStyle = c.accent; ctx.stroke();
                ctx.drawImage(logoImg, 469, 81, 62, 62);
            }
            ctx.textAlign = 'center'; ctx.fillStyle = c.onPrimary;
            _fitCanvasTextMiddle(ctx, storeTitle, 500, 178, 780, 26, 16, '900');
            _fitCanvasTextMiddle(ctx, headline, 500, 228, 820, 56, 30, '900');

            const bPill = `${subHeadline} • ${branchName}`;
            ctx.font = `900 21px ${qrEffFamily}`;
            const bpW = Math.min(820, Math.max(260, ctx.measureText(bPill).width + 52));
            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.roundRect(500 - bpW / 2, 266, bpW, 44, 22); ctx.fill();
            ctx.fillStyle = c.onAccent;
            _fitCanvasTextMiddle(ctx, bPill, 500, 288, bpW - 36, 20, 13, '900');

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(215, 365, 570, 580, 40); ctx.fill();
            ctx.lineWidth = 5; ctx.strokeStyle = _hexAlpha(c.primary, 0.35); ctx.stroke();
            if (qrImg) ctx.drawImage(qrImg, 250, 392, 500, 500);
            ctx.fillStyle = c.primary; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, qrCaptionText, 500, 916, 500, 22, 14, '900');

            [
                { num: '1', t: 'SCAN', d: 'Kamera' },
                { num: '2', t: 'BAYAR', d: 'QRIS' },
                { num: '3', t: step3Title.replace('3. ', ''), d: step3Desc }
            ].forEach((st, idx) => {
                const bx = 50 + idx * 308;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.roundRect(bx, 978, 284, 118, 24); ctx.fill();
                ctx.lineWidth = 2; ctx.strokeStyle = softTint; ctx.stroke();
                ctx.fillStyle = c.accent;
                ctx.beginPath(); ctx.arc(bx + 142, 1012, 21, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = c.onAccent; ctx.textAlign = 'center';
                ctx.font = `900 22px ${qrEffFamily}`; ctx.fillText(st.num, bx + 142, 1012);
                ctx.fillStyle = c.primary;
                _fitCanvasTextMiddle(ctx, st.t, bx + 142, 1048, 248, 24, 15, '900');
                ctx.fillStyle = _hexAlpha(c.ink, 0.8);
                _fitCanvasTextMiddle(ctx, st.d, bx + 142, 1076, 248, 19, 13, '700');
            });

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(45, 1126, 910, 168, 28); ctx.fill();
            ctx.lineWidth = 3; ctx.strokeStyle = _hexAlpha(c.primary, 0.25); ctx.stroke();

            ctx.fillStyle = softTint;
            ctx.beginPath(); ctx.roundRect(75, 1152, 192, 42, 10); ctx.fill();
            ctx.fillStyle = c.primary; ctx.textAlign = 'center';
            ctx.font = `900 20px ${qrEffFamily}`; ctx.fillText('QRIS & TUNAI', 171, 1173);

            ctx.textAlign = 'left'; ctx.fillStyle = c.ink;
            ctx.font = `700 24px ${qrEffFamily}`;
            _drawWrappedText(ctx, noticeText, 75, 1220, isNoTable ? 610 : 590, 30, 2);

            if (!isNoTable) {
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(712, 1144, 212, 132, 24); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onPrimary;
                ctx.font = `900 21px ${qrEffFamily}`; ctx.fillText('MEJA', 818, 1174);
                _fitCanvasTextMiddle(ctx, displayTableNumber, 818, 1228, 172, 72, 36, '900');
            } else {
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(712, 1172, 212, 76, 20); ctx.fill();
                ctx.textAlign = 'center'; ctx.fillStyle = c.onPrimary;
                ctx.font = `900 25px ${qrEffFamily}`; ctx.fillText('COUNTER', 818, 1210);
            }
        }
        // --------------------------------------------------------------------
        // TEMA 1: CLASSIC ACRYLIC (1200 x 1200) — FIX BASELINE, OVERLAP & PIN
        // --------------------------------------------------------------------
        else {
            canvas.width = 1200;
            canvas.height = 1200;
            ctx.textBaseline = 'middle';

            const grad = ctx.createLinearGradient(0, 0, 1200, 1200);
            grad.addColorStop(0, c.bgLight);
            grad.addColorStop(0.5, c.bg);
            grad.addColorStop(1, c.bgDark);
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.roundRect(0, 0, 1200, 1200, 76); ctx.fill();
            ctx.lineWidth = 16; ctx.strokeStyle = c.accent; ctx.stroke();

            if (logoImg) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.roundRect(985, 58, 145, 145, 32); ctx.fill();
                ctx.lineWidth = 4; ctx.strokeStyle = c.accent; ctx.stroke();
                ctx.drawImage(logoImg, 1003, 76, 109, 109);
            }

            // Hitung ukuran pill subHeadline dengan font AKTIF yang sama agar tidak pernah menabrak headline
            const subScaleFont = `900 26px ${qrEffFamily}`;
            ctx.font = subScaleFont;
            const pillW = Math.min(310, Math.max(196, Math.ceil(ctx.measureText(subHeadline).width) + 48));
            const pillH = 60;
            const pillTop = 64;
            const pillCenterY = pillTop + pillH / 2;
            const rightSafeEdge = 955;
            const gapHeadToPill = 26;
            const maxHeadW = Math.max(240, rightSafeEdge - 72 - pillW - gapHeadToPill);

            ctx.textAlign = 'left';
            ctx.fillStyle = c.onBg;
            const headScale = Math.max(0.8, Math.min(1.2, Number(dText.headlineScale || 1)));
            let headSize = Math.round(56 * headScale);
            ctx.font = `900 ${headSize}px ${qrEffFamily}`;
            while (headSize > 28 && ctx.measureText(headline).width > maxHeadW) {
                headSize -= 1;
                ctx.font = `900 ${headSize}px ${qrEffFamily}`;
            }
            ctx.fillText(headline, 72, pillCenterY);
            const headW = Math.ceil(ctx.measureText(headline).width);

            const pillX = Math.min(rightSafeEdge - pillW, 72 + headW + gapHeadToPill);
            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(pillX, pillTop, pillW, pillH, 18); ctx.fill();
            ctx.fillStyle = c.accent;
            ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, subHeadline, pillX + pillW / 2, pillCenterY, pillW - 30, 26, 15, '900');

            // Baris alamat cabang dengan pin lokasi vektor tajam + auto-wrap 2 baris tanpa menabrak headline/garis
            const cleanBranch = String(branchName || '').replace(/📍/g, '').trim();
            if (cleanBranch) {
                const addrSize = 23;
                const pinSize = 22;
                const pinGap = 10;
                const addrStartX = 72 + pinSize + pinGap;
                const addrMaxW = 950 - addrStartX;
                ctx.save();
                ctx.font = `800 ${addrSize}px ${qrEffFamily}`;
                let addrLines = _wrapLines(ctx, cleanBranch, addrMaxW);
                let finalAddrSz = addrSize;
                while (addrLines.length > 2 && finalAddrSz > 16) {
                    finalAddrSz -= 1;
                    ctx.font = `800 ${finalAddrSz}px ${qrEffFamily}`;
                    addrLines = _wrapLines(ctx, cleanBranch, addrMaxW);
                }
                const addrLineH = Math.round(finalAddrSz * 1.3);
                const addrBaseY = addrLines.length > 1 ? 156 : 172;
                _drawCanvasLocPin(ctx, 72 + pinSize / 2, addrBaseY, pinSize, c.ink);
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = c.ink;
                addrLines.slice(0, 2).forEach((ln, li) => {
                    ctx.fillText(ln, addrStartX, addrBaseY + li * addrLineH);
                });
                ctx.restore();
            }

            ctx.strokeStyle = _hexAlpha(c.ink, 0.15); ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(72, 224); ctx.lineTo(1128, 224); ctx.stroke();

            // Kotak QR + pill caption terpusat presisi
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(72, 258, 495, 548, 36); ctx.fill();
            ctx.lineWidth = 4; ctx.strokeStyle = '#e2e8f0'; ctx.stroke();
            if (qrImg) ctx.drawImage(qrImg, 100, 282, 439, 439);

            ctx.fillStyle = c.primary;
            ctx.beginPath(); ctx.roundRect(96, 738, 447, 50, 25); ctx.fill();
            ctx.fillStyle = c.accent; ctx.textAlign = 'center';
            _fitCanvasTextMiddle(ctx, qrCaptionText, 319.5, 763, 412, 22, 13, '900');

            // 3 Kartu Langkah di Kanan
            const stepTitles = ['SCAN', 'BAYAR', step3Title.replace(/^3\.\s*/, '')];
            const stepDescs = ['Kamera HP / QR', 'QRIS / Kasir', step3Desc];
            for (let i = 0; i < 3; i++) {
                const y = 278 + i * 172;
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(605, y, 523, 142, 28); ctx.fill();
                ctx.fillStyle = c.accent;
                ctx.beginPath(); ctx.arc(672, y + 71, 36, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = c.onAccent;
                ctx.font = `900 34px ${qrEffFamily}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(String(i + 1), 672, y + 71);
                ctx.textAlign = 'left';
                ctx.fillStyle = c.onPrimary;
                ctx.font = `900 34px ${qrEffFamily}`;
                ctx.fillText(stepTitles[i], 732, y + 53);
                ctx.font = `700 24px ${qrEffFamily}`;
                ctx.fillText(stepDescs[i], 732, y + 93);
            }

            ctx.strokeStyle = _hexAlpha(c.ink, 0.15); ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(72, 845); ctx.lineTo(1128, 845); ctx.stroke();

            // Footer: QRIS badge + pembayaran + peringatan + kotak NO. MEJA
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.roundRect(72, 882, 145, 54, 12); ctx.fill();
            ctx.lineWidth = 3; ctx.strokeStyle = _hexAlpha(c.primary, 0.25); ctx.stroke();
            ctx.fillStyle = '#0f172a';
            ctx.font = `900 26px ${qrEffFamily}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('QRIS', 144.5, 909);

            ctx.textAlign = 'left'; ctx.fillStyle = c.ink;
            ctx.font = `900 26px ${qrEffFamily}`;
            ctx.fillText('PEMBAYARAN', 236, 909);
            ctx.font = `800 26px ${qrEffFamily}`;
            ctx.textBaseline = 'top';
            _drawWrappedText(ctx, noticeText, 72, 968, isNoTable ? 760 : 690, 38, 3);
            ctx.textBaseline = 'middle';

            if (!isNoTable) {
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(805, 875, 323, 255, 36); ctx.fill();
                ctx.lineWidth = 6; ctx.strokeStyle = c.accent; ctx.stroke();
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = c.onPrimary;
                ctx.font = `900 28px ${qrEffFamily}`;
                ctx.fillText('NO. MEJA', 966.5, 926);
                ctx.fillStyle = c.accent;
                _fitCanvasTextMiddle(ctx, displayTableNumber, 966.5, 1034, 270, 118, 56, '900');
            } else {
                ctx.fillStyle = c.primary;
                ctx.beginPath(); ctx.roundRect(885, 915, 243, 108, 28); ctx.fill();
                ctx.lineWidth = 4; ctx.strokeStyle = c.accent; ctx.stroke();
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = c.accent;
                ctx.font = `900 30px ${qrEffFamily}`;
                ctx.fillText('COUNTER', 1006.5, 969);
            }
        }

        const link = document.createElement('a');
        const fileSuffix = isNoTable ? `SelfOrder_TanpaMeja_${template}` : `Stiker_Meja_${tableNo}_${template}`;
        link.download = `Mainstay_${fileSuffix}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();

        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi(`Gambar stiker HD ${isNoTable ? 'Self-Order' : `Meja ${tableNo}`} berhasil diunduh!`, "success");
        }
    } catch (e) {
        console.error("Gagal unduh QR:", e);
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi("Gagal mengunduh gambar stiker.", "error");
        }
    }
};

window.salinUrlQrMeja = () => {
    const tableNo = window.qrMejaState.nomorMeja || '01';
    const targetUrl = window.getQrMejaTargetUrl(tableNo);
    const isNoTable = window.isQrMejaNoTable(tableNo);

    navigator.clipboard?.writeText(targetUrl).then(() => {
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi(isNoTable ? "Link Self-Order berhasil disalin!" : `Link Meja ${tableNo} berhasil disalin!`, "success");
        }
    }).catch(() => {
        const inp = document.createElement('input');
        inp.value = targetUrl;
        document.body.appendChild(inp);
        inp.select();
        document.execCommand('copy');
        inp.remove();
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi("Link berhasil disalin!", "success");
        }
    });
};

window.bukaTestPelangganMeja = () => {
    const tableNo = window.qrMejaState.nomorMeja || '01';
    const targetUrl = window.getQrMejaTargetUrl(tableNo);
    const link = document.createElement('a');
    link.href = targetUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
};
