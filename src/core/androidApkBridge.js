// Native bridge integration for Mainstay POS Android APK (Capacitor)
// On Web/PWA (where window.AndroidPOS is absent), this module is a complete no-op.

const BT_MAC_KEY = 'mainstay_last_bt_mac';
const BT_NAME_KEY = 'mainstay_last_bt_printer';
const DEFAULT_GITHUB_APK_REPO = 'elmusaqi/menu-mainstay';
const GITHUB_UPDATE_CACHE_KEY = 'mainstay_gh_apk_update_cache_v1';
const GITHUB_UPDATE_COOLDOWN_MS = 6 * 60 * 60 * 1000;
const GITHUB_ERROR_COOLDOWN_MS = 30 * 60 * 1000;
let _githubReleaseInFlight = null;

function getNative() {
    return typeof window !== 'undefined' && window.AndroidPOS ? window.AndroidPOS : null;
}

function uint8ToBase64(bytes) {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
        const sub = bytes.subarray(i, Math.min(i + chunk, bytes.length));
        binary += String.fromCharCode.apply(null, sub);
    }
    return btoa(binary);
}

function safeJsonParse(raw, fallback) {
    try {
        return JSON.parse(raw);
    } catch (_) {
        return fallback;
    }
}

function notify(msg, type = 'info') {
    if (typeof window.tampilkanNotifikasi === 'function') {
        window.tampilkanNotifikasi(msg, type);
    }
}

function showNativeBluetoothPickerModal(printers, onSelect) {
    const existing = document.getElementById('modal-android-bt-picker');
    if (existing) existing.remove();

    const native = getNative();
    const btEnabled = native && typeof native.isBluetoothEnabled === 'function' ? Boolean(native.isBluetoothEnabled()) : true;
    const sorted = [...printers].sort((a, b) => (b.likelyPrinter ? 1 : 0) - (a.likelyPrinter ? 1 : 0));
    const savedMac = localStorage.getItem(BT_MAC_KEY) || '';

    const wrap = document.createElement('div');
    wrap.id = 'modal-android-bt-picker';
    wrap.className = 'fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4';
    wrap.innerHTML = `
        <div class="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div class="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
                <div>
                    <h3 class="text-sm font-black tracking-tight">Pilih Printer Thermal Bluetooth</h3>
                    <p class="text-[11px] text-slate-300 mt-0.5">Perangkat yang sudah di-pair di Pengaturan HP</p>
                </div>
                <button type="button" id="btn-close-bt-picker" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-bold flex items-center justify-center">✕</button>
            </div>
            <div class="p-4 max-h-72 overflow-y-auto space-y-2">
                ${!btEnabled ? `
                    <div class="p-3.5 rounded-2xl border border-amber-300 bg-amber-50 text-amber-900 text-xs space-y-2 mb-2">
                        <p class="font-black">Bluetooth HP Belum Aktif</p>
                        <p class="text-[11px] text-amber-800 leading-snug">Aktifkan Bluetooth di Pengaturan HP lalu pasangkan printer thermal Anda.</p>
                        <button type="button" id="btn-bt-open-settings-top" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px]">Buka Pengaturan Bluetooth</button>
                    </div>
                ` : ''}
                ${sorted.length === 0 ? `
                    <div class="text-center py-5 px-3">
                        <p class="text-sm font-bold text-slate-800">Belum Ada Printer Ter-pair</p>
                        <p class="text-xs text-slate-500 mt-1">Pasangkan printer thermal (RPP/Xprinter/Panda/Epson) di <b>Pengaturan Bluetooth HP</b> terlebih dahulu, lalu coba lagi.</p>
                    </div>
                ` : sorted.map((p) => {
                    const isSaved = p.address === savedMac;
                    return `
                        <button type="button" data-mac="${String(p.address).replace(/"/g, '&quot;')}" data-name="${String(p.name).replace(/"/g, '&quot;')}"
                            class="bt-pick-row w-full text-left px-4 py-3 rounded-2xl border transition flex items-center justify-between gap-3 ${isSaved ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-300'}">
                            <div class="min-w-0">
                                <p class="text-xs font-black text-slate-900 truncate">${String(p.name || 'Printer Bluetooth')}</p>
                                <p class="text-[11px] text-slate-500 font-mono truncate">${String(p.address)}</p>
                            </div>
                            <span class="text-[10px] font-extrabold px-2 py-1 rounded-full shrink-0 ${p.likelyPrinter ? 'bg-amber-200 text-amber-900' : 'bg-slate-200 text-slate-700'}">
                                ${isSaved ? 'Terpilih' : (p.likelyPrinter ? 'Printer' : 'Pilih')}
                            </span>
                        </button>
                    `;
                }).join('')}
            </div>
            <div class="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                <div class="flex items-center gap-1.5">
                    ${native && typeof native.openBluetoothSettings === 'function' ? `
                        <button type="button" id="btn-bt-open-settings" class="px-3 py-2 rounded-xl text-[11px] font-extrabold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200">Pengaturan BT</button>
                    ` : ''}
                    ${savedMac ? `
                        <button type="button" id="btn-bt-disconnect" class="px-3 py-2 rounded-xl text-[11px] font-extrabold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200">Putuskan</button>
                    ` : ''}
                </div>
                <button type="button" id="btn-cancel-bt-picker" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-200/80 hover:bg-slate-200">Tutup</button>
            </div>
        </div>
    `;

    document.body.appendChild(wrap);
    const close = () => wrap.remove();
    wrap.querySelector('#btn-close-bt-picker')?.addEventListener('click', close);
    wrap.querySelector('#btn-cancel-bt-picker')?.addEventListener('click', close);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });

    const openBt = () => {
        if (native && typeof native.openBluetoothSettings === 'function') {
            native.openBluetoothSettings();
        }
    };
    wrap.querySelector('#btn-bt-open-settings')?.addEventListener('click', openBt);
    wrap.querySelector('#btn-bt-open-settings-top')?.addEventListener('click', openBt);
    wrap.querySelector('#btn-bt-disconnect')?.addEventListener('click', () => {
        localStorage.removeItem(BT_MAC_KEY);
        localStorage.removeItem(BT_NAME_KEY);
        if (window.btThermalPrinter && typeof window.btThermalPrinter.updateUI === 'function') {
            window.btThermalPrinter.updateUI('Printer Bluetooth Belum Tersambung', 'Klik "Pindai" untuk memilih printer thermal Bluetooth Anda', false);
        }
        notify('Koneksi printer Bluetooth diputus.', 'info');
        close();
    });

    wrap.querySelectorAll('.bt-pick-row').forEach((btn) => {
        btn.addEventListener('click', () => {
            const mac = btn.getAttribute('data-mac');
            const name = btn.getAttribute('data-name') || 'Printer Thermal';
            close();
            if (typeof onSelect === 'function') onSelect({ address: mac, name });
        });
    });
}

