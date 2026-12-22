// Lazy-loaded Google Workspace Suite (Sheets, Picker, Docs, Chat, Calendar, Gmail)
// Extracted from app.js to speed up initial mobile boot for POS & self-order customers.
import oauthFirebaseConfig from '../../firebase-applet-config.json';

// =========================================================================
// INTEGRASI GOOGLE SHEETS API v4 (EKSPOR LAPORAN, LIHAT & PERBARUI SHEET)
// =========================================================================
let _sheetsListCache = [];
let _sheetsLoadingState = false;
let _sheetsLastError = '';
let _sheetsActionBusy = false;

window.mainstaySheets = {
    async _apiFetch(url, options = {}, { interactive = false } = {}) {
        const token = await window.googleDriveAuth.ensureValidToken({ interactive });
        if (!token) {
            throw new Error('Akun Google belum terhubung. Silakan klik "Sign in with Google" terlebih dahulu.');
        }
        const headers = {
            ...(options.headers || {}),
            Authorization: `Bearer ${token}`
        };
        const res = await fetch(url, { ...options, headers });
        if (res.status === 401) {
            window.googleDriveAuth.clearToken();
            _sheetsLastError = 'Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.';
            if (typeof window.renderGoogleSheetsSection === 'function') window.renderGoogleSheetsSection();
            throw new Error(_sheetsLastError);
        }
        return res;
    },

    _buildLaporanValuesPayload() {
        const st = window._currentLaporanState;
        if (!st) return null;
        const scopeLabel = st.scopeLabel || 'Pusat Utama';
        const startDate = st.startDate || '-';
        const endDate = st.endDate || '-';
        const omzet = Number(st.grandTotalOmzet || 0);
        const hpp = Number(st.totalHpp ?? st.totalHppMenuTerjual ?? 0);
        const gross = Number(st.grossProfit ?? st.labaKotorMenu ?? (omzet - hpp));
        const bebanOps = Number(st.totalBebanOperasional ?? 0);
        const kulakan = Number(st.totalStockPurchaseCost ?? st.totalKulakanStok ?? 0);
        const gaji = Number(st.totalSalaryBudget ?? st.totalGajiPeriode ?? 0);
        const waste = Number(st.totalWasteLoss ?? 0);
        const jamuan = Number(st.totalJamuanHpp ?? 0);
        const prive = Number(st.totalPriveHpp ?? 0);
        const labaSebelumPrive = Number(st.labaUsahaSebelumPrive ?? (gross - bebanOps - gaji - waste - jamuan));
        const labaBersih = Number(st.netProfit ?? st.labaBersihHpp ?? (labaSebelumPrive - prive));
        const surplusKas = Number(st.cashflowSurplus ?? st.surplusKasRiil ?? (omzet - kulakan - bebanOps - gaji));
        const asetStok = Number(st.totalInventoryAssetVal ?? st.totalNilaiAsetStok ?? 0);
        const nowStr = new Date().toLocaleString('id-ID') + ' WIB';

        const summaryRows = [
            ['MAINSTAY DRINK POS — LAPORAN KEUANGAN', ''],
            ['Outlet / Cakupan', scopeLabel],
            ['Periode', `${startDate} s/d ${endDate}`],
            ['Waktu Ekspor', nowStr],
            ['', ''],
            ['Komponen Keuangan', 'Nominal (Rp)'],
            ['Omzet Kotor', omzet],
            ['HPP Menu Terjual', hpp],
            ['Laba Kotor Menu', gross],
            ['Beban Operasional', bebanOps],
            ['Belanja Kulakan Stok', kulakan],
            ['Estimasi Gaji Staff', gaji],
            ['Beban Waste (Stok Rusak)', waste],
            ['Jamuan Bisnis (Complimentary HPP)', jamuan],
            ['Laba Usaha (Sebelum Prive Owner)', labaSebelumPrive],
            ['Pengambilan Prive Owner (HPP)', prive],
            ['Laba Bersih (Net Profit)', labaBersih],
            ['Surplus Arus Kas Riil', surplusKas],
            ['Nilai Aset Stok Gudang', asetStok],
            ['Tunai (Cash)', Number(st.totalCash || 0)],
            ['Non-Tunai (QRIS)', Number(st.totalQris || 0)],
            ['Total Transaksi Selesai', Number(st.totalTrx ?? ((st.qtyCash || 0) + (st.qtyQris || 0)))]
        ];

        const menuList = Array.isArray(st.menuBreakdown) && st.menuBreakdown.length > 0
            ? st.menuBreakdown
            : (Array.isArray(st.menuProfitList) ? st.menuProfitList : []);
        const menuRows = [
            ['Nama Menu', 'Kategori', 'Qty Terjual', 'Omzet (Rp)', 'HPP (Rp)', 'Laba Kotor (Rp)', 'Margin (%)']
        ];
        menuList.forEach(m => {
            menuRows.push([
                m?.name || 'Menu',
                m?.category || '-',
                Number(m?.qty || 0),
                Number(m?.revenue || 0),
                Number(m?.hpp ?? m?.totalHpp ?? 0),
                Number(m?.profit ?? (Number(m?.revenue || 0) - Number(m?.hpp ?? m?.totalHpp ?? 0))),
                Number(m?.marginPct || 0)
            ]);
        });

        const ordersList = Array.isArray(st.completedOrdersList) ? st.completedOrdersList : [];
        const trxRows = [
            ['Kode Order', 'Waktu', 'Pelanggan', 'Metode', 'Kanal', 'Total (Rp)', 'Kasir']
        ];
        ordersList.slice(0, 500).forEach(o => {
            trxRows.push([
                o?.orderId || o?.id || '-',
                o?.waktu || (o?.timestamp ? new Date(o.timestamp).toLocaleString('id-ID') : '-'),
                o?.customerName || o?.namaPelanggan || 'Umum',
                o?.paymentMethod || o?.metode || '-',
                o?.tipePesanan || o?.channel || '-',
                Number(o?.totalAmount ?? o?.total ?? 0),
                o?.kasir || o?.cashier || '-'
            ]);
        });

        return {
            title: `Mainstay_Laporan_${String(scopeLabel).replace(/[^a-zA-Z0-9_-]+/g, '_')}_${startDate}_${endDate}`.slice(0, 95),
            summaryRows,
            menuRows,
            trxRows
        };
    },

    async listSpreadsheets({ interactive = false, force = false } = {}) {
        if (!window.googleDriveAuth?.isConnected() && !interactive) {
            _sheetsListCache = [];
            if (typeof window.renderGoogleSheetsSection === 'function') window.renderGoogleSheetsSection();
            return [];
        }
        if (_sheetsLoadingState && !force) return _sheetsListCache;
        _sheetsLoadingState = true;
        _sheetsLastError = '';
        if (typeof window.renderGoogleSheetsSection === 'function') window.renderGoogleSheetsSection();
        try {
            const q = encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false");
            const url = `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=15&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,webViewLink)`;
            const res = await this._apiFetch(url, { method: 'GET' }, { interactive });
            if (!res.ok) {
                const txt = await res.text().catch(() => '');
                throw new Error(`Gagal memuat daftar Google Sheets (${res.status}): ${txt.slice(0, 120)}`);
            }
            const data = await res.json();
            _sheetsListCache = Array.isArray(data?.files) ? data.files : [];
            return _sheetsListCache;
        } catch (err) {
            _sheetsLastError = err?.message || 'Gagal memuat Google Sheets.';
            return [];
        } finally {
            _sheetsLoadingState = false;
            if (typeof window.renderGoogleSheetsSection === 'function') window.renderGoogleSheetsSection();
        }
    },

    async getSpreadsheetMeta(spreadsheetId) {
        const res = await this._apiFetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetId,properties.title,sheets(properties(sheetId,title))`,
            { method: 'GET' },
            { interactive: true }
        );
        if (!res.ok) {
            throw new Error(`Gagal membaca struktur spreadsheet (${res.status}).`);
        }
        return await res.json();
    },

    async readSheetValues(spreadsheetId, sheetTitle, rangeA1 = 'A1:Z100') {
        const fullRange = encodeURIComponent(`'${String(sheetTitle).replace(/'/g, "''")}'!${rangeA1}`);
        const res = await this._apiFetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${fullRange}`,
            { method: 'GET' },
            { interactive: true }
        );
        if (!res.ok) {
            throw new Error(`Gagal membaca data tab "${sheetTitle}" (${res.status}).`);
        }
        const data = await res.json();
        return Array.isArray(data?.values) ? data.values : [];
    },

    async exportCurrentLaporanToSheets() {
        const payload = this._buildLaporanValuesPayload();
        if (!payload) {
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi('Data laporan belum ditarik. Buka menu Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.', 'warning', 3800);
            }
            return;
        }
        _sheetsActionBusy = true;
        if (typeof window.renderGoogleSheetsSection === 'function') window.renderGoogleSheetsSection();
        try {
            const token = await window.googleDriveAuth.ensureValidToken({ interactive: true });
            if (!token) throw new Error('Login Google diperlukan untuk membuat Google Sheets.');

            const createRes = await this._apiFetch(
                'https://sheets.googleapis.com/v4/spreadsheets',
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        properties: { title: payload.title },
                        sheets: [
                            { properties: { title: 'Ringkasan Keuangan', index: 0 } },
                            { properties: { title: 'Performa Menu', index: 1 } },
                            { properties: { title: 'Transaksi', index: 2 } }
                        ]
                    })
                },
                { interactive: true }
            );
            if (!createRes.ok) {
                const errTxt = await createRes.text().catch(() => '');
                throw new Error(`Gagal membuat spreadsheet baru (${createRes.status}): ${errTxt.slice(0, 140)}`);
            }
            const created = await createRes.json();
            const ssId = created.spreadsheetId;
            const ssUrl = created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${ssId}`;

            const batchRes = await this._apiFetch(
                `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(ssId)}/values:batchUpdate`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        valueInputOption: 'USER_ENTERED',
                        data: [
                            { range: "'Ringkasan Keuangan'!A1", values: payload.summaryRows },
                            { range: "'Performa Menu'!A1", values: payload.menuRows },
                            { range: "'Transaksi'!A1", values: payload.trxRows }
                        ]
                    })
                },
                { interactive: false }
            );
            if (!batchRes.ok) {
                throw new Error(`Spreadsheet dibuat, tetapi gagal menulis data (${batchRes.status}).`);
            }

            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi(`Laporan berhasil dikirim ke Google Sheets: ${payload.title}`, 'success', 4200);
            }
            await this.listSpreadsheets({ force: true }).catch(() => {});
            if (typeof window.tampilkanKonfirmasiGlobal === 'function') {
                window.tampilkanKonfirmasiGlobal({
                    title: 'Google Sheets Berhasil Dibuat',
                    message: `Spreadsheet "${payload.title}" sudah berisi Ringkasan Keuangan, Performa Menu, dan daftar Transaksi.`,
                    subtext: 'Anda dapat membukanya di browser atau melihat pratinjaunya langsung di panel Google Sheets.',
                    icon: 'fa-table',
                    confirmText: 'Tutup',
                    cancelText: null,
                    isDanger: false
                });
            }
            return { spreadsheetId: ssId, spreadsheetUrl: ssUrl };
        } catch (err) {
            _sheetsLastError = err?.message || 'Gagal mengekspor laporan ke Google Sheets.';
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi(_sheetsLastError, 'error', 4200);
            }
        } finally {
            _sheetsActionBusy = false;
            if (typeof window.renderGoogleSheetsSection === 'function') window.renderGoogleSheetsSection();
        }
    },

    syncLaporanIntoExistingSheet(spreadsheetId, spreadsheetName) {
        const payload = this._buildLaporanValuesPayload();
        if (!payload) {
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi('Data laporan belum siap. Buka Laporan Keuangan dan klik Tarik & Sync terlebih dahulu.', 'warning', 3500);
            }
            return;
        }
        window.tampilkanKonfirmasiGlobal({
            title: 'Perbarui Isi Google Sheets?',
            message: `Data pada tab pertama di spreadsheet "${spreadsheetName}" akan diganti dengan Ringkasan Keuangan periode terbaru.`,
            subtext: 'Tindakan ini menimpa isi sel pada tab pertama di spreadsheet tersebut.',
            icon: 'fa-rotate',
            confirmText: 'Ya, Perbarui',
            cancelText: 'Batal',
            isDanger: true,
            onConfirm: async () => {
                try {
                    const meta = await this.getSpreadsheetMeta(spreadsheetId);
                    const firstTitle = meta?.sheets?.[0]?.properties?.title;
                    if (!firstTitle) throw new Error('Tidak menemukan tab aktif pada spreadsheet.');
                    const escapedRange = `'${String(firstTitle).replace(/'/g, "''")}'!A1:Z200`;
                    const clearRes = await this._apiFetch(
                        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(escapedRange)}:clear`,
                        { method: 'POST' },
                        { interactive: true }
                    );
                    if (!clearRes.ok) throw new Error(`Gagal membersihkan tab "${firstTitle}" (${clearRes.status}).`);
                    const putRes = await this._apiFetch(
                        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`'${String(firstTitle).replace(/'/g, "''")}'!A1`)}?valueInputOption=USER_ENTERED`,
                        {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ values: payload.summaryRows })
                        },
                        { interactive: false }
                    );
                    if (!putRes.ok) throw new Error(`Gagal menulis data ke tab "${firstTitle}" (${putRes.status}).`);
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(`Tab "${firstTitle}" pada "${spreadsheetName}" berhasil diperbarui.`, 'success', 3600);
                    }
                    this.listSpreadsheets({ force: true }).catch(() => {});
                } catch (err) {
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(err?.message || 'Gagal memperbarui Google Sheets.', 'error', 4000);
                    }
                }
            }
        });
    },

    deleteSpreadsheet(spreadsheetId, spreadsheetName) {
        window.tampilkanKonfirmasiGlobal({
            title: 'Hapus Google Sheets?',
            message: `Spreadsheet "${spreadsheetName}" akan dipindahkan ke Sampah (Trash) Google Drive Anda.`,
            subtext: 'Anda masih bisa memulihkannya dari Sampah Google Drive selama 30 hari.',
            icon: 'fa-trash-can',
            confirmText: 'Ya, Hapus',
            cancelText: 'Batal',
            isDanger: true,
            onConfirm: async () => {
                try {
                    const res = await this._apiFetch(
                        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(spreadsheetId)}`,
                        {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ trashed: true })
                        },
                        { interactive: true }
                    );
                    if (!res.ok) throw new Error(`Gagal menghapus spreadsheet (${res.status}).`);
                    _sheetsListCache = _sheetsListCache.filter(x => x.id !== spreadsheetId);
                    if (typeof window.renderGoogleSheetsSection === 'function') window.renderGoogleSheetsSection();
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(`"${spreadsheetName}" dipindahkan ke Sampah Drive.`, 'success');
                    }
                } catch (err) {
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(err?.message || 'Gagal menghapus spreadsheet.', 'error');
                    }
                }
            }
        });
    },

    async openPreviewModal(spreadsheetId, spreadsheetName, preferredTab = '') {
        const old = document.getElementById('modal-sheets-preview');
        if (old) old.remove();
        const modal = document.createElement('div');
        modal.id = 'modal-sheets-preview';
        modal.className = 'fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in';
        modal.innerHTML = `
            <div class="bg-white w-full max-w-4xl max-h-[88vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
                    <div class="min-w-0">
                        <h3 class="text-sm font-black truncate flex items-center gap-2">
                            <i class="fa-solid fa-table text-emerald-400"></i> ${String(spreadsheetName || 'Google Sheets').replace(/</g, '&lt;')}
                        </h3>
                        <p id="sheets-preview-subtitle" class="text-[10px] text-slate-300 font-bold">Memuat tab dan isi spreadsheet...</p>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <select id="sheets-preview-tab-select" class="hidden bg-slate-800 border border-slate-600 text-white text-[11px] font-bold rounded-lg px-2.5 py-1.5 outline-none cursor-pointer"></select>
                        <button type="button" onclick="document.getElementById('modal-sheets-preview')?.remove()" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black flex items-center justify-center cursor-pointer">✕</button>
                    </div>
                </div>
                <div id="sheets-preview-body" class="flex-1 overflow-auto p-4 text-xs text-slate-700">
                    <div class="py-12 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin text-lg mr-2"></i>Membaca data langsung dari Google Sheets...</div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const renderTable = (rows, tabName) => {
            const bodyEl = document.getElementById('sheets-preview-body');
            const subEl = document.getElementById('sheets-preview-subtitle');
            if (!bodyEl) return;
            if (subEl) subEl.textContent = `Tab: ${tabName} • ${rows.length} baris`;
            if (!rows || rows.length === 0) {
                bodyEl.innerHTML = `<div class="py-12 text-center text-slate-400 italic font-bold">Tab "${String(tabName).replace(/</g, '&lt;')}" belum memiliki data.</div>`;
                return;
            }
            const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const colCount = rows.reduce((mx, r) => Math.max(mx, Array.isArray(r) ? r.length : 0), 0);
            const thead = rows[0] || [];
            const tbody = rows.slice(1);
            bodyEl.innerHTML = `
                <div class="overflow-x-auto border border-slate-200 rounded-xl">
                    <table class="min-w-full border-collapse text-[11px]">
                        <thead class="bg-slate-100 text-slate-800 font-black">
                            <tr>${Array.from({ length: colCount }, (_, i) => `<th class="px-3 py-2 text-left border-b border-r border-slate-200 whitespace-nowrap">${esc(thead[i] ?? '')}</th>`).join('')}</tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${tbody.map(r => `<tr class="hover:bg-slate-50">${Array.from({ length: colCount }, (_, i) => `<td class="px-3 py-1.5 border-r border-slate-100 whitespace-nowrap">${esc(r?.[i] ?? '')}</td>`).join('')}</tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        };

        try {
            const meta = await this.getSpreadsheetMeta(spreadsheetId);
            const tabs = Array.isArray(meta?.sheets) ? meta.sheets.map(s => s?.properties?.title).filter(Boolean) : [];
            if (tabs.length === 0) throw new Error('Spreadsheet tidak memiliki tab.');
            const activeTab = (preferredTab && tabs.includes(preferredTab)) ? preferredTab : tabs[0];
            const selEl = document.getElementById('sheets-preview-tab-select');
            if (selEl) {
                selEl.innerHTML = tabs.map(t => `<option value="${String(t).replace(/"/g, '&quot;')}" ${t === activeTab ? 'selected' : ''}>${String(t).replace(/</g, '&lt;')}</option>`).join('');
                selEl.classList.remove('hidden');
                selEl.onchange = async () => {
                    const nextTab = selEl.value;
                    const bodyEl = document.getElementById('sheets-preview-body');
                    if (bodyEl) bodyEl.innerHTML = `<div class="py-10 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat tab...</div>`;
                    try {
                        const r = await this.readSheetValues(spreadsheetId, nextTab);
                        renderTable(r, nextTab);
                    } catch (e) {
                        if (bodyEl) bodyEl.innerHTML = `<div class="py-10 text-center text-rose-600 font-bold">${String(e?.message || e).replace(/</g, '&lt;')}</div>`;
                    }
                };
            }
            const rows = await this.readSheetValues(spreadsheetId, activeTab);
            renderTable(rows, activeTab);
        } catch (err) {
            const bodyEl = document.getElementById('sheets-preview-body');
            if (bodyEl) {
                bodyEl.innerHTML = `<div class="py-10 text-center text-rose-600 font-bold">${String(err?.message || err).replace(/</g, '&lt;')}</div>`;
            }
        }
    }
};

window.renderGoogleSheetsSection = () => {
    const cardEl = document.getElementById('db-sheets-status-card');
    if (!cardEl) return;
    const isConnected = Boolean(window.googleDriveAuth?.isConnected?.());
    const user = window.googleDriveAuth?.getUser?.();

    if (!isConnected) {
        cardEl.innerHTML = `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-table"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Google Sheets Laporan</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun Google untuk mengekspor laporan keuangan (termasuk Waste &amp; Suguhan) ke Google Sheets, melihat isi tab, dan memperbarui spreadsheet.</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.mainstaySheets?.listSpreadsheets({ force: true })).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;
        return;
    }

    const escAttr = (v) => String(v || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
    const listHtml = _sheetsLoadingState
        ? `<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat daftar Google Sheets...</div>`
        : (_sheetsListCache.length === 0
            ? `<p class="text-[10px] text-slate-400 text-center py-3 italic">Belum ada file Google Sheets di akun ini. Klik <strong>Buat Sheet Laporan</strong> untuk mengekspor laporan pertama.</p>`
            : _sheetsListCache.map(f => {
                const mod = f.modifiedTime ? new Date(f.modifiedTime).toLocaleString('id-ID') : '-';
                const sid = escAttr(f.id);
                const sname = escAttr(f.name || 'Spreadsheet');
                const safeLink = f.webViewLink ? String(f.webViewLink).replace(/"/g, '&quot;') : `https://docs.google.com/spreadsheets/d/${encodeURIComponent(f.id)}`;
                return `
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${String(f.name || 'Spreadsheet').replace(/</g, '&lt;')}</p>
                            <p class="text-[10px] font-bold text-slate-500">Diubah: ${mod}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
                            <button type="button" onclick="window.mainstaySheets.openPreviewModal('${sid}', '${sname}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black transition cursor-pointer" title="Lihat isi tab">
                                <i class="fa-solid fa-eye mr-1"></i>Lihat
                            </button>
                            <button type="button" onclick="window.mainstaySheets.syncLaporanIntoExistingSheet('${sid}', '${sname}')" class="px-2 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black transition cursor-pointer" title="Perbarui tab pertama dari laporan terbaru">
                                <i class="fa-solid fa-rotate mr-1"></i>Perbarui
                            </button>
                            <a href="${safeLink}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-black transition" title="Buka di Google Sheets">
                                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            </a>
                            <button type="button" onclick="window.mainstaySheets.deleteSpreadsheet('${sid}', '${sname}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black transition cursor-pointer" title="Pindahkan ke Sampah">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                    </div>
                `;
            }).join(''));

    cardEl.innerHTML = `
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-green-100 text-green-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-table"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Google Sheets Laporan</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${user?.email || 'Terhubung'} • Ringkasan, Menu &amp; Transaksi</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" onclick="window.mainstayPicker?.openDrivePicker({ viewMode: 'sheets' })" class="px-2.5 py-1.5 bg-sky-600 hover:bg-sky-700 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1" title="Pilih spreadsheet lewat Google Picker">
                        <i class="fa-solid fa-folder-open"></i> Pilih
                    </button>
                    <button type="button" ${_sheetsActionBusy ? 'disabled' : ''} onclick="window.mainstaySheets.exportCurrentLaporanToSheets()" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${_sheetsActionBusy ? 'fa-circle-notch fa-spin' : 'fa-plus'}"></i> Buat Sheet Laporan
                    </button>
                    <button type="button" onclick="window.mainstaySheets.listSpreadsheets({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black transition cursor-pointer" title="Segarkan daftar Google Sheets">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${_sheetsLastError ? `<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${String(_sheetsLastError).replace(/</g, '&lt;')}</p>` : ''}
            <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                ${listHtml}
            </div>
        </div>
    `;
};

// =========================================================================
// INTEGRASI GOOGLE PICKER API (PEMILIH FILE & UNGGAH GOOGLE DRIVE)
// =========================================================================
let _gapiPickerLoadPromise = null;
let _pickedFilesHistory = [];
let _pickerLastError = '';
let _pickerBusy = false;

window.mainstayPicker = {
    async _ensureGapiPickerLoaded() {
        if (window.google?.picker?.PickerBuilder) return window.google.picker;
        if (!_gapiPickerLoadPromise) {
            _gapiPickerLoadPromise = new Promise((resolve, reject) => {
                const loadPickerLib = () => {
                    if (!window.gapi || typeof window.gapi.load !== 'function') {
                        reject(new Error('Google API loader (gapi) tidak tersedia.'));
                        return;
                    }
                    window.gapi.load('picker', {
                        callback: () => {
                            if (window.google?.picker?.PickerBuilder) {
                                resolve(window.google.picker);
                            } else {
                                reject(new Error('Modul Google Picker gagal dimuat.'));
                            }
                        },
                        onerror: () => reject(new Error('Gagal mengunduh modul Google Picker.'))
                    });
                };

                if (window.gapi && typeof window.gapi.load === 'function') {
                    loadPickerLib();
                    return;
                }
                const existing = document.querySelector('script[data-mainstay-gapi="1"]');
                if (existing) {
                    existing.addEventListener('load', loadPickerLib, { once: true });
                    existing.addEventListener('error', () => reject(new Error('Gagal memuat skrip Google API.')), { once: true });
                    return;
                }
                const script = document.createElement('script');
                script.src = 'https://apis.google.com/js/api.js';
                script.async = true;
                script.defer = true;
                script.dataset.mainstayGapi = '1';
                script.onload = loadPickerLib;
                script.onerror = () => reject(new Error('Gagal memuat skrip https://apis.google.com/js/api.js. Periksa koneksi internet Anda.'));
                document.head.appendChild(script);
            }).catch((err) => {
                _gapiPickerLoadPromise = null;
                throw err;
            });
        }
        return _gapiPickerLoadPromise;
    },

    async openDrivePicker({ viewMode = 'all', onPicked = null } = {}) {
        _pickerBusy = true;
        _pickerLastError = '';
        if (typeof window.renderGooglePickerSection === 'function') window.renderGooglePickerSection();
        try {
            const accessToken = await window.googleDriveAuth.ensureValidToken({ interactive: true });
            if (!accessToken) {
                throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');
            }
            await this._ensureGapiPickerLoaded();

            const pickerOrigin =
                window.location.ancestorOrigins &&
                window.location.ancestorOrigins.length > 0
                    ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
                    : window.location.origin;

            const builder = new window.google.picker.PickerBuilder()
                .setOAuthToken(accessToken)
                .setOrigin(pickerOrigin)
                .setCallback((data) => {
                    if (data?.action === window.google.picker.Action.PICKED && Array.isArray(data?.docs) && data.docs.length > 0) {
                        const file = data.docs[0];
                        const entry = {
                            id: file.id || '',
                            name: file.name || 'File Google Drive',
                            mimeType: file.mimeType || '',
                            url: file.url || (file.id ? `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/view` : ''),
                            pickedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
                        };
                        _pickedFilesHistory = [entry, ..._pickedFilesHistory.filter(x => x.id !== entry.id)].slice(0, 8);
                        if (typeof window.renderGooglePickerSection === 'function') window.renderGooglePickerSection();
                        if (typeof onPicked === 'function') {
                            onPicked(file);
                        } else {
                            this._handleDefaultPickedFile(entry);
                        }
                    }
                });

            if (viewMode === 'sheets') {
                const sheetsView = new window.google.picker.DocsView(window.google.picker.ViewId.SPREADSHEETS);
                builder.addView(sheetsView);
            } else {
                builder.addView(window.google.picker.ViewId.DOCS);
                builder.addView(new window.google.picker.DocsView(window.google.picker.ViewId.SPREADSHEETS));
                if (window.google.picker.DocsUploadView) {
                    builder.addView(new window.google.picker.DocsUploadView());
                }
            }

            const picker = builder.build();
            picker.setVisible(true);
        } catch (err) {
            _pickerLastError = err?.message || 'Gagal membuka Google Picker.';
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi(_pickerLastError, 'error', 4200);
            }
        } finally {
            _pickerBusy = false;
            if (typeof window.renderGooglePickerSection === 'function') window.renderGooglePickerSection();
        }
    },

    _handleDefaultPickedFile(entry) {
        if (!entry?.id) return;
        const isSheet = entry.mimeType === 'application/vnd.google-apps.spreadsheet';
        const isBackup = /\.(json|gz)$/i.test(entry.name || '');
        if (isSheet && typeof window.mainstaySheets?.openPreviewModal === 'function') {
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi(`Membuka pratinjau Google Sheets: ${entry.name}`, 'success');
            }
            window.mainstaySheets.openPreviewModal(entry.id, entry.name);
            return;
        }
        if (isBackup && typeof window.mainstayDriveBackup?.downloadBackupFile === 'function') {
            window.tampilkanKonfirmasiGlobal({
                title: 'Unduh File Backup dari Drive?',
                message: `Anda memilih file backup "${entry.name}". Ingin mengunduhnya ke perangkat sekarang?`,
                subtext: 'Setelah terunduh, Anda dapat memulihkannya melalui tombol Restore dari File Backup.',
                icon: 'fa-download',
                confirmText: 'Ya, Unduh',
                cancelText: 'Nanti',
                isDanger: false,
                onConfirm: () => {
                    window.mainstayDriveBackup.downloadBackupFile(entry.id, entry.name);
                }
            });
            return;
        }
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi(`File dipilih: ${entry.name}`, 'success');
        }
    }
};

