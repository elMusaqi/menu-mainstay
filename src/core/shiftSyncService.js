// Modular Shift Close Orchestrator: Instant optimistic UI, prewarm, single-flight dedupe, and parallel formatted sync to Drive, Sheets, Gmail & Calendar

import { escapeHtml, safeUrl } from './dialogService.js';

const CFG_KEY = 'mainstay_shift_sync_cfg_v1';
const QUEUE_KEY = 'mainstay_shift_sync_queue_v1';
const MAX_HISTORY = 15;
const SHIFT_TAB = 'TutupShift';
const DAILY_TAB = 'LaporanHarian';
const SHEET_FORMAT_VERSION = 2;

// Cache sesi in-memory agar klik Sinkron berikutnya tidak mengulang GET metadata & lazy import
let _verifiedSpreadsheetId = '';
const _inFlightKeys = new Set();
let _formatBusy = false;
let _prewarmed = false;

const SHIFT_HEADERS = [
    'Sync Key', 'Tanggal', 'Cabang', 'Kasir', 'Total Omzet',
    'Tunai', 'QRIS', 'Jumlah Nota', 'Kas Masuk', 'Kas Keluar',
    'Uang Seharusnya', 'Uang Fisik', 'Selisih'
];

const DAILY_HEADERS = [
    'Sync Key', 'Tanggal', 'Cabang', 'Kasir', 'Total Omzet',
    'Tunai', 'QRIS', 'Jumlah Nota', 'Selisih Kas', 'Total Bahan Baku',
    'Stok Aman', 'Stok Menipis', 'Stok Habis', 'Daftar Stok Kritis', 'Staf Hadir'
];

const SHIFT_COL_WIDTHS = [175, 108, 110, 125, 130, 120, 120, 96, 115, 115, 135, 125, 125];
const DAILY_COL_WIDTHS = [175, 108, 110, 125, 130, 120, 120, 96, 125, 115, 96, 102, 96, 280, 240];

const DEFAULT_CFG = {
    enabled: true,
    driveBackup: true,
    sheets: true,
    gmail: false,
    calendar: true,
    firestore: true,
    autoStockReminder: true,
    ownerEmail: '',
    spreadsheetId: '',
    spreadsheetUrl: '',
    formattedSpreadsheetId: '',
    formattedTabsVersion: 0
};

export function getConfig() {
    try {
        const raw = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
        const merged = { ...DEFAULT_CFG, ...(raw && typeof raw === 'object' ? raw : {}) };
        if (merged.spreadsheetId && !merged.spreadsheetUrl) {
            merged.spreadsheetUrl = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(merged.spreadsheetId)}/edit`;
        }
        return merged;
    } catch (_) {
        return { ...DEFAULT_CFG };
    }
}

export function saveConfig(patch = {}) {
    const next = { ...getConfig(), ...patch };
    if (next.spreadsheetId && !patch.spreadsheetUrl && !next.spreadsheetUrl) {
        next.spreadsheetUrl = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(next.spreadsheetId)}/edit`;
    }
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

function rgb(hex) {
    const clean = hex.replace('#', '');
    return {
        red: parseInt(clean.slice(0, 2), 16) / 255,
        green: parseInt(clean.slice(2, 4), 16) / 255,
        blue: parseInt(clean.slice(4, 6), 16) / 255
    };
}

function notifyCardRefresh() {
    if (typeof window.renderShiftSyncControlCard === 'function') {
        window.renderShiftSyncControlCard();
    }
    if (typeof window.renderShiftCloseDriveStatusCard === 'function') {
        window.renderShiftCloseDriveStatusCard();
    } else {
        renderShiftCloseDriveStatusCard();
    }
}

export function prewarm() {
    if (_prewarmed || typeof window === 'undefined') return;
    if (!window.googleDriveAuth?.getAccessToken?.()) return;
    if (typeof window.ensureGoogleWorkspaceSuite !== 'function') return;
    _prewarmed = true;
    const run = () => {
        window.ensureGoogleWorkspaceSuite().catch(() => {
            _prewarmed = false;
        });
    };
    if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(run, { timeout: 1500 });
    } else {
        setTimeout(run, 180);
    }
}

function extractDailySummary(dailyData) {
    const st = dailyData?.stok || {};
    const ab = dailyData?.absensi || {};
    const rawCritical = Array.isArray(st.criticalItems)
        ? st.criticalItems
        : (Array.isArray(dailyData?.gudang?.kritisList) ? dailyData.gudang.kritisList : []);
    const lowStockItems = rawCritical.map((i) => (
        typeof i === 'object' && i !== null
            ? `${i.name || i.nama || 'Bahan'} (sisa ${i.qty ?? i.stok ?? 0} ${i.unit || ''})`.trim()
            : String(i)
    ));
    const hadirList = Array.isArray(ab.hadirList) ? ab.hadirList : [];
    const hadirText = hadirList.length > 0
        ? hadirList.slice(0, 15).map((h) => `${h.nama || 'Staf'} (${h.waktuMasuk || '-'}-${h.waktuPulang || 'Aktif'})`).join('; ')
        : '-';
    return {
        lowStockItems,
        dailySummary: {
            totalBahan: Number(st.totalBahan || 0),
            amanCount: Number(st.amanCount || 0),
            menipisCount: Number(st.menipisCount || 0),
            habisCount: Number(st.habisCount || 0),
            criticalText: lowStockItems.length > 0 ? lowStockItems.slice(0, 15).join('; ') : 'Semua aman',
            totalStaffHadir: Number(ab.totalStaffHadir || hadirList.length || 0),
            hadirText
        }
    };
}