function openAndroidApkSettingsModal() {
    const native = getNative();
    if (!native) return;
    const existing = document.getElementById('modal-android-apk-settings');
    if (existing) existing.remove();

    const info = safeJsonParse(native.getAppInfo(), {});
    const bgActive = Boolean(native.isBackgroundModeRunning());
    const batteryOk = Boolean(native.isIgnoringBatteryOptimizations());
    const fullScreenOk = typeof native.canUseFullScreenIntent === 'function' ? Boolean(native.canUseFullScreenIntent()) : true;
    const keepScreenOn = typeof native.isKeepScreenOn === 'function' ? Boolean(native.isKeepScreenOn()) : Boolean(info.keepScreenOn);
    const btEnabled = typeof native.isBluetoothEnabled === 'function' ? Boolean(native.isBluetoothEnabled()) : Boolean(info.bluetoothEnabled);
    const onlineNow = Boolean(info.online);
    const savedPrinter = localStorage.getItem(BT_NAME_KEY) || 'Belum dipilih';

    const wrap = document.createElement('div');
    wrap.id = 'modal-android-apk-settings';
    wrap.className = 'fixed inset-0 z-[9998] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4';
    wrap.innerHTML = `
        <div class="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90dvh] flex flex-col">
            <div class="px-5 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
                <div>
                    <h3 class="text-sm font-black tracking-tight">Pengaturan APK Mainstay POS</h3>
                    <p class="text-[11px] text-amber-300 font-bold mt-0.5">v${info.versionName || '1.0'} • Android API ${info.sdkInt || '-'}</p>
                </div>
                <button type="button" id="btn-close-apk-cfg" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-bold flex items-center justify-center">✕</button>
            </div>
            <div class="p-4 space-y-2.5 text-xs overflow-y-auto">
                <div class="grid grid-cols-2 gap-2">
                    <div class="px-3 py-2 rounded-2xl border ${onlineNow ? 'border-emerald-200 bg-emerald-50/80 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'} flex items-center gap-2 font-black text-[11px]">
                        <span class="w-2 h-2 rounded-full ${onlineNow ? 'bg-emerald-500' : 'bg-rose-500'}"></span>
                        <span>${onlineNow ? 'Jaringan Online' : 'Mode Offline'}</span>
                    </div>
                    <div class="px-3 py-2 rounded-2xl border ${btEnabled ? 'border-indigo-200 bg-indigo-50/80 text-indigo-800' : 'border-amber-200 bg-amber-50 text-amber-800'} flex items-center gap-2 font-black text-[11px]">
                        <span class="w-2 h-2 rounded-full ${btEnabled ? 'bg-indigo-500' : 'bg-amber-500'}"></span>
                        <span>${btEnabled ? 'Bluetooth Aktif' : 'Bluetooth Mati'}</span>
                    </div>
                </div>

                <div class="p-3.5 rounded-2xl border ${bgActive ? 'border-emerald-200 bg-emerald-50/70' : 'border-slate-200 bg-slate-50'} flex items-center justify-between gap-3">
                    <div>
                        <p class="font-black text-slate-900">Mode Belakang Layar</p>
                        <p class="text-[11px] text-slate-600 mt-0.5">${bgActive ? 'Aktif — kasir & pesanan tetap dipantau' : 'Nonaktif — bisa dimatikan Android'}</p>
                    </div>
                    <button type="button" id="btn-apk-toggle-bg" class="px-3 py-1.5 rounded-xl font-extrabold text-[11px] shrink-0 ${bgActive ? 'bg-rose-500 text-white' : 'bg-emerald-600 text-white'}">
                        ${bgActive ? 'Matikan' : 'Aktifkan'}
                    </button>
                </div>

                <div class="p-3.5 rounded-2xl border ${keepScreenOn ? 'border-emerald-200 bg-emerald-50/70' : 'border-slate-200 bg-slate-50'} flex items-center justify-between gap-3">
                    <div>
                        <p class="font-black text-slate-900">Layar Tetap Menyala</p>
                        <p class="text-[11px] text-slate-600 mt-0.5">${keepScreenOn ? 'Aktif — cocok untuk kasir stand-by' : 'Ikuti waktu layar mati HP'}</p>
                    </div>
                    <button type="button" id="btn-apk-toggle-screen" class="px-3 py-1.5 rounded-xl font-extrabold text-[11px] shrink-0 ${keepScreenOn ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-700'}">
                        ${keepScreenOn ? 'Aktif' : 'Mati'}
                    </button>
                </div>

                <div class="p-3.5 rounded-2xl border ${batteryOk ? 'border-emerald-200 bg-emerald-50/70' : 'border-amber-200 bg-amber-50/80'} flex items-center justify-between gap-3">
                    <div>
                        <p class="font-black text-slate-900">Baterai Tanpa Pembatasan</p>
                        <p class="text-[11px] text-slate-600 mt-0.5">${batteryOk ? 'Sudah diizinkan (aman)' : 'Wajib agar APK tidak tertidur'}</p>
                    </div>
                    <button type="button" id="btn-apk-battery" class="px-3 py-1.5 rounded-xl font-extrabold text-[11px] shrink-0 bg-amber-500 text-slate-950">
                        Atur
                    </button>
                </div>

                <div class="p-3.5 rounded-2xl border ${fullScreenOk ? 'border-emerald-200 bg-emerald-50/70' : 'border-amber-200 bg-amber-50/80'} flex items-center justify-between gap-3">
                    <div>
                        <p class="font-black text-slate-900">Pop-Up Order Layar Penuh</p>
                        <p class="text-[11px] text-slate-600 mt-0.5">${fullScreenOk ? 'Aktif — notif muncul menonjol saat layar terkunci' : 'Izinkan agar pop-up mirip orderan driver'}</p>
                    </div>
                    <button type="button" id="btn-apk-fullscreen-alert" class="px-3 py-1.5 rounded-xl font-extrabold text-[11px] shrink-0 ${fullScreenOk ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-slate-950'}">
                        ${fullScreenOk ? 'Cek' : 'Izinkan'}
                    </button>
                </div>

                <div class="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                    <div class="min-w-0">
                        <p class="font-black text-slate-900">Printer Thermal Bluetooth</p>
                        <p class="text-[11px] text-slate-600 truncate mt-0.5">${savedPrinter}</p>
                    </div>
                    <button type="button" id="btn-apk-bt" class="px-3 py-1.5 rounded-xl font-extrabold text-[11px] shrink-0 bg-slate-900 text-white">
                        Pilih
                    </button>
                </div>

                <div class="grid grid-cols-2 gap-2 pt-1">
                    <button type="button" id="btn-apk-perms" class="px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-extrabold text-slate-700 hover:bg-slate-50">
                        Izinkan Akses POS
                    </button>
                    <button type="button" id="btn-apk-app-settings" class="px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-extrabold text-slate-700 hover:bg-slate-50">
                        Izin Aplikasi
                    </button>
                    <button type="button" id="btn-apk-test-notif" class="px-3 py-2.5 rounded-2xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 font-extrabold text-indigo-800">
                        Tes Notifikasi
                    </button>
                    <button type="button" id="btn-apk-min" class="px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-extrabold text-slate-700 hover:bg-slate-50">
                        Minimalkan APK
                    </button>
                </div>
                <button type="button" id="btn-apk-check-update" class="w-full px-3 py-2.5 rounded-2xl border border-amber-200 bg-amber-50 hover:bg-amber-100 font-extrabold text-amber-800">
                    Cek Update APK Terbaru
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(wrap);
    const close = () => wrap.remove();
    wrap.querySelector('#btn-close-apk-cfg')?.addEventListener('click', close);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });

    wrap.querySelector('#btn-apk-toggle-bg')?.addEventListener('click', () => {
        if (native.isBackgroundModeRunning()) {
            native.stopBackgroundMode();
            notify('Mode belakang layar dimatikan.', 'info');
        } else {
            native.startBackgroundMode('Mainstay POS Aktif', 'Memantau pesanan & sinkronisasi kasir di belakang layar');
            notify('Mode belakang layar diaktifkan.', 'success');
        }
        setTimeout(() => openAndroidApkSettingsModal(), 250);
    });

    wrap.querySelector('#btn-apk-toggle-screen')?.addEventListener('click', () => {
        const next = !keepScreenOn;
        native.setKeepScreenOn(next);
        native.hapticFeedback?.('light');
        notify(next ? 'Layar akan tetap menyala selama kasir aktif.' : 'Layar mengikuti pengaturan tidur HP.', 'info');
        setTimeout(() => openAndroidApkSettingsModal(), 160);
    });

    wrap.querySelector('#btn-apk-battery')?.addEventListener('click', () => {
        native.requestBatteryOptimizationExemption();
    });

    wrap.querySelector('#btn-apk-fullscreen-alert')?.addEventListener('click', () => {
        if (typeof native.openFullScreenIntentSettings === 'function') {
            native.openFullScreenIntentSettings();
        } else if (typeof native.openAppDetailsSettings === 'function') {
            native.openAppDetailsSettings();
        }
    });

    wrap.querySelector('#btn-apk-bt')?.addEventListener('click', () => {
        close();
        if (window.btThermalPrinter && typeof window.btThermalPrinter.scanAndConnect === 'function') {
            window.btThermalPrinter.scanAndConnect(true);
        }
    });

    wrap.querySelector('#btn-apk-perms')?.addEventListener('click', () => {
        native.requestPosPermissions();
        notify('Meminta izin Notifikasi, Kamera, GPS & Bluetooth...', 'info');
    });

    wrap.querySelector('#btn-apk-app-settings')?.addEventListener('click', () => {
        if (typeof native.openAppDetailsSettings === 'function') {
            native.openAppDetailsSettings();
        }
    });

    wrap.querySelector('#btn-apk-test-notif')?.addEventListener('click', () => {
        native.hapticFeedback?.('success');
        if (typeof native.showNativeOrderNotification === 'function') {
            native.showNativeOrderNotification('Tes Notifikasi Mainstay POS', 'Notifikasi pesanan & getaran aktif dan siap digunakan!', 99001);
        }
        notify('Notifikasi tes dikirim ke panel notifikasi HP.', 'success');
    });

    wrap.querySelector('#btn-apk-min')?.addEventListener('click', () => {
        close();
        native.minimizeToBackground();
    });

    wrap.querySelector('#btn-apk-check-update')?.addEventListener('click', () => {
        checkApkUpdateAvailable(true);
    });
}

function patchBluetoothPrinterForAndroid(native) {
    const bt = window.btThermalPrinter;
    if (!bt || bt._androidNativePatched) return;
    bt._androidNativePatched = true;

    const origIsConnected = bt.isConnected?.bind(bt);
    const origWriteBytes = bt._writeBytes?.bind(bt);
    const origAutoDetect = bt.autoDetectKnown?.bind(bt);
    const origScanAndConnect = bt.scanAndConnect?.bind(bt);

    bt.isConnected = function () {
        if (localStorage.getItem(BT_MAC_KEY)) return true;
        return origIsConnected ? origIsConnected() : false;
    };

    bt.autoDetectKnown = async function () {
        const list = safeJsonParse(native.listPairedBluetoothPrinters(), []);
        const savedMac = localStorage.getItem(BT_MAC_KEY) || '';
        const match = list.find((p) => p.address === savedMac) || list.find((p) => p.likelyPrinter);
        if (match) {
            localStorage.setItem(BT_MAC_KEY, match.address);
            localStorage.setItem(BT_NAME_KEY, match.name);
            if (typeof this.updateUI === 'function') {
                this.updateUI(`Tersambung: ${match.name}`, `Mode Native APK (${window._thermalPaperWidth || '58mm'})`, true);
            }
            return true;
        }
        return origAutoDetect ? origAutoDetect() : false;
    };

    bt.scanAndConnect = async function (userInitiated = true) {
        const list = safeJsonParse(native.listPairedBluetoothPrinters(), []);
        if (list.length === 0 && !userInitiated) {
            return origScanAndConnect ? origScanAndConnect(false) : false;
        }
        return new Promise((resolve) => {
            showNativeBluetoothPickerModal(list, (picked) => {
                localStorage.setItem(BT_MAC_KEY, picked.address);
                localStorage.setItem(BT_NAME_KEY, picked.name);
                if (typeof this.updateUI === 'function') {
                    this.updateUI(`Tersambung: ${picked.name}`, `Mode Native APK (${window._thermalPaperWidth || '58mm'})`, true);
                }
                notify(`Printer dipilih: ${picked.name}`, 'success');
                resolve(true);
            });
        });
    };

    bt._writeBytes = async function (bytes) {
        const mac = localStorage.getItem(BT_MAC_KEY);
        if (mac) {
            const b64 = uint8ToBase64(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
            const rawResp = native.printEscPosBluetooth(mac, b64);
            const resp = safeJsonParse(rawResp, { ok: false, error: 'Gagal mengirim data printer.' });
            if (!resp.ok) throw new Error(resp.error || 'Gagal cetak Bluetooth.');
            return true;
        }
        if (origWriteBytes) return origWriteBytes(bytes);
        throw new Error('Printer Bluetooth belum dipilih.');
    };
}

function patchPrintingForAndroid(native) {
    // Patch window.print() agar memanggil Android PrintManager asli
    window.print = function () {
        const jobTitle = document.title || 'Struk Mainstay POS';
        native.printCurrentPage(jobTitle);
    };

    // Patch cetak HTML via hidden iframe agar langsung masuk Android PrintManager
    if (typeof window._printHtmlViaHiddenIframe === 'function' && !window._printHtmlViaHiddenIframe._androidPatched) {
        const patchedIframePrint = (htmlDoc, jobTitle) => {
            const mode = /size\s*:\s*A4/i.test(String(htmlDoc || '')) ? 'a4' : 'thermal';
            native.printHtml(String(htmlDoc || ''), jobTitle || document.title || 'Struk Mainstay POS', mode);
        };
        patchedIframePrint._androidPatched = true;
        window._printHtmlViaHiddenIframe = patchedIframePrint;
    }

    // Patch cetakLangsungAtauPindaiBluetooth agar langsung memakai Bluetooth Classic Native
    if (typeof window.cetakLangsungAtauPindaiBluetooth === 'function' && !window.cetakLangsungAtauPindaiBluetooth._androidPatched) {
        const origDirect = window.cetakLangsungAtauPindaiBluetooth;
        const patchedDirect = async (opts = {}) => {
            const { title = 'Struk Mainstay POS', htmlContent = '' } = opts;
            const width = window._thermalPaperWidth || '58mm';
            patchBluetoothPrinterForAndroid(native);
            const bt = window.btThermalPrinter;
            if (bt && localStorage.getItem(BT_MAC_KEY)) {
                try {
                    const bytes = await bt.buildEscPosBytesFromHtml(htmlContent, width);
                    await bt._writeBytes(bytes);
                    notify(`Mencetak ke ${localStorage.getItem(BT_NAME_KEY) || 'Printer Bluetooth'}...`, 'success');
                    return true;
                } catch (err) {
                    notify('Gagal Bluetooth, membuka cetak Android: ' + (err.message || err), 'warning');
                }
            }
            if (typeof window._buildUniversalStandaloneDoc === 'function') {
                const standalone = window._buildUniversalStandaloneDoc({ title, htmlContent, mode: 'thermal', widthMode: width });
                native.printHtml(standalone, title, 'thermal');
                return true;
            }
            return origDirect(opts);
        };
        patchedDirect._androidPatched = true;
        window.cetakLangsungAtauPindaiBluetooth = patchedDirect;
    }
    // Patch eksekusiPrintThermalUniversal agar tidak memicu fallback PDF ganda di APK
    if (typeof window.eksekusiPrintThermalUniversal === 'function' && !window.eksekusiPrintThermalUniversal._androidPatched) {
        const patchedThermal = (opts = {}) => {
            const { title = 'Struk Mainstay POS', htmlContent = '' } = opts;
            const width = window._thermalPaperWidth || '58mm';
            if (typeof window._buildUniversalStandaloneDoc === 'function') {
                const standalone = window._buildUniversalStandaloneDoc({ title, htmlContent, mode: 'thermal', widthMode: width });
                native.printHtml(standalone, title, 'thermal');
                return;
            }
            native.printCurrentPage(title);
        };
        patchedThermal._androidPatched = true;
        window.eksekusiPrintThermalUniversal = patchedThermal;
    }

    // Pastikan WhatsApp selalu terbuka langsung via Intent native Android di dalam APK
    if (typeof window.openWhatsAppDirect === 'function' && !window.openWhatsAppDirect._androidPatched) {
        const patchedWa = (rawPhone, pesan = '') => {
            const clean = String(rawPhone || '').replace(/\D/g, '');
            const phone = clean.startsWith('0') ? '62' + clean.slice(1) : clean;
            const encoded = encodeURIComponent(String(pesan || ''));
            const deep = phone ? `whatsapp://send?phone=${phone}&text=${encoded}` : `whatsapp://send?text=${encoded}`;
            native.openExternalUrl(deep);
        };
        patchedWa._androidPatched = true;
        window.openWhatsAppDirect = patchedWa;
    }

    // Pastikan seluruh tautan eksternal terbuka mulus via Intent OS Android
    if (typeof window._openExternalLinkSafe === 'function' && !window._openExternalLinkSafe._androidPatched) {
        const patchedExt = (url) => {
            if (url && typeof native.openExternalUrl === 'function') {
                native.openExternalUrl(String(url));
            }
        };
        patchedExt._androidPatched = true;
        window._openExternalLinkSafe = patchedExt;
    }

    // Patch Share Sheet struk/laporan agar selalu menggunakan FileProvider native Android
    if (typeof window.shareElementLangsungNative === 'function' && !window.shareElementLangsungNative._androidPatched && typeof native.shareBase64File === 'function') {
        const origShareEl = window.shareElementLangsungNative;
        const patchedShareEl = async (opts = {}) => {
            const { title = 'Bagikan Struk', elementId = '', filename = 'Mainstay_Struk', textSummary = '', triggerBtnId = '' } = opts;
            const targetEl = elementId ? document.getElementById(elementId) : null;
            if (!targetEl || typeof window.html2canvas !== 'function') {
                return origShareEl(opts);
            }
            const btn = triggerBtnId ? document.getElementById(triggerBtnId) : null;
            const origHtml = btn ? btn.innerHTML : '';
            if (btn) {
                btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
                btn.disabled = true;
            }
            try {
                const safeName = String(filename || 'Mainstay_Struk').replace(/[^a-zA-Z0-9_-]+/g, '_');
                const canvas = await window.html2canvas(targetEl, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false });
                const dataUrl = canvas.toDataURL('image/png');
                const ok = native.shareBase64File(dataUrl, `${safeName}.png`, 'image/png', title || 'Bagikan Struk Mainstay POS', textSummary || '');
                if (!ok) return origShareEl(opts);
            } catch (_) {
                return origShareEl(opts);
            } finally {
                if (btn) {
                    btn.innerHTML = origHtml;
                    btn.disabled = false;
                }
            }
        };
        patchedShareEl._androidPatched = true;
        window.shareElementLangsungNative = patchedShareEl;
    }

    if (typeof window.shareUniversalPrintPng === 'function' && !window.shareUniversalPrintPng._androidPatched && typeof native.shareBase64File === 'function') {
        const origShareUniv = window.shareUniversalPrintPng;
        const patchedShareUniv = async () => {
            const btn = document.getElementById('btn-universal-share');
            const origHtml = btn ? btn.innerHTML : '';
            if (btn) {
                btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Menyiapkan...</span>';
                btn.disabled = true;
            }
            try {
                const canvas = typeof window._captureUniversalPrintCanvas === 'function'
                    ? await window._captureUniversalPrintCanvas()
                    : null;
                if (!canvas) return origShareUniv();
                const safeTitle = String(window._activeUniversalPrintState?.title || 'Struk_Mainstay').replace(/[^a-zA-Z0-9_-]+/g, '_');
                const dataUrl = canvas.toDataURL('image/png');
                const ok = native.shareBase64File(dataUrl, `${safeTitle}.png`, 'image/png', 'Bagikan Struk Mainstay POS', window._activeUniversalPrintState?.title || 'Mainstay POS');
                if (!ok) return origShareUniv();
            } catch (_) {
                return origShareUniv();
            } finally {
                if (btn) {
                    btn.innerHTML = origHtml;
                    btn.disabled = false;
                }
            }
        };
        patchedShareUniv._androidPatched = true;
        window.shareUniversalPrintPng = patchedShareUniv;
    }

    // Tambahkan getaran haptic native Android saat pesanan berhasil dikirim
    if (typeof window.playOrderSentSound === 'function' && !window.playOrderSentSound._androidHapticPatched && typeof native.hapticFeedback === 'function') {
        const origSent = window.playOrderSentSound;
        const patchedSent = (...args) => {
            try { native.hapticFeedback('success'); } catch (_) {}
            return origSent(...args);
        };
        patchedSent._androidHapticPatched = true;
        window.playOrderSentSound = patchedSent;
    }
}