window.renderGooglePickerSection = () => {
    const cardEl = document.getElementById('db-picker-status-card');
    if (!cardEl) return;
    const isConnected = Boolean(window.googleDriveAuth?.isConnected?.());
    const user = window.googleDriveAuth?.getUser?.();

    if (!isConnected) {
        cardEl.innerHTML = `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-folder-open"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Google Picker (Pilih File Drive)</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun Google untuk mencari, memilih, dan mengunggah file Google Drive atau Google Sheets langsung dari jendela pemilih resmi Google.</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.renderGooglePickerSection?.()).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;
        return;
    }

    const escJsArg = (v) => String(v || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
    const historyHtml = _pickedFilesHistory.length === 0
        ? `<p class="text-[10px] text-slate-400 text-center py-2.5 italic">Belum ada file yang dipilih di sesi ini. Klik <strong>Pilih File Drive</strong> untuk membuka Google Picker.</p>`
        : _pickedFilesHistory.map(f => {
            const isSheet = f.mimeType === 'application/vnd.google-apps.spreadsheet';
            const safeName = _escapeHtmlSafe(f.name);
            const safeUrl = f.url ? _escapeHtmlSafe(f.url) : `https://drive.google.com/file/d/${encodeURIComponent(f.id)}/view`;
            return `
                <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                    <div class="min-w-0 flex-1">
                        <p class="text-[11px] font-black text-slate-800 truncate">${safeName}</p>
                        <p class="text-[10px] font-bold text-slate-500">Dipilih pukul ${_escapeHtmlSafe(f.pickedAt || '-')}</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        ${isSheet ? `<button type="button" onclick="window.mainstaySheets?.openPreviewModal('${escJsArg(f.id)}', '${escJsArg(f.name)}')" class="px-2 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black cursor-pointer" title="Lihat isi spreadsheet"><i class="fa-solid fa-eye"></i></button>` : ''}
                        <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-black" title="Buka di Google Drive"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
                    </div>
                </div>
            `;
        }).join('');

    cardEl.innerHTML = `
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-folder-open"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Google Picker (Pilih File Drive)</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${_escapeHtmlSafe(user?.email || 'Terhubung')} • Pilih &amp; Unggah File</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" ${_pickerBusy ? 'disabled' : ''} onclick="window.mainstayPicker.openDrivePicker({ viewMode: 'all' })" class="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${_pickerBusy ? 'fa-circle-notch fa-spin' : 'fa-folder-open'}"></i> Pilih File Drive
                    </button>
                    <button type="button" ${_pickerBusy ? 'disabled' : ''} onclick="window.mainstayPicker.openDrivePicker({ viewMode: 'sheets' })" class="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-[10px] font-black transition cursor-pointer">
                        <i class="fa-solid fa-table mr-1"></i>Sheets
                    </button>
                </div>
            </div>
            ${_pickerLastError ? `<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${_escapeHtmlSafe(_pickerLastError)}</p>` : ''}
            <div class="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
                ${historyHtml}
            </div>
        </div>
    `;
};