export function buildTabFormattingRequests({
    sheetId,
    colCount,
    colWidths,
    dateCols = [1],
    currencyCols = [],
    integerCols = [],
    wrapCols = [],
    selisihCol = -1,
    stokHabisCol = -1,
    hasBanding = false
}) {
    const reqs = [];
    reqs.push({
        repeatCell: {
            range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: colCount },
            cell: {
                userEnteredFormat: {
                    backgroundColor: rgb('#0F172A'),
                    horizontalAlignment: 'CENTER',
                    verticalAlignment: 'MIDDLE',
                    wrapStrategy: 'WRAP',
                    padding: { top: 6, bottom: 6, left: 6, right: 6 },
                    textFormat: { foregroundColor: rgb('#FFFFFF'), fontSize: 10, bold: true }
                }
            },
            fields: 'userEnteredFormat(backgroundColor,horizontalAlignment,verticalAlignment,wrapStrategy,padding,textFormat)'
        }
    });
    reqs.push({
        updateDimensionProperties: {
            range: { sheetId, dimension: 'ROWS', startIndex: 0, endIndex: 1 },
            properties: { pixelSize: 38 },
            fields: 'pixelSize'
        }
    });
    reqs.push({
        updateSheetProperties: {
            properties: { sheetId, gridProperties: { frozenRowCount: 1 } },
            fields: 'gridProperties.frozenRowCount'
        }
    });
    colWidths.forEach((px, idx) => {
        reqs.push({
            updateDimensionProperties: {
                range: { sheetId, dimension: 'COLUMNS', startIndex: idx, endIndex: idx + 1 },
                properties: { pixelSize: px },
                fields: 'pixelSize'
            }
        });
    });
    dateCols.forEach((colIdx) => {
        reqs.push({
            repeatCell: {
                range: { sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: colIdx, endColumnIndex: colIdx + 1 },
                cell: {
                    userEnteredFormat: {
                        numberFormat: { type: 'DATE', pattern: 'yyyy-mm-dd' },
                        horizontalAlignment: 'CENTER',
                        verticalAlignment: 'MIDDLE'
                    }
                },
                fields: 'userEnteredFormat(numberFormat,horizontalAlignment,verticalAlignment)'
            }
        });
    });
    currencyCols.forEach((colIdx) => {
        reqs.push({
            repeatCell: {
                range: { sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: colIdx, endColumnIndex: colIdx + 1 },
                cell: {
                    userEnteredFormat: {
                        numberFormat: { type: 'CURRENCY', pattern: '"Rp "#,##0' },
                        horizontalAlignment: 'RIGHT',
                        verticalAlignment: 'MIDDLE'
                    }
                },
                fields: 'userEnteredFormat(numberFormat,horizontalAlignment,verticalAlignment)'
            }
        });
    });
    integerCols.forEach((colIdx) => {
        reqs.push({
            repeatCell: {
                range: { sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: colIdx, endColumnIndex: colIdx + 1 },
                cell: {
                    userEnteredFormat: {
                        numberFormat: { type: 'NUMBER', pattern: '#,##0' },
                        horizontalAlignment: 'CENTER',
                        verticalAlignment: 'MIDDLE'
                    }
                },
                fields: 'userEnteredFormat(numberFormat,horizontalAlignment,verticalAlignment)'
            }
        });
    });
    wrapCols.forEach((colIdx) => {
        reqs.push({
            repeatCell: {
                range: { sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: colIdx, endColumnIndex: colIdx + 1 },
                cell: {
                    userEnteredFormat: { wrapStrategy: 'WRAP', verticalAlignment: 'MIDDLE' }
                },
                fields: 'userEnteredFormat(wrapStrategy,verticalAlignment)'
            }
        });
    });
    reqs.push({
        setBasicFilter: {
            filter: { range: { sheetId, startRowIndex: 0, endRowIndex: 1000, startColumnIndex: 0, endColumnIndex: colCount } }
        }
    });
    if (!hasBanding) {
        reqs.push({
            addBanding: {
                bandedRange: {
                    range: { sheetId, startRowIndex: 0, endRowIndex: 1000, startColumnIndex: 0, endColumnIndex: colCount },
                    rowProperties: {
                        headerColor: rgb('#0F172A'),
                        firstBandColor: rgb('#FFFFFF'),
                        secondBandColor: rgb('#F8FAFC')
                    }
                }
            }
        });
    }
    if (selisihCol >= 0) {
        const range = { sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: selisihCol, endColumnIndex: selisihCol + 1 };
        reqs.push(
            {
                addConditionalFormatRule: {
                    rule: {
                        ranges: [range],
                        booleanRule: {
                            condition: { type: 'NUMBER_EQ', values: [{ userEnteredValue: '0' }] },
                            format: { backgroundColor: rgb('#DCFCE7'), textFormat: { foregroundColor: rgb('#166534'), bold: true } }
                        }
                    },
                    index: 0
                }
            },
            {
                addConditionalFormatRule: {
                    rule: {
                        ranges: [range],
                        booleanRule: {
                            condition: { type: 'NUMBER_GREATER', values: [{ userEnteredValue: '0' }] },
                            format: { backgroundColor: rgb('#DBEAFE'), textFormat: { foregroundColor: rgb('#1E40AF'), bold: true } }
                        }
                    },
                    index: 1
                }
            },
            {
                addConditionalFormatRule: {
                    rule: {
                        ranges: [range],
                        booleanRule: {
                            condition: { type: 'NUMBER_LESS', values: [{ userEnteredValue: '0' }] },
                            format: { backgroundColor: rgb('#FEE2E2'), textFormat: { foregroundColor: rgb('#991B1B'), bold: true } }
                        }
                    },
                    index: 2
                }
            }
        );
    }
    if (stokHabisCol >= 0) {
        reqs.push({
            addConditionalFormatRule: {
                rule: {
                    ranges: [{ sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: stokHabisCol, endColumnIndex: stokHabisCol + 1 }],
                    booleanRule: {
                        condition: { type: 'NUMBER_GREATER', values: [{ userEnteredValue: '0' }] },
                        format: { backgroundColor: rgb('#FEE2E2'), textFormat: { foregroundColor: rgb('#991B1B'), bold: true } }
                    }
                },
                index: 0
            }
        });
    }
    return reqs;
}