function patchDataDownloadsForAndroid(native) {
    document.addEventListener('click', (e) => {
        const a = e.target?.closest?.('a[download]');
        if (!a) return;
        const href = a.getAttribute('href') || '';
        if (!href.startsWith('data:')) return;
        e.preventDefault();
        const filename = a.getAttribute('download') || `mainstay-${Date.now()}.png`;
        const mimeMatch = href.match(/^data:([^;,]+)/i);
        const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
        native.saveBase64File(href, filename, mime);
    }, true);
}

const APK_POPUP_DISMISS_DATE_KEY = 'mainstay_apk_popup_dismiss_date_v2';
const APK_POPUP_SESSION_KEY = 'mainstay_apk_popup_shown_session_v2';
const ANDROID_APK_PACKAGE_NAME = 'com.mainstaydrink.pos';
const ANDROID_APK_DEEP_LINK_SCHEME = 'mainstaypos';
const ANDROID_APK_DEEP_LINK_HOST = 'open';

function getTodayDateKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function getGithubDirectLatestApkUrl() {
    const repo = getEffectiveGithubApkRepo();
    return `https://github.com/${repo}/releases/latest/download/mainstay-pos.apk`;
}

function getCachedGithubApkRelease() {
    try {
        const repo = getEffectiveGithubApkRepo();
        const cached = JSON.parse(localStorage.getItem(GITHUB_UPDATE_CACHE_KEY) || 'null');
        if (cached && cached.repo === repo && cached.release && cached.release.url) {
            return cached.release;
        }
    } catch (_) {}
    return null;
}

