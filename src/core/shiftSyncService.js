// Modular Shift Close Orchestrator: Idempotent parallel sync to Drive, Sheets, Gmail, Calendar & Firestore

import { escapeHtml } from './dialogService.js';

const CFG_KEY = 'mainstay_shift_sync_cfg_v1';
const QUEUE_KEY = 'mainstay_shift_sync_queue_v1';
const MAX_HISTORY = 15;

const DEFAULT_CFG = {
    enabled: true,
    driveBackup: true,
    sheets: true,
    gmail: false,
    calendar: true,
    firestore: true,
    autoStockReminder: true,
    ownerEmail: '',
    spreadsheetId: ''
};

export function getConfig() {
    try {
        const raw = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
        return { ...DEFAULT_CFG, ...(raw && typeof raw === 'object' ? raw : {}) };
    } catch (_) {
        return { ...DEFAULT_CFG };
    }
}

export function saveConfig(patch = {}) {
    const next = { ...getConfig(), ...patch };
    try {
        localStorage.setItem(CFG_KEY, JSON.stringify(next));
    } catch (_) {}
    return next;
}

export function getQueue() {
    try {
        const arr = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
        return Array.isArray(arr) ? arr : [];
    } catch (_) {
        return [];
    }
}

function saveQueue(list) {
    try {
        localStorage.setItem(QUEUE_KEY, JSON.stringify(list.slice(0, MAX_HISTORY)));
    } catch (_) {}
}

function upsertJob(job) {
    const list = getQueue();
    const idx = list.findIndex(item => item.syncKey === job.syncKey);
    if (idx >= 0) list[idx] = job;
    else list.unshift(job);
    saveQueue(list);
    return job;
}

function formatRp(v) {
    return `Rp ${Number(v || 0).toLocaleString('id-ID')}`;
}

async function ensureShiftSpreadsheet(cfg) {
    if (cfg.spreadsheetId) return cfg.spreadsheetId;
    const createRes = await window.mainstaySheets._apiFetch(
        'https://sheets.googleapis.com/v4/spreadsheets',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                properties: { title: 'Rekap_Tutup_Shift_Mainstay_POS' },
                sheets: [{
                    properties: {
                        title: 'TutupShift',
                        gridProperties: { frozenRowCount: 1 }
                    }
                }]
            })
        },
        { interactive: false }
    );
    if (!createRes.ok) {
        const txt = await createRes.text().catch(() => '');
        throw new Error(`Sheets gagal dibuat (${createRes.status})${txt ? ': ' + txt.slice(0, 120) : ''}`);
    }
    const created = await createRes.json();
    const id = created.spreadsheetId;
    if (!id) throw new Error('Spreadsheet ID tidak dikembalikan oleh Google Sheets.');

    // Tulis baris header sekali
    await window.mainstaySheets._apiFetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}/values/TutupShift!A1:M1?valueInputOption=USER_ENTERED`,
        {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                values: [[
                    'Sync Key', 'Tanggal', 'Cabang', 'Kasir', 'Total Omzet',
                    'Tunai', 'QRIS', 'Jumlah Nota', 'Kas Masuk', 'Kas Keluar',
                    'Uang Seharusnya', 'Uang Fisik', 'Selisih'
                ]]
            })
        },
        { interactive: false }
    );
    saveConfig({ spreadsheetId: id });
    return id;
}

async function syncToSheets(job, cfg) {
    if (!cfg.sheets) return { status: 'terlewati', note: 'Dimatikan' };
    if (!window.googleDriveAuth?.getAccessToken?.()) {
        return { status: 'menunggu', note: 'Token Google belum aktif' };
    }
    if (!window.mainstaySheets?._apiFetch) {
        return { status: 'terlewati', note: 'Layanan Sheets belum siap' };
    }
    const p = job.payload;
    const spreadsheetId = await ensureShiftSpreadsheet(cfg);

    // Idempotency check: cek kolom A agar retry tidak menggandakan baris shift
    const colRes = await window.mainstaySheets._apiFetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/TutupShift!A:A`,
        { method: 'GET' },
        { interactive: false }
    );
    if (colRes.ok) {
        const colData = await colRes.json();
        const existingKeys = new Set((colData.values || []).map(r => String(r[0] || '')));
        if (existingKeys.has(job.syncKey)) {
            return { status: 'berhasil', note: 'Sudah tercatat (anti-duplikat)' };
        }
    }

    const row = [
        job.syncKey,
        p.date || new Date().toISOString().slice(0, 10),
        job.branchId || 'pusat',
        p.kasir || 'Kasir',
        Number(p.totalOmzet || 0),
        Number(p.cashSales || 0),
        Number(p.qrisSales || 0),
        Number(p.notaCount || 0),
        Number(p.kasMasuk || 0),
        Number(p.kasKeluar || 0),
        Number(p.expectedCash || 0),
        Number(p.actualCash || 0),
        Number(p.selisih || 0)
    ];

    const appendRes = await window.mainstaySheets._apiFetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/TutupShift!A:M:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ values: [row] })
        },
        { interactive: false }
    );
    if (!appendRes.ok) {
        const txt = await appendRes.text().catch(() => '');
        throw new Error(`Sheets append gagal (${appendRes.status})${txt ? ': ' + txt.slice(0, 120) : ''}`);
    }
    return { status: 'berhasil', note: 'Baris rekap ditambahkan' };
}