async function applyTableFormatting(spreadsheetId, sheetInfoMap, { force = false } = {}) {
    const cfg = getConfig();
    if (!force && cfg.formattedSpreadsheetId === spreadsheetId && Number(cfg.formattedTabsVersion || 0) >= SHEET_FORMAT_VERSION) {
        return false;
    }
    const requests = [];
    const shiftMeta = sheetInfoMap[SHIFT_TAB];
    if (shiftMeta && Number.isInteger(shiftMeta.sheetId)) {
        requests.push(...buildTabFormattingRequests({
            sheetId: shiftMeta.sheetId,
            colCount: SHIFT_HEADERS.length,
            colWidths: SHIFT_COL_WIDTHS,
            dateCols: [1],
            currencyCols: [4, 5, 6, 8, 9, 10, 11, 12],
            integerCols: [7],
            wrapCols: [0, 3],
            selisihCol: 12,
            hasBanding: shiftMeta.hasBanding
        }));
    }
    const dailyMeta = sheetInfoMap[DAILY_TAB];
    if (dailyMeta && Number.isInteger(dailyMeta.sheetId)) {
        requests.push(...buildTabFormattingRequests({
            sheetId: dailyMeta.sheetId,
            colCount: DAILY_HEADERS.length,
            colWidths: DAILY_COL_WIDTHS,
            dateCols: [1],
            currencyCols: [4, 5, 6, 8],
            integerCols: [7, 9, 10, 11, 12],
            wrapCols: [0, 13, 14],
            selisihCol: 8,
            stokHabisCol: 12,
            hasBanding: dailyMeta.hasBanding
        }));
    }
    if (requests.length === 0) return false;

    const fmtRes = await window.mainstaySheets._apiFetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ requests })
        },
        { interactive: false }
    );
    if (!fmtRes.ok) {
        const txt = await fmtRes.text().catch(() => '');
        throw new Error(`Format tabel Sheets gagal (${fmtRes.status})${txt ? ': ' + txt.slice(0, 100) : ''}`);
    }
    saveConfig({ formattedSpreadsheetId: spreadsheetId, formattedTabsVersion: SHEET_FORMAT_VERSION });
    return true;
}

async function ensureWorkspaceLoaded() {
    if (window.mainstaySheets && window.mainstayGmail && window.mainstayCalendar) return;
    if (typeof window.ensureGoogleWorkspaceSuite === 'function') {
        await window.ensureGoogleWorkspaceSuite();
    }
}

async function writeHeaderRow(spreadsheetId, range, values) {
    await window.mainstaySheets._apiFetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}?valueInputOption=USER_ENTERED`,
        {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ values: [values] })
        },
        { interactive: false }
    );
}

function buildSheetInfoMap(sheetsArr) {
    const map = {};
    (sheetsArr || []).forEach((s) => {
        const title = s?.properties?.title;
        if (title) {
            map[title] = {
                sheetId: s.properties.sheetId,
                hasBanding: Array.isArray(s.bandedRanges) && s.bandedRanges.length > 0
            };
        }
    });
    return map;
}

async function ensureRequiredTabs(spreadsheetId, { forceFormat = false } = {}) {
    // Skip round-trip metadata call bila spreadsheet sudah terverifikasi di sesi ini
    if (!forceFormat && _verifiedSpreadsheetId === spreadsheetId) {
        return { missingSpreadsheet: false, spreadsheetId };
    }
    const metaRes = await window.mainstaySheets._apiFetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetUrl,sheets(properties(sheetId,title),bandedRanges.bandedRangeId)`,
        { method: 'GET' },
        { interactive: false }
    );
    if (metaRes.status === 404) {
        _verifiedSpreadsheetId = '';
        return { missingSpreadsheet: true };
    }
    if (!metaRes.ok) {
        const txt = await metaRes.text().catch(() => '');
        throw new Error(`Sheets metadata gagal (${metaRes.status})${txt ? ': ' + txt.slice(0, 100) : ''}`);
    }
    const meta = await metaRes.json();
    const sheetInfoMap = buildSheetInfoMap(meta.sheets);
    const addRequests = [];
    const needShiftHeader = !sheetInfoMap[SHIFT_TAB];
    const needDailyHeader = !sheetInfoMap[DAILY_TAB];

    if (needShiftHeader) {
        addRequests.push({ addSheet: { properties: { title: SHIFT_TAB, gridProperties: { frozenRowCount: 1 } } } });
    }
    if (needDailyHeader) {
        addRequests.push({ addSheet: { properties: { title: DAILY_TAB, gridProperties: { frozenRowCount: 1 } } } });
    }

    if (addRequests.length > 0) {
        const batchRes = await window.mainstaySheets._apiFetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ requests: addRequests })
            },
            { interactive: false }
        );
        if (!batchRes.ok) {
            const txt = await batchRes.text().catch(() => '');
            throw new Error(`Pembuatan tab Sheets gagal (${batchRes.status})${txt ? ': ' + txt.slice(0, 100) : ''}`);
        }
        const batchData = await batchRes.json();
        (batchData.replies || []).forEach((rep) => {
            const prop = rep?.addSheet?.properties;
            if (prop?.title) {
                sheetInfoMap[prop.title] = { sheetId: prop.sheetId, hasBanding: false };
            }
        });
        await Promise.all([
            needShiftHeader ? writeHeaderRow(spreadsheetId, `${SHIFT_TAB}!A1:M1`, SHIFT_HEADERS) : Promise.resolve(),
            needDailyHeader ? writeHeaderRow(spreadsheetId, `${DAILY_TAB}!A1:O1`, DAILY_HEADERS) : Promise.resolve()
        ]);
    }

    const url = meta.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`;
    saveConfig({ spreadsheetId, spreadsheetUrl: url });
    _verifiedSpreadsheetId = spreadsheetId;

    // Jalankan formatting secara non-blocking agar penambahan baris terasa instan
    const needsFormat = forceFormat || addRequests.length > 0;
    if (needsFormat) {
        await applyTableFormatting(spreadsheetId, sheetInfoMap, { force: true }).catch(() => {});
    } else {
        applyTableFormatting(spreadsheetId, sheetInfoMap, { force: false }).catch(() => {});
    }

    return { missingSpreadsheet: false, spreadsheetId, spreadsheetUrl: url };
}

async function ensureShiftSpreadsheet(cfg) {
    if (cfg.spreadsheetId) {
        const checked = await ensureRequiredTabs(cfg.spreadsheetId);
        if (!checked.missingSpreadsheet) return checked.spreadsheetId;
    }

    const createRes = await window.mainstaySheets._apiFetch(
        'https://sheets.googleapis.com/v4/spreadsheets',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                properties: { title: 'Rekap_Tutup_Shift_Mainstay_POS' },
                sheets: [
                    { properties: { title: SHIFT_TAB, gridProperties: { frozenRowCount: 1 } } },
                    { properties: { title: DAILY_TAB, gridProperties: { frozenRowCount: 1 } } }
                ]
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
    const url = created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/edit`;
    const sheetInfoMap = buildSheetInfoMap(created.sheets);

    await Promise.all([
        writeHeaderRow(id, `${SHIFT_TAB}!A1:M1`, SHIFT_HEADERS),
        writeHeaderRow(id, `${DAILY_TAB}!A1:O1`, DAILY_HEADERS)
    ]);

    saveConfig({ spreadsheetId: id, spreadsheetUrl: url, formattedSpreadsheetId: '', formattedTabsVersion: 0 });
    _verifiedSpreadsheetId = id;
    applyTableFormatting(id, sheetInfoMap, { force: true }).catch(() => {});
    return id;
}