function getEffectiveApkDownloadUrl() {
    const ghCached = getCachedGithubApkRelease();
    if (ghCached && /^https?:\/\//i.test(String(ghCached.url || ''))) {
        return String(ghCached.url).trim();
    }
    const rawSettings = window.storeSettings || window.safeStorageGetJson?.('mainstay_store_settings', {}) || {};
    const manualUrl = String(rawSettings.apk_download_url || window.MAINSTAY_APK_DOWNLOAD_URL || '').trim();
    if (/^https?:\/\//i.test(manualUrl)) return manualUrl;
    return getGithubDirectLatestApkUrl();
}

function isApkPromoPopupEnabled() {
    const rawSettings = window.storeSettings || window.safeStorageGetJson?.('mainstay_store_settings', {}) || {};
    return rawSettings.apk_promo_popup_enabled !== false;
}

function isAndroidBrowser() {
    try {
        return /\bAndroid\b/i.test(String(navigator.userAgent || ''));
    } catch (_) {
        return false;
    }
}

function buildAndroidIntentOpenOrInstallUrl(fallbackDownloadUrl) {
    const encodedFallback = encodeURIComponent(String(fallbackDownloadUrl || '').trim());
    return `intent://${ANDROID_APK_DEEP_LINK_HOST}#Intent;scheme=${ANDROID_APK_DEEP_LINK_SCHEME};package=${ANDROID_APK_PACKAGE_NAME};S.browser_fallback_url=${encodedFallback};end`;
}

function openOrInstallAndroidApk(targetUrl) {
    const safeUrl = /^https?:\/\//i.test(String(targetUrl || ''))
        ? String(targetUrl).trim()
        : getGithubDirectLatestApkUrl();

    if (isAndroidBrowser()) {
        // Di Android: coba buka APK yang sudah terpasang lewat intent://.
        // Jika APK belum terpasang, Android otomatis mengalihkan ke fallback URL GitHub Releases untuk langsung download/install.
        const intentUrl = buildAndroidIntentOpenOrInstallUrl(safeUrl);
        notify('Membuka Mainstay POS APK (otomatis install jika belum terpasang)...', 'info');
        window.location.href = intentUrl;
        return;
    }

    const a = document.createElement('a');
    a.href = safeUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
    notify('Mengunduh APK terbaru dari GitHub Releases untuk di-install...', 'success');
}

function closeApkDownloadPopup(dontShowToday = false) {
    const modal = document.getElementById('modal-apk-download-promo');
    if (modal && !modal.dataset.closing) {
        modal.dataset.closing = '1';
        modal.classList.remove('apk-promo-backdrop-in');
        modal.classList.add('apk-promo-backdrop-out');
        const card = modal.querySelector('#apk-promo-card');
        if (card) {
            card.classList.remove('apk-promo-card-in');
            card.classList.add('apk-promo-card-out');
        }
        if (modal._escHandler) {
            document.removeEventListener('keydown', modal._escHandler);
        }
        setTimeout(() => modal.remove(), 210);
    }
    try {
        sessionStorage.setItem(APK_POPUP_SESSION_KEY, '1');
        if (dontShowToday) {
            localStorage.setItem(APK_POPUP_DISMISS_DATE_KEY, getTodayDateKey());
        }
    } catch (_) {}
}

function openApkDownloadPopup(force = false) {
    // Jangan pernah tampilkan pop-up install APK saat sudah di dalam APK Android
    if (getNative()) return;
    if (!force && !isApkPromoPopupEnabled()) return;
    if (document.getElementById('modal-apk-download-promo')) return;

    const rawSettings = window.storeSettings || window.safeStorageGetJson?.('mainstay_store_settings', {}) || {};
    const storeName = String(rawSettings.store_title || 'Mainstay Drink').trim();
    const storeLogo = String(rawSettings.store_logo || 'logo-192.png').trim();
    const repo = getEffectiveGithubApkRepo();
    const cachedRelease = getCachedGithubApkRelease();
    const resolvedDirectUrl = cachedRelease?.url || getGithubDirectLatestApkUrl();
    const formatReleaseBadge = (rel) => {
        if (!rel || !rel.remoteName) return `GitHub Releases · ${repo}`;
        const sizeMb = rel.assetSize > 0 ? ` · ${(rel.assetSize / (1024 * 1024)).toFixed(1)} MB` : '';
        return `GitHub Releases · v${rel.remoteName}${sizeMb}`;
    };

    const wrap = document.createElement('div');
    wrap.id = 'modal-apk-download-promo';
    wrap.className = 'apk-promo-backdrop-in fixed inset-0 z-[9990] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'apk-promo-title');
    wrap.innerHTML = `
        <div id="apk-promo-card" class="apk-promo-card-in relative w-full max-w-[360px] bg-white rounded-[28px] shadow-[0_24px_60px_rgba(15,23,42,0.28)] border border-slate-100 overflow-hidden px-6 pt-7 pb-6 text-center">
            <button type="button" id="btn-apk-promo-exit" aria-label="Tutup"
                class="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 hover:rotate-90 active:scale-95 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-all duration-200 cursor-pointer">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                    <path d="M6 6l12 12M18 6L6 18"/>
                </svg>
            </button>

            <div class="apk-promo-logo-float mx-auto w-20 h-20 rounded-3xl bg-white ring-4 ring-amber-50 border border-amber-100/80 flex items-center justify-center p-2.5 mb-3.5">
                <img src="${storeLogo.replace(/"/g, '&quot;')}" alt="${storeName.replace(/"/g, '&quot;')}" class="w-full h-full object-contain rounded-xl" onerror="this.src='logo-192.png'" />
            </div>

            <div class="apk-promo-item-stagger inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold mb-2" style="animation-delay: 30ms;">
                <i class="fa-brands fa-github text-[11px]"></i>
                <span id="apk-promo-source-label">${formatReleaseBadge(cachedRelease).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')}</span>
            </div>

            <h3 id="apk-promo-title" class="apk-promo-item-stagger text-[19px] font-black text-slate-900 tracking-tight leading-snug" style="animation-delay: 60ms;">
                Install Aplikasi Android
            </h3>
            <p class="apk-promo-item-stagger text-[12.5px] font-medium text-slate-500 leading-relaxed mt-1.5 px-1" style="animation-delay: 110ms;">
                Pasang atau buka aplikasi <strong>${storeName}</strong>. Jika sudah terpasang otomatis diarahkan ke aplikasi, jika belum akan otomatis install dari GitHub resmi.
            </p>

            <div class="mt-4 rounded-2xl bg-slate-50/90 border border-slate-100 px-4 py-3 text-left space-y-2">
                <div class="apk-promo-item-stagger flex items-center gap-2.5 text-[12px] font-semibold text-slate-700" style="animation-delay: 150ms;">
                    <span class="w-5 h-5 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 text-[10px]">
                        <i class="fa-solid fa-bolt"></i>
                    </span>
                    <span>Akses cepat langsung dari layar utama</span>
                </div>
                <div class="apk-promo-item-stagger flex items-center gap-2.5 text-[12px] font-semibold text-slate-700" style="animation-delay: 220ms;">
                    <span class="w-5 h-5 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 text-[10px]">
                        <i class="fa-solid fa-print"></i>
                    </span>
                    <span>Dukung cetak thermal Bluetooth &amp; notifikasi</span>
                </div>
                <div class="apk-promo-item-stagger flex items-center gap-2.5 text-[12px] font-semibold text-slate-700" style="animation-delay: 290ms;">
                    <span class="w-5 h-5 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 text-[10px]">
                        <i class="fa-solid fa-arrows-rotate"></i>
                    </span>
                    <span>Update otomatis langsung dari GitHub Releases</span>
                </div>
            </div>

            <div class="apk-promo-item-stagger mt-5 flex items-center gap-2.5" style="animation-delay: 340ms;">
                <button type="button" id="btn-apk-promo-later"
                    class="flex-1 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-700 text-[13px] font-extrabold transition cursor-pointer">
                    Nanti Saja
                </button>
                <button type="button" id="btn-apk-promo-download"
                    class="apk-promo-btn-sheen flex-[1.5] h-11 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-[0.98] text-white text-[13px] font-black shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition cursor-pointer">
                    <i class="fa-brands fa-android text-base"></i>
                    <span>Install</span>
                </button>
            </div>

            <label class="apk-promo-item-stagger mt-4 inline-flex items-center justify-center gap-2 text-[11px] font-semibold text-slate-400 cursor-pointer select-none" style="animation-delay: 390ms;">
                <input type="checkbox" id="chk-apk-promo-hide-today" class="w-3.5 h-3.5 rounded border-slate-300 text-amber-500 focus:ring-amber-400" />
                <span>Jangan tampilkan lagi hari ini</span>
            </label>
        </div>
    `;

    document.body.appendChild(wrap);

    // Gunakan URL unduhan langsung GitHub Releases (bebas limit API) tanpa memicu fetch API pada tiap kunjungan Web/PWA

    const getHideFlag = () => Boolean(wrap.querySelector('#chk-apk-promo-hide-today')?.checked);
    wrap.querySelector('#btn-apk-promo-exit')?.addEventListener('click', () => closeApkDownloadPopup(getHideFlag()));
    wrap.querySelector('#btn-apk-promo-later')?.addEventListener('click', () => closeApkDownloadPopup(getHideFlag()));
    wrap.addEventListener('click', (e) => {
        if (e.target === wrap) closeApkDownloadPopup(getHideFlag());
    });
    const escHandler = (e) => {
        if (e.key === 'Escape') closeApkDownloadPopup(getHideFlag());
    };
    wrap._escHandler = escHandler;
    document.addEventListener('keydown', escHandler);

    wrap.querySelector('#btn-apk-promo-download')?.addEventListener('click', () => {
        const targetUrl = resolvedDirectUrl || getEffectiveApkDownloadUrl() || getGithubDirectLatestApkUrl();
        openOrInstallAndroidApk(targetUrl);
        // Hanya simpan blokir harian jika pengguna mencentang "Jangan tampilkan lagi hari ini"
        closeApkDownloadPopup(getHideFlag());
    });
}

function maybeShowWebApkDownloadPopup() {
    if (getNative()) return;
    try {
        if (sessionStorage.getItem(APK_POPUP_SESSION_KEY) === '1') return;
        if (localStorage.getItem(APK_POPUP_DISMISS_DATE_KEY) === getTodayDateKey()) return;
    } catch (_) {}

    const scheduleShow = () => {
        setTimeout(() => {
            if (getNative()) return;
            if (!isApkPromoPopupEnabled()) return;
            try {
                if (sessionStorage.getItem(APK_POPUP_SESSION_KEY) === '1') return;
                if (localStorage.getItem(APK_POPUP_DISMISS_DATE_KEY) === getTodayDateKey()) return;
            } catch (_) {}
            openApkDownloadPopup(false);
        }, 900);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', scheduleShow, { once: true });
    } else {
        scheduleShow();
    }
}

function parseVersionCodeFromRelease(release) {
    if (!release || typeof release !== 'object') return 0;
    const body = String(release.body || '');
    const bodyMatch = body.match(/versionCode\s*[:=]\s*(\d+)/i);
    if (bodyMatch) return Number(bodyMatch[1]) || 0;
    const tag = String(release.tag_name || '').trim();
    const semverMatch = tag.match(/(\d+)\.(\d+)\.(\d+)/);
    if (semverMatch) return Number(semverMatch[3]) || 0;
    const numMatch = tag.match(/(\d+)/);
    return numMatch ? (Number(numMatch[1]) || 0) : 0;
}

function getEffectiveGithubApkRepo() {
    const rawSettings = window.storeSettings || window.safeStorageGetJson?.('mainstay_store_settings', {}) || {};
    const raw = String(rawSettings.apk_github_repo || DEFAULT_GITHUB_APK_REPO).trim();
    const cleaned = raw.replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '').replace(/\.git$/i, '');
    return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(cleaned) ? cleaned : DEFAULT_GITHUB_APK_REPO;
}