async function syncToDrive(job, cfg) {
    if (!cfg.driveBackup) return { status: 'terlewati', note: 'Dimatikan' };
    if (!window.googleDriveAuth?.getAccessToken?.()) {
        return { status: 'menunggu', note: 'Token Google belum aktif' };
    }
    if (!window.mainstayBackupEngine?.saveBackup) {
        return { status: 'terlewati', note: 'Mesin backup belum siap' };
    }
    const res = await window.mainstayBackupEngine.saveBackup({
        source: 'auto_shift_close',
        target: 'drive',
        silent: true,
        interactiveDrive: false
    });
    if (!res?.driveSaved) {
        throw new Error(res?.driveError || 'Upload backup Drive gagal.');
    }
    return { status: 'berhasil', note: 'Backup GZIP + SHA-256 tersimpan' };
}

async function syncToGmail(job, cfg) {
    if (!cfg.gmail) return { status: 'terlewati', note: 'Dimatikan' };
    const to = String(cfg.ownerEmail || '').trim();
    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
        return { status: 'menunggu', note: 'Email Owner belum diisi' };
    }
    if (!window.googleDriveAuth?.getAccessToken?.()) {
        return { status: 'menunggu', note: 'Token Google belum aktif' };
    }
    if (!window.mainstayGmail?._sendRawMime) {
        return { status: 'terlewati', note: 'Layanan Gmail belum siap' };
    }
    const p = job.payload;
    const statusSelisih = Number(p.selisih || 0) === 0
        ? 'SESUAI (Rp 0)'
        : (Number(p.selisih || 0) > 0 ? `LEBIH (+${formatRp(p.selisih)})` : `KURANG (-${formatRp(Math.abs(p.selisih))})`);
    const lowStockLines = Array.isArray(job.lowStockItems) && job.lowStockItems.length > 0
        ? `\n\nStok Kritis (${job.lowStockItems.length} item):\n` + job.lowStockItems.slice(0, 12).map(s => `- ${s}`).join('\n')
        : '\n\nStok bahan baku: Aman.';

    const bodyText =
        `Laporan Tutup Shift Otomatis - Mainstay Drink POS\n` +
        `ID Sinkronisasi : ${job.syncKey}\n` +
        `Cabang          : ${job.branchId || 'pusat'}\n` +
        `Tanggal         : ${p.date || '-'}\n` +
        `Kasir           : ${p.kasir || 'Kasir'}\n` +
        `----------------------------------------\n` +
        `Total Omzet     : ${formatRp(p.totalOmzet)} (${Number(p.notaCount || 0)} nota)\n` +
        `Penjualan Tunai : ${formatRp(p.cashSales)}\n` +
        `Penjualan QRIS  : ${formatRp(p.qrisSales)}\n` +
        `Kas Masuk/Keluar: ${formatRp(p.kasMasuk)} / ${formatRp(p.kasKeluar)}\n` +
        `Uang Seharusnya : ${formatRp(p.expectedCash)}\n` +
        `Uang Fisik Laci : ${formatRp(p.actualCash)}\n` +
        `Selisih Kas     : ${statusSelisih}\n` +
        `Catatan Kasir   : ${p.catatan || '-'}` +
        lowStockLines;

    await window.mainstayGmail._sendRawMime({
        to,
        subject: `[Tutup Shift] ${p.date || ''} - ${job.branchId || 'pusat'} - ${formatRp(p.totalOmzet)}`,
        bodyText
    });
    return { status: 'berhasil', note: `Terkirim ke ${to}` };
}