// =========================================================================
// INTEGRASI GOOGLE DOCS API v1 (MEMO LAPORAN, PRATINJAU & ARSIP DOKUMEN)
// =========================================================================
let _docsListCache = [];
let _docsLoadingState = false;
let _docsLastError = '';
let _docsActionBusy = false;

const _extractDocPlainText = (docJson) => {
    const content = docJson?.body?.content;
    if (!Array.isArray(content)) return '';
    const out = [];
    for (const el of content) {
        if (el?.paragraph?.elements) {
            const line = el.paragraph.elements
                .map(pe => pe?.textRun?.content || '')
                .join('');
            out.push(line);
        } else if (el?.table?.tableRows) {
            for (const row of el.table.tableRows) {
                const cells = (row.tableCells || []).map(cell =>
                    (cell.content || [])
                        .map(ce => (ce?.paragraph?.elements || []).map(pe => pe?.textRun?.content || '').join('').trim())
                        .filter(Boolean)
                        .join(' ')
                );
                out.push(cells.join(' | ') + '\n');
            }
        }
    }
    return out.join('').trim();
};

window.mainstayDocs = {
    async _apiFetch(url, options = {}, { interactive = false } = {}) {
        const token = await window.googleDriveAuth.ensureValidToken({ interactive });
        if (!token) {
            throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');
        }
        const headers = {
            ...(options.headers || {}),
            Authorization: `Bearer ${token}`
        };
        const res = await fetch(url, { ...options, headers });
        if (res.status === 401) {
            window.googleDriveAuth.clearToken();
            _docsLastError = 'Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.';
            if (typeof window.renderGoogleDocsSection === 'function') window.renderGoogleDocsSection();
            throw new Error(_docsLastError);
        }
        return res;
    },

    _buildReportDocContent() {
        const st = window._currentLaporanState;
        if (!st) return null;
        const s = window.storeSettings || JSON.parse(localStorage.getItem('mainstay_store_settings') || '{}');
        const storeTitle = s.store_title || 'Mainstay Drink';
        const scopeLabel = st.scopeLabel || 'Pusat Utama';
        const startDate = st.startDate || '-';
        const endDate = st.endDate || '-';
        const fmt = (n) => (typeof formatUang === 'function' ? formatUang(Number(n || 0)) : `Rp ${Number(n || 0).toLocaleString('id-ID')}`);
        const nowStr = new Date().toLocaleString('id-ID') + ' WIB';
        const omzet = Number(st.grandTotalOmzet || 0);
        const hpp = Number(st.totalHpp ?? st.totalHppMenuTerjual ?? 0);
        const gross = Number(st.grossProfit ?? (omzet - hpp));
        const bebanOps = Number(st.totalExpenses ?? st.totalBebanOperasional ?? 0);
        const kulakan = Number(st.totalStockPurchaseCost ?? 0);
        const gaji = Number(st.totalSalaryBudget ?? 0);
        const waste = Number(st.totalWasteLoss ?? 0);
        const jamuan = Number(st.totalJamuanHpp ?? 0);
        const prive = Number(st.totalPriveHpp ?? 0);
        const labaSebelumPrive = Number(st.labaUsahaSebelumPrive ?? (gross - bebanOps - gaji - waste - jamuan));
        const labaBersih = Number(st.netProfit ?? (labaSebelumPrive - prive));
        const surplusKas = Number(st.cashflowSurplus ?? 0);
        const asetStok = Number(st.totalInventoryAssetVal ?? 0);
        const menuList = Array.isArray(st.menuBreakdown) && st.menuBreakdown.length > 0
            ? st.menuBreakdown.slice(0, 10)
            : [];
        const lines = [
            `${storeTitle.toUpperCase()} — MEMO LAPORAN KEUANGAN`,
            `Outlet / Cakupan : ${scopeLabel}`,
            `Periode          : ${startDate} s/d ${endDate}`,
            `Waktu Ekspor     : ${nowStr}`,
            '',
            'RINGKASAN LABA RUGI & ARUS KAS',
            `- Omzet Kotor                     : ${fmt(omzet)} (${Number(st.totalTrx || 0)} Trx)`,
            `- HPP Menu Terjual                : ${fmt(hpp)}`,
            `- Laba Kotor Menu                 : ${fmt(gross)}`,
            `- Beban Operasional               : ${fmt(bebanOps)}`,
            `- Belanja Kulakan Stok            : ${fmt(kulakan)}`,
            `- Estimasi Gaji Staff             : ${fmt(gaji)}`,
            `- Beban Waste (Stok Rusak)        : ${fmt(waste)}`,
            `- Jamuan Bisnis (Complimentary)   : ${fmt(jamuan)}`,
            `- Laba Usaha Sebelum Prive Owner  : ${fmt(labaSebelumPrive)}`,
            `- Pengambilan Prive Owner (HPP)   : ${fmt(prive)}`,
            `- Laba Bersih (Net Profit)        : ${fmt(labaBersih)}`,
            `- Surplus Arus Kas Riil           : ${fmt(surplusKas)}`,
            `- Nilai Aset Stok Gudang          : ${fmt(asetStok)}`,
            `- Tunai: ${fmt(st.totalCash || 0)} | QRIS: ${fmt(st.totalQris || 0)}`
        ];
        if (menuList.length > 0) {
            lines.push('', 'TOP PERFORMA MENU');
            menuList.forEach((m, i) => {
                lines.push(`${i + 1}. ${m?.name || 'Menu'} — ${Number(m?.qty || 0)} pcs | Omzet ${fmt(m?.revenue || 0)}`);
            });
        }
        lines.push('', 'Dibuat otomatis dari Mainstay Drink POS.');
        return {
            title: `Mainstay_Memo_${String(scopeLabel).replace(/[^a-zA-Z0-9_-]+/g, '_')}_${startDate}_${endDate}`.slice(0, 95),
            text: lines.join('\n') + '\n'
        };
    },

    async listDocs({ interactive = false, force = false } = {}) {
        if (!window.googleDriveAuth?.isConnected?.() && !interactive) {
            _docsListCache = [];
            if (typeof window.renderGoogleDocsSection === 'function') window.renderGoogleDocsSection();
            return [];
        }
        if (_docsLoadingState && !force) return _docsListCache;
        _docsLoadingState = true;
        _docsLastError = '';
        if (typeof window.renderGoogleDocsSection === 'function') window.renderGoogleDocsSection();
        try {
            const q = encodeURIComponent("mimeType='application/vnd.google-apps.document' and trashed=false");
            const url = `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=12&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,webViewLink)`;
            const res = await this._apiFetch(url, { method: 'GET' }, { interactive });
            if (!res.ok) {
                const txt = await res.text().catch(() => '');
                throw new Error(`Gagal memuat daftar Google Docs (${res.status}): ${txt.slice(0, 120)}`);
            }
            const data = await res.json();
            _docsListCache = Array.isArray(data?.files) ? data.files : [];
            return _docsListCache;
        } catch (err) {
            _docsLastError = err?.message || 'Gagal memuat Google Docs.';
            return [];
        } finally {
            _docsLoadingState = false;
            if (typeof window.renderGoogleDocsSection === 'function') window.renderGoogleDocsSection();
        }
    },

    async exportCurrentLaporanToDoc() {
        const payload = this._buildReportDocContent();
        if (!payload) {
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi('Data laporan belum siap. Buka Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.', 'warning', 3800);
            }
            return null;
        }
        _docsActionBusy = true;
        _docsLastError = '';
        if (typeof window.renderGoogleDocsSection === 'function') window.renderGoogleDocsSection();
        try {
            const createRes = await this._apiFetch(
                'https://docs.googleapis.com/v1/documents',
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ title: payload.title })
                },
                { interactive: true }
            );
            if (!createRes.ok) {
                const txt = await createRes.text().catch(() => '');
                throw new Error(`Gagal membuat Google Docs (${createRes.status}): ${txt.slice(0, 140)}`);
            }
            const created = await createRes.json();
            const docId = created.documentId;
            const updateRes = await this._apiFetch(
                `https://docs.googleapis.com/v1/documents/${encodeURIComponent(docId)}:batchUpdate`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        requests: [
                            { insertText: { location: { index: 1 }, text: payload.text } }
                        ]
                    })
                },
                { interactive: false }
            );
            if (!updateRes.ok) {
                throw new Error(`Dokumen dibuat, tetapi gagal menulis isi (${updateRes.status}).`);
            }
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi(`Memo laporan berhasil dibuat di Google Docs: ${payload.title}`, 'success', 4000);
            }
            await this.listDocs({ force: true }).catch(() => {});
            return docId;
        } catch (err) {
            _docsLastError = err?.message || 'Gagal mengekspor laporan ke Google Docs.';
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi(_docsLastError, 'error', 4200);
            }
            return null;
        } finally {
            _docsActionBusy = false;
            if (typeof window.renderGoogleDocsSection === 'function') window.renderGoogleDocsSection();
        }
    },

    appendReportToDoc(docId, docTitle) {
        const payload = this._buildReportDocContent();
        if (!payload) {
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi('Data laporan belum siap. Buka Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.', 'warning');
            }
            return;
        }
        window.tampilkanKonfirmasiGlobal({
            title: 'Tambahkan Laporan ke Dokumen?',
            message: `Ringkasan keuangan terbaru akan ditambahkan ke bagian akhir dokumen "${docTitle}".`,
            subtext: 'Isi dokumen sebelumnya tetap dipertahankan.',
            icon: 'fa-file-circle-plus',
            confirmText: 'Ya, Tambahkan',
            cancelText: 'Batal',
            isDanger: false,
            onConfirm: async () => {
                try {
                    const getRes = await this._apiFetch(
                        `https://docs.googleapis.com/v1/documents/${encodeURIComponent(docId)}`,
                        { method: 'GET' },
                        { interactive: true }
                    );
                    if (!getRes.ok) throw new Error(`Gagal membaca dokumen (${getRes.status}).`);
                    const docJson = await getRes.json();
                    const content = docJson?.body?.content || [];
                    const lastEnd = content.length > 0 ? Number(content[content.length - 1].endIndex || 2) : 2;
                    const insertIdx = Math.max(1, lastEnd - 1);
                    const batchRes = await this._apiFetch(
                        `https://docs.googleapis.com/v1/documents/${encodeURIComponent(docId)}:batchUpdate`,
                        {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                requests: [
                                    { insertText: { location: { index: insertIdx }, text: `\n\n${payload.text}` } }
                                ]
                            })
                        },
                        { interactive: false }
                    );
                    if (!batchRes.ok) throw new Error(`Gagal memperbarui dokumen (${batchRes.status}).`);
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(`Laporan ditambahkan ke "${docTitle}".`, 'success');
                    }
                    this.listDocs({ force: true }).catch(() => {});
                } catch (err) {
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(err?.message || 'Gagal menambahkan isi ke dokumen.', 'error');
                    }
                }
            }
        });
    },

    async openPreviewModal(docId, docTitle) {
        const old = document.getElementById('modal-docs-preview');
        if (old) old.remove();
        const modal = document.createElement('div');
        modal.id = 'modal-docs-preview';
        modal.className = 'fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in';
        modal.innerHTML = `
            <div class="bg-white w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
                    <div class="min-w-0">
                        <h3 class="text-sm font-black truncate flex items-center gap-2"><i class="fa-solid fa-file-lines text-blue-400"></i> ${_escapeHtmlSafe(docTitle || 'Google Docs')}</h3>
                        <p class="text-[10px] text-slate-300 font-bold">Pratinjau langsung dari Google Docs API</p>
                    </div>
                    <button type="button" onclick="document.getElementById('modal-docs-preview')?.remove()" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black flex items-center justify-center cursor-pointer shrink-0">✕</button>
                </div>
                <div id="docs-preview-body" class="flex-1 overflow-auto p-5 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-medium">
                    <div class="py-10 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat isi dokumen...</div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        try {
            const res = await this._apiFetch(
                `https://docs.googleapis.com/v1/documents/${encodeURIComponent(docId)}`,
                { method: 'GET' },
                { interactive: true }
            );
            if (!res.ok) throw new Error(`Gagal membaca dokumen (${res.status}).`);
            const docJson = await res.json();
            const text = _extractDocPlainText(docJson) || '(Dokumen kosong)';
            const bodyEl = document.getElementById('docs-preview-body');
            if (bodyEl) bodyEl.textContent = text;
        } catch (err) {
            const bodyEl = document.getElementById('docs-preview-body');
            if (bodyEl) {
                bodyEl.innerHTML = `<div class="py-10 text-center text-rose-600 font-bold">${_escapeHtmlSafe(err?.message || err)}</div>`;
            }
        }
    },

    deleteDoc(docId, docTitle) {
        window.tampilkanKonfirmasiGlobal({
            title: 'Hapus Google Docs?',
            message: `Dokumen "${docTitle}" akan dipindahkan ke Sampah (Trash) Google Drive Anda.`,
            subtext: 'Anda masih bisa memulihkannya dari Sampah Google Drive selama 30 hari.',
            icon: 'fa-trash-can',
            confirmText: 'Ya, Hapus',
            cancelText: 'Batal',
            isDanger: true,
            onConfirm: async () => {
                try {
                    const res = await this._apiFetch(
                        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(docId)}`,
                        {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ trashed: true })
                        },
                        { interactive: true }
                    );
                    if (!res.ok) throw new Error(`Gagal menghapus dokumen (${res.status}).`);
                    _docsListCache = _docsListCache.filter(x => x.id !== docId);
                    if (typeof window.renderGoogleDocsSection === 'function') window.renderGoogleDocsSection();
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(`"${docTitle}" dipindahkan ke Sampah Drive.`, 'success');
                    }
                } catch (err) {
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(err?.message || 'Gagal menghapus dokumen.', 'error');
                    }
                }
            }
        });
    }
};

window.renderGoogleDocsSection = () => {
    const cardEl = document.getElementById('db-docs-status-card');
    if (!cardEl) return;
    const isConnected = Boolean(window.googleDriveAuth?.isConnected?.());
    const user = window.googleDriveAuth?.getUser?.();

    if (!isConnected) {
        cardEl.innerHTML = `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-file-lines"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Google Docs Memo Laporan</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun Google untuk membuat memo ringkasan keuangan (termasuk Waste &amp; Suguhan), membaca isi dokumen, dan menambahkan catatan ke Google Docs.</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.mainstayDocs?.listDocs({ force: true })).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;
        return;
    }

    const escJsArg = (v) => String(v || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
    const listHtml = _docsLoadingState
        ? `<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat daftar Google Docs...</div>`
        : (_docsListCache.length === 0
            ? `<p class="text-[10px] text-slate-400 text-center py-3 italic">Belum ada dokumen Google Docs. Klik <strong>Buat Memo Docs</strong> untuk menyimpan ringkasan laporan.</p>`
            : _docsListCache.map(f => {
                const mod = f.modifiedTime ? new Date(f.modifiedTime).toLocaleString('id-ID') : '-';
                const did = escJsArg(f.id);
                const dname = escJsArg(f.name || 'Dokumen');
                const safeLink = f.webViewLink ? _escapeHtmlSafe(f.webViewLink) : `https://docs.google.com/document/d/${encodeURIComponent(f.id)}/edit`;
                return `
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${_escapeHtmlSafe(f.name || 'Dokumen')}</p>
                            <p class="text-[10px] font-bold text-slate-500">Diubah: ${_escapeHtmlSafe(mod)}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
                            <button type="button" onclick="window.mainstayDocs.openPreviewModal('${did}', '${dname}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer" title="Lihat isi dokumen"><i class="fa-solid fa-eye mr-1"></i>Lihat</button>
                            <button type="button" onclick="window.mainstayDocs.appendReportToDoc('${did}', '${dname}')" class="px-2 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black cursor-pointer" title="Tambahkan ringkasan terbaru"><i class="fa-solid fa-plus mr-1"></i>Tambah</button>
                            <a href="${safeLink}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-lg text-[10px] font-black" title="Buka di Google Docs"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
                            <button type="button" onclick="window.mainstayDocs.deleteDoc('${did}', '${dname}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black cursor-pointer" title="Pindahkan ke Sampah"><i class="fa-solid fa-trash-can"></i></button>
                        </div>
                    </div>
                `;
            }).join(''));

    cardEl.innerHTML = `
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-file-lines"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Google Docs Memo Laporan</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${_escapeHtmlSafe(user?.email || 'Terhubung')} • Memo Eksekutif &amp; Catatan</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" ${_docsActionBusy ? 'disabled' : ''} onclick="window.mainstayDocs.exportCurrentLaporanToDoc()" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${_docsActionBusy ? 'fa-circle-notch fa-spin' : 'fa-plus'}"></i> Buat Memo Docs
                    </button>
                    <button type="button" onclick="window.mainstayDocs.listDocs({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black transition cursor-pointer" title="Segarkan daftar Google Docs">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${_docsLastError ? `<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${_escapeHtmlSafe(_docsLastError)}</p>` : ''}
            <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                ${listHtml}
            </div>
        </div>
    `;
};

// =========================================================================
// INTEGRASI GOOGLE CHAT API v1 (RUANG TIM WORKSPACE & KIRIM LAPORAN)
// =========================================================================
let _chatSpacesCache = [];
let _chatLoadingState = false;
let _chatLastError = '';
let _chatNeedsConsoleSetup = false;

window.mainstayChat = {
    getConsoleConfigUrl() {
        const pid = oauthFirebaseConfig?.projectId || 'atthoriqi-154406';
        return `https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=${encodeURIComponent(pid)}`;
    },

    async _apiFetch(url, options = {}, { interactive = false } = {}) {
        const token = await window.googleDriveAuth.ensureValidToken({ interactive });
        if (!token) {
            throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');
        }
        const headers = {
            ...(options.headers || {}),
            Authorization: `Bearer ${token}`
        };
        const res = await fetch(url, { ...options, headers });
        if (res.status === 401) {
            window.googleDriveAuth.clearToken();
            _chatLastError = 'Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.';
            if (typeof window.renderGoogleChatSection === 'function') window.renderGoogleChatSection();
            throw new Error(_chatLastError);
        }
        return res;
    },

    async listSpaces({ interactive = false, force = false } = {}) {
        if (!window.googleDriveAuth?.isConnected?.() && !interactive) {
            _chatSpacesCache = [];
            if (typeof window.renderGoogleChatSection === 'function') window.renderGoogleChatSection();
            return [];
        }
        if (_chatLoadingState && !force) return _chatSpacesCache;
        _chatLoadingState = true;
        _chatLastError = '';
        _chatNeedsConsoleSetup = false;
        if (typeof window.renderGoogleChatSection === 'function') window.renderGoogleChatSection();
        try {
            const res = await this._apiFetch('https://chat.googleapis.com/v1/spaces?pageSize=20', { method: 'GET' }, { interactive });
            if (!res.ok) {
                const errBody = await res.json().catch(() => null);
                const rawMsg = errBody?.error?.message || `HTTP ${res.status}`;
                if (res.status === 404 || /chat app not found|configure the app/i.test(rawMsg)) {
                    _chatNeedsConsoleSetup = true;
                    _chatLastError = 'Google Chat app not found. To create a Chat app, you must turn on the Chat API and configure the app in the Google Cloud console.';
                } else if (res.status === 403) {
                    _chatLastError = `Akses Google Chat ditolak (403). Fitur Google Chat API hanya mendukung akun Google Workspace Business/Enterprise (bukan @gmail.com biasa). Detail: ${rawMsg}`;
                } else {
                    _chatLastError = `Gagal memuat ruang Google Chat (${res.status}): ${rawMsg}`;
                }
                return [];
            }
            const data = await res.json();
            _chatSpacesCache = Array.isArray(data?.spaces) ? data.spaces : [];
            return _chatSpacesCache;
        } catch (err) {
            _chatLastError = err?.message || 'Gagal memuat ruang Google Chat.';
            return [];
        } finally {
            _chatLoadingState = false;
            if (typeof window.renderGoogleChatSection === 'function') window.renderGoogleChatSection();
        }
    },

    async openSpaceMessagesModal(spaceName, displayName) {
        const old = document.getElementById('modal-chat-preview');
        if (old) old.remove();
        const modal = document.createElement('div');
        modal.id = 'modal-chat-preview';
        modal.className = 'fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in';
        modal.innerHTML = `
            <div class="bg-white w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                <div class="px-5 py-3.5 bg-teal-800 text-white flex items-center justify-between gap-3 shrink-0">
                    <div class="min-w-0">
                        <h3 class="text-sm font-black truncate flex items-center gap-2"><i class="fa-solid fa-comments text-teal-200"></i> ${_escapeHtmlSafe(displayName || 'Ruang Google Chat')}</h3>
                        <p class="text-[10px] text-teal-100 font-bold">Pesan terbaru langsung dari Google Chat API</p>
                    </div>
                    <button type="button" onclick="document.getElementById('modal-chat-preview')?.remove()" class="w-8 h-8 rounded-full bg-teal-900 hover:bg-teal-950 text-white text-xs font-black flex items-center justify-center cursor-pointer shrink-0">✕</button>
                </div>
                <div id="chat-preview-body" class="flex-1 overflow-auto p-4 space-y-2.5 text-xs text-slate-700">
                    <div class="py-10 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat pesan...</div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        try {
            const res = await this._apiFetch(
                `https://chat.googleapis.com/v1/${spaceName}/messages?pageSize=20&orderBy=createTime%20desc`,
                { method: 'GET' },
                { interactive: true }
            );
            const bodyEl = document.getElementById('chat-preview-body');
            if (!bodyEl) return;
            if (!res.ok) {
                const errBody = await res.json().catch(() => null);
                throw new Error(errBody?.error?.message || `Gagal memuat pesan (${res.status}).`);
            }
            const data = await res.json();
            const msgs = Array.isArray(data?.messages) ? data.messages : [];
            if (msgs.length === 0) {
                bodyEl.innerHTML = `<div class="py-10 text-center text-slate-400 italic font-bold">Belum ada pesan di ruang ini.</div>`;
                return;
            }
            bodyEl.innerHTML = msgs.map(m => `
                <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="text-[10px] font-black text-teal-800">${_escapeHtmlSafe(m?.sender?.displayName || 'Pengguna')}</span>
                        <span class="text-[9px] font-bold text-slate-400">${_escapeHtmlSafe(m?.createTime ? new Date(m.createTime).toLocaleString('id-ID') : '')}</span>
                    </div>
                    <p class="text-[11px] font-medium text-slate-700 whitespace-pre-wrap">${_escapeHtmlSafe(m?.text || m?.formattedText || '(Pesan non-teks)')}</p>
                </div>
            `).join('');
        } catch (err) {
            const bodyEl = document.getElementById('chat-preview-body');
            if (bodyEl) {
                bodyEl.innerHTML = `<div class="py-10 text-center text-rose-600 font-bold">${_escapeHtmlSafe(err?.message || err)}</div>`;
            }
        }
    },

    sendReportToSpace(spaceName, displayName) {
        const st = window._currentLaporanState;
        if (!st) {
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi('Data laporan belum siap. Buka Keuangan & Laporan lalu klik Tarik & Sync terlebih dahulu.', 'warning');
            }
            return;
        }
        const fmt = (n) => (typeof formatUang === 'function' ? formatUang(Number(n || 0)) : `Rp ${Number(n || 0).toLocaleString('id-ID')}`);
        const text = [
            `*Ringkasan Laporan Mainstay POS (${st.scopeLabel || 'Pusat Utama'})*`,
            `Periode: ${st.startDate || '-'} s/d ${st.endDate || '-'}`,
            `• Omzet Kotor: ${fmt(st.grandTotalOmzet)} (${Number(st.totalTrx || 0)} Trx)`,
            `• HPP: ${fmt(st.totalHpp)} | Laba Kotor: ${fmt(st.grossProfit)}`,
            `• Beban Ops: ${fmt(st.totalExpenses ?? st.totalBebanOperasional)} | Waste: ${fmt(st.totalWasteLoss)}`,
            `• Jamuan Bisnis (HPP): ${fmt(st.totalJamuanHpp)} | Prive Owner (HPP): ${fmt(st.totalPriveHpp)}`,
            `• Laba Bersih: ${fmt(st.netProfit)}`,
            `• Surplus Kas Riil: ${fmt(st.cashflowSurplus)}`
        ].join('\n');

        window.tampilkanKonfirmasiGlobal({
            title: 'Kirim Laporan ke Google Chat?',
            message: `Ringkasan keuangan periode terbaru akan dikirim ke ruang "${displayName}".`,
            subtext: 'Semua anggota di ruang Chat tersebut akan dapat melihat pesan ini.',
            icon: 'fa-paper-plane',
            confirmText: 'Ya, Kirim',
            cancelText: 'Batal',
            isDanger: false,
            onConfirm: async () => {
                try {
                    const res = await this._apiFetch(
                        `https://chat.googleapis.com/v1/${spaceName}/messages`,
                        {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ text })
                        },
                        { interactive: true }
                    );
                    if (!res.ok) {
                        const errBody = await res.json().catch(() => null);
                        throw new Error(errBody?.error?.message || `Gagal mengirim pesan (${res.status}).`);
                    }
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(`Laporan berhasil dikirim ke "${displayName}"!`, 'success');
                    }
                } catch (err) {
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(err?.message || 'Gagal mengirim pesan Google Chat.', 'error', 4200);
                    }
                }
            }
        });
    }
};