function pickApkAssetFromRelease(release) {
    const assets = Array.isArray(release?.assets) ? release.assets : [];
    const apkAssets = assets.filter(a => a && typeof a.browser_download_url === 'string' && /\.apk(\?|$)/i.test(a.name || a.browser_download_url));
    if (apkAssets.length === 0) return null;
    const preferred = apkAssets.find(a => /^mainstay-pos\.apk$/i.test(String(a.name || '').trim()))
        || apkAssets.find(a => /mainstay/i.test(String(a.name || '')))
        || apkAssets[0];
    return preferred;
}

function openApkUpdateModal(latestInfo) {
    const existing = document.getElementById('modal-apk-update-available');
    if (existing) existing.remove();

    const escTxt = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const sourceBadge = latestInfo.source === 'github'
        ? `<span class="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 mb-2"><i class="fa-brands fa-github"></i> Update Otomatis GitHub</span>`
        : '';

    const wrap = document.createElement('div');
    wrap.id = 'modal-apk-update-available';
    wrap.className = 'fixed inset-0 z-[9997] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4';
    wrap.innerHTML = `
        <div class="relative w-full max-w-xs bg-white rounded-[26px] shadow-2xl border border-slate-100 px-6 pt-6 pb-5 text-center">
            <div class="mx-auto w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center text-xl mb-3">
                <i class="fa-solid fa-arrow-up-from-bracket"></i>
            </div>
            ${sourceBadge}
            <h3 class="text-base font-black text-slate-900">Pembaruan APK Tersedia</h3>
            <p class="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                Versi baru <strong>v${escTxt(latestInfo.remoteName || latestInfo.remoteCode)}</strong> siap dipasang (versi Anda saat ini: v${escTxt(latestInfo.installedName || latestInfo.installedCode)}).
            </p>
            <div id="apk-upd-progress-wrap" class="hidden mt-3 text-left">
                <div class="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div id="apk-upd-progress-bar" class="h-full bg-amber-500 rounded-full transition-all duration-150" style="width:0%"></div>
                </div>
                <p id="apk-upd-progress-text" class="text-[11px] font-semibold text-slate-600 mt-1.5 text-center leading-snug">Menyiapkan unduhan...</p>
                <button type="button" id="btn-apk-upd-browser" class="hidden mt-2 w-full h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-extrabold cursor-pointer">
                    <i class="fa-solid fa-up-right-from-square mr-1"></i> Unduh via Browser
                </button>
            </div>
            <div id="apk-upd-actions" class="mt-4 flex items-center gap-2">
                <button type="button" id="btn-apk-upd-later" class="flex-1 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold cursor-pointer">
                    Nanti Saja
                </button>
                <button type="button" id="btn-apk-upd-now" class="flex-[1.4] h-10 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-sm cursor-pointer">
                    Update Sekarang
                </button>
            </div>
            <p class="mt-3 text-[10px] text-slate-400 leading-snug">
                Jika muncul pesan <em>paket bentrok</em>, hapus versi lama lalu pasang APK terbaru sekali saja.
            </p>
        </div>
    `;
    document.body.appendChild(wrap);
    const close = () => {
        if (window.__onAndroidApkDownloadProgress === handleProgress) {
            window.__onAndroidApkDownloadProgress = null;
        }
        wrap.remove();
    };
    const progressWrap = wrap.querySelector('#apk-upd-progress-wrap');
    const progressBar = wrap.querySelector('#apk-upd-progress-bar');
    const progressText = wrap.querySelector('#apk-upd-progress-text');
    const btnBrowser = wrap.querySelector('#btn-apk-upd-browser');
    const btnNow = wrap.querySelector('#btn-apk-upd-now');
    const btnLater = wrap.querySelector('#btn-apk-upd-later');

    const openViaBrowser = () => {
        const native = getNative();
        if (native && typeof native.openExternalUrl === 'function') {
            native.openExternalUrl(latestInfo.url);
        } else {
            window.open(latestInfo.url, '_blank', 'noopener,noreferrer');
        }
        close();
    };

    const setBarColor = (cls) => {
        if (!progressBar) return;
        progressBar.classList.remove('bg-amber-500', 'bg-emerald-500', 'bg-rose-500');
        progressBar.classList.add(cls);
    };

    const handleProgress = (pct, status, message) => {
        if (!wrap.isConnected) return;
        const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
        if (progressWrap) progressWrap.classList.remove('hidden');
        if (progressBar) progressBar.style.width = `${status === 'error' ? 100 : clamped}%`;
        if (progressText) progressText.textContent = String(message || (status === 'ready' ? 'Selesai! Membuka installer...' : `Mengunduh ${clamped}%...`));
        if (status === 'ready') {
            setBarColor('bg-emerald-500');
            if (btnBrowser) btnBrowser.classList.add('hidden');
            if (btnNow) {
                btnNow.disabled = false;
                btnNow.textContent = 'Pasang Lagi';
            }
            if (btnLater) btnLater.textContent = 'Tutup';
        } else if (status === 'error' || status === 'need_permission') {
            setBarColor(status === 'error' ? 'bg-rose-500' : 'bg-amber-500');
            if (btnBrowser && status === 'error') btnBrowser.classList.remove('hidden');
            if (btnNow) {
                btnNow.disabled = false;
                btnNow.textContent = 'Coba Lagi';
            }
            if (btnLater) btnLater.textContent = 'Tutup';
        } else {
            setBarColor('bg-amber-500');
            if (btnBrowser) btnBrowser.classList.add('hidden');
        }
    };

    btnBrowser?.addEventListener('click', openViaBrowser);
    wrap.querySelector('#btn-apk-upd-later')?.addEventListener('click', close);
    wrap.addEventListener('click', (e) => { if (e.target === wrap && (!btnNow || !btnNow.disabled)) close(); });
    wrap.querySelector('#btn-apk-upd-now')?.addEventListener('click', () => {
        const native = getNative();
        const isGithubHttps = /^https:\/\/([a-z0-9-]+\.)*(github\.com|githubusercontent\.com)\//i.test(String(latestInfo.url || ''));
        if (native && isGithubHttps && typeof native.downloadAndInstallApk === 'function') {
            window.__onAndroidApkDownloadProgress = handleProgress;
            setBarColor('bg-amber-500');
            if (btnBrowser) btnBrowser.classList.add('hidden');
            if (progressWrap) progressWrap.classList.remove('hidden');
            if (progressBar) progressBar.style.width = '4%';
            if (progressText) progressText.textContent = 'Memulai unduhan dari GitHub...';
            if (btnNow) {
                btnNow.disabled = true;
                btnNow.textContent = 'Mengunduh...';
            }
            native.downloadAndInstallApk(latestInfo.url, String(latestInfo.remoteName || latestInfo.remoteCode || ''));
            return;
        }
        openViaBrowser();
    });
}