async function syncToCalendar(job, cfg) {
    if (!cfg.calendar) return { status: 'terlewati', note: 'Dimatikan' };
    if (!window.googleDriveAuth?.getAccessToken?.()) {
        return { status: 'menunggu', note: 'Token Google belum aktif' };
    }
    if (!window.mainstayCalendar?._apiFetch) {
        return { status: 'terlewati', note: 'Layanan Calendar belum siap' };
    }
    const p = job.payload;
    // Idempotency check via privateExtendedProperty
    const qUrl = `https://www.googleapis.com/calendar/v3/calendars/primary/events?privateExtendedProperty=${encodeURIComponent(`mainstaySyncKey=${job.syncKey}`)}&maxResults=1`;
    const checkRes = await window.mainstayCalendar._apiFetch(qUrl, { method: 'GET' }, { interactive: false });
    if (checkRes.ok) {
        const existing = await checkRes.json();
        if (Array.isArray(existing.items) && existing.items.length > 0) {
            return { status: 'berhasil', note: 'Agenda sudah ada (anti-duplikat)' };
        }
    }

    const startDt = new Date(Number(p.timestamp || Date.now()));
    const endDt = new Date(startDt.getTime() + 15 * 60 * 1000);
    const lowStockNote = Array.isArray(job.lowStockItems) && job.lowStockItems.length > 0
        ? `\nStok Kritis:\n- ${job.lowStockItems.slice(0, 10).join('\n- ')}`
        : '';

    const createRes = await window.mainstayCalendar._apiFetch(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                summary: `Tutup Shift ${job.branchId || 'pusat'} — ${formatRp(p.totalOmzet)}`,
                description: `Kasir: ${p.kasir || '-'}\nNota: ${Number(p.notaCount || 0)}\nTunai: ${formatRp(p.cashSales)}\nQRIS: ${formatRp(p.qrisSales)}\nSelisih: ${formatRp(p.selisih)}${lowStockNote}`,
                start: { dateTime: startDt.toISOString() },
                end: { dateTime: endDt.toISOString() },
                extendedProperties: {
                    private: { mainstaySyncKey: job.syncKey }
                }
            })
        },
        { interactive: false }
    );
    if (!createRes.ok) {
        const txt = await createRes.text().catch(() => '');
        throw new Error(`Calendar gagal (${createRes.status})${txt ? ': ' + txt.slice(0, 120) : ''}`);
    }

    // Jika ada stok kritis & pengingat aktif, buat pengingat kulakan esok pagi pukul 09:00 WIB
    if (cfg.autoStockReminder && Array.isArray(job.lowStockItems) && job.lowStockItems.length > 0) {
        const tomorrow = new Date(startDt.getTime() + 24 * 60 * 60 * 1000);
        const y = tomorrow.getFullYear();
        const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const d = String(tomorrow.getDate()).padStart(2, '0');
        const remKey = `${job.syncKey}_stock`;
        const remStart = `${y}-${m}-${d}T09:00:00+07:00`;
        const remEnd = `${y}-${m}-${d}T09:30:00+07:00`;
        await window.mainstayCalendar._apiFetch(
            'https://www.googleapis.com/calendar/v3/calendars/primary/events',
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    summary: `Kulakan Stok Kritis (${job.lowStockItems.length} item) — ${job.branchId || 'pusat'}`,
                    description: `Bahan baku perlu segera dibeli:\n- ${job.lowStockItems.slice(0, 15).join('\n- ')}`,
                    start: { dateTime: remStart },
                    end: { dateTime: remEnd },
                    extendedProperties: {
                        private: { mainstaySyncKey: remKey }
                    }
                })
            },
            { interactive: false }
        ).catch(() => {});
    }
    return { status: 'berhasil', note: 'Agenda tutup shift tercatat' };
}

async function runJob(job, onlyPending = false) {
    const cfg = getConfig();
    if (!cfg.enabled) return job;
    const prev = job.results || {};
    const shouldRun = (key) => !onlyPending || !prev[key] || prev[key].status === 'gagal' || prev[key].status === 'menunggu';

    const tasks = [
        ['driveBackup', () => syncToDrive(job, cfg)],
        ['sheets', () => syncToSheets(job, cfg)],
        ['gmail', () => syncToGmail(job, cfg)],
        ['calendar', () => syncToCalendar(job, cfg)]
    ];

    const settled = await Promise.allSettled(
        tasks.map(([k, fn]) => (shouldRun(k) ? fn() : Promise.resolve(prev[k])))
    );

    const results = { ...prev };
    settled.forEach((out, idx) => {
        const key = tasks[idx][0];
        if (out.status === 'fulfilled') {
            results[key] = out.value;
        } else {
            results[key] = { status: 'gagal', note: out.reason?.message || 'Gagal sinkronisasi' };
        }
    });

    const updated = {
        ...job,
        lastAttemptAt: Date.now(),
        results
    };
    upsertJob(updated);
    if (typeof window.renderShiftSyncControlCard === 'function') {
        window.renderShiftSyncControlCard();
    }
    return updated;
}

