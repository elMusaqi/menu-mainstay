// Lazy-loaded PDF & Thermal Summary Report Export module (extracted from app.js)
import { dialogService } from "./dialogService.js";
const formatUang = (num) => "Rp " + Math.round(Number(num) || 0).toLocaleString("id-ID");
const formatLocalIsoDate = (dt) => {
    if (typeof window.formatLocalIsoDate === "function") return window.formatLocalIsoDate(dt);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
};
const parseOrderDateToObj = (order) => (typeof window.parseOrderDateToObj === "function" ? window.parseOrderDateToObj(order) : new Date(Number(order?.timestamp || order?.createdAt || Date.now())));
// ============================================================================
// MODUL EKSPOR PDF RINGKASAN PENJUALAN & ANALITIK KEUANGAN (jsPDF & AutoTable)
// ============================================================================

/**
 * Konversi elemen SVG grafik D3.js menjadi PNG DataURL beresolusi tinggi untuk dokumen PDF.
 */
async function chartSvgToPngDataUrl(svgSelector) {
    try {
        const svgEl = document.querySelector(svgSelector);
        if (!svgEl) return null;

        const clone = svgEl.cloneNode(true);
        const rect = svgEl.getBoundingClientRect();
        const width = Math.max(rect.width || 480, 360);
        const height = Math.max(rect.height || 220, 180);

        clone.setAttribute('width', width);
        clone.setAttribute('height', height);
        clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

        // Pastikan gaya teks terinline agar terbaca di dalam konteks canvas
        const texts = clone.querySelectorAll('text');
        texts.forEach(t => {
            const computed = window.getComputedStyle(t);
            t.setAttribute('font-family', 'Helvetica, Arial, sans-serif');
            if (!t.getAttribute('fill')) t.setAttribute('fill', computed.fill || '#1e293b');
        });

        const svgXml = new XMLSerializer().serializeToString(clone);
        const svgBlob = new Blob([svgXml], { type: 'image/svg+xml;charset=utf-8' });
        const URL = window.URL || window.webkitURL || window;
        const blobUrl = URL.createObjectURL(svgBlob);

        return await new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    const scale = 2; // Resolusi tajam Retina/High-DPI
                    canvas.width = width * scale;
                    canvas.height = height * scale;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    const pngData = canvas.toDataURL('image/png');
                    URL.revokeObjectURL(blobUrl);
                    resolve({ dataUrl: pngData, width, height });
                } catch (e) {
                    URL.revokeObjectURL(blobUrl);
                    resolve(null);
                }
            };
            img.onerror = () => {
                URL.revokeObjectURL(blobUrl);
                resolve(null);
            };
            img.src = blobUrl;
        });
    } catch (e) {
        console.warn("Gagal render SVG chart ke image:", e);
        return null;
    }
}

/**
 * Menghasilkan dan mengunduh ringkasan laporan penjualan resmi berformat PDF
 * dengan visualisasi grafik D3.js, rincian omzet, dan tabel analitik.
 */
window._laporanExportTarget = window._laporanExportTarget || 'download';
window.setLaporanExportTarget = (target) => {
    const clean = target === 'drive_update' ? 'drive_update' : 'download';
    window._laporanExportTarget = clean;
    document.querySelectorAll('#laporan-export-target-toggle button[data-exp-target]').forEach(btn => {
        const active = btn.getAttribute('data-exp-target') === clean;
        if (btn.getAttribute('data-exp-target') === 'drive_update') {
            btn.className = active
                ? 'px-2.5 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer whitespace-nowrap bg-emerald-600 text-white shadow-xs'
                : 'px-2.5 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer whitespace-nowrap text-slate-600 hover:text-slate-900';
        } else {
            btn.className = active
                ? 'px-2.5 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer whitespace-nowrap bg-slate-900 text-white shadow-xs'
                : 'px-2.5 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer whitespace-nowrap text-slate-600 hover:text-slate-900';
        }
    });
    if (typeof window.tampilkanNotifikasi === 'function') {
        window.tampilkanNotifikasi(
            clean === 'drive_update'
                ? 'Mode ekspor: Update file online di Google Drive.'
                : 'Mode ekspor: Unduh file baru ke perangkat.',
            'info',
            1800
        );
    }
};