async function fetchGithubLatestApkRelease(forceRefresh = false) {
    const repo = getEffectiveGithubApkRepo();
    try {
        const cached = JSON.parse(localStorage.getItem(GITHUB_UPDATE_CACHE_KEY) || 'null');
        if (cached && cached.repo === repo) {
            const now = Date.now();
            const age = now - Number(cached.ts || 0);
            const retryUntil = Number(cached.retryAfterTs || 0);
            // Hormati masa jeda rate-limit GitHub bahkan bila pengguna menekan tombol ulang
            if (cached.errorResult && cached.errorResult.reason === 'rate_limit' && retryUntil > now) {
                const minsLeft = Math.max(1, Math.ceil((retryUntil - now) / 60000));
                return {
                    ...cached.errorResult,
                    message: `Batas akses GitHub API sementara penuh. Coba lagi sekitar ${minsLeft} menit.`,
                    repo,
                    cached: true
                };
            }
            if (!forceRefresh) {
                if (cached.release && age < GITHUB_UPDATE_COOLDOWN_MS) {
                    return { ok: true, release: cached.release, repo, cached: true };
                }
                if (cached.errorResult && age < GITHUB_ERROR_COOLDOWN_MS) {
                    return { ...cached.errorResult, repo, cached: true };
                }
            }
        }
    } catch (_) {}

    if (_githubReleaseInFlight) {
        return _githubReleaseInFlight;
    }

    _githubReleaseInFlight = (async () => {
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 12000) : null;
        try {
            const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
                headers: { 'Accept': 'application/vnd.github+json' },
                cache: 'no-store',
                signal: controller ? controller.signal : undefined
            });
            if (!res.ok) {
                let reason = 'http_error';
                let message = `Gagal cek update dari GitHub (kode HTTP ${res.status}).`;
                let retryAfterTs = 0;
                if (res.status === 404) {
                    reason = 'not_found';
                    message = `Belum ada GitHub Release publik di ${repo} (atau repo masih privat).`;
                } else if (res.status === 403 || res.status === 429) {
                    reason = 'rate_limit';
                    const retryAfterSec = Number(res.headers.get('Retry-After') || 0);
                    const resetEpochSec = Number(res.headers.get('X-RateLimit-Reset') || 0);
                    if (retryAfterSec > 0) {
                        retryAfterTs = Date.now() + Math.min(retryAfterSec, 3600) * 1000;
                    } else if (resetEpochSec > 0 && resetEpochSec * 1000 > Date.now()) {
                        retryAfterTs = Math.min(resetEpochSec * 1000, Date.now() + 60 * 60 * 1000);
                    } else {
                        retryAfterTs = Date.now() + GITHUB_ERROR_COOLDOWN_MS;
                    }
                    const minsLeft = Math.max(1, Math.ceil((retryAfterTs - Date.now()) / 60000));
                    message = `Batas akses GitHub API sementara penuh. Coba lagi sekitar ${minsLeft} menit.`;
                } else if (res.status >= 500) {
                    reason = 'server_error';
                    message = `Server GitHub sedang bermasalah (kode ${res.status}).`;
                }
                const errResult = { ok: false, reason, status: res.status, message, repo };
                if (res.status === 404 || res.status === 403 || res.status === 429) {
                    try {
                        localStorage.setItem(GITHUB_UPDATE_CACHE_KEY, JSON.stringify({
                            repo,
                            ts: Date.now(),
                            retryAfterTs,
                            release: null,
                            errorResult: errResult
                        }));
                    } catch (_) {}
                }
                return errResult;
            }
            const data = await res.json();
            const asset = pickApkAssetFromRelease(data);
            if (!asset || !asset.browser_download_url) {
                return {
                    ok: false,
                    reason: 'no_apk_asset',
                    status: 200,
                    message: `Release ${String(data.tag_name || 'terbaru')} ditemukan di GitHub, tetapi file .apk belum terlampir.`,
                    repo
                };
            }
            const remoteCode = parseVersionCodeFromRelease(data);
            const parsed = {
                remoteCode,
                remoteName: String(data.tag_name || '').replace(/^v/i, '').trim(),
                url: asset.browser_download_url,
                assetSize: Number(asset.size || 0) || 0,
                source: 'github',
                repo
            };
            try { localStorage.setItem(GITHUB_UPDATE_CACHE_KEY, JSON.stringify({ repo, ts: Date.now(), retryAfterTs: 0, release: parsed })); } catch (_) {}
            return { ok: true, release: parsed, repo };
        } catch (err) {
            const isTimeout = err && err.name === 'AbortError';
            return {
                ok: false,
                reason: isTimeout ? 'timeout' : 'network_error',
                status: 0,
                message: isTimeout
                    ? 'Waktu koneksi ke GitHub habis. Periksa jaringan internet Anda.'
                    : 'Gagal terhubung ke GitHub. Periksa koneksi internet Anda.',
                repo
            };
        } finally {
            if (timer) clearTimeout(timer);
            _githubReleaseInFlight = null;
        }
    })();

    return _githubReleaseInFlight;
}