export function runAfterShiftClose(shiftPayload, dailyData = null) {
    const cfg = getConfig();
    if (!cfg.enabled) return null;
    const syncKey = String(shiftPayload?.id || `shift_${Date.now()}`);
    const rawCritical = Array.isArray(dailyData?.stok?.criticalItems)
        ? dailyData.stok.criticalItems
        : (Array.isArray(dailyData?.gudang?.kritisList) ? dailyData.gudang.kritisList : []);
    const lowStockItems = rawCritical.map(i => (
        typeof i === 'object' && i !== null
            ? `${i.name || i.nama || 'Bahan'} (sisa ${i.qty ?? i.stok ?? 0} ${i.unit || ''})`.trim()
            : String(i)
    ));
    const job = {
        syncKey,
        branchId: String(window.ACTIVE_BRANCH_ID || 'pusat'),
        createdAt: Date.now(),
        payload: {
            date: shiftPayload.date,
            kasir: shiftPayload.kasir,
            totalOmzet: shiftPayload.totalOmzet,
            cashSales: shiftPayload.cashSales,
            qrisSales: shiftPayload.qrisSales,
            notaCount: shiftPayload.notaCount,
            kasMasuk: shiftPayload.kasMasuk,
            kasKeluar: shiftPayload.kasKeluar,
            expectedCash: shiftPayload.expectedCash,
            actualCash: shiftPayload.actualCash,
            selisih: shiftPayload.selisih,
            catatan: shiftPayload.catatan,
            timestamp: shiftPayload.timestamp || Date.now()
        },
        lowStockItems,
        results: {}
    };
    upsertJob(job);

    // Jalankan di latar belakang tanpa memblokir proses cetak struk tutup shift
    return runJob(job, false).then((doneJob) => {
        const vals = Object.values(doneJob.results || {});
        const okCount = vals.filter(v => v.status === 'berhasil').length;
        const waitCount = vals.filter(v => v.status === 'menunggu').length;
        const failCount = vals.filter(v => v.status === 'gagal').length;
        if (typeof window.tampilkanNotifikasi === 'function') {
            if (failCount > 0) {
                window.tampilkanNotifikasi(`Otomasi tutup shift: ${okCount} berhasil, ${failCount} gagal (bisa diulang di menu Database & Backup).`, 'warning', 4500);
            } else if (waitCount > 0) {
                window.tampilkanNotifikasi(`Otomasi tutup shift: ${okCount} berhasil, ${waitCount} menunggu login Google.`, 'info', 4200);
            } else if (okCount > 0) {
                window.tampilkanNotifikasi(`Otomasi tutup shift selesai: ${okCount} layanan Google Workspace tersinkron.`, 'success', 4000);
            }
        }
        return doneJob;
    }).catch(() => job);
}

export async function retryShiftSync(syncKey) {
    const job = getQueue().find(j => j.syncKey === syncKey);
    if (!job) return null;
    if (!window.googleDriveAuth?.getAccessToken?.()) {
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi('Silakan masuk dengan akun Google terlebih dahulu untuk mengulang sinkronisasi.', 'warning');
        }
        return null;
    }
    const updated = await runJob(job, true);
    if (typeof window.tampilkanNotifikasi === 'function') {
        const fails = Object.values(updated.results || {}).filter(v => v.status === 'gagal').length;
        window.tampilkanNotifikasi(
            fails === 0 ? 'Sinkronisasi ulang tutup shift selesai tanpa kendala.' : `Sinkronisasi ulang selesai (${fails} layanan masih gagal).`,
            fails === 0 ? 'success' : 'warning'
        );
    }
    return updated;
}

function statusPill(label, st) {
    const s = st?.status || 'menunggu';
    const cls = s === 'berhasil'
        ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
        : (s === 'gagal'
            ? 'bg-rose-100 text-rose-700 border-rose-200'
            : (s === 'terlewati'
                ? 'bg-slate-100 text-slate-400 border-slate-200'
                : 'bg-amber-100 text-amber-800 border-amber-200'));
    const title = escapeHtml(st?.note || s);
    return `<span title="${title}" class="px-1.5 py-0.5 rounded border text-[9px] font-black ${cls}">${escapeHtml(label)}: ${escapeHtml(s)}</span>`;
}