async function hasSyncKeyInTab(spreadsheetId, tabName, syncKey) {
    const colRes = await window.mainstaySheets._apiFetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(tabName)}!A:A`,
        { method: 'GET' },
        { interactive: false }
    );
    if (!colRes.ok) return false;
    const colData = await colRes.json();
    const existingKeys = new Set((colData.values || []).map((r) => String(r[0] || '')));
    return existingKeys.has(syncKey);
}

async function appendRowToTab(spreadsheetId, range, rowValues) {
    const appendRes = await window.mainstaySheets._apiFetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ values: [rowValues] })
        },
        { interactive: false }
    );
    if (!appendRes.ok) {
        const txt = await appendRes.text().catch(() => '');
        if (appendRes.status === 404) _verifiedSpreadsheetId = '';
        throw new Error(`Sheets append ${range} gagal (${appendRes.status})${txt ? ': ' + txt.slice(0, 120) : ''}`);
    }
}

async function syncToSheets(job, cfg) {
    if (!cfg.sheets) return { status: 'terlewati', note: 'Dimatikan' };
    if (!window.googleDriveAuth?.getAccessToken?.()) {
        return { status: 'menunggu', note: 'Token Google belum aktif' };
    }
    if (!window.mainstaySheets?._apiFetch) {
        return { status: 'terlewati', note: 'Layanan Sheets belum siap' };
    }
    const p = job.payload || {};
    const ds = job.dailySummary || {};
    const spreadsheetId = await ensureShiftSpreadsheet(cfg);
    const tgl = p.date || new Date().toISOString().slice(0, 10);

    const [shiftExists, dailyExists] = await Promise.all([
        hasSyncKeyInTab(spreadsheetId, SHIFT_TAB, job.syncKey),
        hasSyncKeyInTab(spreadsheetId, DAILY_TAB, job.syncKey)
    ]);

    const actions = [];
    if (!shiftExists) {
        actions.push(appendRowToTab(spreadsheetId, `${SHIFT_TAB}!A:M`, [
            job.syncKey, tgl, job.branchId || 'pusat', p.kasir || 'Kasir',
            Number(p.totalOmzet || 0), Number(p.cashSales || 0), Number(p.qrisSales || 0),
            Number(p.notaCount || 0), Number(p.kasMasuk || 0), Number(p.kasKeluar || 0),
            Number(p.expectedCash || 0), Number(p.actualCash || 0), Number(p.selisih || 0)
        ]));
    }
    if (!dailyExists) {
        const criticalFallback = Array.isArray(job.lowStockItems) && job.lowStockItems.length > 0
            ? job.lowStockItems.slice(0, 15).join('; ')
            : 'Semua aman';
        actions.push(appendRowToTab(spreadsheetId, `${DAILY_TAB}!A:O`, [
            job.syncKey, tgl, job.branchId || 'pusat', p.kasir || 'Kasir',
            Number(p.totalOmzet || 0), Number(p.cashSales || 0), Number(p.qrisSales || 0),
            Number(p.notaCount || 0), Number(p.selisih || 0), Number(ds.totalBahan || 0),
            Number(ds.amanCount || 0), Number(ds.menipisCount || 0), Number(ds.habisCount || 0),
            ds.criticalText || criticalFallback,
            ds.totalStaffHadir ? `${ds.totalStaffHadir} staf (${ds.hadirText || '-'})` : (ds.hadirText || '-')
        ]));
    }

    if (actions.length === 0) {
        return { status: 'berhasil', note: 'Tabel TutupShift & LaporanHarian rapi (anti-duplikat)' };
    }
    await Promise.all(actions);
    return { status: 'berhasil', note: 'TutupShift & LaporanHarian tersimpan rapi' };
}

async function syncToDrive(job, cfg) {
    if (!cfg.driveBackup) return { status: 'terlewati', note: 'Dimatikan di Master Owner → Data & Backup' };
    let token = window.googleDriveAuth?.getAccessToken?.() || '';
    if (!token && typeof window.googleDriveAuth?.ensureValidToken === 'function') {
        try {
            token = await window.googleDriveAuth.ensureValidToken({ interactive: false });
        } catch (e) {
            token = '';
        }
    }
    if (!token) {
        return { status: 'menunggu', note: 'Atur koneksi Google Drive di Master Owner → Data & Backup' };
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
        if (res?.driveNeedsReauth) {
            return { status: 'menunggu', note: 'Atur ulang koneksi Google Drive di Master Owner → Data & Backup' };
        }
        throw new Error(res?.driveError || 'Upload backup Drive gagal.');
    }
    const fileLabel = res.uploadedFileName ? res.uploadedFileName : 'Backup GZIP + SHA-256';
    const packLabel = res.uploadedPackInfo ? res.uploadedPackInfo : ' • GZIP + SHA-256';
    return {
        status: 'berhasil',
        note: `${fileLabel}${packLabel}`,
        fileName: res.uploadedFileName || '',
        syncedAt: Number(res.timestamp || Date.now())
    };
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

    // Jalankan pembuatan agenda tutup shift & pengingat kulakan secara paralel
    const mainEventReq = window.mainstayCalendar._apiFetch(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                summary: `Tutup Shift ${job.branchId || 'pusat'} — ${formatRp(p.totalOmzet)}`,
                description: `Kasir: ${p.kasir || '-'}\nNota: ${Number(p.notaCount || 0)}\nTunai: ${formatRp(p.cashSales)}\nQRIS: ${formatRp(p.qrisSales)}\nSelisih: ${formatRp(p.selisih)}${lowStockNote}`,
                start: { dateTime: startDt.toISOString() },
                end: { dateTime: endDt.toISOString() },
                extendedProperties: { private: { mainstaySyncKey: job.syncKey } }
            })
        },
        { interactive: false }
    );

    let reminderReq = Promise.resolve();
    if (cfg.autoStockReminder && Array.isArray(job.lowStockItems) && job.lowStockItems.length > 0) {
        const tomorrow = new Date(startDt.getTime() + 24 * 60 * 60 * 1000);
        const y = tomorrow.getFullYear();
        const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const d = String(tomorrow.getDate()).padStart(2, '0');
        reminderReq = window.mainstayCalendar._apiFetch(
            'https://www.googleapis.com/calendar/v3/calendars/primary/events',
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    summary: `Kulakan Stok Kritis (${job.lowStockItems.length} item) — ${job.branchId || 'pusat'}`,
                    description: `Bahan baku perlu segera dibeli:\n- ${job.lowStockItems.slice(0, 15).join('\n- ')}`,
                    start: { dateTime: `${y}-${m}-${d}T09:00:00+07:00` },
                    end: { dateTime: `${y}-${m}-${d}T09:30:00+07:00` },
                    extendedProperties: { private: { mainstaySyncKey: `${job.syncKey}_stock` } }
                })
            },
            { interactive: false }
        ).catch(() => {});
    }

    const [createRes] = await Promise.all([mainEventReq, reminderReq]);
    if (!createRes.ok) {
        const txt = await createRes.text().catch(() => '');
        throw new Error(`Calendar gagal (${createRes.status})${txt ? ': ' + txt.slice(0, 120) : ''}`);
    }
    return { status: 'berhasil', note: 'Agenda tutup shift tercatat' };
}

function withTimeout(promise, ms, label) {
    let timer;
    const timeoutPromise = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} melebihi batas waktu (${Math.round(ms / 1000)} dtk).`)), ms);
    });
    return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