async function checkApkUpdateAvailable(showUpToDateToast = false) {
    const native = getNative();
    if (!native) return false;
    const info = safeJsonParse(native.getAppInfo(), {});
    const installedCode = Number(info.versionCode || 0) || 0;
    const installedName = String(info.versionName || '1.0').trim();

    if (showUpToDateToast) {
        notify('Memeriksa pembaruan APK dari GitHub...', 'info');
    }

    // 1. Prioritas utama: cek otomatis langsung dari GitHub Releases (tanpa perlu input manual di Setting Toko)
    const ghResult = await fetchGithubLatestApkRelease(Boolean(showUpToDateToast));
    const ghRelease = ghResult && ghResult.ok ? ghResult.release : null;
    if (ghRelease && ghRelease.url && ghRelease.remoteCode > installedCode) {
        openApkUpdateModal({
            ...ghRelease,
            installedCode,
            installedName
        });
        return true;
    }

    // 2. Fallback opsional: gunakan Setting Toko hanya jika GitHub Releases belum ada/offline
    const rawSettings = window.storeSettings || window.safeStorageGetJson?.('mainstay_store_settings', {}) || {};
    const remoteCode = Number(rawSettings.apk_version_code || 0) || 0;
    const remoteName = String(rawSettings.apk_version_name || '').trim();
    const url = getEffectiveApkDownloadUrl();
    if (remoteCode > installedCode && url) {
        openApkUpdateModal({
            remoteCode,
            remoteName: remoteName || `1.0.${remoteCode}`,
            installedCode,
            installedName,
            url,
            source: 'settings'
        });
        return true;
    }

    if (showUpToDateToast) {
        if (ghResult && !ghResult.ok) {
            notify(ghResult.message || 'Gagal memeriksa pembaruan dari GitHub.', ghResult.reason === 'network_error' || ghResult.reason === 'timeout' ? 'error' : 'warning');
        } else if (ghRelease && ghRelease.remoteCode === 0) {
            notify(`Release GitHub v${ghRelease.remoteName || '?'} tidak memiliki nomor versionCode yang valid.`, 'warning');
        } else {
            notify(`APK sudah versi terbaru (v${installedName}, build ${installedCode}).`, 'success');
        }
    }
    return false;
}