window.renderGoogleChatSection = () => {
    const cardEl = document.getElementById('db-chat-status-card');
    if (!cardEl) return;
    const isConnected = Boolean(window.googleDriveAuth?.isConnected?.());
    const user = window.googleDriveAuth?.getUser?.();
    const consoleUrl = window.mainstayChat.getConsoleConfigUrl();

    if (!isConnected) {
        cardEl.innerHTML = `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-comments"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Google Chat Tim Workspace</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun <strong>Google Workspace Business/Enterprise</strong> untuk membaca ruang chat dan mengirim ringkasan laporan ke tim (memerlukan konfigurasi satu kali di Cloud Console).</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.mainstayChat?.listSpaces({ force: true })).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;
        return;
    }

    const escJsArg = (v) => String(v || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
    const errorHtml = _chatLastError
        ? `<div class="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-2 space-y-1">
            <p>${_escapeHtmlSafe(_chatLastError)}</p>
            ${_chatNeedsConsoleSetup ? `<a href="${_escapeHtmlSafe(consoleUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 underline text-rose-900 font-black">Buka Halaman Konfigurasi Google Chat API <i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}
          </div>`
        : '';

    const listHtml = _chatLoadingState
        ? `<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat ruang Google Chat...</div>`
        : (_chatSpacesCache.length === 0
            ? `<p class="text-[10px] text-slate-400 text-center py-2.5 italic">${_chatLastError ? 'Silakan selesaikan prasyarat di atas lalu klik segarkan.' : 'Tidak ada ruang Google Chat yang ditemukan pada akun ini.'}</p>`
            : _chatSpacesCache.map(sp => {
                const sname = escJsArg(sp.name || '');
                const dname = sp.displayName || sp.type || sp.name || 'Ruang Chat';
                const escDname = escJsArg(dname);
                return `
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${_escapeHtmlSafe(dname)}</p>
                            <p class="text-[10px] font-bold text-slate-500">${_escapeHtmlSafe(sp.spaceType || sp.type || 'SPACE')}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="window.mainstayChat.openSpaceMessagesModal('${sname}', '${escDname}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer" title="Baca pesan"><i class="fa-solid fa-eye mr-1"></i>Baca</button>
                            <button type="button" onclick="window.mainstayChat.sendReportToSpace('${sname}', '${escDname}')" class="px-2 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-[10px] font-black cursor-pointer" title="Kirim ringkasan laporan"><i class="fa-solid fa-paper-plane mr-1"></i>Kirim</button>
                        </div>
                    </div>
                `;
            }).join(''));

    cardEl.innerHTML = `
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-comments"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Google Chat Tim Workspace</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${_escapeHtmlSafe(user?.email || 'Terhubung')} • Khusus Workspace Business/Enterprise</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5">
                    <a href="${_escapeHtmlSafe(consoleUrl)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-xl text-[10px] font-black" title="Pengaturan Chat App di Cloud Console">
                        <i class="fa-solid fa-gear mr-1"></i>Console
                    </a>
                    <button type="button" onclick="window.mainstayChat.listSpaces({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black cursor-pointer" title="Segarkan ruang Google Chat">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${errorHtml}
            <div class="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                ${listHtml}
            </div>
        </div>
    `;
};

// =========================================================================
// INTEGRASI GOOGLE CALENDAR API v3 (JADWAL KULAKAN, TUTUP BUKU & PENGINGAT)
// =========================================================================
let _calEventsCache = [];
let _calLoadingState = false;
let _calLastError = '';

window.mainstayCalendar = {
    async _apiFetch(url, options = {}, { interactive = false } = {}) {
        const token = await window.googleDriveAuth.ensureValidToken({ interactive });
        if (!token) {
            throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');
        }
        const headers = {
            ...(options.headers || {}),
            Authorization: `Bearer ${token}`
        };
        const res = await fetch(url, { ...options, headers });
        if (res.status === 401) {
            window.googleDriveAuth.clearToken();
            _calLastError = 'Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.';
            if (typeof window.renderGoogleCalendarSection === 'function') window.renderGoogleCalendarSection();
            throw new Error(_calLastError);
        }
        return res;
    },

    async listEvents({ interactive = false, force = false } = {}) {
        if (!window.googleDriveAuth?.isConnected?.() && !interactive) {
            _calEventsCache = [];
            if (typeof window.renderGoogleCalendarSection === 'function') window.renderGoogleCalendarSection();
            return [];
        }
        if (_calLoadingState && !force) return _calEventsCache;
        _calLoadingState = true;
        _calLastError = '';
        if (typeof window.renderGoogleCalendarSection === 'function') window.renderGoogleCalendarSection();
        try {
            const params = new URLSearchParams({
                timeMin: new Date().toISOString(),
                singleEvents: 'true',
                orderBy: 'startTime',
                maxResults: '12'
            });
            const res = await this._apiFetch(
                `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
                { method: 'GET' },
                { interactive }
            );
            if (!res.ok) {
                const txt = await res.text().catch(() => '');
                throw new Error(`Gagal memuat agenda Google Calendar (${res.status}): ${txt.slice(0, 120)}`);
            }
            const data = await res.json();
            _calEventsCache = Array.isArray(data?.items) ? data.items : [];
            return _calEventsCache;
        } catch (err) {
            _calLastError = err?.message || 'Gagal memuat Google Calendar.';
            return [];
        } finally {
            _calLoadingState = false;
            if (typeof window.renderGoogleCalendarSection === 'function') window.renderGoogleCalendarSection();
        }
    },

    openCreateEventModal() {
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const defaultDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
        const defaultStartHour = pad(Math.min(22, now.getHours() + 1));
        const defaultEndHour = pad(Math.min(23, now.getHours() + 2));

        const old = document.getElementById('modal-cal-create');
        if (old) old.remove();
        const modal = document.createElement('div');
        modal.id = 'modal-cal-create';
        modal.className = 'fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in';
        modal.innerHTML = `
            <div class="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                <div class="px-5 py-3.5 bg-cyan-700 text-white flex items-center justify-between">
                    <h3 class="text-sm font-black flex items-center gap-2"><i class="fa-solid fa-calendar-plus"></i> Tambah Jadwal POS</h3>
                    <button type="button" onclick="document.getElementById('modal-cal-create')?.remove()" class="w-8 h-8 rounded-full bg-cyan-800 hover:bg-cyan-900 text-white text-xs font-black cursor-pointer">✕</button>
                </div>
                <div class="p-4 space-y-3 text-xs">
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Judul Agenda</label>
                        <input id="cal-ev-title" type="text" value="Jadwal Kulakan & Stok Mainstay POS" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-cyan-500">
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Tanggal</label>
                        <input id="cal-ev-date" type="date" value="${defaultDate}" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-cyan-500">
                    </div>
                    <div class="grid grid-cols-2 gap-2.5">
                        <div>
                            <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Jam Mulai</label>
                            <input id="cal-ev-start" type="time" value="${defaultStartHour}:00" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-cyan-500">
                        </div>
                        <div>
                            <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Jam Selesai</label>
                            <input id="cal-ev-end" type="time" value="${defaultEndHour}:00" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-cyan-500">
                        </div>
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Catatan (Opsional)</label>
                        <textarea id="cal-ev-desc" rows="3" placeholder="Daftar bahan baku, jadwal tutup buku, atau catatan shift..." class="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium outline-none focus:border-cyan-500"></textarea>
                    </div>
                    <div class="flex items-center justify-end gap-2 pt-1">
                        <button type="button" onclick="document.getElementById('modal-cal-create')?.remove()" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-black cursor-pointer">Batal</button>
                        <button type="button" id="cal-ev-submit" class="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl font-black cursor-pointer flex items-center gap-1.5">
                            <i class="fa-solid fa-check"></i> Lanjut Konfirmasi
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        const btn = document.getElementById('cal-ev-submit');
        if (btn) {
            btn.onclick = () => {
                const summary = document.getElementById('cal-ev-title')?.value?.trim() || 'Jadwal POS';
                const dateStr = document.getElementById('cal-ev-date')?.value || defaultDate;
                const startTime = document.getElementById('cal-ev-start')?.value || '09:00';
                const endTime = document.getElementById('cal-ev-end')?.value || '10:00';
                const description = document.getElementById('cal-ev-desc')?.value?.trim() || '';
                const startDt = new Date(`${dateStr}T${startTime}:00`);
                const endDt = new Date(`${dateStr}T${endTime}:00`);
                if (!Number.isFinite(startDt.getTime()) || !Number.isFinite(endDt.getTime()) || endDt <= startDt) {
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi('Jam selesai harus lebih akhir dari jam mulai.', 'warning');
                    }
                    return;
                }
                modal.remove();
                this.createEventWithConfirmation({
                    summary,
                    description,
                    startIso: startDt.toISOString(),
                    endIso: endDt.toISOString(),
                    displayWhen: `${dateStr} • ${startTime}–${endTime}`
                });
            };
        }
    },

    createEventWithConfirmation({ summary, description, startIso, endIso, displayWhen }) {
        window.tampilkanKonfirmasiGlobal({
            title: 'Tambah Agenda ke Google Calendar?',
            message: `Simpan jadwal "${summary}" (${displayWhen}) ke kalender utama Anda?`,
            subtext: 'Pengingat ini akan muncul di Google Calendar pada semua perangkat Anda.',
            icon: 'fa-calendar-plus',
            confirmText: 'Ya, Simpan',
            cancelText: 'Batal',
            isDanger: false,
            onConfirm: async () => {
                try {
                    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta';
                    const res = await this._apiFetch(
                        'https://www.googleapis.com/calendar/v3/calendars/primary/events',
                        {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                summary,
                                description,
                                start: { dateTime: startIso, timeZone: tz },
                                end: { dateTime: endIso, timeZone: tz }
                            })
                        },
                        { interactive: true }
                    );
                    if (!res.ok) {
                        const txt = await res.text().catch(() => '');
                        throw new Error(`Gagal menyimpan jadwal (${res.status}): ${txt.slice(0, 120)}`);
                    }
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(`Jadwal "${summary}" ditambahkan ke Google Calendar!`, 'success');
                    }
                    this.listEvents({ force: true }).catch(() => {});
                } catch (err) {
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(err?.message || 'Gagal menambah jadwal.', 'error', 4000);
                    }
                }
            }
        });
    },

    deleteEvent(eventId, summary) {
        window.tampilkanKonfirmasiGlobal({
            title: 'Hapus Agenda Google Calendar?',
            message: `Agenda "${summary}" akan dihapus dari kalender utama Anda.`,
            subtext: 'Tindakan ini tidak dapat dibatalkan.',
            icon: 'fa-trash-can',
            confirmText: 'Ya, Hapus',
            cancelText: 'Batal',
            isDanger: true,
            onConfirm: async () => {
                try {
                    const res = await this._apiFetch(
                        `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
                        { method: 'DELETE' },
                        { interactive: true }
                    );
                    if (!res.ok && res.status !== 204) {
                        throw new Error(`Gagal menghapus agenda (${res.status}).`);
                    }
                    _calEventsCache = _calEventsCache.filter(ev => ev.id !== eventId);
                    if (typeof window.renderGoogleCalendarSection === 'function') window.renderGoogleCalendarSection();
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(`Agenda "${summary}" dihapus dari Google Calendar.`, 'success');
                    }
                } catch (err) {
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(err?.message || 'Gagal menghapus agenda.', 'error');
                    }
                }
            }
        });
    }
};

window.renderGoogleCalendarSection = () => {
    const cardEl = document.getElementById('db-calendar-status-card');
    if (!cardEl) return;
    const isConnected = Boolean(window.googleDriveAuth?.isConnected?.());
    const user = window.googleDriveAuth?.getUser?.();

    if (!isConnected) {
        cardEl.innerHTML = `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-calendar-days"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Google Calendar &amp; Pengingat</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun Google untuk melihat agenda mendatang dan menjadwalkan pengingat kulakan, tutup buku, atau shift langsung di Google Calendar.</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.mainstayCalendar?.listEvents({ force: true })).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;
        return;
    }

    const escJsArg = (v) => String(v || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
    const formatWhen = (ev) => {
        const dt = ev?.start?.dateTime;
        const d = ev?.start?.date;
        if (dt) return new Date(dt).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
        if (d) return d;
        return '-';
    };
    const listHtml = _calLoadingState
        ? `<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat agenda Google Calendar...</div>`
        : (_calEventsCache.length === 0
            ? `<p class="text-[10px] text-slate-400 text-center py-2.5 italic">Belum ada agenda mendatang. Klik <strong>+ Jadwal</strong> untuk membuat pengingat baru.</p>`
            : _calEventsCache.map(ev => {
                const eid = escJsArg(ev.id || '');
                const esum = ev.summary || '(Tanpa Judul)';
                const escSum = escJsArg(esum);
                const safeLink = ev.htmlLink ? _escapeHtmlSafe(ev.htmlLink) : 'https://calendar.google.com';
                return `
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] font-black text-slate-800 truncate">${_escapeHtmlSafe(esum)}</p>
                            <p class="text-[10px] font-bold text-slate-500">${_escapeHtmlSafe(formatWhen(ev))}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <a href="${safeLink}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 rounded-lg text-[10px] font-black" title="Buka di Google Calendar"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
                            <button type="button" onclick="window.mainstayCalendar.deleteEvent('${eid}', '${escSum}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black cursor-pointer" title="Hapus agenda"><i class="fa-solid fa-trash-can"></i></button>
                        </div>
                    </div>
                `;
            }).join(''));

    cardEl.innerHTML = `
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-calendar-days"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Google Calendar &amp; Pengingat</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${_escapeHtmlSafe(user?.email || 'Terhubung')} • Agenda Kulakan &amp; Tutup Buku</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5">
                    <button type="button" onclick="window.mainstayCalendar.openCreateEventModal()" class="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 active:scale-95 text-white rounded-xl text-[10px] font-black cursor-pointer flex items-center gap-1">
                        <i class="fa-solid fa-plus"></i> Jadwal
                    </button>
                    <button type="button" onclick="window.mainstayCalendar.listEvents({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black cursor-pointer" title="Segarkan agenda Google Calendar">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${_calLastError ? `<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${_escapeHtmlSafe(_calLastError)}</p>` : ''}
            <div class="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                ${listHtml}
            </div>
        </div>
    `;
};

// =========================================================================
// INTEGRASI GMAIL API v1 (KIRIM LAPORAN, BACA KOTAK MASUK & HAPUS KE SAMPAH)
// =========================================================================
let _gmailMessagesCache = [];
let _gmailLoadingState = false;
let _gmailLastError = '';
let _gmailActionBusy = false;

const _escapeHtmlSafe = (val) => String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const _encodeUtf8ToBase64 = (str) => {
    const bytes = new TextEncoder().encode(String(str || ''));
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
};

const _bytesToBase64Chunked = (uint8) => {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < uint8.length; i += chunk) {
        binary += String.fromCharCode(...uint8.subarray(i, i + chunk));
    }
    return btoa(binary);
};

const _toBase64Url = (b64) => String(b64 || '').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const _decodeBase64UrlUtf8 = (input) => {
    try {
        const norm = String(input || '').replace(/-/g, '+').replace(/_/g, '/');
        const padded = norm + '='.repeat((4 - (norm.length % 4)) % 4);
        const binary = atob(padded);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    } catch (_) {
        return '';
    }
};

const _extractPlainTextFromPayload = (payload) => {
    if (!payload) return '';
    if (payload.mimeType === 'text/plain' && payload.body?.data) {
        return _decodeBase64UrlUtf8(payload.body.data);
    }
    if (Array.isArray(payload.parts)) {
        for (const p of payload.parts) {
            const found = _extractPlainTextFromPayload(p);
            if (found) return found;
        }
        for (const p of payload.parts) {
            if (p.mimeType === 'text/html' && p.body?.data) {
                const htmlStr = _decodeBase64UrlUtf8(p.body.data);
                const doc = new DOMParser().parseFromString(htmlStr, 'text/html');
                return (doc.body?.textContent || '').trim();
            }
        }
    }
    if (payload.body?.data) {
        const raw = _decodeBase64UrlUtf8(payload.body.data);
        if (payload.mimeType === 'text/html') {
            const doc = new DOMParser().parseFromString(raw, 'text/html');
            return (doc.body?.textContent || '').trim();
        }
        return raw;
    }
    return '';
};

const _sanitizeEmailHeader = (str) => String(str || '').replace(/[\r\n]+/g, ' ').trim();

window.mainstayGmail = {
    async _apiFetch(url, options = {}, { interactive = false } = {}) {
        const token = await window.googleDriveAuth.ensureValidToken({ interactive });
        if (!token) {
            throw new Error('Akun Google belum terhubung. Klik "Sign in with Google" terlebih dahulu.');
        }
        const headers = {
            ...(options.headers || {}),
            Authorization: `Bearer ${token}`
        };
        const res = await fetch(url, { ...options, headers });
        if (res.status === 401) {
            window.googleDriveAuth.clearToken();
            _gmailLastError = 'Sesi Google telah berakhir (401). Silakan masuk kembali dengan Google.';
            if (typeof window.renderGmailSection === 'function') window.renderGmailSection();
            throw new Error(_gmailLastError);
        }
        return res;
    },

    async listMessages({ interactive = false, force = false, maxResults = 10, q = '' } = {}) {
        if (!window.googleDriveAuth?.isConnected?.() && !interactive) {
            _gmailMessagesCache = [];
            if (typeof window.renderGmailSection === 'function') window.renderGmailSection();
            return [];
        }
        if (_gmailLoadingState && !force) return _gmailMessagesCache;
        _gmailLoadingState = true;
        _gmailLastError = '';
        if (typeof window.renderGmailSection === 'function') window.renderGmailSection();
        try {
            const params = new URLSearchParams({ maxResults: String(Math.min(20, Math.max(1, maxResults))) });
            if (q && q.trim()) params.set('q', q.trim());
            const listRes = await this._apiFetch(
                `https://gmail.googleapis.com/gmail/v1/users/me/messages?${params.toString()}`,
                { method: 'GET' },
                { interactive }
            );
            if (!listRes.ok) {
                const txt = await listRes.text().catch(() => '');
                throw new Error(`Gagal memuat kotak masuk Gmail (${listRes.status}): ${txt.slice(0, 120)}`);
            }
            const listJson = await listRes.json();
            const refs = Array.isArray(listJson?.messages) ? listJson.messages : [];
            if (refs.length === 0) {
                _gmailMessagesCache = [];
                return [];
            }
            const details = await Promise.all(
                refs.slice(0, 10).map(async (m) => {
                    try {
                        const r = await this._apiFetch(
                            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(m.id)}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,
                            { method: 'GET' },
                            { interactive: false }
                        );
                        if (!r.ok) return null;
                        const d = await r.json();
                        const hdrs = Array.isArray(d?.payload?.headers) ? d.payload.headers : [];
                        const getHdr = (name) => hdrs.find(h => String(h.name || '').toLowerCase() === name.toLowerCase())?.value || '';
                        return {
                            id: d.id,
                            threadId: d.threadId || '',
                            subject: getHdr('Subject') || '(Tanpa Subjek)',
                            from: getHdr('From') || '-',
                            date: getHdr('Date') || '',
                            snippet: d.snippet || '',
                            isUnread: Array.isArray(d.labelIds) && d.labelIds.includes('UNREAD')
                        };
                    } catch (_) {
                        return null;
                    }
                })
            );
            _gmailMessagesCache = details.filter(Boolean);
            return _gmailMessagesCache;
        } catch (err) {
            _gmailLastError = err?.message || 'Gagal memuat pesan Gmail.';
            return [];
        } finally {
            _gmailLoadingState = false;
            if (typeof window.renderGmailSection === 'function') window.renderGmailSection();
        }
    },

    async openMessageModal(messageId) {
        const old = document.getElementById('modal-gmail-preview');
        if (old) old.remove();
        const modal = document.createElement('div');
        modal.id = 'modal-gmail-preview';
        modal.className = 'fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in';
        modal.innerHTML = `
            <div class="bg-white w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
                    <div class="min-w-0">
                        <h3 id="gmail-preview-subject" class="text-sm font-black truncate">Memuat Email...</h3>
                        <p id="gmail-preview-meta" class="text-[10px] text-slate-300 font-bold truncate">Mengambil pesan langsung dari Gmail API</p>
                    </div>
                    <button type="button" onclick="document.getElementById('modal-gmail-preview')?.remove()" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black flex items-center justify-center cursor-pointer shrink-0">✕</button>
                </div>
                <div id="gmail-preview-body" class="flex-1 overflow-auto p-5 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-medium">
                    <div class="py-10 text-center text-slate-400 font-bold"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat isi pesan...</div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        try {
            const res = await this._apiFetch(
                `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}?format=full`,
                { method: 'GET' },
                { interactive: true }
            );
            if (!res.ok) throw new Error(`Gagal membaca email (${res.status}).`);
            const data = await res.json();
            const hdrs = Array.isArray(data?.payload?.headers) ? data.payload.headers : [];
            const getHdr = (name) => hdrs.find(h => String(h.name || '').toLowerCase() === name.toLowerCase())?.value || '';
            const subEl = document.getElementById('gmail-preview-subject');
            const metaEl = document.getElementById('gmail-preview-meta');
            const bodyEl = document.getElementById('gmail-preview-body');
            if (subEl) subEl.textContent = getHdr('Subject') || '(Tanpa Subjek)';
            if (metaEl) metaEl.textContent = `${getHdr('From') || '-'} • ${getHdr('Date') || ''}`;
            const plain = _extractPlainTextFromPayload(data?.payload) || data?.snippet || '(Isi pesan kosong)';
            if (bodyEl) bodyEl.textContent = plain;
        } catch (err) {
            const bodyEl = document.getElementById('gmail-preview-body');
            if (bodyEl) {
                bodyEl.innerHTML = `<div class="py-10 text-center text-rose-600 font-bold">${_escapeHtmlSafe(err?.message || err)}</div>`;
            }
        }
    },

    async _sendRawMime({ to, subject, bodyText, attachmentBlob = null, attachmentName = '', attachmentMime = 'application/pdf' }) {
        const cleanTo = _sanitizeEmailHeader(to);
        const cleanSubject = _sanitizeEmailHeader(subject);
        const encodedSubject = `=?UTF-8?B?${_encodeUtf8ToBase64(cleanSubject)}?=`;
        let rawMime = '';
        if (attachmentBlob && attachmentName) {
            const boundary = `mainstay_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
            const arrBuf = await attachmentBlob.arrayBuffer();
            const attB64 = _bytesToBase64Chunked(new Uint8Array(arrBuf)).replace(/.{76}/g, '$&\r\n');
            const safeFilename = _sanitizeEmailHeader(attachmentName).replace(/"/g, '');
            rawMime = [
                `To: ${cleanTo}`,
                `Subject: ${encodedSubject}`,
                'MIME-Version: 1.0',
                `Content-Type: multipart/mixed; boundary="${boundary}"`,
                '',
                `--${boundary}`,
                'Content-Type: text/plain; charset="UTF-8"',
                'Content-Transfer-Encoding: base64',
                '',
                _encodeUtf8ToBase64(bodyText).replace(/.{76}/g, '$&\r\n'),
                '',
                `--${boundary}`,
                `Content-Type: ${attachmentMime}; name="${safeFilename}"`,
                'Content-Transfer-Encoding: base64',
                `Content-Disposition: attachment; filename="${safeFilename}"`,
                '',
                attB64,
                '',
                `--${boundary}--`
            ].join('\r\n');
        } else {
            rawMime = [
                `To: ${cleanTo}`,
                `Subject: ${encodedSubject}`,
                'MIME-Version: 1.0',
                'Content-Type: text/plain; charset="UTF-8"',
                'Content-Transfer-Encoding: base64',
                '',
                _encodeUtf8ToBase64(bodyText).replace(/.{76}/g, '$&\r\n')
            ].join('\r\n');
        }
        const encodedRaw = _toBase64Url(_encodeUtf8ToBase64(rawMime));
        const res = await this._apiFetch(
            'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ raw: encodedRaw })
            },
            { interactive: true }
        );
        if (!res.ok) {
            const txt = await res.text().catch(() => '');
            throw new Error(`Gagal mengirim email lewat Gmail (${res.status}): ${txt.slice(0, 140)}`);
        }
        return await res.json();
    },

    sendEmailWithConfirmation({ to, subject, bodyText, attachmentBlob = null, attachmentName = '', attachmentMime = 'application/pdf' }) {
        const cleanTo = _sanitizeEmailHeader(to);
        if (!cleanTo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanTo)) {
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi('Alamat email tujuan tidak valid.', 'warning');
            }
            return;
        }
        const attDesc = attachmentName ? ` dengan lampiran "${attachmentName}"` : '';
        window.tampilkanKonfirmasiGlobal({
            title: 'Kirim Email via Gmail?',
            message: `Kirim email "${subject}" ke ${cleanTo}${attDesc}?`,
            subtext: 'Email akan dikirim langsung melalui akun Gmail yang sedang terhubung.',
            icon: 'fa-paper-plane',
            confirmText: 'Ya, Kirim',
            cancelText: 'Batal',
            isDanger: false,
            onConfirm: async () => {
                _gmailActionBusy = true;
                if (typeof window.renderGmailSection === 'function') window.renderGmailSection();
                try {
                    await this._sendRawMime({ to: cleanTo, subject, bodyText, attachmentBlob, attachmentName, attachmentMime });
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(`Email berhasil dikirim ke ${cleanTo} lewat Gmail!`, 'success', 4000);
                    }
                    this.listMessages({ force: true }).catch(() => {});
                } catch (err) {
                    _gmailLastError = err?.message || 'Gagal mengirim email.';
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(_gmailLastError, 'error', 4200);
                    }
                } finally {
                    _gmailActionBusy = false;
                    if (typeof window.renderGmailSection === 'function') window.renderGmailSection();
                }
            }
        });
    },

    openSendLaporanModal() {
        const st = window._currentLaporanState;
        const s = window.storeSettings || JSON.parse(localStorage.getItem('mainstay_store_settings') || '{}');
        const defaultTo = (document.getElementById('fset-owner-email')?.value || s.owner_email || window.googleDriveAuth?.getUser?.()?.email || '').trim();
        const storeTitle = s.store_title || 'Mainstay Drink';
        const scopeLabel = st?.scopeLabel || 'Pusat Utama';
        const startDate = st?.startDate || '-';
        const endDate = st?.endDate || '-';
        const fmt = (n) => (typeof formatUang === 'function' ? formatUang(Number(n || 0)) : `Rp ${Number(n || 0).toLocaleString('id-ID')}`);
        const defaultSubject = st
            ? `[${storeTitle}] Ringkasan Laporan (${scopeLabel}: ${startDate} s/d ${endDate})`
            : `[${storeTitle}] Pesan Laporan POS`;
        const defaultBody = st
            ? [
                `Halo Owner ${storeTitle},`,
                '',
                `Berikut ringkasan laporan keuangan (${scopeLabel}) periode ${startDate} s/d ${endDate}:`,
                `- Omzet Kotor: ${fmt(st.grandTotalOmzet)} (${Number(st.totalTrx || 0)} Trx)`,
                `- HPP Modal Menu: ${fmt(st.totalHpp)} | Laba Kotor: ${fmt(st.grossProfit)}`,
                `- Beban Operasional: ${fmt(st.totalExpenses ?? st.totalBebanOperasional)}`,
                `- Kulakan Stok: ${fmt(st.totalStockPurchaseCost)}`,
                `- Estimasi Gaji Staff: ${fmt(st.totalSalaryBudget)}`,
                `- Beban Waste: ${fmt(st.totalWasteLoss)}`,
                `- Jamuan Bisnis (HPP): ${fmt(st.totalJamuanHpp)}`,
                `- Laba Usaha Sebelum Prive: ${fmt(st.labaUsahaSebelumPrive)}`,
                `- Prive Owner (HPP): ${fmt(st.totalPriveHpp)}`,
                `- Laba Bersih (Net Profit): ${fmt(st.netProfit)}`,
                `- Surplus Arus Kas Riil: ${fmt(st.cashflowSurplus)}`,
                '',
                'Dikirim langsung melalui Mainstay POS (Gmail API).'
            ].join('\n')
            : `Halo Owner ${storeTitle},\n\nTuliskan catatan laporan Anda di sini.\n\nDikirim dari Mainstay POS.`;

        const old = document.getElementById('modal-gmail-compose');
        if (old) old.remove();
        const modal = document.createElement('div');
        modal.id = 'modal-gmail-compose';
        modal.className = 'fixed inset-0 z-[99999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 fade-in';
        modal.innerHTML = `
            <div class="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                <div class="px-5 py-3.5 bg-indigo-700 text-white flex items-center justify-between">
                    <h3 class="text-sm font-black flex items-center gap-2"><i class="fa-solid fa-envelope"></i> Kirim Ringkasan via Gmail</h3>
                    <button type="button" onclick="document.getElementById('modal-gmail-compose')?.remove()" class="w-8 h-8 rounded-full bg-indigo-800 hover:bg-indigo-900 text-white text-xs font-black cursor-pointer">✕</button>
                </div>
                <div class="p-4 space-y-3 text-xs">
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Kepada (Email Tujuan)</label>
                        <input id="gmail-compose-to" type="email" value="${_escapeHtmlSafe(defaultTo)}" placeholder="owner@toko.com" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-indigo-500">
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Subjek</label>
                        <input id="gmail-compose-subject" type="text" value="${_escapeHtmlSafe(defaultSubject)}" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold outline-none focus:border-indigo-500">
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-slate-600 uppercase mb-1">Isi Pesan</label>
                        <textarea id="gmail-compose-body" rows="8" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium outline-none focus:border-indigo-500">${_escapeHtmlSafe(defaultBody)}</textarea>
                    </div>
                    <div class="flex items-center justify-end gap-2 pt-1">
                        <button type="button" onclick="document.getElementById('modal-gmail-compose')?.remove()" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-black cursor-pointer">Batal</button>
                        <button type="button" id="gmail-compose-submit" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black cursor-pointer flex items-center gap-1.5">
                            <i class="fa-solid fa-paper-plane"></i> Lanjut Konfirmasi
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        const submitBtn = document.getElementById('gmail-compose-submit');
        if (submitBtn) {
            submitBtn.onclick = () => {
                const to = document.getElementById('gmail-compose-to')?.value?.trim() || '';
                const subject = document.getElementById('gmail-compose-subject')?.value?.trim() || '';
                const bodyText = document.getElementById('gmail-compose-body')?.value || '';
                modal.remove();
                this.sendEmailWithConfirmation({ to, subject, bodyText });
            };
        }
    },

    trashMessage(messageId, subject) {
        window.tampilkanKonfirmasiGlobal({
            title: 'Pindahkan Email ke Sampah?',
            message: `Email "${subject}" akan dipindahkan ke Sampah (Trash) Gmail Anda.`,
            subtext: 'Anda masih bisa memulihkannya dari folder Trash Gmail.',
            icon: 'fa-trash-can',
            confirmText: 'Ya, Pindahkan',
            cancelText: 'Batal',
            isDanger: true,
            onConfirm: async () => {
                try {
                    const res = await this._apiFetch(
                        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}/trash`,
                        { method: 'POST' },
                        { interactive: true }
                    );
                    if (!res.ok) throw new Error(`Gagal memindahkan email (${res.status}).`);
                    _gmailMessagesCache = _gmailMessagesCache.filter(m => m.id !== messageId);
                    if (typeof window.renderGmailSection === 'function') window.renderGmailSection();
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi('Email dipindahkan ke Sampah Gmail.', 'success');
                    }
                } catch (err) {
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi(err?.message || 'Gagal memindahkan email.', 'error');
                    }
                }
            }
        });
    }
};