async function runJob(job, onlyPending = false) {
    const cfg = getConfig();
    if (!cfg.enabled) return job;
    if (_inFlightKeys.has(job.syncKey)) return job;
    _inFlightKeys.add(job.syncKey);

    try {
        const prev = job.results || {};
        const shouldRun = (key) => !onlyPending || !prev[key] || prev[key].status === 'gagal' || prev[key].status === 'menunggu';

        // Optimistic UI: langsung tampilkan status "proses" di frame yang sama saat tombol diklik
        const liveResults = { ...prev };
        ['driveBackup', 'sheets', 'gmail', 'calendar'].forEach((k) => {
            if (shouldRun(k) && cfg[k]) {
                liveResults[k] = { status: 'proses', note: 'Sedang menyinkronkan...' };
            }
        });
        let workingJob = { ...job, results: liveResults };
        upsertJob(workingJob);
        notifyCardRefresh();

        // Muat modul Google Workspace sekali saja secara terpusat sebelum semua task paralel berjalan
        await withTimeout(ensureWorkspaceLoaded(), 12000, 'Memuat modul Google Workspace').catch(() => {});

        const tasks = [
            ['driveBackup', 'Google Drive', () => syncToDrive(job, cfg), 35000],
            ['sheets', 'Google Sheets', () => syncToSheets(job, cfg), 20000],
            ['gmail', 'Gmail', () => syncToGmail(job, cfg), 20000],
            ['calendar', 'Google Calendar', () => syncToCalendar(job, cfg), 20000]
        ];

        // Progressive updates: perbarui pill status tiap layanan begitu selesai tanpa menunggu layanan paling lambat
        const finalResults = { ...prev };
        await Promise.allSettled(
            tasks.map(async ([key, label, fn, limitMs]) => {
                if (!shouldRun(key)) {
                    finalResults[key] = prev[key];
                    return;
                }
                try {
                    finalResults[key] = await withTimeout(fn(), limitMs, label);
                } catch (err) {
                    finalResults[key] = { status: 'gagal', note: err?.message || `Gagal sinkron ${label}` };
                }
                workingJob = {
                    ...workingJob,
                    lastAttemptAt: Date.now(),
                    results: { ...workingJob.results, [key]: finalResults[key] }
                };
                upsertJob(workingJob);
                notifyCardRefresh();
            })
        );

        const updated = { ...job, lastAttemptAt: Date.now(), results: finalResults };
        upsertJob(updated);
        notifyCardRefresh();
        return updated;
    } finally {
        _inFlightKeys.delete(job.syncKey);
    }
}

export function runAfterShiftClose(shiftPayload, dailyData = null) {
    const cfg = getConfig();
    if (!cfg.enabled) return null;
    const syncKey = String(shiftPayload?.id || `shift_${Date.now()}`);
    const { lowStockItems, dailySummary } = extractDailySummary(dailyData);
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
        dailySummary,
        results: {
            driveBackup: !cfg.driveBackup
                ? { status: 'terlewati', note: 'Nonaktif (atur di Master Owner → Data & Backup)' }
                : (window.googleDriveAuth?.getAccessToken?.()
                    ? { status: 'proses', note: 'Menyinkronkan backup Google Drive otomatis...' }
                    : { status: 'menunggu', note: 'Atur koneksi Google Drive di Master Owner → Data & Backup' })
        }
    };
    upsertJob(job);
    notifyCardRefresh();

    // Jadwalkan di task berikutnya agar render struk tutup shift selesai instan (0ms blocking)
    return new Promise((resolve) => {
        setTimeout(() => {
            runJob(job, false).then((doneJob) => {
                const vals = Object.values(doneJob.results || {});
                const okCount = vals.filter(v => v.status === 'berhasil').length;
                const failCount = vals.filter(v => v.status === 'gagal').length;
                if (typeof window.tampilkanNotifikasi === 'function') {
                    if (failCount > 0) {
                        window.tampilkanNotifikasi(`Otomasi tutup shift: ${okCount} berhasil, ${failCount} gagal (bisa diulang di Master Owner → Data & Backup).`, 'warning', 4500);
                    } else if (okCount > 0) {
                        window.tampilkanNotifikasi(`Otomasi tutup shift selesai: ${okCount} layanan Google Workspace tersinkron.`, 'success', 4000);
                    }
                }
                resolve(doneJob);
            }).catch(() => resolve(job));
        }, 0);
    });
}