function openAndroidExitConfirmModal() {
    const native = getNative();
    if (!native) return;
    const existing = document.getElementById('modal-android-exit-confirm');
    if (existing) {
        existing.remove();
        return;
    }

    const wrap = document.createElement('div');
    wrap.id = 'modal-android-exit-confirm';
    wrap.className = 'confirm-modal-backdrop-in fixed inset-0 z-[9999] bg-slate-950/55 backdrop-blur-[3px] flex items-center justify-center p-4';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'android-exit-title');
    wrap.innerHTML = `
        <div id="android-exit-card" class="confirm-modal-card-in w-full max-w-[330px] bg-white rounded-[28px] shadow-[0_24px_56px_rgba(15,23,42,0.28)] border border-slate-100 px-6 pt-6 pb-5 text-center">
            <div class="mx-auto w-14 h-14 rounded-full bg-rose-50 text-rose-600 ring-8 ring-rose-50/70 flex items-center justify-center mb-4">
                <i class="fa-solid fa-right-from-bracket text-xl"></i>
            </div>
            <h3 id="android-exit-title" class="text-[17px] font-black text-slate-900 tracking-tight leading-snug">
                Keluar dari Aplikasi?
            </h3>
            <p class="mt-2 text-[12.5px] font-medium text-slate-500 leading-relaxed">
                Pastikan semua pesanan sudah tersimpan. Aplikasi Mainstay POS akan ditutup.
            </p>
            <div class="mt-5 flex items-center gap-2.5">
                <button type="button" id="btn-android-exit-cancel"
                    class="flex-1 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-700 text-[13px] font-extrabold transition cursor-pointer">
                    Batal
                </button>
                <button type="button" id="btn-android-exit-yes"
                    class="flex-[1.2] h-11 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white text-[13px] font-black shadow-lg shadow-rose-600/25 flex items-center justify-center gap-1.5 transition cursor-pointer">
                    <i class="fa-solid fa-power-off text-xs"></i>
                    <span>Keluar</span>
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(wrap);

    const closeModal = () => {
        if (wrap.dataset.closing) return;
        wrap.dataset.closing = '1';
        wrap.classList.remove('confirm-modal-backdrop-in');
        wrap.classList.add('confirm-modal-backdrop-out');
        const card = wrap.querySelector('#android-exit-card');
        if (card) {
            card.classList.remove('confirm-modal-card-in');
            card.classList.add('confirm-modal-card-out');
        }
        setTimeout(() => wrap.remove(), 170);
    };

    wrap.querySelector('#btn-android-exit-cancel')?.addEventListener('click', closeModal);
    wrap.querySelector('#btn-android-exit-yes')?.addEventListener('click', () => {
        wrap.remove();
        if (typeof native.exitApp === 'function') {
            native.exitApp();
        } else {
            native.minimizeToBackground?.();
        }
    });
    wrap.addEventListener('click', (e) => {
        if (e.target === wrap) closeModal();
    });
}

function handleAndroidBackPress() {
    // 1. Tutup modal dialog paling atas terlebih dahulu bila ada yang sedang terbuka
    const dismissOrder = [
        'modal-confirm-order-proses',
        'modal-confirm-order-selesai',
        'modal-apk-update-available',
        'modal-android-apk-settings',
        'modal-android-bt-picker'
    ];
    for (const id of dismissOrder) {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) {
            if (id === 'modal-confirm-order-proses') {
                el.classList.add('hidden');
                el.classList.remove('flex');
            } else {
                el.remove();
            }
            return true;
        }
    }
    const existingExit = document.getElementById('modal-android-exit-confirm');
    if (existingExit) {
        existingExit.remove();
        return true;
    }
    if (typeof window.dismissTopOpenModal === 'function' && window.dismissTopOpenModal()) {
        return true;
    }
    // 2. Tutup inner panel owner jika sedang terbuka
    const ownerInnerPanels = document.getElementById('owner-inner-panels-container');
    if (ownerInnerPanels && ownerInnerPanels.children.length > 0 && ownerInnerPanels.innerHTML.trim() !== '') {
        if (typeof window.closePanel === 'function') {
            window.closePanel();
            return true;
        }
    }
    // 3. Tutup Ruang Kerja Kasir jika sedang terbuka
    const ruangKerja = document.getElementById('ruang-kerja-kasir');
    if (ruangKerja && !ruangKerja.classList.contains('hidden') && ruangKerja.style.display !== 'none') {
        if (typeof window.tutupRuangKerja === 'function') {
            window.tutupRuangKerja();
            return true;
        }
    }
    // 4. Jika sedang login (Kasir/Owner), arahkan konfirmasi logout dulu
    const savedRole = localStorage.getItem('mainstay_session_role') || 'customer';
    const isKasirOpen = localStorage.getItem('mainstay_is_kasir_open') === 'true';
    if (savedRole !== 'customer' || isKasirOpen) {
        if (typeof window.prosesLogout === 'function') {
            window.prosesLogout(savedRole);
            return true;
        }
    }
    openAndroidExitConfirmModal();
    return true;
}

function handleAndroidNetworkChange(online) {
    const isOnline = Boolean(online);
    window._lastDeviceOnlineStatus = isOnline;
    if (typeof window.perbaruiIndikatorKoneksi === 'function') {
        window.perbaruiIndikatorKoneksi(isOnline);
    }
    if (isOnline) {
        if (typeof window.pwaTriggerSync === 'function') {
            window.pwaTriggerSync('android-network-callback');
        }
    } else if (window.posSyncEngine && typeof window.posSyncEngine.showProactiveBanner === 'function') {
        window.posSyncEngine.updateSyncUI?.();
        const roleNow = localStorage.getItem('mainstay_session_role') || 'customer';
        if (roleNow === 'kasir' || roleNow === 'owner') {
            window.posSyncEngine.showProactiveBanner('⚠️ Mode Offline Aktif', 'Koneksi terputus. Seluruh fitur POS kasir tetap beroperasi secara offline.', 'warning');
        }
    }
}

let _lastOrderTapKey = '';
let _lastOrderTapTs = 0;

function handleAndroidOrderTap(orderKey, attempt = 0) {
    const cleanKey = String(orderKey || '').trim();
    if (!cleanKey) return false;
    const now = Date.now();
    if (attempt === 0 && cleanKey === _lastOrderTapKey && (now - _lastOrderTapTs) < 1500) {
        return true;
    }
    if (typeof window.focusKasirOrderCard === 'function') {
        _lastOrderTapKey = cleanKey;
        _lastOrderTapTs = now;
        window.focusKasirOrderCard(cleanKey);
        return true;
    }
    if (attempt < 10) {
        setTimeout(() => handleAndroidOrderTap(cleanKey, attempt + 1), 250);
    }
    return false;
}

function drainPendingAndroidOrderKey(native) {
    if (!native || typeof native.consumePendingOrderKey !== 'function') return;
    try {
        const pendingKey = String(native.consumePendingOrderKey() || '').trim();
        if (pendingKey) {
            handleAndroidOrderTap(pendingKey, 0);
        }
    } catch (_) {}
}

function handleAndroidResume() {
    const native = getNative();
    if (!native) return;
    if (typeof native.isNetworkConnected === 'function') {
        try {
            const onlineNow = Boolean(native.isNetworkConnected());
            window._lastDeviceOnlineStatus = onlineNow;
            if (typeof window.perbaruiIndikatorKoneksi === 'function') {
                window.perbaruiIndikatorKoneksi(onlineNow);
            }
            if (onlineNow && typeof window.pwaTriggerSync === 'function') {
                window.pwaTriggerSync('android-resume');
            }
        } catch (_) {}
    }
    drainPendingAndroidOrderKey(native);
}

export function initAndroidApkBridge() {
    window.openApkDownloadPopup = openApkDownloadPopup;
    window.openAndroidApkSettingsModal = openAndroidApkSettingsModal;
    window.checkApkUpdateAvailable = checkApkUpdateAvailable;
    window.__handleAndroidBackPress = handleAndroidBackPress;
    window.__onAndroidNetworkChange = handleAndroidNetworkChange;
    window.__onAndroidResume = handleAndroidResume;
    window.__handleAndroidOrderTap = (orderKey) => {
        const native = getNative();
        // Bersihkan antrean native agar tidak ter-replay saat resume berikutnya
        try { if (native && typeof native.consumePendingOrderKey === 'function') native.consumePendingOrderKey(); } catch (_) {}
        return handleAndroidOrderTap(orderKey, 0);
    };

    // Pastikan tombol mengambang lama di halaman self-order selalu dibersihkan
    const staleBadge = document.getElementById('btn-android-apk-settings');
    if (staleBadge) staleBadge.remove();

    const native = getNative();
    if (!native) {
        // Mode Web / PWA: tampilkan pop-up rekomendasi download APK secara elegan
        window.isAndroidApk = () => false;
        window.nativeHaptic = () => {};
        window.showNativeOrderAlert = () => {};
        window.updateNativeBgStatus = () => {};
        maybeShowWebApkDownloadPopup();
        return;
    }

    // Mode Native Android APK (Capacitor)
    document.documentElement.classList.add('is-android-apk');
    window.isAndroidApk = () => true;
    window.nativeHaptic = (style = 'light') => {
        try { if (typeof native.hapticFeedback === 'function') native.hapticFeedback(String(style)); } catch (_) {}
    };
    window.showNativeOrderAlert = (title, body, id = 0, orderKey = '') => {
        try {
            // Pastikan pop-up notifikasi pesanan Kasir tidak pernah muncul saat perangkat dalam mode Customer Self-Order
            const roleNow = localStorage.getItem('mainstay_session_role') || 'customer';
            if (roleNow !== 'kasir' && roleNow !== 'owner') return;
            const safeTitle = String(title || 'Mainstay POS');
            const safeBody = String(body || '');
            const safeId = Number(id) || 0;
            const safeKey = String(orderKey || '');
            if (typeof native.showNativeOrderAlertWithKey === 'function') {
                native.showNativeOrderAlertWithKey(safeTitle, safeBody, safeId, safeKey);
            } else if (typeof native.showNativeOrderNotification === 'function') {
                native.showNativeOrderNotification(safeTitle, safeBody, safeId);
            }
        } catch (_) {}
    };
    window.updateNativeBgStatus = (title, body) => {
        try { if (typeof native.updateBackgroundNotification === 'function') native.updateBackgroundNotification(String(title || 'Mainstay POS Aktif'), String(body || '')); } catch (_) {}
    };

    // Sinkronkan status jaringan awal langsung dari ConnectivityManager Android
    if (typeof native.isNetworkConnected === 'function') {
        try {
            const onlineNow = Boolean(native.isNetworkConnected());
            window._lastDeviceOnlineStatus = onlineNow;
            if (typeof window.perbaruiIndikatorKoneksi === 'function') {
                window.perbaruiIndikatorKoneksi(onlineNow);
            }
        } catch (_) {}
    }

    const applyPatches = () => {
        patchBluetoothPrinterForAndroid(native);
        patchPrintingForAndroid(native);
    };

    applyPatches();
    patchDataDownloadsForAndroid(native);

    // Re-apply after app.js registers global print helpers & cek update APK setelah settings live termuat
    setTimeout(() => { applyPatches(); drainPendingAndroidOrderKey(native); }, 600);
    setTimeout(applyPatches, 2000);
    setTimeout(() => checkApkUpdateAvailable(false), 3500);
}