export function renderControlCard(containerId = 'db-shift-automation-card') {
    const el = document.getElementById(containerId);
    if (!el) return;
    const cfg = getConfig();
    const queue = getQueue().slice(0, 4);
    const hasCustomPin = Boolean(window.mainstaySecurity?.hasCustomOwnerPin?.());
    const auditCount = (window.mainstaySecurity?.getAuditLogs?.(20) || []).length;

    const historyHtml = queue.length === 0
        ? `<p class="text-[10px] text-slate-400 italic py-2 text-center">Belum ada riwayat otomasi tutup shift.</p>`
        : queue.map(job => {
            const hasRetry = Object.values(job.results || {}).some(r => r.status === 'gagal' || r.status === 'menunggu');
            const safeKey = escapeHtml(job.syncKey).replace(/'/g, '');
            const tgl = job.payload?.date || new Date(job.createdAt).toLocaleDateString('id-ID');
            return `
                <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[10px] font-black text-slate-800 truncate">${escapeHtml(tgl)} • ${escapeHtml(job.payload?.kasir || 'Kasir')} • ${formatRp(job.payload?.totalOmzet)}</span>
                        ${hasRetry ? `<button type="button" onclick="window.mainstayShiftSync.retryShiftSync('${safeKey}')" class="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[9px] font-black cursor-pointer shrink-0">Ulangi</button>` : ''}
                    </div>
                    <div class="flex flex-wrap gap-1">
                        ${statusPill('Drive', job.results?.driveBackup)}
                        ${statusPill('Sheets', job.results?.sheets)}
                        ${statusPill('Gmail', job.results?.gmail)}
                        ${statusPill('Calendar', job.results?.calendar)}
                    </div>
                </div>
            `;
        }).join('');

    el.innerHTML = `
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-bolt"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 uppercase tracking-wider">Otomasi Tutup Shift &amp; Keamanan PIN</h4>
                        <p class="text-[10px] font-medium text-slate-500">Sinkronisasi paralel anti-duplikat saat kasir menyimpan laporan tutup shift.</p>
                    </div>
                </div>
                <label class="inline-flex items-center gap-1.5 text-[10px] font-black text-slate-700 cursor-pointer">
                    <input type="checkbox" id="ssc-enabled" ${cfg.enabled ? 'checked' : ''} class="w-4 h-4 rounded accent-amber-500">
                    Aktif
                </label>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-bold text-slate-700">
                <label class="flex items-center gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                    <input type="checkbox" id="ssc-drive" ${cfg.driveBackup ? 'checked' : ''} class="accent-blue-600"> Drive GZIP
                </label>
                <label class="flex items-center gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                    <input type="checkbox" id="ssc-sheets" ${cfg.sheets ? 'checked' : ''} class="accent-emerald-600"> Rekap Sheets
                </label>
                <label class="flex items-center gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                    <input type="checkbox" id="ssc-gmail" ${cfg.gmail ? 'checked' : ''} class="accent-indigo-600"> Email Gmail
                </label>
                <label class="flex items-center gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                    <input type="checkbox" id="ssc-calendar" ${cfg.calendar ? 'checked' : ''} class="accent-cyan-600"> Calendar Log
                </label>
            </div>

            <div class="flex flex-col sm:flex-row gap-2">
                <input type="email" id="ssc-owner-email" value="${escapeHtml(cfg.ownerEmail || '')}" placeholder="Email tujuan laporan tutup shift (contoh: owner@toko.com)" class="flex-1 min-h-[38px] px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-amber-500">
                <button type="button" onclick="window.saveShiftSyncConfigFromUI()" class="min-h-[38px] px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[11px] font-black transition cursor-pointer shrink-0">
                    Simpan Pengaturan
                </button>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                <div class="text-[10px] font-bold text-slate-600">
                    <i class="fa-solid fa-shield-halved text-emerald-600 mr-1"></i>
                    Status PIN Owner: <strong class="${hasCustomPin ? 'text-emerald-700' : 'text-amber-700'}">${hasCustomPin ? 'PIN Kustom Ter-Hash Aktif' : 'PIN Bawaan Transisi'}</strong> • ${auditCount} log audit
                </div>
                <div class="flex items-center gap-1.5">
                    <button type="button" onclick="window.bukaModalGantiPinOwner()" class="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-[10px] font-black cursor-pointer">
                        Ganti PIN Owner
                    </button>
                    <button type="button" onclick="window.bukaModalAuditLogOwner()" class="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer">
                        Log Audit
                    </button>
                </div>
            </div>

            <div class="space-y-1.5">
                <p class="text-[10px] font-black text-slate-500 uppercase tracking-wider">Riwayat Sinkronisasi Tutup Shift Terakhir</p>
                ${historyHtml}
            </div>
        </div>
    `;
}

export const shiftSyncService = {
    getConfig,
    saveConfig,
    getQueue,
    runAfterShiftClose,
    retryShiftSync,
    renderControlCard
};