export async function retryShiftSync(syncKey) {
    if (_inFlightKeys.has(syncKey)) return null;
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

export async function formatTablesNow() {
    if (_formatBusy) return false;
    if (!window.googleDriveAuth?.getAccessToken?.()) {
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi('Masuk ke akun Google terlebih dahulu untuk merapikan format tabel Sheets.', 'warning');
        }
        return false;
    }
    const cfg = getConfig();
    if (!cfg.spreadsheetId) {
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi('Belum ada spreadsheet rekap. Klik Sinkron Sekarang terlebih dahulu.', 'info');
        }
        return false;
    }
    _formatBusy = true;
    notifyCardRefresh();
    try {
        await ensureWorkspaceLoaded();
        await ensureRequiredTabs(cfg.spreadsheetId, { forceFormat: true });
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi('Format tabel TutupShift & LaporanHarian berhasil dirapikan!', 'success');
        }
        return true;
    } catch (err) {
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi(err?.message || 'Gagal merapikan format tabel Google Sheets.', 'error');
        }
        return false;
    } finally {
        _formatBusy = false;
        notifyCardRefresh();
    }
}

export async function syncLatestNow() {
    if (!window.googleDriveAuth?.getAccessToken?.()) {
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi('Masuk ke akun Google terlebih dahulu untuk menyinkronkan Laporan Harian ke Sheets.', 'warning');
        }
        return null;
    }
    const cfg = getConfig();
    if (!cfg.sheets) {
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi('Aktifkan opsi Rekap Sheets terlebih dahulu lalu Simpan Pengaturan.', 'warning');
        }
        return null;
    }
    const latestJob = getQueue()[0];
    if (latestJob) {
        return retryShiftSync(latestJob.syncKey);
    }
    const dailyData = typeof window.kumpulkanDataLaporanHarian === 'function'
        ? window.kumpulkanDataLaporanHarian()
        : null;
    const today = new Date().toISOString().slice(0, 10);
    const kasir = (window.CURRENT_USER && (window.CURRENT_USER.nama || window.CURRENT_USER.name)) || 'Owner';
    const dSales = dailyData?.penjualan || dailyData || {};
    const snapshot = {
        id: `manual_${today}_${Date.now()}`,
        date: today,
        kasir,
        totalOmzet: Number(dSales.totalOmzet || 0),
        cashSales: Number(dSales.cashSales || 0),
        qrisSales: Number(dSales.qrisSales || 0),
        notaCount: Number(dSales.notaCount || 0),
        kasMasuk: Number(dSales.kasMasuk || 0),
        kasKeluar: Number(dSales.kasKeluar || 0),
        expectedCash: Number(dSales.expectedCash || 0),
        actualCash: Number(dSales.actualCash || 0),
        selisih: 0,
        catatan: 'Sinkronisasi manual laporan harian'
    };
    return runAfterShiftClose(snapshot, dailyData);
}

function statusPill(label, st) {
    const s = st?.status || 'menunggu';
    const cls = s === 'berhasil'
        ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
        : (s === 'gagal'
            ? 'bg-rose-100 text-rose-700 border-rose-200'
            : (s === 'proses'
                ? 'bg-blue-100 text-blue-700 border-blue-200'
                : (s === 'terlewati'
                    ? 'bg-slate-100 text-slate-400 border-slate-200'
                    : 'bg-amber-100 text-amber-800 border-amber-200')));
    const spin = s === 'proses' ? '<i class="fa-solid fa-circle-notch fa-spin mr-1 text-[8px]"></i>' : '';
    const title = escapeHtml(st?.note || s);
    return `<span title="${title}" class="px-1.5 py-0.5 rounded border text-[9px] font-black inline-flex items-center ${cls}">${spin}${escapeHtml(label)}: ${escapeHtml(s)}</span>`;
}