window.downloadLaporanPDF = async function(options = {}) {
    const modeLabel = options?.modeLabel ? String(options.modeLabel).toUpperCase() : '';
    const filePrefix = options?.filePrefix || 'Laporan_Keuangan';
    const destination = options?.destination || window._laporanExportTarget || 'download';
    const isDriveUpdate = destination === 'drive_update';
    const pdfButtons = [
        document.getElementById('btn-export-pdf-top'),
        document.getElementById('btn-unduh-pdf-filter'),
        document.getElementById('btn-unduh-pdf-card'),
        document.getElementById('btn-unduh-pdf-harian'),
        document.getElementById('btn-unduh-pdf-bulanan')
    ].filter(Boolean);

    pdfButtons.forEach(btn => {
        btn.dataset.originalHtml = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin text-amber-300 shrink-0"></i><span class="truncate">${isDriveUpdate ? 'Drive...' : 'PDF...'}</span>`;
    });

    try {
        let state = window._currentLaporanState;
        if (!state) {
            if (typeof window.tarikLaporanKeuangan === 'function') {
                await window.tarikLaporanKeuangan();
                state = window._currentLaporanState;
            }
        }

        if (!state) {
            if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi("Data laporan belum siap. Silakan klik Sync terlebih dahulu.", 'warning');
            }
            return;
        }

        const scope = state.scope || 'pusat';
        const scopeLabel = state.scopeLabel || 'Pusat Utama';
        const startDate = state.startDate || '-';
        const endDate = state.endDate || '-';
        const grandTotalOmzet = Number(state.grandTotalOmzet || 0);
        const totalCash = Number(state.totalCash || 0);
        const totalQris = Number(state.totalQris || 0);
        const qtyCash = Number(state.qtyCash || 0);
        const qtyQris = Number(state.qtyQris || 0);
        const totalTrx = Number(state.totalTrx ?? (qtyCash + qtyQris));
        const totalHpp = Number(state.totalHpp ?? state.totalHppMenuTerjual ?? 0);
        const grossProfit = Number(state.grossProfit ?? state.labaKotorMenu ?? (grandTotalOmzet - totalHpp));
        const totalStockPurchaseCost = Number(state.totalStockPurchaseCost ?? state.totalKulakanStok ?? 0);
        const totalBebanOps = Number(state.totalBebanOperasional ?? 0);
        const totalExpenses = Number(state.totalExpenses ?? (totalBebanOps + totalStockPurchaseCost));
        const totalSalaryBudget = Number(state.totalSalaryBudget ?? state.totalGajiPeriode ?? 0);
        const totalWasteLoss = Number(state.totalWasteLoss ?? 0);
        const totalJamuanHpp = Number(state.totalJamuanHpp ?? 0);
        const totalPriveHpp = Number(state.totalPriveHpp ?? 0);
        const totalInventoryAssetVal = Number(state.totalInventoryAssetVal ?? state.totalNilaiAsetStok ?? 0);
        const cashflowSurplus = Number(state.cashflowSurplus ?? state.surplusKasRiil ?? (grandTotalOmzet - totalStockPurchaseCost - totalBebanOps - totalSalaryBudget));
        const labaUsahaSebelumPrive = Number(state.labaUsahaSebelumPrive ?? (grossProfit - totalBebanOps - totalSalaryBudget - totalWasteLoss - totalJamuanHpp));
        const netProfit = Number(state.netProfit ?? state.labaBersihHpp ?? (labaUsahaSebelumPrive - totalPriveHpp));
        const chartData = Array.isArray(state.chartData) ? state.chartData : [];
        const kategoriData = state.kategoriData || {};
        const rawBranchStats = Array.isArray(state.branchBreakdown) && state.branchBreakdown.length > 0
            ? state.branchBreakdown
            : (Array.isArray(state.perOutletStats) ? state.perOutletStats : []);
        const branchBreakdown = rawBranchStats.map(b => ({
            id: b.id,
            name: b.name || b.label || b.id,
            totalTrx: Number(b.totalTrx ?? b.trx ?? 0),
            grandTotalOmzet: Number(b.grandTotalOmzet ?? b.omzet ?? 0),
            totalHpp: Number(b.totalHpp ?? b.hppTerjual ?? 0),
            totalExpenses: Number(b.totalExpenses ?? ((Number(b.kulakan) || 0) + (Number(b.bebanOps) || 0))),
            totalSalaryBudget: Number(b.totalSalaryBudget ?? b.gajiPeriode ?? 0),
            netProfit: Number(b.netProfit ?? b.labaBersihHpp ?? 0),
            totalInventoryAssetVal: Number(b.totalInventoryAssetVal ?? b.nilaiAsetStok ?? 0)
        }));
        const rawMenuStats = Array.isArray(state.menuBreakdown) && state.menuBreakdown.length > 0
            ? state.menuBreakdown
            : (Array.isArray(state.menuProfitList) ? state.menuProfitList : []);
        const menuBreakdown = rawMenuStats.map(m => ({
            name: m.name || 'Menu',
            category: m.category || '-',
            qty: Number(m.qty || 0),
            revenue: Number(m.revenue || 0),
            hpp: Number(m.hpp ?? m.totalHpp ?? 0),
            profit: Number(m.profit ?? (Number(m.revenue || 0) - Number(m.hpp ?? m.totalHpp ?? 0))),
            marginPct: Number(m.marginPct || 0)
        }));

        const operatorName = String(localStorage.getItem('mainstay_staff_name') || 'Owner').replace(/\s*\(\s*master\s*\)/i, '').trim() || 'Owner';
        const now = new Date();
        const printDateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
        const printTimeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';

        const barChartImg = await chartSvgToPngDataUrl('#laporan-chart svg');
        const pieChartImg = await chartSvgToPngDataUrl('#laporan-pie-chart svg');
        const branchChartImg = scope === 'global' ? await chartSvgToPngDataUrl('#global-branch-chart svg') : null;

        if (typeof window.ensureJsPdfLoaded === 'function') {
            await window.ensureJsPdfLoaded();
        }
        const PDFLib = window.jsPDF;
        if (!PDFLib) {
            throw new Error("Pustaka jsPDF tidak ditemukan.");
        }

        const doc = new PDFLib({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
            compress: true
        });

        const runTable = (options) => {
            if (typeof doc.autoTable === 'function') {
                doc.autoTable(options);
            } else if (typeof window.autoTable === 'function') {
                window.autoTable(doc, options);
            }
        };

        // Header Banner
        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, 210, 26, 'F');
        doc.setFillColor(245, 158, 11);
        doc.rect(0, 26, 210, 2, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('MAINSTAY DRINK POS', 14, 11);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(251, 191, 36);
        const docSubTitle = modeLabel
            ? `LAPORAN KEUANGAN ${modeLabel} • ${String(scopeLabel).toUpperCase()}`
            : `LAPORAN KEUANGAN & LABA RUGI • ${String(scopeLabel).toUpperCase()}`;
        doc.text(docSubTitle, 14, 18);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(255, 255, 255);
        doc.text('STATUS: RESMI & TERVERIFIKASI', 196, 11, { align: 'right' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(203, 213, 225);
        doc.text(`Waktu Cetak: ${printDateStr}, ${printTimeStr}`, 196, 18, { align: 'right' });

        // Metadata Box
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(14, 31, 182, 16, 2, 2, 'FD');

        doc.setFontSize(7.2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(71, 85, 105);
        doc.text('CAKUPAN:', 18, 36.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        doc.text(String(scopeLabel).slice(0, 38), 35, 36.5);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(71, 85, 105);
        doc.text('PERIODE:', 105, 36.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        doc.text(`${startDate} s/d ${endDate}`, 121, 36.5);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(71, 85, 105);
        doc.text('TRANSAKSI:', 18, 42.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        doc.text(`${totalTrx} Selesai (Tunai ${qtyCash} • QRIS ${qtyQris})`, 38, 42.5);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(71, 85, 105);
        doc.text('OPERATOR:', 105, 42.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        doc.text(`${operatorName}`, 123, 42.5);

        // Baris Kartu Metrik Utama (4 Kartu)
        const cardW = 42.5;
        const cardH = 19;
        const cardY = 50;
        const cardGap = 4;

        const drawFittedMoney = (txt, x, y, maxW = 36.5) => {
            let fs = 9.6;
            const s = String(txt || 'Rp 0');
            doc.setFontSize(fs);
            while (fs > 6.8 && doc.getTextWidth(s) > maxW) {
                fs -= 0.4;
                doc.setFontSize(fs);
            }
            doc.text(s, x, y);
        };

        // Card 1: Omzet Kotor
        doc.setFillColor(240, 253, 244);
        doc.setDrawColor(187, 247, 208);
        doc.roundedRect(14, cardY, cardW, cardH, 2, 2, 'FD');
        doc.setFontSize(6.2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(22, 101, 52);
        doc.text('OMZET KOTOR', 17, cardY + 5);
        doc.setTextColor(21, 128, 61);
        drawFittedMoney(formatUang(grandTotalOmzet), 17, cardY + 11.5);
        doc.setFontSize(6);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(`Tunai ${formatUang(totalCash)}`, 17, cardY + 16.5);

        // Card 2: HPP Menu & Laba Kotor
        const c2X = 14 + cardW + cardGap;
        doc.setFillColor(239, 246, 255);
        doc.setDrawColor(191, 219, 254);
        doc.roundedRect(c2X, cardY, cardW, cardH, 2, 2, 'FD');
        doc.setFontSize(6.2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 64, 175);
        doc.text('LABA KOTOR', c2X + 3, cardY + 5);
        doc.setTextColor(29, 78, 216);
        drawFittedMoney(formatUang(grossProfit), c2X + 3, cardY + 11.5);
        doc.setFontSize(6);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(`HPP: ${formatUang(totalHpp)}`, c2X + 3, cardY + 16.5);

        // Card 3: Biaya Operasional & Kulakan & Gaji
        const c3X = c2X + cardW + cardGap;
        doc.setFillColor(255, 241, 242);
        doc.setDrawColor(254, 205, 211);
        doc.roundedRect(c3X, cardY, cardW, cardH, 2, 2, 'FD');
        doc.setFontSize(6.2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(159, 18, 57);
        doc.text('BEBAN & GAJI', c3X + 3, cardY + 5);
        doc.setTextColor(190, 18, 60);
        drawFittedMoney(formatUang(totalExpenses + totalSalaryBudget), c3X + 3, cardY + 11.5);
        doc.setFontSize(6);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(`Kulakan ${formatUang(totalStockPurchaseCost)}`, c3X + 3, cardY + 16.5);

        // Card 4: Laba Bersih & Aset Stok
        const c4X = c3X + cardW + cardGap;
        const netBg = netProfit >= 0 ? [254, 243, 199] : [254, 226, 226];
        const netBorder = netProfit >= 0 ? [253, 230, 138] : [252, 165, 165];
        doc.setFillColor(...netBg);
        doc.setDrawColor(...netBorder);
        doc.roundedRect(c4X, cardY, cardW, cardH, 2, 2, 'FD');
        doc.setFontSize(6.2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(146, 64, 14);
        doc.text('LABA BERSIH', c4X + 3, cardY + 5);
        doc.setTextColor(netProfit >= 0 ? 180 : 185, netProfit >= 0 ? 83 : 28, netProfit >= 0 ? 9 : 28);
        drawFittedMoney(formatUang(netProfit), c4X + 3, cardY + 11.5);
        doc.setFontSize(6);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(`Aset: ${formatUang(totalInventoryAssetVal)}`, c4X + 3, cardY + 16.5);

        // Ringkasan Sekunder Bar (rapi & anti-overflow)
        const secY = cardY + cardH + 3;
        doc.setFontSize(6.4);
        doc.setFont('helvetica', 'bold');
        const nonSalesParts = [];
        if (totalWasteLoss > 0) nonSalesParts.push(`Waste: ${formatUang(totalWasteLoss)}`);
        if (totalJamuanHpp > 0) nonSalesParts.push(`Jamuan: ${formatUang(totalJamuanHpp)}`);
        if (totalPriveHpp > 0) nonSalesParts.push(`Prive: ${formatUang(totalPriveHpp)}`);
        const nonSalesSuffix = nonSalesParts.length > 0 ? `  |  ${nonSalesParts.join('  |  ')}` : `  |  Waste/Suguhan: Rp 0`;
        const secTextRaw = `QRIS: ${formatUang(totalQris)} (${qtyQris} Trx)  |  Gaji: ${formatUang(totalSalaryBudget)}  |  Kulakan: ${formatUang(totalStockPurchaseCost)}  |  Surplus Kas: ${formatUang(cashflowSurplus)}${nonSalesSuffix}`;
        const secLines = doc.splitTextToSize(secTextRaw, 174);
        const secH = Math.max(8.5, secLines.length * 4 + 4.5);
        doc.setFillColor(241, 245, 249);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(14, secY, 182, secH, 1.5, 1.5, 'FD');
        doc.setTextColor(30, 41, 59);
        doc.text(secLines, 17, secY + 5.2);

        // Bagian 1: Grafik D3.js
        const chartSecY = secY + secH + 5;
        doc.setFontSize(9.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text('1. VISUALISASI DATA PENJUALAN (D3.js Charts)', 14, chartSecY);

        const chartBoxY = chartSecY + 3;
        const chartBoxW = 89;
        const chartBoxH = 54;

        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(14, chartBoxY, chartBoxW, chartBoxH, 2, 2, 'FD');
        doc.setFillColor(248, 250, 252);
        doc.rect(14, chartBoxY, chartBoxW, 6.5, 'F');
        doc.setFontSize(7.2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 41, 59);
        doc.text('Grafik Batang & Tren Omzet Harian', 17, chartBoxY + 4.6);

        if (barChartImg && barChartImg.dataUrl) {
            doc.addImage(barChartImg.dataUrl, 'PNG', 16, chartBoxY + 7.5, chartBoxW - 4, chartBoxH - 9.5);
        } else {
            doc.setFontSize(8);
            doc.setTextColor(148, 163, 184);
            doc.text('Grafik batang tren harian', 14 + (chartBoxW / 2), chartBoxY + 29, { align: 'center' });
        }

        const pBoxX = 107;
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(pBoxX, chartBoxY, chartBoxW, chartBoxH, 2, 2, 'FD');
        doc.setFillColor(248, 250, 252);
        doc.rect(pBoxX, chartBoxY, chartBoxW, 6.5, 'F');
        doc.setFontSize(7.2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 41, 59);
        doc.text('Diagram Donut: Komposisi Kategori Menu', pBoxX + 3, chartBoxY + 4.6);

        if (pieChartImg && pieChartImg.dataUrl) {
            doc.addImage(pieChartImg.dataUrl, 'PNG', pBoxX + 2, chartBoxY + 7.5, chartBoxW - 4, chartBoxH - 9.5);
        } else {
            doc.setFontSize(8);
            doc.setTextColor(148, 163, 184);
            doc.text('Diagram komposisi produk', pBoxX + (chartBoxW / 2), chartBoxY + 29, { align: 'center' });
        }

        const catArray = Object.entries(kategoriData).map(([k, v]) => ({
            name: v.name || k,
            qty: v.qty || 0,
            omzet: v.omzet || 0,
            topProduct: v.topProduct
        })).sort((a, b) => b.qty - a.qty);

        let overallTopProduct = null;
        catArray.forEach(c => {
            if (c.topProduct && (!overallTopProduct || c.topProduct.qty > overallTopProduct.qty)) {
                overallTopProduct = { ...c.topProduct, cat: c.name };
            }
        });

        const topCat = catArray[0];
        const peakDay = [...chartData].sort((a, b) => b.omzet - a.omzet)[0];

        const insightY = chartBoxY + chartBoxH + 3.5;
        doc.setFillColor(254, 249, 195);
        doc.setDrawColor(253, 230, 138);
        doc.roundedRect(14, insightY, 182, 10, 2, 2, 'FD');
        doc.setFontSize(6.8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(146, 64, 14);
        const topProdText = overallTopProduct ? `${overallTopProduct.name} (${overallTopProduct.qty} Pcs)` : '-';
        const topCatText = topCat ? `${topCat.name} (${topCat.qty} Pcs / ${formatUang(topCat.omzet)})` : '-';
        const peakDayText = peakDay && peakDay.omzet > 0 ? `${peakDay.date} (${formatUang(peakDay.omzet)})` : '-';
        doc.text(`MENU JUARA: ${topProdText}   •   KATEGORI: ${topCatText}   •   PUNCAK: ${peakDayText}`, 17, insightY + 6.2);

        const drawSectionBanner = (titleText, r, g, b, yPos) => {
            doc.setFillColor(r, g, b);
            doc.roundedRect(14, yPos - 4.5, 182, 6.8, 1.5, 1.5, 'F');
            doc.setFontSize(8.5);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(255, 255, 255);
            doc.text(titleText, 17, yPos + 0.3);
        };

        // Tabel Performa Penjualan Harian
        let cursorY = insightY + 14.5;
        drawSectionBanner('2. TABEL PERFORMA PENJUALAN HARIAN', 30, 41, 59, cursorY);

        const dailyRows = chartData.map((d, index) => {
            const parts = String(d.date || '').split('-');
            const dateObj = parts.length === 3 ? new Date(`${parts[2]}-${parts[1]}-${parts[0]}`) : new Date(d.date);
            const dayName = isNaN(dateObj.getTime()) ? '-' : dateObj.toLocaleDateString('id-ID', { weekday: 'long' });
            const sharePct = grandTotalOmzet > 0 ? ((d.omzet / grandTotalOmzet) * 100).toFixed(1) + '%' : '0%';
            return [
                String(index + 1),
                d.date,
                dayName,
                `${d.trx} Trx`,
                formatUang(d.omzet),
                formatUang(d.hpp || 0),
                sharePct
            ];
        });

        runTable({
            startY: cursorY + 3.5,
            head: [['No', 'Tanggal', 'Hari', 'Trx', 'Omzet Harian', 'HPP Menu', 'Porsi (%)']],
            body: dailyRows.length > 0 ? dailyRows : [['-', 'Tidak ada data transaksi', '-', '-', '-', '-', '-']],
            foot: [['', 'TOTAL KESELURUHAN', '', `${totalTrx} Trx`, formatUang(grandTotalOmzet), formatUang(totalHpp), '100%']],
            theme: 'striped',
            headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.2 },
            bodyStyles: { fontSize: 7.2, textColor: [51, 65, 85] },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            footStyles: { fillColor: [219, 234, 254], textColor: [30, 58, 138], fontStyle: 'bold', fontSize: 7.4 },
            columnStyles: {
                0: { halign: 'center', cellWidth: 10 },
                1: { cellWidth: 26 },
                2: { cellWidth: 24 },
                3: { halign: 'center', cellWidth: 20 },
                4: { halign: 'right', cellWidth: 38 },
                5: { halign: 'right', cellWidth: 36 },
                6: { halign: 'right', cellWidth: 28 }
            },
            margin: { left: 14, right: 14 }
        });

        cursorY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 200) + 9;

        // Jika Global, tampilkan Komparasi Per-Outlet dengan baris TOTAL berwarna
        if (scope === 'global' && Array.isArray(branchBreakdown) && branchBreakdown.length > 0) {
            if (cursorY > 210) {
                doc.addPage();
                cursorY = 18;
            }
            drawSectionBanner('3. PERBANDINGAN OMZET & LABA PER OUTLET (PUSAT & CABANG)', 67, 56, 202, cursorY);

            if (branchChartImg && branchChartImg.dataUrl) {
                doc.addImage(branchChartImg.dataUrl, 'PNG', 14, cursorY + 3.5, 182, 42);
                cursorY += 48.5;
            } else {
                cursorY += 4;
            }

            const sumBrTrx = branchBreakdown.reduce((s, b) => s + Number(b.totalTrx || 0), 0);
            const sumBrOmzet = branchBreakdown.reduce((s, b) => s + Number(b.grandTotalOmzet || 0), 0);
            const sumBrHpp = branchBreakdown.reduce((s, b) => s + Number(b.totalHpp || 0), 0);
            const sumBrExp = branchBreakdown.reduce((s, b) => s + Number(b.totalExpenses || 0), 0);
            const sumBrSal = branchBreakdown.reduce((s, b) => s + Number(b.totalSalaryBudget || 0), 0);
            const sumBrNet = branchBreakdown.reduce((s, b) => s + Number(b.netProfit || 0), 0);

            const outletRows = branchBreakdown.map((b, idx) => [
                String(idx + 1),
                b.name || b.id,
                `${b.totalTrx || 0} Trx`,
                formatUang(b.grandTotalOmzet || 0),
                formatUang(b.totalHpp || 0),
                formatUang(b.totalExpenses || 0),
                formatUang(b.totalSalaryBudget || 0),
                formatUang(b.netProfit || 0)
            ]);

            runTable({
                startY: cursorY,
                head: [['No', 'Outlet', 'Trx', 'Omzet', 'HPP', 'Ops+Kulakan', 'Gaji', 'Laba Bersih']],
                body: outletRows,
                foot: [['', `TOTAL (${branchBreakdown.length} OUTLET)`, `${sumBrTrx} Trx`, formatUang(sumBrOmzet), formatUang(sumBrHpp), formatUang(sumBrExp), formatUang(sumBrSal), formatUang(sumBrNet)]],
                theme: 'striped',
                headStyles: { fillColor: [67, 56, 202], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7 },
                bodyStyles: { fontSize: 7, textColor: [51, 65, 85] },
                alternateRowStyles: { fillColor: [238, 242, 255] },
                footStyles: { fillColor: [224, 231, 255], textColor: [49, 46, 129], fontStyle: 'bold', fontSize: 7.2 },
                columnStyles: {
                    0: { halign: 'center', cellWidth: 9 },
                    2: { halign: 'center' },
                    3: { halign: 'right' },
                    4: { halign: 'right' },
                    5: { halign: 'right' },
                    6: { halign: 'right' },
                    7: { halign: 'right', fontStyle: 'bold' }
                },
                didParseCell: (data) => {
                    if (data.section === 'body' && data.column.index === 7) {
                        const br = branchBreakdown[data.row.index];
                        if (br) {
                            data.cell.styles.textColor = Number(br.netProfit || 0) >= 0 ? [21, 128, 61] : [190, 18, 60];
                        }
                    }
                },
                margin: { left: 14, right: 14 }
            });
            cursorY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : cursorY + 40) + 9;
        }

        // Analitik Profit & HPP per Menu dengan baris TOTAL berwarna
        if (Array.isArray(menuBreakdown) && menuBreakdown.length > 0) {
            if (cursorY > 220) {
                doc.addPage();
                cursorY = 18;
            }
            drawSectionBanner('4. DETAIL PENDAPATAN, HPP MODAL & LABA PER MENU', 13, 148, 136, cursorY);

            const totalMenuQty = menuBreakdown.reduce((s, m) => s + Number(m.qty || 0), 0);
            const totalMenuRev = menuBreakdown.reduce((s, m) => s + Number(m.revenue || 0), 0);
            const totalMenuHpp = menuBreakdown.reduce((s, m) => s + Number(m.hpp || 0), 0);
            const totalMenuProfit = menuBreakdown.reduce((s, m) => s + Number(m.profit || 0), 0);
            const totalMenuMargin = totalMenuRev > 0 ? Math.round((totalMenuProfit / totalMenuRev) * 100) : 0;

            const renderedMenus = menuBreakdown.slice(0, 100);
            const menuRows = renderedMenus.map((m, idx) => [
                String(idx + 1),
                m.name || 'Menu',
                m.category || '-',
                `${m.qty || 0} Pcs`,
                formatUang(m.revenue || 0),
                formatUang(m.hpp || 0),
                formatUang(m.profit || 0),
                `${Math.round(m.marginPct || 0)}%`
            ]);

            runTable({
                startY: cursorY + 3.5,
                head: [['No', 'Nama Menu', 'Kategori', 'Terjual', 'Omzet', 'Modal HPP', 'Laba', 'Margin']],
                body: menuRows,
                foot: [['', `TOTAL SEMUA MENU (${menuBreakdown.length})`, '', `${totalMenuQty} Pcs`, formatUang(totalMenuRev), formatUang(totalMenuHpp), formatUang(totalMenuProfit), `${totalMenuMargin}%`]],
                theme: 'striped',
                headStyles: { fillColor: [15, 118, 110], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7 },
                bodyStyles: { fontSize: 7, textColor: [51, 65, 85] },
                alternateRowStyles: { fillColor: [240, 253, 250] },
                footStyles: { fillColor: [204, 251, 241], textColor: [17, 94, 89], fontStyle: 'bold', fontSize: 7.2 },
                columnStyles: {
                    0: { halign: 'center', cellWidth: 9 },
                    3: { halign: 'center' },
                    4: { halign: 'right' },
                    5: { halign: 'right' },
                    6: { halign: 'right', fontStyle: 'bold' },
                    7: { halign: 'right', fontStyle: 'bold' }
                },
                didParseCell: (data) => {
                    if (data.section === 'body' && (data.column.index === 6 || data.column.index === 7)) {
                        const rowMenu = renderedMenus[data.row.index];
                        if (rowMenu) {
                            data.cell.styles.textColor = Number(rowMenu.profit || 0) >= 0 ? [21, 128, 61] : [190, 18, 60];
                        }
                    }
                },
                margin: { left: 14, right: 14 }
            });
            cursorY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : cursorY + 40) + 9;
        }

        // Komposisi Kategori dengan banner & baris TOTAL berwarna
        if (cursorY > 225) {
            doc.addPage();
            cursorY = 18;
        }
        drawSectionBanner('5. KOMPOSISI PENJUALAN BERDASARKAN KATEGORI MENU', 180, 83, 9, cursorY);

        const totalQtySold = catArray.reduce((sum, c) => sum + Number(c.qty || 0), 0);
        const totalCatOmzet = catArray.reduce((sum, c) => sum + Number(c.omzet || 0), 0);
        const catRows = catArray.map((c, idx) => {
            const topProdStr = c.topProduct && c.topProduct.name && c.topProduct.name !== '-'
                ? `${c.topProduct.name} (${c.topProduct.qty} Pcs)`
                : '-';
            const catPct = totalQtySold > 0 ? ((c.qty / totalQtySold) * 100).toFixed(1) + '%' : '0%';
            return [
                String(idx + 1),
                c.name,
                `${c.qty} Pcs`,
                topProdStr,
                formatUang(c.omzet),
                catPct
            ];
        });

        runTable({
            startY: cursorY + 3.5,
            head: [['No', 'Kategori Menu', 'Terjual', 'Menu Terlaris', 'Omzet Kategori', 'Porsi (%)']],
            body: catRows.length > 0 ? catRows : [['-', 'Belum ada rincian produk', '-', '-', '-', '-']],
            foot: [['', 'TOTAL SELURUH KATEGORI', `${totalQtySold} Pcs`, '', formatUang(totalCatOmzet || grandTotalOmzet), '100%']],
            theme: 'striped',
            headStyles: { fillColor: [180, 83, 9], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.2 },
            bodyStyles: { fontSize: 7.2, textColor: [51, 65, 85] },
            alternateRowStyles: { fillColor: [255, 251, 235] },
            footStyles: { fillColor: [254, 243, 199], textColor: [146, 64, 14], fontStyle: 'bold', fontSize: 7.4 },
            columnStyles: {
                0: { halign: 'center', cellWidth: 10 },
                2: { halign: 'center' },
                4: { halign: 'right' },
                5: { halign: 'right' }
            },
            margin: { left: 14, right: 14 }
        });

        // Footer di setiap halaman
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setDrawColor(226, 232, 240);
            doc.line(14, 286, 196, 286);
            doc.setFontSize(7);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(148, 163, 184);
            doc.text(`Dokumen resmi Mainstay Drink POS (${scopeLabel}) • D3.js Charts & jsPDF Engine`, 14, 291);
            doc.text(`Halaman ${i} dari ${pageCount}`, 196, 291, { align: 'right' });
        }

        const cleanStart = startDate.replace(/[^a-zA-Z0-9]/g, '-');
        const cleanEnd = endDate.replace(/[^a-zA-Z0-9]/g, '-');
        const cleanScope = String(scope || 'pusat').replace(/[^a-zA-Z0-9_-]/g, '-');
        const fileName = options?.targetMode === 'harian'
            ? `${filePrefix}_${cleanScope}_${cleanStart}.pdf`
            : (options?.targetMode === 'bulanan'
                ? `${filePrefix}_${cleanScope}_${cleanStart.slice(0, 7)}.pdf`
                : `${filePrefix}_${cleanScope}_${cleanStart}_sd_${cleanEnd}.pdf`);

        if (window._laporanPdfEmailRequest) {
            const req = window._laporanPdfEmailRequest;
            window._laporanPdfEmailRequest = null;
            const blob = doc.output('blob');
            doc.save(fileName);

            const s = window.storeSettings || JSON.parse(localStorage.getItem('mainstay_store_settings') || '{}');
            const emailOwner = (req.email || s.owner_email || '').trim();
            const storeTitle = s.store_title || 'Mainstay Drink';
            const subject = `[${storeTitle}] Laporan Keuangan (${scopeLabel}: ${startDate} s/d ${endDate})`;
            const bodyText =
                `Halo Owner ${storeTitle},\n\n` +
                `Berikut ringkasan laporan keuangan (${scopeLabel}) periode ${startDate} s/d ${endDate}:\n` +
                `- Omzet Kotor: ${formatUang(grandTotalOmzet)} (${totalTrx} Trx)\n` +
                `- HPP Modal Menu: ${formatUang(totalHpp)} | Laba Kotor: ${formatUang(grossProfit)}\n` +
                `- Pengeluaran & Kulakan Stok: ${formatUang(totalExpenses)} (Kulakan: ${formatUang(totalStockPurchaseCost)})\n` +
                `- Estimasi Gaji Staff: ${formatUang(totalSalaryBudget)}\n` +
                `- Estimasi Laba Bersih: ${formatUang(netProfit)}\n` +
                `- Nilai Aset Stok Saat Ini: ${formatUang(totalInventoryAssetVal)}\n\n` +
                `File PDF resmi (${fileName}) telah diunduh otomatis ke perangkat Anda.\n\nDikirim dari Mainstay POS.`;

            if (emailOwner && window.googleDriveAuth?.isConnected?.()) {
                await window.ensureGoogleWorkspaceSuite().catch(() => {});
            }
            if (emailOwner && window.googleDriveAuth?.isConnected?.() && typeof window.mainstayGmail?.sendEmailWithConfirmation === 'function') {
                window.mainstayGmail.sendEmailWithConfirmation({
                    to: emailOwner,
                    subject,
                    bodyText,
                    attachmentBlob: blob,
                    attachmentName: fileName,
                    attachmentMime: 'application/pdf'
                });
                return;
            }

            const pdfFile = new File([blob], fileName, { type: 'application/pdf' });
            if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [pdfFile] }))) {
                try {
                    await navigator.share({ title: subject, text: bodyText, files: [pdfFile] });
                    return;
                } catch (shareErr) {
                    if (shareErr?.name === 'AbortError') return;
                }
            }

            if (emailOwner) {
                const mailtoUrl = `mailto:${encodeURIComponent(emailOwner)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
                window.location.href = mailtoUrl;
                if (typeof window.tampilkanNotifikasi === 'function') {
                    window.tampilkanNotifikasi(`File PDF "${fileName}" diunduh! Membuka Email ke ${emailOwner}.`, 'success');
                }
            } else if (typeof window.tampilkanNotifikasi === 'function') {
                window.tampilkanNotifikasi(`File PDF "${fileName}" telah diunduh.`, 'success');
            }
            return;
        }

        if (isDriveUpdate && !window._laporanPdfEmailRequest) {
            try {
                if (!window.mainstayDriveBackup || typeof window.mainstayDriveBackup.uploadOrUpdateFile !== 'function') {
                    throw new Error('Modul Google Drive belum siap.');
                }
                const blob = doc.output('blob');
                const driveRes = await window.mainstayDriveBackup.uploadOrUpdateFile(
                    fileName,
                    blob,
                    'application/pdf',
                    { updateExisting: true, interactive: true }
                );
                const msg = driveRes?.updated
                    ? `PDF "${fileName}" berhasil diperbarui di Google Drive!`
                    : `PDF "${fileName}" berhasil disimpan ke Google Drive!`;
                if (typeof window.tampilkanNotifikasi === 'function') {
                    window.tampilkanNotifikasi(msg, 'success', 4200);
                }
                return;
            } catch (driveErr) {
                console.warn('Upload PDF ke Google Drive gagal, fallback unduh lokal:', driveErr);
                doc.save(fileName);
                const fallbackMsg = driveErr?.isQuotaExceeded
                    ? `Kuota Google Drive penuh — PDF "${fileName}" otomatis diunduh ke perangkat. Kosongkan file/Sampah di Drive untuk simpan ke cloud.`
                    : `Gagal upload ke Google Drive (${driveErr?.message || driveErr}). PDF "${fileName}" otomatis diunduh ke perangkat.`;
                if (typeof window.tampilkanNotifikasi === 'function') {
                    window.tampilkanNotifikasi(fallbackMsg, 'warning', 6000);
                }
                return;
            }
        }

        doc.save(fileName);
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi(`Laporan PDF (${modeLabel || 'Periode'}) berhasil diunduh!`, 'success', 2600);
        }
    } catch (err) {
        console.error("Gagal membuat PDF laporan:", err);
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi("Kendala membuat PDF: " + (err.message || err), 'error');
        }
    } finally {
        window._laporanPdfEmailRequest = null;
        pdfButtons.forEach(btn => {
            btn.disabled = false;
            if (btn.dataset.originalHtml) {
                btn.innerHTML = btn.dataset.originalHtml;
            }
        });
    }
};

window.downloadLaporanPDFMode = async (mode = 'harian', opts = {}) => {
    const cleanMode = mode === 'bulanan' ? 'bulanan' : 'harian';
    const filterPreset = cleanMode === 'bulanan' ? 'bulan-ini' : 'hari-ini';
    const now = new Date();
    const todayIso = formatLocalIsoDate(now);
    const expectedStart = cleanMode === 'bulanan'
        ? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
        : todayIso;

    if (!document.getElementById('filter-start') && typeof window.renderPanelLaporan === 'function') {
        window.renderPanelLaporan();
        await new Promise(r => requestAnimationFrame(() => setTimeout(r, 40)));
    }

    const curState = window._currentLaporanState;
    const curScope = window.IS_BRANCH_OUTLET ? (window.ACTIVE_BRANCH_ID || 'pusat') : (window._laporanScope || 'global');
    const alreadyMatched = curState && curState.startDate === expectedStart && curState.endDate === todayIso && curState.scope === curScope;

    if (!alreadyMatched) {
        if (typeof window.setFilterCepat === 'function') {
            window.setFilterCepat(filterPreset);
            await new Promise(r => setTimeout(r, 120));
        } else if (typeof window.tarikLaporanKeuangan === 'function') {
            await window.tarikLaporanKeuangan();
        }
    }

    await window.downloadLaporanPDF({
        modeLabel: cleanMode === 'bulanan' ? 'BULANAN' : 'HARIAN',
        filePrefix: cleanMode === 'bulanan' ? 'Laporan_Bulanan' : 'Laporan_Harian',
        targetMode: cleanMode,
        destination: opts?.destination || window._laporanExportTarget || 'download'
    });
};

window.cetakRingkasLaporanHarian = async () => {
    const btn = document.getElementById('btn-cetak-ringkas-harian');
    const origHtml = btn ? btn.innerHTML : '';
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin text-amber-400"></i> <span>Menyiapkan...</span>`;
    }

    try {
        const now = new Date();
        const todayIso = formatLocalIsoDate(now);
        const todayLabel = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;
        const printTimeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
        const operatorName = String(localStorage.getItem('mainstay_staff_name') || 'Owner').replace(/\s*\(\s*master\s*\)/i, '').trim() || 'Owner';
        const activeScope = window.IS_BRANCH_OUTLET ? (window.ACTIVE_BRANCH_ID || 'pusat') : (window._laporanScope || 'global');

        const { scope, scopeLabel, bundles } = await window.fetchFinancialBundleForScope(activeScope);

        let omzet = 0;
        let totalTrx = 0;
        let cashAmount = 0;
        let cashTrx = 0;
        let qrisAmount = 0;
        let qrisTrx = 0;
        let ojolGross = 0;
        let ojolTrx = 0;
        let totalHpp = 0;
        let kulakanTunai = 0;
        let kulakanNonTunai = 0;
        let opsTunai = 0;
        let opsNonTunai = 0;
        let kasMasukTunai = 0;
        let refundCash = 0;
        let refundNonTunai = 0;
        let refundCount = 0;
        const menuMap = {};
        const seenOrderIds = new Set();
        const seenRefundIds = new Set();

        bundles.forEach(bundle => {
            const menusMap = bundle.menus || {};
            const menusList = Array.isArray(menusMap) ? menusMap : Object.values(menusMap);

            Object.entries(bundle.orders || {}).forEach(([ok, order]) => {
                if (!order || typeof order !== 'object') return;
                const uid = String(order.orderId || order.id || order.firebaseKey || ok || '').trim();
                if (uid && seenOrderIds.has(`${bundle.id}__${uid}`)) return;
                if (uid) seenOrderIds.add(`${bundle.id}__${uid}`);

                const dt = (typeof window.getOrderFinancialDateObj === 'function' ? window.getOrderFinancialDateObj(order) : parseOrderDateToObj(order));
                if (!dt) return;
                const oIso = formatLocalIsoDate(dt);
                const statusRaw = String(order.status || '').toLowerCase().trim();
                const isPreRaw = typeof window.isPreOrderObject === 'function' ? window.isPreOrderObject(order) : Boolean(order.isPreOrder || statusRaw === 'preorder');
                const isCancelled = statusRaw === 'batal' || statusRaw === 'dibatalkan' || statusRaw === 'cancelled' || order.isRefunded === true || order.isPreOrderCancelled === true;

                if (isCancelled) {
                    if (isPreRaw || order.isRefunded === true || Number(order.refundAmount || 0) > 0) {
                        const refTs = Number(order.refundTimestamp || order.cancelledAt || 0);
                        const refDt = refTs > 0 && !isNaN(refTs) ? new Date(refTs) : dt;
                        const refIso = String(order.refundDate || order.cancelledDate || formatLocalIsoDate(refDt));
                        if (refIso === todayIso) {
                            const rk = `${bundle.id}__${uid || ok}`;
                            if (!seenRefundIds.has(rk)) {
                                seenRefundIds.add(rk);
                                refundCount += 1;
                                const refAmt = Number(order.refundAmount !== undefined ? order.refundAmount : (order.totalAmount || order.total || 0)) || 0;
                                const isNon = order.refundMethod === 'non_tunai' || String(order.refundChannel || '').toLowerCase().includes('non');
                                if (isNon) refundNonTunai += refAmt;
                                else refundCash += refAmt;
                            }
                        }
                    }
                    return;
                }

                if (oIso !== todayIso) return;

                const isCompleted = isPreRaw
                    ? (typeof window.isPreOrderPaidUpfront === 'function' ? window.isPreOrderPaidUpfront(order) : true)
                    : ((typeof window.isSelesaiStatus === 'function' && window.isSelesaiStatus(statusRaw)) ||
                        statusRaw === 'selesai' || statusRaw === 'completed' || statusRaw === 'lunas' || statusRaw === 'dapur' ||
                        order.isLunas === true || order.paid === true || Boolean(order.paymentMethod));
                if (!isCompleted) return;

                const amt = Number(order.totalAmount || order.total || 0);
                omzet += amt;
                totalTrx += 1;

                const payMethod = String((order.preOrderSubPay || '') + ' ' + (order.paymentMethod || order.payMethod || order.metode_bayar || order.metode || 'Cash')).toLowerCase();
                const codeUp = String(order.orderId || order.id || order.nomor_antrean || '').toUpperCase();
                const tipeLow = String(order.tipePesanan || order.channel || '').toLowerCase();
                const isOjol = codeUp.startsWith('GRB') || codeUp.startsWith('GFD') || codeUp.startsWith('SHP') || tipeLow.includes('grab') || tipeLow.includes('gofood') || tipeLow.includes('shopee') || payMethod.includes('ojol') || payMethod.includes('grab') || payMethod.includes('go') || payMethod.includes('shopee');
                const isQris = payMethod.includes('qris') || payMethod.includes('transfer') || payMethod.includes('non') || isOjol;

                if (isOjol) {
                    ojolGross += amt;
                    ojolTrx += 1;
                    qrisAmount += amt;
                    qrisTrx += 1;
                } else if (isQris) {
                    qrisAmount += amt;
                    qrisTrx += 1;
                } else {
                    cashAmount += amt;
                    cashTrx += 1;
                }

                if (Array.isArray(order.items)) {
                    order.items.forEach(item => {
                        const rawName = item.name || item.nama || item.title || 'Menu';
                        const itemName = String(rawName).trim();
                        const itemQty = Math.max(Number(item.qty || item.jumlah || 1), 1);
                        const itemPrice = Number(item.price || item.harga || 0);
                        const itemTotal = Number(item.total || (itemPrice * itemQty) || 0);

                        let baseKey = item.key || item.id;
                        if (baseKey && typeof baseKey === 'string' && baseKey.includes('_')) baseKey = baseKey.split('_')[0];
                        let menuObj = null;
                        if (!Array.isArray(menusMap) && baseKey && menusMap[baseKey]) menuObj = menusMap[baseKey];
                        else if (baseKey) menuObj = menusList.find((m, i) => m && (m.key == baseKey || i == baseKey));
                        if (!menuObj) menuObj = menusList.find(m => m && ((m.nama && m.nama.trim().toLowerCase() === itemName.toLowerCase()) || (m.name && m.name.trim().toLowerCase() === itemName.toLowerCase())));

                        const unitHpp = Number(item.hpp || item.modal || (menuObj && (menuObj.hpp || menuObj.modal)) || 0);
                        totalHpp += unitHpp > 0 ? (unitHpp * itemQty) : 0;

                        const mKey = itemName.toLowerCase();
                        if (!menuMap[mKey]) menuMap[mKey] = { name: itemName, qty: 0, rev: 0 };
                        menuMap[mKey].qty += itemQty;
                        menuMap[mKey].rev += itemTotal;
                    });
                }
            });

            const seenPurchaseIds = new Set();
            Object.entries(bundle.stockPurchases || {}).forEach(([pk, p]) => {
                if (!p || typeof p !== 'object') return;
                const dt = parseOrderDateToObj(p);
                if (!dt || formatLocalIsoDate(dt) !== todayIso) return;
                const cost = Number(p.totalCost) > 0 ? Number(p.totalCost) : Math.round((Number(p.qty) || 0) * (Number(p.unitCost) || 0));
                if (cost <= 0) return;
                seenPurchaseIds.add(pk);
                if (p.paymentChannel === 'non_tunai') kulakanNonTunai += cost;
                else kulakanTunai += cost;
            });

            Object.entries(bundle.cashflow || {}).forEach(([ck, m]) => {
                if (!m || typeof m !== 'object') return;
                const dt = parseOrderDateToObj(m);
                if (!dt || formatLocalIsoDate(dt) !== todayIso) return;
                const nom = Number(m.nominal || m.amount || 0);
                if (nom <= 0) return;
                const tipe = String(m.tipe || m.type || '').toLowerCase();
                if (tipe === 'masuk' || tipe === 'in') {
                    if (m.paymentChannel !== 'non_tunai') kasMasukTunai += nom;
                    return;
                }
                if (tipe !== 'keluar' && tipe !== 'out' && tipe !== 'expense') return;
                const isKulakanTag = m.isKulakanStok === true || String(m.id || ck).startsWith('cf_kul_') || (m.purchaseId && seenPurchaseIds.has(m.purchaseId));
                if (isKulakanTag || m.isRefundPreOrder === true || m.kategori === 'Refund Pre-Order') return;
                if (m.paymentChannel === 'non_tunai') opsNonTunai += nom;
                else opsTunai += nom;
            });
        });

        const totalKulakan = kulakanTunai + kulakanNonTunai;
        const totalOps = opsTunai + opsNonTunai;
        const labaKotor = omzet - totalHpp;
        const labaBersihEst = labaKotor - totalOps;
        const saldoKasTunai = cashAmount + kasMasukTunai - kulakanTunai - opsTunai - refundCash;

        let targetHarian = 0;
        if (scope === 'global') {
            const branchesObj = window.globalBranches || {};
            const pusatTarget = Number(window.pusatStoreSettings?.target_omzet_harian || window.computeKasirSafeBranchTarget?.('pusat')?.targetHarian || 0);
            targetHarian = pusatTarget + Object.keys(branchesObj).reduce((sum, bid) => {
                const b = branchesObj[bid] || {};
                const bt = Number(b.targetOmzetHarian ?? b.target_omzet_harian ?? window.computeKasirSafeBranchTarget?.(bid)?.targetHarian ?? 0);
                return sum + bt;
            }, 0);
        } else {
            const b = (window.globalBranches || {})[scope] || {};
            targetHarian = Number(
                b.targetOmzetHarian ??
                b.target_omzet_harian ??
                window._branchMetricsCache?.[scope]?.targetOmzet ??
                window.storeSettings?.target_omzet_harian ??
                window.computeKasirSafeBranchTarget?.(scope)?.targetHarian ??
                0
            );
        }
        const targetPct = targetHarian > 0 ? Math.round((omzet / targetHarian) * 100) : 0;

        const topMenus = Object.values(menuMap).sort((a, b) => b.qty - a.qty || b.rev - a.rev).slice(0, 5);
        const s = window.storeSettings || {};
        const storeTitle = s.store_title || 'MAINSTAY DRINK';
        const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

        const compactHtml = `
            <div class="cetak-khusus-thermal" style="font-family:monospace,'Courier New',Courier;color:#000;background:#fff;">
                <div class="center">
                    <div class="title">${esc(storeTitle)}</div>
                    <div class="subtitle">RINGKASAN LAPORAN HARIAN</div>
                    <div class="subtitle">${esc(scopeLabel)}</div>
                </div>
                <div class="divider"></div>
                <div class="row"><span>Tanggal</span><span class="bold">${todayLabel}</span></div>
                <div class="row"><span>Jam Cetak</span><span>${printTimeStr}</span></div>
                <div class="row"><span>Operator</span><span>${esc(operatorName)}</span></div>
                <div class="divider"></div>
                <div class="row bold"><span>OMZET HARIAN (${totalTrx} Trx)</span><span>${formatUang(omzet)}</span></div>
                <div class="row"><span>&nbsp;Tunai (${cashTrx} Trx)</span><span>${formatUang(cashAmount)}</span></div>
                <div class="row"><span>&nbsp;QRIS/Non-Tunai (${qrisTrx - ojolTrx} Trx)</span><span>${formatUang(qrisAmount - ojolGross)}</span></div>
                ${ojolTrx > 0 ? `<div class="row"><span>&nbsp;Ojol Gross (${ojolTrx} Trx)</span><span>${formatUang(ojolGross)}</span></div>` : ''}
                ${targetHarian > 0 ? `
                <div class="divider"></div>
                <div class="row"><span>Target Harian</span><span>${formatUang(targetHarian)}</span></div>
                <div class="row bold"><span>Pencapaian Target</span><span>${targetPct}%</span></div>
                ` : ''}
                <div class="divider"></div>
                <div class="row"><span>HPP Modal Menu</span><span>${formatUang(totalHpp)}</span></div>
                <div class="row bold"><span>Laba Kotor Menu</span><span>${formatUang(labaKotor)}</span></div>
                <div class="row"><span>Kulakan Stok</span><span>-${formatUang(totalKulakan)}</span></div>
                <div class="row"><span>Beban Ops Harian</span><span>-${formatUang(totalOps)}</span></div>
                ${refundCount > 0 ? `<div class="row"><span>Refund PO (${refundCount})</span><span>-${formatUang(refundCash + refundNonTunai)}</span></div>` : ''}
                <div class="row bold"><span>Est. Laba Bersih</span><span>${formatUang(labaBersihEst)}</span></div>
                <div class="row bold"><span>Kas Tunai Fisik</span><span>${formatUang(saldoKasTunai)}</span></div>
                ${topMenus.length > 0 ? `
                <div class="divider"></div>
                <div class="bold" style="margin-bottom:2px;">TOP MENU HARI INI:</div>
                ${topMenus.map((m, idx) => `<div class="row"><span>${idx + 1}. ${esc(m.name.slice(0, 18))} x${m.qty}</span><span>${formatUang(m.rev)}</span></div>`).join('')}
                ` : ''}
                <div class="divider"></div>
                <div class="center subtitle" style="margin-top:4px;">Dicetak Langsung • Mainstay POS</div>
            </div>
        `;

        // Jika Bluetooth printer thermal sudah terhubung, cetak langsung via Bluetooth tanpa modal
        if (window.btThermalPrinter && typeof window.btThermalPrinter.isConnected === 'function' && window.btThermalPrinter.isConnected()) {
            const activeWidth = window._thermalPaperWidth || '58mm';
            const printedBt = await window.btThermalPrinter.printHtml(compactHtml, activeWidth);
            if (printedBt) {
                if (typeof window.tampilkanNotifikasi === 'function') {
                    window.tampilkanNotifikasi(`Laporan harian ringkas langsung dicetak via Bluetooth (${activeWidth})!`, 'success');
                }
                return;
            }
        }

        // Cetak langsung ke dialog Print sistem tanpa membuka pratinjau struk manual
        if (typeof window.cleanupTemporaryPrintNodes === 'function') {
            window.cleanupTemporaryPrintNodes();
        }

        const activeWidth = window._thermalPaperWidth || '58mm';
        let styleTag = document.getElementById('dynamic-thermal-page-style');
        if (!styleTag) {
            styleTag = document.createElement('style');
            styleTag.id = 'dynamic-thermal-page-style';
            document.head.appendChild(styleTag);
        }
        const tm = typeof window.getThermalReceiptMargins === 'function'
            ? window.getThermalReceiptMargins()
            : { top: 2, right: 2, bottom: 4, left: 2 };
        if (typeof window.applyThermalMarginsToCssVars === 'function') {
            window.applyThermalMarginsToCssVars();
        }
        styleTag.textContent = `@media print { @page { size: ${activeWidth} auto; margin: 0mm; } }`;

        document.body.classList.remove('is-printing-a4');
        document.body.classList.toggle('thermal-width-80', activeWidth === '80mm');
        document.body.classList.add('is-printing-thermal');

        const area = document.getElementById('thermal-print-area');
        if (area) {
            area.innerHTML = compactHtml;
            area.style.padding = `${tm.top}mm ${tm.right}mm ${tm.bottom}mm ${tm.left}mm`;
            area.style.boxSizing = 'border-box';
            area.querySelectorAll('.cetak-khusus-thermal').forEach(el => {
                el.style.width = '100%';
                el.style.maxWidth = activeWidth;
                el.style.fontSize = activeWidth === '80mm' ? '12px' : '11px';
            });
            void area.offsetHeight;
        }

        window._isPrintingNow = true;
        window._lastFocusSyncAt = Date.now();
        const prevDocTitle = document.title;
        document.title = `Ringkasan_Harian_${todayLabel}`;

        let isCleaned = false;
        const onPointerReturn = () => { setTimeout(cleanupDirect, 400); };
        const cleanupDirect = () => {
            if (isCleaned) return;
            isCleaned = true;
            window.removeEventListener('afterprint', cleanupDirect);
            document.removeEventListener('touchstart', onPointerReturn);
            document.removeEventListener('pointerdown', onPointerReturn);
            document.body.classList.remove('is-printing-thermal', 'is-printing-a4', 'thermal-width-80');
            if (area) area.innerHTML = '';
            const dynStyle = document.getElementById('dynamic-thermal-page-style');
            if (dynStyle && dynStyle.parentNode) dynStyle.parentNode.removeChild(dynStyle);
            document.title = prevDocTitle;
            if (window._activePrintCleanupTimer) {
                clearTimeout(window._activePrintCleanupTimer);
                window._activePrintCleanupTimer = null;
            }
            window._activePrintCleanupFn = null;
            setTimeout(() => {
                window._isPrintingNow = false;
                window._lastFocusSyncAt = Date.now();
            }, 900);
        };

        window._activePrintCleanupFn = cleanupDirect;
        window.addEventListener('afterprint', cleanupDirect);
        setTimeout(() => {
            if (!isCleaned) {
                document.addEventListener('touchstart', onPointerReturn, { once: true, passive: true });
                document.addEventListener('pointerdown', onPointerReturn, { once: true, passive: true });
            }
        }, 700);
        window._activePrintCleanupTimer = setTimeout(cleanupDirect, 45000);

        requestAnimationFrame(() => {
            setTimeout(() => {
                try {
                    window.print();
                } catch (printErr) {
                    cleanupDirect();
                    if (typeof window.tampilkanNotifikasi === 'function') {
                        window.tampilkanNotifikasi('Gagal memulai cetak langsung: ' + (printErr?.message || printErr), 'error');
                    }
                }
            }, 60);
        });
    } catch (err) {
        console.error('Cetak ringkas harian gagal:', err);
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi('Gagal menyiapkan cetak ringkas harian.', 'error');
        }
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = origHtml;
        }
    }
};

window.kirimLaporanPDFKeEmail = async (mode = 'current') => {
    const s = window.storeSettings || JSON.parse(localStorage.getItem('mainstay_store_settings') || '{}');
    let emailTujuan = (document.getElementById('fset-owner-email')?.value || s.owner_email || '').trim();
    if (!emailTujuan) {
        const inputPrompt = await dialogService.prompt({
            title: 'Email Tujuan Laporan PDF',
            message: 'Masukkan alamat email Owner tujuan laporan PDF.',
            placeholder: 'owner@toko.com',
            inputType: 'email',
            confirmText: 'Kirim Laporan',
            cancelText: 'Batal'
        });
        if (!inputPrompt || !inputPrompt.trim()) return;
        emailTujuan = inputPrompt.trim();
    }

    if ((mode === 'hari-ini' || mode === 'bulan-ini') && typeof window.setFilterCepat === 'function') {
        if (!document.getElementById('filter-start') && typeof window.renderPanelLaporan === 'function') {
            window.renderPanelLaporan();
            await new Promise(r => setTimeout(r, 150));
        }
        window.setFilterCepat(mode);
        await new Promise(r => setTimeout(r, 400));
    }

    window._laporanPdfEmailRequest = { mode, email: emailTujuan };
    await window.downloadLaporanPDF();
};