window.renderGmailSection = () => {
    const cardEl = document.getElementById('db-gmail-status-card');
    if (!cardEl) return;
    const isConnected = Boolean(window.googleDriveAuth?.isConnected?.());
    const user = window.googleDriveAuth?.getUser?.();

    if (!isConnected) {
        cardEl.innerHTML = `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-lg shrink-0">
                        <i class="fa-solid fa-envelope"></i>
                    </span>
                    <div class="min-w-0">
                        <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">Gmail Laporan &amp; Kotak Masuk</h3>
                        <p class="text-[10px] font-medium text-slate-500 mt-0.5 leading-snug">Hubungkan akun Google untuk mengirim laporan PDF/ringkasan langsung via Gmail dan melihat pesan terbaru di kotak masuk.</p>
                    </div>
                </div>
                <button type="button" onclick="window.googleDriveAuth.connect().then(() => window.mainstayGmail?.listMessages({ force: true })).catch(e => window.tampilkanNotifikasi?.(e.message, 'error'))" class="shrink-0 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 border border-slate-300 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign in with Google</span>
                </button>
            </div>
        `;
        return;
    }

    const escJsArg = (v) => String(v || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
    const listHtml = _gmailLoadingState
        ? `<div class="py-4 text-center text-[11px] font-bold text-slate-400"><i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i>Memuat kotak masuk Gmail...</div>`
        : (_gmailMessagesCache.length === 0
            ? `<p class="text-[10px] text-slate-400 text-center py-3 italic">Tidak ada pesan ditemukan atau belum dimuat. Klik ikon segarkan untuk memuat email terbaru.</p>`
            : _gmailMessagesCache.map(m => {
                const mid = escJsArg(m.id);
                const msub = escJsArg(m.subject);
                return `
                    <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <p class="text-[11px] ${m.isUnread ? 'font-black text-slate-900' : 'font-bold text-slate-700'} truncate">${_escapeHtmlSafe(m.subject)}</p>
                            <p class="text-[10px] text-slate-500 truncate">${_escapeHtmlSafe(m.from)}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="window.mainstayGmail.openMessageModal('${mid}')" class="px-2 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-black cursor-pointer" title="Baca pesan">
                                <i class="fa-solid fa-eye"></i>
                            </button>
                            <button type="button" onclick="window.mainstayGmail.trashMessage('${mid}', '${msub}')" class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-[10px] font-black cursor-pointer" title="Pindahkan ke Sampah">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                    </div>
                `;
            }).join(''));

    cardEl.innerHTML = `
        <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-base shrink-0">
                        <i class="fa-solid fa-envelope"></i>
                    </span>
                    <div class="min-w-0">
                        <h4 class="text-xs font-black text-slate-900 truncate">Gmail Laporan &amp; Kotak Masuk</h4>
                        <p class="text-[10px] font-bold text-slate-500 truncate">${_escapeHtmlSafe(user?.email || 'Terhubung')} • Kirim Laporan Langsung</p>
                    </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" ${_gmailActionBusy ? 'disabled' : ''} onclick="window.mainstayGmail.openSendLaporanModal()" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 active:scale-95 text-white rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid ${_gmailActionBusy ? 'fa-circle-notch fa-spin' : 'fa-paper-plane'}"></i> Kirim Ringkasan
                    </button>
                    <button type="button" onclick="window.mainstayGmail.listMessages({ interactive: true, force: true })" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black transition cursor-pointer" title="Segarkan kotak masuk Gmail">
                        <i class="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </div>
            ${_gmailLastError ? `<p class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">${_escapeHtmlSafe(_gmailLastError)}</p>` : ''}
            <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                ${listHtml}
            </div>
        </div>
    `;
};