export function renderControlCard(containerId = 'db-shift-automation-card') {
    const el = document.getElementById(containerId);
    if (!el) return;
    // Pre-warm modul Google Workspace di waktu idle agar klik tombol sync terasa instan
    prewarm();

    const cfg = getConfig();
    const queue = getQueue().slice(0, 4);
    const hasCustomPin = Boolean(window.mainstaySecurity?.hasCustomOwnerPin?.());
    const auditCount = (window.mainstaySecurity?.getAuditLogs?.(20) || []).length;
    const sheetHref = cfg.spreadsheetUrl ? safeUrl(cfg.spreadsheetUrl, '') : '';
    const isFormatted = Boolean(cfg.spreadsheetId && cfg.formattedSpreadsheetId === cfg.spreadsheetId && Number(cfg.formattedTabsVersion || 0) >= SHEET_FORMAT_VERSION);
    const anyBusy = _inFlightKeys.size > 0;

    const historyHtml = queue.length === 0
        ? `<p class="text-[10px] text-slate-400 italic py-2 text-center">Belum ada riwayat otomasi tutup shift.</p>`
        : queue.map(job => {
            const isJobBusy = _inFlightKeys.has(job.syncKey);
            const hasRetry = !isJobBusy && Object.values(job.results || {}).some(r => r.status === 'gagal' || r.status === 'menunggu');
            const safeKey = escapeHtml(job.syncKey).replace(/'/g, '');
            const tgl = job.payload?.date || new Date(job.createdAt).toLocaleDateString('id-ID');
            return `
                <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[10px] font-black text-slate-800 truncate">${escapeHtml(tgl)} • ${escapeHtml(job.payload?.kasir || 'Kasir')} • ${formatRp(job.payload?.totalOmzet)}</span>
                        ${isJobBusy
                            ? `<span class="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-[9px] font-black inline-flex items-center gap-1 shrink-0"><i class="fa-solid fa-circle-notch fa-spin"></i> Sinkron...</span>`
                            : (hasRetry ? `<button type="button" onclick="window.mainstayShiftSync.retryShiftSync('${safeKey}')" class="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-lg text-[9px] font-black cursor-pointer shrink-0 touch-manipulation">Ulangi</button>` : '')}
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
                        <h4 class="text-xs font-black text-slate-900 uppercase tracking-wider">Otomasi Tutup Shift &amp; Laporan Harian Sheets</h4>
                        <p class="text-[10px] font-medium text-slate-500">Sinkronisasi instan &amp; paralel (tab <strong>TutupShift</strong> &amp; <strong>LaporanHarian</strong>) dengan format tabel rapi.</p>
                    </div>
                </div>
                <label class="inline-flex items-center gap-1.5 text-[10px] font-black text-slate-700 cursor-pointer touch-manipulation">
                    <input type="checkbox" id="ssc-enabled" ${cfg.enabled ? 'checked' : ''} class="w-4 h-4 rounded accent-amber-500">
                    Aktif
                </label>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-bold text-slate-700">
                <label class="flex items-center gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer touch-manipulation">
                    <input type="checkbox" id="ssc-drive" ${cfg.driveBackup ? 'checked' : ''} class="accent-blue-600"> Drive GZIP
                </label>
                <label class="flex items-center gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer touch-manipulation">
                    <input type="checkbox" id="ssc-sheets" ${cfg.sheets ? 'checked' : ''} class="accent-emerald-600"> Rekap Sheets
                </label>
                <label class="flex items-center gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer touch-manipulation">
                    <input type="checkbox" id="ssc-gmail" ${cfg.gmail ? 'checked' : ''} class="accent-indigo-600"> Email Gmail
                </label>
                <label class="flex items-center gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer touch-manipulation">
                    <input type="checkbox" id="ssc-calendar" ${cfg.calendar ? 'checked' : ''} class="accent-cyan-600"> Calendar Log
                </label>
            </div>

            <div class="flex flex-col sm:flex-row gap-2">
                <input type="email" id="ssc-owner-email" value="${escapeHtml(cfg.ownerEmail || '')}" placeholder="Email tujuan laporan tutup shift (contoh: owner@toko.com)" class="flex-1 min-h-[38px] px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-amber-500">
                <button type="button" onclick="window.saveShiftSyncConfigFromUI()" class="min-h-[38px] px-4 py-1.5 bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white rounded-xl text-[11px] font-black transition cursor-pointer shrink-0 touch-manipulation">
                    Simpan Pengaturan
                </button>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                <div class="text-[10px] font-bold text-emerald-900 flex items-center gap-1.5 min-w-0">
                    <i class="fa-solid fa-table text-emerald-600 shrink-0"></i>
                    <span class="truncate">${sheetHref ? (isFormatted ? 'Tabel rapi terhubung (Rp, Filter, Warna Status).' : 'Spreadsheet terhubung — siap dirapikan.') : 'Spreadsheet tabel rapi dibuat otomatis saat sinkronisasi pertama.'}</span>
                </div>
                <div class="flex items-center flex-wrap gap-1.5 shrink-0">
                    ${sheetHref ? `<a href="${sheetHref}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300 rounded-lg text-[10px] font-black inline-flex items-center gap-1 touch-manipulation"><i class="fa-solid fa-arrow-up-right-from-square text-[9px]"></i> Buka Sheets</a>` : ''}
                    ${sheetHref ? `<button type="button" ${_formatBusy ? 'disabled' : ''} onclick="window.mainstayShiftSync.formatTablesNow()" class="px-2.5 py-1.5 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer inline-flex items-center gap-1 touch-manipulation"><i class="fa-solid ${_formatBusy ? 'fa-circle-notch fa-spin text-amber-600' : 'fa-wand-magic-sparkles text-amber-500'} text-[9px]"></i> ${_formatBusy ? 'Merapikan...' : 'Rapikan Tabel'}</button>` : ''}
                    <button type="button" ${anyBusy ? 'disabled' : ''} onclick="window.mainstayShiftSync.syncLatestNow()" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 active:scale-[0.98] text-white rounded-lg text-[10px] font-black cursor-pointer inline-flex items-center gap-1 touch-manipulation">
                        <i class="fa-solid ${anyBusy ? 'fa-circle-notch fa-spin' : 'fa-rotate'} text-[9px]"></i> ${anyBusy ? 'Menyinkronkan...' : 'Sinkron Sekarang'}
                    </button>
                </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                <div class="text-[10px] font-bold text-slate-600">
                    <i class="fa-solid fa-shield-halved text-emerald-600 mr-1"></i>
                    Status PIN Owner: <strong class="${hasCustomPin ? 'text-emerald-700' : 'text-amber-700'}">${hasCustomPin ? 'PIN Kustom Ter-Hash Aktif' : 'PIN Bawaan Transisi'}</strong> • ${auditCount} log audit
                </div>
                <div class="flex items-center gap-1.5">
                    <button type="button" onclick="window.bukaModalGantiPinOwner()" class="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-[10px] font-black cursor-pointer touch-manipulation">
                        Ganti PIN Owner
                    </button>
                    <button type="button" onclick="window.bukaModalAuditLogOwner()" class="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer touch-manipulation">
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

export function renderShiftCloseDriveStatusCard(containerId = 'shift-drive-sync-card') {
    const el = document.getElementById(containerId);
    const strukRow = document.getElementById('struk-shift-drive-row');
    const strukBadge = document.getElementById('struk-shift-drive-status');
    const cfg = getConfig();
    const latestJob = getQueue()[0] || null;
    const driveRes = latestJob?.results?.driveBackup || null;
    const hasToken = Boolean(window.googleDriveAuth?.getAccessToken?.());
    const lastSuccessStats = typeof window.mainstayBackupEngine?.getLastSuccessStats === 'function'
        ? window.mainstayBackupEngine.getLastSuccessStats()
        : null;
    const lastDriveSuccessAt = Number(lastSuccessStats?.driveAt || 0);
    const isBusy = Boolean(latestJob && _inFlightKeys.has(latestJob.syncKey) && (!driveRes || driveRes.status === 'proses'));
    const jobDriveTs = Number(driveRes?.syncedAt || latestJob?.lastAttemptAt || latestJob?.createdAt || 0);
    const hasNewerBackup = Boolean(lastDriveSuccessAt > 0 && lastDriveSuccessAt > jobDriveTs && (driveRes?.status === 'gagal' || driveRes?.status === 'menunggu'));

    const status = !cfg.driveBackup
        ? 'terlewati'
        : (isBusy
            ? 'proses'
            : (hasNewerBackup
                ? 'berhasil'
                : (driveRes?.status || (hasToken ? 'siap' : 'menunggu'))));

    // Jangan tampilkan banner/status "menunggu login Google Drive" di tampilan Tutup Shift staff
    const hideForStaff = status === 'menunggu' || status === 'terlewati' || (status === 'gagal' && !hasToken);
    if (hideForStaff) {
        if (strukRow) strukRow.classList.add('hidden');
        if (el) el.innerHTML = '';
        return;
    }
    if (strukRow) strukRow.classList.remove('hidden');

    const timeTs = (status === 'berhasil' && lastDriveSuccessAt > jobDriveTs)
        ? lastDriveSuccessAt
        : (jobDriveTs || lastDriveSuccessAt || 0);
    const formatSyncTs = (ts) => {
        if (!ts) return '';
        const d = new Date(ts);
        const now = new Date();
        const isToday = d.getFullYear() === now.getFullYear()
            && d.getMonth() === now.getMonth()
            && d.getDate() === now.getDate();
        const hm = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
        return isToday ? hm : `${d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' })} ${hm}`;
    };
    const timeStr = formatSyncTs(timeTs);

    const metaMap = {
        berhasil: {
            wrap: 'bg-emerald-50 border-emerald-200 text-emerald-900',
            badge: 'bg-emerald-600 text-white',
            badgeTxt: 'Up-to-date',
            icon: 'fa-cloud-arrow-up text-emerald-600',
            strukCls: 'font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded text-[9px]',
            strukTxt: `TERSIMPAN${timeStr ? ` (${timeStr})` : ''}`,
            title: 'Backup Google Drive Up-to-date',
            desc: hasNewerBackup
                ? 'Cadangan terbaru sudah tersimpan aman di Google Drive.'
                : (driveRes?.note || 'Snapshot GZIP + SHA-256 tersimpan aman di Google Drive.')
        },
        proses: {
            wrap: 'bg-blue-50 border-blue-200 text-blue-900',
            badge: 'bg-blue-600 text-white',
            badgeTxt: 'Sinkron...',
            icon: 'fa-circle-notch fa-spin text-blue-600',
            strukCls: 'font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded text-[9px]',
            strukTxt: 'MENYINKRONKAN...',
            title: 'Menyinkronkan Backup Google Drive...',
            desc: driveRes?.note || 'Mengunggah snapshot tutup shift ke Google Drive secara otomatis.'
        },
        gagal: {
            wrap: 'bg-rose-50 border-rose-200 text-rose-900',
            badge: 'bg-rose-600 text-white',
            badgeTxt: 'Gagal',
            icon: 'fa-triangle-exclamation text-rose-600',
            strukCls: 'font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded text-[9px]',
            strukTxt: 'GAGAL SYNC',
            title: 'Backup Google Drive Belum Berhasil',
            desc: hasToken
                ? (driveRes?.note || 'Terjadi kendala saat mengunggah backup otomatis ke Google Drive.')
                : 'Cek koneksi & pengaturan Google Drive di Master Owner → Data & Backup.'
        },
        menunggu: {
            wrap: 'bg-amber-50 border-amber-200 text-amber-900',
            badge: 'bg-amber-500 text-slate-950',
            badgeTxt: 'Menunggu Owner',
            icon: 'fa-user-clock text-amber-600',
            strukCls: 'font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded text-[9px]',
            strukTxt: 'MENUNGGU OWNER',
            title: 'Backup Drive Menunggu Pengaturan Owner',
            desc: 'Pengaturan & koneksi Google Drive dikelola di Master Owner → Data & Backup.'
        },
        terlewati: {
            wrap: 'bg-slate-50 border-slate-200 text-slate-700',
            badge: 'bg-slate-200 text-slate-700',
            badgeTxt: 'Nonaktif',
            icon: 'fa-cloud text-slate-400',
            strukCls: 'font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[9px]',
            strukTxt: 'NONAKTIF',
            title: 'Backup Drive Otomatis Nonaktif',
            desc: 'Dapat diaktifkan melalui Master Owner → Data & Backup.'
        },
        siap: {
            wrap: 'bg-slate-50 border-slate-200 text-slate-800',
            badge: 'bg-emerald-100 text-emerald-800',
            badgeTxt: 'Siap Otomatis',
            icon: 'fa-circle-check text-emerald-600',
            strukCls: 'font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded text-[9px]',
            strukTxt: 'SIAP OTOMATIS',
            title: 'Backup Google Drive Siap Otomatis',
            desc: lastDriveSuccessAt
                ? `Cadangan terakhir tersimpan ${formatSyncTs(lastDriveSuccessAt)}. Otomatis diperbarui saat tutup shift.`
                : 'Backup otomatis diunggah saat tutup shift disimpan.'
        }
    };
    const m = metaMap[status] || metaMap.siap;

    if (strukBadge) {
        strukBadge.className = m.strukCls;
        strukBadge.innerText = m.strukTxt;
    }
    if (!el) return;

    const safeLatestKey = latestJob ? escapeHtml(latestJob.syncKey).replace(/'/g, '') : '';
    const actionBtn = (status === 'gagal' && hasToken && safeLatestKey)
        ? `<button type="button" onclick="window.mainstayShiftSync.retryShiftSync('${safeLatestKey}')" class="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white rounded-lg text-[10px] font-black cursor-pointer shrink-0 whitespace-nowrap transition">Ulangi Sync</button>`
        : (status === 'berhasil' && timeStr
            ? `<span class="text-[10px] font-black text-emerald-700 shrink-0 tabular-nums">${escapeHtml(timeStr)}</span>`
            : '');

    el.innerHTML = `
        <div class="p-3 rounded-xl border ${m.wrap} flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 transition-all">
            <div class="flex items-start gap-2.5 min-w-0 flex-1">
                <span class="w-8 h-8 rounded-lg bg-white/90 border border-black/5 flex items-center justify-center text-sm shrink-0 shadow-2xs">
                    <i class="fa-solid ${m.icon}"></i>
                </span>
                <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <p class="text-[11px] font-black leading-tight">${escapeHtml(m.title)}</p>
                        <span class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wide ${m.badge}">${escapeHtml(m.badgeTxt)}</span>
                    </div>
                    <p class="text-[10px] font-medium opacity-85 leading-snug mt-0.5 break-words">${escapeHtml(m.desc)}${timeStr && status !== 'berhasil' && status !== 'siap' ? ` • ${escapeHtml(timeStr)}` : ''}</p>
                </div>
            </div>
            ${actionBtn}
        </div>
    `;
}

export const shiftSyncService = {
    getConfig,
    saveConfig,
    getQueue,
    prewarm,
    runAfterShiftClose,
    retryShiftSync,
    syncLatestNow,
    formatTablesNow,
    buildTabFormattingRequests,
    renderControlCard,
    renderShiftCloseDriveStatusCard
};
