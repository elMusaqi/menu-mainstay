// ============================================================================
// MAINSTAY DRINK POS — PRO FEATURES MODULE
// 1. Hold / Park Bill (Simpan Pesanan Sementara di Kasir)
// 2. Split Payment Helper (Bayar Kombinasi 2 Metode)
// 3. Cetak Label Stiker Cup (Thermal Sticker 50x30 / 40x30 / 58mm)
// 4. Rekap Gaji, Lembur & Potongan Otomatis (HRD / Log Absensi)
// 5. Multi-Cabang: Perbandingan Profit, Transfer Stok & Markup Ojol
// ============================================================================

const HELD_BILLS_KEY = 'mainstay_pos_held_bills_v1';
const PAYROLL_CONFIG_KEY = 'mainstay_payroll_config_v1';
const BRANCH_TRANSFERS_KEY = 'mainstay_branch_transfers_v1';
const OJOL_CONFIG_KEY = 'mainstay_ojol_channel_config_v1';

const esc = (v) => String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const rp = (n) => 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');

const notify = (msg, type = 'info') => {
    if (typeof window.tampilkanNotifikasi === 'function') {
        window.tampilkanNotifikasi(msg, type);
    } else if (typeof window.showNotification === 'function') {
        window.showNotification(msg, type);
    }
};

const safeJsonParse = (raw, fallback) => {
    try {
        const parsed = JSON.parse(raw);
        return parsed ?? fallback;
    } catch (_) {
        return fallback;
    }
};

function printHtmlViaIframe(htmlDoc) {
    let iframe = document.getElementById('pos-pro-print-iframe');
    if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.id = 'pos-pro-print-iframe';
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        iframe.style.opacity = '0';
        iframe.style.pointerEvents = 'none';
        document.body.appendChild(iframe);
    }
    const doc = iframe.contentWindow?.document;
    if (!doc) {
        notify('Browser tidak mendukung pratinjau cetak internal.', 'warning');
        return;
    }
    doc.open();
    doc.write(htmlDoc);
    doc.close();
    setTimeout(() => {
        try {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
        } catch (err) {
            notify('Gagal membuka dialog cetak: ' + (err?.message || err), 'error');
        }
    }, 140);
}

function getModalRoot(id) {
    let el = document.getElementById(id);
    if (!el) {
        el = document.createElement('div');
        el.id = id;
        el.className = 'hidden fixed inset-0 z-[5200] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
        el.addEventListener('click', (e) => {
            if (e.target === el) {
                el.classList.add('hidden');
                el.classList.remove('flex');
            }
        });
        document.body.appendChild(el);
    }
    return el;
}

function openOverlay(id, html) {
    const el = getModalRoot(id);
    el.innerHTML = html;
    el.classList.remove('hidden');
    el.classList.add('flex');
    return el;
}

function closeOverlay(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    el.classList.remove('flex');
}

// ============================================================================
// 1. HOLD / PARK BILL (SIMPAN PESANAN SEMENTARA DI KASIR)
// ============================================================================
function readHeldBills() {
    const arr = safeJsonParse(localStorage.getItem(HELD_BILLS_KEY) || '[]', []);
    return Array.isArray(arr) ? arr : [];
}

function writeHeldBills(arr) {
    try {
        localStorage.setItem(HELD_BILLS_KEY, JSON.stringify(arr.slice(0, 30)));
    } catch (_) {}
    syncHeldBillsBadge();
}

function syncHeldBillsBadge() {
    const count = readHeldBills().length;
    const badge = document.getElementById('pos-held-badge');
    if (badge) {
        badge.textContent = String(count);
        badge.classList.toggle('hidden', count <= 0);
        badge.classList.toggle('inline-flex', count > 0);
    }
}

function holdCurrentBill() {
    const cart = typeof window.getPosKeranjangRef === 'function' ? window.getPosKeranjangRef() : [];
    if (!Array.isArray(cart) || cart.length === 0) {
        notify('Keranjang kosong — belum ada pesanan untuk ditahan.', 'warning');
        return;
    }
    const nama = String(document.getElementById('pos-nama')?.value || '').trim();
    const wa = String(document.getElementById('pos-wa')?.value || '').trim();
    const meja = String(document.getElementById('pos-meja-input')?.value || window.posActiveTable || '').trim().toUpperCase();
    const tipe = String(document.getElementById('pos-tipe-pesanan')?.value || 'biasa');
    const catatan = String(document.getElementById('pos-catatan-pesanan')?.value || '').trim();
    const total = Number(window.posTotalTagihan || 0) || cart.reduce((acc, it) => acc + (Number(it.harga || it.price || 0) * Number(it.qty || 1)), 0);
    const label = nama || (meja ? `Meja ${meja}` : `Bill #${readHeldBills().length + 1}`);

    const bill = {
        id: 'hold_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        label,
        nama,
        wa,
        meja,
        tipe,
        catatan,
        total,
        createdAt: Date.now(),
        items: JSON.parse(JSON.stringify(cart))
    };

    const list = readHeldBills();
    list.unshift(bill);
    writeHeldBills(list);

    if (typeof window.setPosKeranjangRef === 'function') {
        window.setPosKeranjangRef([]);
    }
    if (document.getElementById('pos-nama')) document.getElementById('pos-nama').value = '';
    if (document.getElementById('pos-wa')) document.getElementById('pos-wa').value = '';
    if (document.getElementById('pos-catatan-pesanan')) document.getElementById('pos-catatan-pesanan').value = '';
    if (typeof window.renderKeranjangPOS === 'function') window.renderKeranjangPOS();
    notify(`Pesanan "${label}" disimpan sementara.`, 'success');
}

function recallHeldBill(billId) {
    const list = readHeldBills();
    const idx = list.findIndex(b => b.id === billId);
    if (idx === -1) return;
    const target = list[idx];
    const currentCart = typeof window.getPosKeranjangRef === 'function' ? window.getPosKeranjangRef() : [];
    if (Array.isArray(currentCart) && currentCart.length > 0) {
        holdCurrentBill();
    }
    const nextList = readHeldBills().filter(b => b.id !== billId);
    writeHeldBills(nextList);

    if (typeof window.setPosKeranjangRef === 'function') {
        window.setPosKeranjangRef(Array.isArray(target.items) ? target.items : []);
    }
    if (document.getElementById('pos-nama')) document.getElementById('pos-nama').value = target.nama || '';
    if (document.getElementById('pos-wa')) document.getElementById('pos-wa').value = target.wa || '';
    if (document.getElementById('pos-meja-input')) document.getElementById('pos-meja-input').value = target.meja || '';
    if (typeof window.setPosActiveTable === 'function') {
        window.setPosActiveTable(target.meja || '', true);
    }
    if (document.getElementById('pos-tipe-pesanan') && target.tipe) {
        document.getElementById('pos-tipe-pesanan').value = target.tipe;
    }
    if (document.getElementById('pos-catatan-pesanan')) document.getElementById('pos-catatan-pesanan').value = target.catatan || '';
    if (typeof window.renderKeranjangPOS === 'function') window.renderKeranjangPOS();
    closeOverlay('modal-pos-held-bills');
    notify(`Pesanan "${target.label}" dipanggil kembali ke keranjang.`, 'success');
}

function deleteHeldBill(billId) {
    const list = readHeldBills();
    const target = list.find(b => b.id === billId);
    const label = target ? `"${target.label}"` : 'item ini';
    const doDelete = () => {
        const nextList = readHeldBills().filter(b => b.id !== billId);
        writeHeldBills(nextList);
        openHeldBillsModal();
        notify('Pesanan tertahan dihapus.', 'info');
    };
    if (typeof window.tampilkanKonfirmasiGlobal === 'function') {
        window.tampilkanKonfirmasiGlobal({
            title: 'Hapus Item dari Daftar?',
            message: `Apakah Anda yakin ingin menghapus ${label} dari daftar pesanan tertahan?`,
            subtext: 'Item yang dihapus tidak dapat dipulihkan.',
            icon: 'fa-trash-can',
            confirmText: 'Ya, Hapus',
            cancelText: 'Batal',
            isDanger: true,
            onConfirm: doDelete
        });
        return;
    }
    doDelete();
}

function openHeldBillsModal() {
    const list = readHeldBills();
    const bodyHtml = list.length === 0
        ? `<div class="py-10 text-center space-y-2">
                <div class="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl"><i class="fa-solid fa-pause"></i></div>
                <p class="text-xs font-bold text-slate-600">Belum ada pesanan yang ditahan.</p>
                <p class="text-[11px] text-slate-400">Klik tombol <b>Tahan</b> di header keranjang untuk menyimpan sementara pesanan pelanggan.</p>
           </div>`
        : list.map((b) => {
            const qtyTotal = (b.items || []).reduce((acc, it) => acc + Number(it.qty || 1), 0);
            const timeStr = new Date(b.createdAt || Date.now()).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
            const summary = (b.items || []).slice(0, 3).map(it => `${it.qty || 1}x ${it.nama || it.name || 'Menu'}`).join(', ');
            return `
                <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 flex items-center justify-between gap-3">
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="text-xs font-black text-slate-900 truncate">${esc(b.label)}</span>
                            ${b.meja ? `<span class="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-md">Meja ${esc(b.meja)}</span>` : ''}
                            <span class="text-[10px] text-slate-400 font-semibold tabular-nums">${timeStr} WIB</span>
                        </div>
                        <p class="text-[11px] text-slate-600 truncate mt-0.5">${esc(summary)}${(b.items || []).length > 3 ? ` +${b.items.length - 3} lainnya` : ''}</p>
                        <p class="text-xs font-black text-indigo-700 mt-1 tabular-nums">${rp(b.total)} · ${qtyTotal} cup</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" onclick="window.posProFeatures.recallHeldBill('${esc(b.id)}')" class="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-[11px] font-black cursor-pointer transition">Panggil</button>
                        <button type="button" onclick="window.posProFeatures.deleteHeldBill('${esc(b.id)}')" class="w-8 h-8 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 flex items-center justify-center text-xs cursor-pointer transition" title="Hapus"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>
            `;
        }).join('');

    openOverlay('modal-pos-held-bills', `
        <div class="bg-white rounded-3xl w-full max-w-lg max-h-[88dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-4 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white flex items-center gap-2"><i class="fa-solid fa-pause text-amber-400"></i> Pesanan Tertahan (Hold Bill)</h3>
                    <p class="text-[11px] text-slate-300 font-medium">${list.length} pesanan siap dipanggil kembali</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-pos-held-bills')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="p-4 overflow-y-auto space-y-2.5 flex-1">${bodyHtml}</div>
            <div class="px-4 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-2 shrink-0">
                <button type="button" onclick="window.posProFeatures.holdCurrentBill(); window.posProFeatures.openHeldBillsModal();" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer transition active:scale-95 flex items-center gap-1.5">
                    <i class="fa-solid fa-plus text-[10px]"></i> Tahan Keranjang Saat Ini
                </button>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-pos-held-bills')" class="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer hover:bg-slate-100">Tutup</button>
            </div>
        </div>
    `);
}

// ============================================================================
// 2. SPLIT PAYMENT HELPER (BEDA METODE & PATUNGAN / BEDA ORANG)
// ============================================================================
let _splitMode = 'metode'; // 'metode' | 'patungan'
let _patunganList = [
    { name: 'Orang 1', method: 'Tunai', amount: 0 },
    { name: 'Orang 2', method: 'QRIS', amount: 0 }
];

function openSplitQris() {
    if (typeof window.bukaQrisFull === 'function') {
        window.bukaQrisFull();
    } else {
        notify('Gambar QRIS belum tersedia.', 'warning');
    }
}

function updateSplitQrisHint(hasQris) {
    const hint = document.getElementById('pos-split-qris-hint');
    const btn = document.getElementById('pos-split-qris-btn');
    if (hint) hint.classList.toggle('hidden', !hasQris);
    if (btn) {
        btn.className = hasQris
            ? 'px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 border border-blue-600 text-white text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer transition active:scale-95 shrink-0 shadow-xs'
            : 'px-2.5 py-1 rounded-lg bg-white hover:bg-blue-50 border border-blue-200 text-blue-700 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer transition active:scale-95 shrink-0';
    }
}

function ensurePatunganAmountsInitialized(forceEven = false) {
    const total = Math.max(0, Math.round(Number(window.posTotalTagihan || 0)));
    const allZero = _patunganList.every(p => !Number(p.amount || 0));
    if (forceEven || (total > 0 && allZero)) {
        const count = Math.max(2, _patunganList.length);
        const base = Math.floor(total / count);
        const rem = total - (base * count);
        _patunganList = _patunganList.map((p, idx) => ({
            ...p,
            amount: idx === 0 ? base + rem : base
        }));
    }
}

function renderPatunganRows() {
    const wrap = document.getElementById('pos-split-patungan-rows');
    const countEl = document.getElementById('pos-split-patungan-count');
    if (countEl) countEl.textContent = String(_patunganList.length);
    if (!wrap) return;
    wrap.innerHTML = _patunganList.map((p, idx) => `
        <div class="bg-white border border-indigo-200/80 rounded-lg p-2 space-y-1.5">
            <div class="flex items-center gap-1.5">
                <input type="text" value="${esc(p.name)}" placeholder="Orang ${idx + 1}" oninput="window.posProFeatures && window.posProFeatures.updatePatunganRow(${idx}, 'name', this.value)" class="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-[11px] font-bold text-slate-800 outline-none focus:border-indigo-500">
                <select onchange="window.posProFeatures && window.posProFeatures.updatePatunganRow(${idx}, 'method', this.value)" class="bg-slate-50 border border-slate-200 rounded-md px-1.5 py-1 text-[11px] font-bold text-slate-800 outline-none shrink-0">
                    <option value="Tunai" ${p.method === 'Tunai' ? 'selected' : ''}>Tunai</option>
                    <option value="QRIS" ${p.method === 'QRIS' ? 'selected' : ''}>QRIS</option>
                    <option value="Transfer" ${p.method === 'Transfer' ? 'selected' : ''}>Transfer</option>
                </select>
                ${p.method === 'QRIS' ? `<button type="button" onclick="window.posProFeatures && window.posProFeatures.openSplitQris()" title="Tampilkan QRIS" class="w-6 h-6 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[10px] flex items-center justify-center shrink-0 cursor-pointer"><i class="fa-solid fa-qrcode"></i></button>` : ''}
            </div>
            <div class="relative">
                <span class="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">Rp</span>
                <input type="number" min="0" value="${Number(p.amount || 0)}" placeholder="0" oninput="window.posProFeatures && window.posProFeatures.updatePatunganRow(${idx}, 'amount', this.value)" class="w-full bg-indigo-50/40 border border-indigo-200 rounded-md pl-7 pr-2 py-1 text-xs font-black text-slate-900 tabular-nums outline-none focus:border-indigo-500">
            </div>
        </div>
    `).join('');
}

function setSplitMode(mode) {
    _splitMode = mode === 'patungan' ? 'patungan' : 'metode';
    const boxMetode = document.getElementById('pos-split-mode-metode');
    const boxPatungan = document.getElementById('pos-split-mode-patungan');
    const tabMetode = document.getElementById('pos-split-tab-metode');
    const tabPatungan = document.getElementById('pos-split-tab-patungan');

    if (boxMetode) boxMetode.classList.toggle('hidden', _splitMode !== 'metode');
    if (boxPatungan) boxPatungan.classList.toggle('hidden', _splitMode !== 'patungan');
    if (tabMetode) {
        tabMetode.className = _splitMode === 'metode'
            ? 'py-1.5 px-2 rounded-md text-[10.5px] font-black bg-indigo-600 text-white cursor-pointer transition'
            : 'py-1.5 px-2 rounded-md text-[10.5px] font-bold text-indigo-800 hover:bg-indigo-100/70 cursor-pointer transition';
    }
    if (tabPatungan) {
        tabPatungan.className = _splitMode === 'patungan'
            ? 'py-1.5 px-2 rounded-md text-[10.5px] font-black bg-indigo-600 text-white cursor-pointer transition'
            : 'py-1.5 px-2 rounded-md text-[10.5px] font-bold text-indigo-800 hover:bg-indigo-100/70 cursor-pointer transition';
    }
    if (_splitMode === 'patungan') {
        ensurePatunganAmountsInitialized(false);
        renderPatunganRows();
    }
    updateSplitUI(false);
}

function changePatunganCount(delta) {
    const next = Math.min(8, Math.max(2, _patunganList.length + Number(delta || 0)));
    if (next === _patunganList.length) return;
    while (_patunganList.length < next) {
        const idx = _patunganList.length + 1;
        _patunganList.push({ name: `Orang ${idx}`, method: idx % 2 === 0 ? 'QRIS' : 'Tunai', amount: 0 });
    }
    if (_patunganList.length > next) {
        _patunganList = _patunganList.slice(0, next);
    }
    ensurePatunganAmountsInitialized(true);
    renderPatunganRows();
    updateSplitUI(false);
}

function splitPatunganEvenly() {
    ensurePatunganAmountsInitialized(true);
    renderPatunganRows();
    updateSplitUI(false);
}

function updatePatunganRow(idx, field, value) {
    if (!_patunganList[idx]) return;
    if (field === 'name') {
        _patunganList[idx].name = String(value || '');
        return;
    }
    if (field === 'method') {
        _patunganList[idx].method = String(value || 'Tunai');
        renderPatunganRows();
        updateSplitUI(false);
        return;
    }
    if (field === 'amount') {
        _patunganList[idx].amount = Math.max(0, parseInt(value || '0', 10) || 0);
        updateSplitUI(false);
    }
}

function syncSplitPanel() {
    if (_splitMode === 'patungan') {
        ensurePatunganAmountsInitialized(false);
        renderPatunganRows();
        updateSplitUI(false);
    } else {
        updateSplitUI(true);
    }
}

function updateSplitUI(autoFillSecond = true) {
    const total = Math.max(0, Number(window.posTotalTagihan || 0));
    const statusEl = document.getElementById('pos-split-status');
    const changeEl = document.getElementById('pos-teks-kembalian');

    if (_splitMode === 'patungan') {
        const sum = _patunganList.reduce((acc, p) => acc + Math.max(0, parseInt(p.amount || 0, 10) || 0), 0);
        const diff = sum - total;
        const hasQris = _patunganList.some(p => p.method === 'QRIS');
        updateSplitQrisHint(hasQris);

        const byMethod = {};
        _patunganList.forEach(p => {
            const amt = Math.max(0, parseInt(p.amount || 0, 10) || 0);
            if (amt > 0) byMethod[p.method] = (byMethod[p.method] || 0) + amt;
        });
        const breakdownStr = Object.entries(byMethod).map(([m, v]) => `${m} ${rp(v)}`).join(' + ');

        if (statusEl) {
            if (total <= 0) {
                statusEl.className = 'text-[11px] font-bold text-slate-500';
                statusEl.textContent = 'Tambahkan menu terlebih dahulu.';
            } else if (diff === 0) {
                statusEl.className = 'text-[11px] font-black text-emerald-700';
                statusEl.textContent = `✓ Pas (${_patunganList.length} org): ${breakdownStr || rp(sum)}`;
            } else if (diff < 0) {
                statusEl.className = 'text-[11px] font-black text-rose-600';
                statusEl.textContent = `Kurang ${rp(Math.abs(diff))} lagi dari total ${rp(total)}`;
            } else {
                statusEl.className = 'text-[11px] font-black text-amber-700';
                statusEl.textContent = `Lebih ${rp(diff)} (kembalian dari total patungan ${rp(sum)})`;
            }
        }
        if (changeEl) changeEl.textContent = rp(Math.max(0, diff));
        return;
    }

    const m1 = document.getElementById('pos-split-m1')?.value || 'Tunai';
    const m2 = document.getElementById('pos-split-m2')?.value || 'QRIS';
    const amt1El = document.getElementById('pos-split-a1');
    const amt2El = document.getElementById('pos-split-a2');

    let a1 = Math.max(0, parseInt(amt1El?.value || '0', 10) || 0);
    if (autoFillSecond && amt2El) {
        const rem = Math.max(0, total - a1);
        amt2El.value = rem > 0 ? String(rem) : '0';
    }
    const a2 = Math.max(0, parseInt(amt2El?.value || '0', 10) || 0);
    const sum = a1 + a2;
    const diff = sum - total;
    updateSplitQrisHint(m1 === 'QRIS' || m2 === 'QRIS');

    if (statusEl) {
        if (total <= 0) {
            statusEl.className = 'text-[11px] font-bold text-slate-500';
            statusEl.textContent = 'Tambahkan menu terlebih dahulu.';
        } else if (diff === 0) {
            statusEl.className = 'text-[11px] font-black text-emerald-700';
            statusEl.textContent = `✓ Pas: ${m1} ${rp(a1)} + ${m2} ${rp(a2)}`;
        } else if (diff < 0) {
            statusEl.className = 'text-[11px] font-black text-rose-600';
            statusEl.textContent = `Kurang ${rp(Math.abs(diff))} lagi dari total ${rp(total)}`;
        } else {
            statusEl.className = 'text-[11px] font-black text-amber-700';
            statusEl.textContent = `Lebih ${rp(diff)} (kembalian dari ${m1 === 'Tunai' || m2 === 'Tunai' ? 'Tunai' : 'kelebihan bayar'})`;
        }
    }
    if (changeEl) {
        changeEl.textContent = rp(Math.max(0, diff));
    }
}

function getSplitPaymentData(total) {
    if (_splitMode === 'patungan') {
        const participants = _patunganList.map((p, idx) => ({
            name: String(p.name || '').trim() || `Orang ${idx + 1}`,
            method: String(p.method || 'Tunai'),
            amount: Math.max(0, parseInt(p.amount || 0, 10) || 0)
        }));
        if (participants.some(p => p.amount <= 0)) {
            return { ok: false, error: 'Untuk Patungan, setiap orang wajib diisi nominal lebih dari Rp 0.' };
        }
        const sum = participants.reduce((acc, p) => acc + p.amount, 0);
        if (sum < total) {
            return { ok: false, error: `Total patungan (${rp(sum)}) masih kurang ${rp(total - sum)} dari tagihan (${rp(total)}).` };
        }
        const methodBreakdown = {};
        participants.forEach(p => {
            methodBreakdown[p.method] = (methodBreakdown[p.method] || 0) + p.amount;
        });
        const methodsList = Object.keys(methodBreakdown);
        const change = Math.max(0, sum - total);
        return {
            ok: true,
            label: `PATUNGAN ${participants.length} ORANG (${methodsList.join(' + ')})`,
            paidTotal: sum,
            change,
            splitPayment: {
                mode: 'patungan',
                count: participants.length,
                participants,
                methodBreakdown,
                primaryMethod: participants[0]?.method || 'Tunai',
                primaryAmount: participants[0]?.amount || 0,
                secondaryMethod: participants[1]?.method || methodsList[1] || methodsList[0] || 'QRIS',
                secondaryAmount: participants.slice(1).reduce((a, p) => a + p.amount, 0),
                change
            }
        };
    }

    const m1 = document.getElementById('pos-split-m1')?.value || 'Tunai';
    const m2 = document.getElementById('pos-split-m2')?.value || 'QRIS';
    const a1 = Math.max(0, parseInt(document.getElementById('pos-split-a1')?.value || '0', 10) || 0);
    const a2 = Math.max(0, parseInt(document.getElementById('pos-split-a2')?.value || '0', 10) || 0);
    const sum = a1 + a2;
    if (a1 <= 0 || a2 <= 0) {
        return { ok: false, error: 'Untuk Split Payment, kedua metode bayar wajib diisi nominal lebih dari Rp 0.' };
    }
    if (sum < total) {
        return { ok: false, error: `Total bayar kombinasi (${rp(sum)}) masih kurang ${rp(total - sum)} dari tagihan (${rp(total)}).` };
    }
    if (m1 === m2) {
        return { ok: false, error: 'Pilih 2 metode bayar yang berbeda (atau gunakan tab Patungan untuk beda orang).' };
    }
    const change = Math.max(0, sum - total);
    return {
        ok: true,
        label: `SPLIT (${m1} + ${m2})`,
        paidTotal: sum,
        change,
        splitPayment: {
            mode: 'metode',
            primaryMethod: m1,
            primaryAmount: a1,
            secondaryMethod: m2,
            secondaryAmount: a2,
            methodBreakdown: { [m1]: a1, [m2]: a2 },
            change
        }
    };
}

// ============================================================================
// 3. CETAK LABEL STIKER CUP (THERMAL 50x30 / 40x30 / 58mm)
// ============================================================================
let _labelCupState = { orderKey: '', size: '50x30', selected: {} };

function findOrderByKey(orderKey) {
    const g = window.globalOrders || {};
    if (g[orderKey]) return g[orderKey];
    const match = Object.values(g).find(o => o && (String(o.orderId || o.id) === String(orderKey)));
    if (match) return match;
    const offline = safeJsonParse(localStorage.getItem('mainstay_offline_orders') || '[]', []);
    return offline.find(o => o && (String(o.orderId || o.id) === String(orderKey))) || null;
}

function expandOrderToCups(order) {
    const items = Array.isArray(order?.items) ? order.items : [];
    const cups = [];
    let totalCups = 0;
    items.forEach(it => { totalCups += Math.max(1, Number(it.qty || 1)); });
    let seq = 0;
    items.forEach((it, itemIdx) => {
        const qty = Math.max(1, Number(it.qty || 1));
        const name = String(it.nama || it.name || 'Menu').trim();
        const varian = String(it.varian || it.notes || '').trim();
        const toppings = Array.isArray(it.toppings)
            ? it.toppings.map(t => (typeof t === 'string' ? t : (t?.name || t?.nama || ''))).filter(Boolean)
            : [];
        for (let q = 0; q < qty; q++) {
            seq++;
            cups.push({
                id: `${itemIdx}_${q}`,
                seq,
                totalCups,
                name,
                varian,
                toppings,
                itemNote: String(it.catatan || it.note || '').trim()
            });
        }
    });
    return cups;
}

function getOrderTypePrefix(order) {
    const rawId = String(order?.orderId || order?.id || '').trim().toUpperCase();
    const existingPrefix = rawId.match(/^([A-Z]{2,4})-/);
    if (existingPrefix && existingPrefix[1] !== 'ORD') return existingPrefix[1];

    const c = String(order?.tipePesanan || order?.channel || order?.source || order?.sourceLabel || '').toLowerCase().trim();
    if (c.includes('self') || c === 'csh' || c.includes('customer') || c.includes('meja')) return 'CSH';
    if (c.includes('grab') || c === 'grb') return 'GRB';
    if (c.includes('go') || c === 'gfd') return 'GFD';
    if (c.includes('shop') || c === 'shp') return 'SHP';
    if (c.includes('suguhan') || c.includes('comp') || c === 'sgh') return 'SGH';
    if (c.includes('pre') || c === 'po') return 'PO';
    if (c.includes('kasir') || c === 'ksr' || c === 'biasa' || c === 'manual') return 'KSR';
    if (typeof window.getOrderSourceMeta === 'function' && order?.tipePesanan) {
        const meta = window.getOrderSourceMeta(order.tipePesanan);
        if (meta && meta.code) return String(meta.code).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    }
    return 'KSR';
}

function formatOrderCodeForLabel(order) {
    const raw = String(order?.orderId || order?.id || order?.queueNo || '').trim().replace(/^#+/, '').replace(/^ORD-/i, '');
    if (!raw) return 'KSR-000';
    if (/^[A-Z]{2,4}-/i.test(raw)) {
        return raw.toUpperCase();
    }
    const prefix = getOrderTypePrefix(order);
    return `${prefix}-${raw}`;
}

function renderLabelCupModal() {
    const order = findOrderByKey(_labelCupState.orderKey);
    if (!order) {
        notify('Data pesanan tidak ditemukan.', 'warning');
        return;
    }
    const cups = expandOrderToCups(order);
    const orderNo = formatOrderCodeForLabel(order);
    const customerName = String(order.namaPelanggan || order.customerName || 'Pelanggan').trim() || 'Pelanggan';
    const meja = String(order.nomorMeja || order.table || '').trim();
    const channel = String(order.sourceLabel || order.tipePesanan || order.channel || 'Kasir').trim();
    const orderNote = String(order.catatan || order.notes || '').trim();
    const timeStr = String(order.waktu || '').trim() || new Date(order.timestamp || Date.now()).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const size = _labelCupState.size;
    const sizeMap = {
        '50x30': { label: '50×30 mm (Standar)', w: '210px', h: '126px' },
        '40x30': { label: '40×30 mm (Ringkas)', w: '180px', h: '132px' },
        '58mm': { label: '58 mm Roll (Potong)', w: '220px', h: 'auto' }
    };
    const dim = sizeMap[size] || sizeMap['50x30'];

    const previewHtml = cups.map((c) => {
        const checked = _labelCupState.selected[c.id] !== false;
        return `
            <div class="rounded-2xl border ${checked ? 'border-slate-900 bg-white shadow-sm' : 'border-dashed border-slate-300 bg-slate-50 opacity-55'} p-2.5 flex flex-col items-center gap-2 transition">
                <label class="w-full flex items-center justify-between text-[10px] font-bold text-slate-500 cursor-pointer">
                    <span class="inline-flex items-center gap-1.5"><input type="checkbox" ${checked ? 'checked' : ''} onchange="window.posProFeatures.toggleLabelCupItem('${esc(c.id)}', this.checked)" class="accent-slate-900"> Cup ${c.seq}/${c.totalCups}</span>
                    <span class="tabular-nums">${esc(timeStr)}</span>
                </label>
                <div style="width:${dim.w}; min-height:${dim.h === 'auto' ? '110px' : dim.h};" class="border border-slate-800 rounded-lg p-2 bg-white text-slate-950 font-mono flex flex-col justify-between text-left leading-tight">
                    <div class="flex items-center justify-between gap-1 border-b border-dashed border-slate-400 pb-1 mb-1">
                        <span class="text-[11px] font-black whitespace-nowrap">#${esc(orderNo)}</span>
                        <span class="text-[10px] font-black shrink-0">${c.seq}/${c.totalCups}</span>
                    </div>
                    <div class="flex-1 min-w-0 space-y-0.5">
                        <p class="text-[11px] font-black uppercase truncate">${esc(c.name)}</p>
                        ${c.varian ? `<p class="text-[10px] font-bold text-slate-700">${esc(c.varian)}</p>` : ''}
                        ${c.toppings.length ? `<p class="text-[9.5px] font-semibold text-slate-600">+ ${esc(c.toppings.join(', '))}</p>` : ''}
                        ${(c.itemNote || orderNote) ? `<p class="text-[9px] italic text-slate-700 truncate">* ${esc(c.itemNote || orderNote)}</p>` : ''}
                    </div>
                    <div class="border-t border-dashed border-slate-400 pt-1 mt-1 flex items-center justify-between text-[9px] font-bold">
                        <span class="truncate max-w-[115px]">${esc(customerName)}${meja ? ` (M-${esc(meja)})` : ''}</span>
                        <span class="uppercase shrink-0">${esc(channel)}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    const selectedCount = cups.filter(c => _labelCupState.selected[c.id] !== false).length;

    openOverlay('modal-label-cup', `
        <div class="bg-white rounded-3xl w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-4 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white flex items-center gap-2"><i class="fa-solid fa-tag text-amber-400"></i> Cetak Label Stiker Cup</h3>
                    <p class="text-[11px] text-slate-300 font-medium truncate">#${esc(orderNo)} · ${esc(customerName)} · ${cups.length} gelas</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-label-cup')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between flex-wrap gap-2 shrink-0">
                <div class="flex items-center gap-2">
                    <span class="text-[11px] font-bold text-slate-600">Ukuran Label:</span>
                    <select onchange="window.posProFeatures.setLabelCupSize(this.value)" class="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-slate-900">
                        <option value="50x30" ${size === '50x30' ? 'selected' : ''}>50 × 30 mm (Standar Cup)</option>
                        <option value="40x30" ${size === '40x30' ? 'selected' : ''}>40 × 30 mm (Ringkas)</option>
                        <option value="58mm" ${size === '58mm' ? 'selected' : ''}>58 mm Roll Thermal</option>
                    </select>
                </div>
                <span class="text-[11px] font-bold text-slate-500">${selectedCount} dari ${cups.length} label dipilih</span>
            </div>
            <div class="p-4 overflow-y-auto flex-1 bg-slate-100/70">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${previewHtml}</div>
            </div>
            <div class="px-4 py-3 border-t border-slate-100 bg-white flex items-center justify-end gap-2 shrink-0">
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-label-cup')" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">Tutup</button>
                <button type="button" onclick="window.posProFeatures.printLabelCup()" ${selectedCount === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-black cursor-pointer flex items-center gap-1.5 transition active:scale-95">
                    <i class="fa-solid fa-print text-amber-400"></i> Cetak ${selectedCount} Label
                </button>
            </div>
        </div>
    `);
}

function openLabelCupModal(orderKey) {
    const order = findOrderByKey(orderKey);
    if (!order) {
        notify('Pesanan tidak ditemukan.', 'warning');
        return;
    }
    _labelCupState = { orderKey, size: _labelCupState.size || '50x30', selected: {} };
    renderLabelCupModal();
}

function setLabelCupSize(size) {
    _labelCupState.size = size;
    renderLabelCupModal();
}

function toggleLabelCupItem(cupId, checked) {
    _labelCupState.selected[cupId] = Boolean(checked);
    renderLabelCupModal();
}

function printLabelCup() {
    const order = findOrderByKey(_labelCupState.orderKey);
    if (!order) return;
    const cups = expandOrderToCups(order).filter(c => _labelCupState.selected[c.id] !== false);
    if (cups.length === 0) {
        notify('Pilih minimal 1 label cup untuk dicetak.', 'warning');
        return;
    }
    const orderNo = formatOrderCodeForLabel(order);
    const customerName = String(order.namaPelanggan || order.customerName || 'Pelanggan').trim() || 'Pelanggan';
    const meja = String(order.nomorMeja || order.table || '').trim();
    const channel = String(order.sourceLabel || order.tipePesanan || order.channel || 'Kasir').trim();
    const orderNote = String(order.catatan || order.notes || '').trim();
    const timeStr = String(order.waktu || '').trim() || new Date(order.timestamp || Date.now()).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const pageCss = _labelCupState.size === '40x30'
        ? '@page { size: 40mm 30mm; margin: 1.5mm; }'
        : (_labelCupState.size === '58mm'
            ? '@page { size: 58mm auto; margin: 2mm; }'
            : '@page { size: 50mm 30mm; margin: 1.5mm; }');

    const labelsHtml = cups.map((c, idx) => `
        <div class="label-card ${idx < cups.length - 1 ? 'page-break' : ''}">
            <div class="row border-b">
                <strong>#${esc(orderNo)}</strong>
                <strong>${c.seq}/${c.totalCups} · ${esc(timeStr)}</strong>
            </div>
            <div class="menu-name">${esc(c.name)}</div>
            ${c.varian ? `<div class="meta">${esc(c.varian)}</div>` : ''}
            ${c.toppings.length ? `<div class="meta">+ ${esc(c.toppings.join(', '))}</div>` : ''}
            ${(c.itemNote || orderNote) ? `<div class="note">* ${esc(c.itemNote || orderNote)}</div>` : ''}
            <div class="row border-t footer">
                <span>${esc(customerName)}${meja ? ` (M-${esc(meja)})` : ''}</span>
                <span>${esc(channel.toUpperCase())}</span>
            </div>
        </div>
    `).join('');

    printHtmlViaIframe(`<!doctype html><html lang="id"><head><meta charset="utf-8"><style>
        ${pageCss}
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Courier New', monospace; color: #000; background: #fff; }
        .label-card { padding: 1.5mm 2mm; display: flex; flex-direction: column; justify-content: space-between; min-height: 26mm; }
        .page-break { page-break-after: always; break-after: page; }
        .row { display: flex; justify-content: space-between; align-items: center; font-size: 8px; gap: 4px; }
        .border-b { border-bottom: 1px dashed #000; padding-bottom: 1mm; margin-bottom: 1mm; }
        .border-t { border-top: 1px dashed #000; padding-top: 1mm; margin-top: 1mm; }
        .menu-name { font-size: 10.5px; font-weight: 900; text-transform: uppercase; line-height: 1.15; margin-bottom: 0.5mm; }
        .meta { font-size: 8.5px; font-weight: 700; line-height: 1.15; }
        .note { font-size: 7.5px; font-style: italic; line-height: 1.1; margin-top: 0.5mm; }
        .footer { font-size: 7.5px; font-weight: 700; }
    </style></head><body>${labelsHtml}</body></html>`);
}

// ============================================================================
// 4. REKAP GAJI, LEMBUR & POTONGAN OTOMATIS (HRD)
// ============================================================================
function toNonNegNum(val, fallback = 0) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0, n);
}

function readPayrollConfig() {
    const def = {
        dailyWage: 80000,
        normalHoursPerDay: 8,
        overtimeRatePerHour: 12000,
        lateDeductionPerEvent: 10000,
        earlyLeaveDeduction: 0,
        targetWorkDays: 26,
        absentDeductionPerDay: 0,
        staffOverrides: {}
    };
    const stored = safeJsonParse(localStorage.getItem(PAYROLL_CONFIG_KEY) || '{}', {});
    const remote = window.storeSettings?.payroll_config || {};
    return {
        ...def,
        ...remote,
        ...stored,
        staffOverrides: { ...(remote.staffOverrides || {}), ...(stored.staffOverrides || {}) }
    };
}

function writePayrollConfig(cfg) {
    try { localStorage.setItem(PAYROLL_CONFIG_KEY, JSON.stringify(cfg)); } catch (_) {}
    try {
        if (window.storeSettings) window.storeSettings.payroll_config = cfg;
        if (typeof window.syncStoreSettingsPatch === 'function') {
            window.syncStoreSettingsPatch({ payroll_config: cfg });
        }
    } catch (_) {}
}

let _payrollMonth = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
})();
let _payrollLogsCache = [];
let _payrollTab = 'rekap';

function formatPayrollMonthLabel(monthStr) {
    if (!/^\d{4}-\d{2}$/.test(String(monthStr || ''))) return String(monthStr || '-');
    const [y, m] = monthStr.split('-').map(Number);
    try {
        return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    } catch (_) {
        return monthStr;
    }
}

function normalizeDateKey(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (dmy) return `${dmy[3]}-${String(dmy[2]).padStart(2, '0')}-${String(dmy[1]).padStart(2, '0')}`;
    const dt = new Date(s);
    if (!isNaN(dt.getTime())) {
        return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    }
    return '';
}

function parseClockMinutes(str) {
    const m = String(str || '').match(/(\d{1,2})[:.](\d{2})/);
    if (!m) return null;
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return (h * 60) + min;
}

function collectCachedAttendanceLogs() {
    const merged = [];
    const seen = new Set();
    const activeBranch = String(window.ACTIVE_BRANCH_ID || 'pusat').trim().toLowerCase();
    const pushRec = (r) => {
        if (!r || typeof r !== 'object') return;
        const recBranch = String(r.branchId || r.cabangId || '').trim().toLowerCase();
        if (recBranch && activeBranch && recBranch !== activeBranch) return;
        const dateKey = normalizeDateKey(r.tanggal || r.date || r.timestamp);
        const nameKey = String(r.nama || r.name || '').trim().toLowerCase();
        const typeKey = String(r.tipe || r.type || '').trim().toLowerCase();
        const timeKey = String(r.jam || r.waktu || r.time || '').trim();
        if (!dateKey || !nameKey) return;
        const key = `${dateKey}|${nameKey}|${typeKey}|${timeKey}`;
        if (seen.has(key)) return;
        seen.add(key);
        merged.push({ ...r, _dateKey: dateKey });
    };
    if (Array.isArray(window._attendanceRawLogs)) {
        window._attendanceRawLogs.forEach(pushRec);
    }
    const localLogs = safeJsonParse(localStorage.getItem('mainstay_attendance_local_logs') || '[]', []);
    if (Array.isArray(localLogs)) localLogs.forEach(pushRec);
    return { merged, pushRec };
}

async function fetchAttendanceForPayroll() {
    const { merged, pushRec } = collectCachedAttendanceLogs();
    _payrollLogsCache = merged;
    try {
        if (typeof window.fetchAttendanceLogsForPayroll === 'function') {
            const remoteLogs = await window.fetchAttendanceLogsForPayroll();
            if (Array.isArray(remoteLogs)) remoteLogs.forEach(pushRec);
        }
    } catch (err) {
        console.warn('[Payroll] Gagal memuat absensi cloud, memakai cache lokal:', err?.message || err);
    }
    _payrollLogsCache = merged;
    return merged;
}

function getStaffMapByLowerName() {
    const staffMap = (typeof window.getEffectiveBranchStaffMap === 'function' ? window.getEffectiveBranchStaffMap() : null) || window.globalStaff || {};
    const byName = {};
    Object.values(staffMap).forEach(st => {
        if (st && st.name) {
            byName[String(st.name).trim().toLowerCase()] = st;
        }
    });
    return byName;
}

function getStaffOverrideKey(staffName, monthStr) {
    return `${staffName}__${monthStr}`;
}

function getEffectiveStaffOverride(cfg, staffName, monthStr) {
    const baseOv = cfg.staffOverrides?.[staffName] || {};
    const monthlyOv = cfg.staffOverrides?.[getStaffOverrideKey(staffName, monthStr)] || {};
    return { ...baseOv, ...monthlyOv };
}

function normalizeAllowanceList(arr) {
    if (!Array.isArray(arr)) return [];
    return arr
        .map(item => ({
            label: String(item?.label || '').trim(),
            amount: Math.round(toNonNegNum(item?.amount, 0))
        }))
        .filter(item => item.label.length > 0 && item.amount >= 0);
}

function normalizeTaxList(arr) {
    if (!Array.isArray(arr)) return [];
    return arr
        .map(item => {
            const type = item?.type === 'percent' ? 'percent' : 'nominal';
            const rawVal = toNonNegNum(item?.value, 0);
            const value = type === 'percent' ? Math.min(100, Math.round(rawVal * 100) / 100) : Math.round(rawVal);
            return {
                label: String(item?.label || '').trim(),
                type,
                value
            };
        })
        .filter(item => item.label.length > 0 && item.value >= 0);
}

function computePayrollRows(monthStr, logs) {
    const cfg = readPayrollConfig();
    const safeMonth = /^\d{4}-\d{2}$/.test(String(monthStr || '')) ? monthStr : _payrollMonth;
    const staffByName = getStaffMapByLowerName();
    const namesSet = new Set();
    Object.values(staffByName).forEach(st => {
        if (st && st.name) namesSet.add(String(st.name).trim());
    });
    (Array.isArray(logs) ? logs : []).forEach(l => {
        const dKey = l?._dateKey || normalizeDateKey(l?.tanggal || l?.date || l?.timestamp);
        if (l && l.nama && dKey.startsWith(safeMonth)) {
            namesSet.add(String(l.nama).trim());
        }
    });

    const names = Array.from(namesSet).filter(Boolean).sort((a, b) => a.localeCompare(b, 'id'));
    const normalHours = Math.max(1, toNonNegNum(cfg.normalHoursPerDay, 8));
    const otRate = toNonNegNum(cfg.overtimeRatePerHour, 0);
    const lateRate = toNonNegNum(cfg.lateDeductionPerEvent, 0);
    const earlyRate = toNonNegNum(cfg.earlyLeaveDeduction, 0);
    const targetDays = Math.max(1, Math.round(toNonNegNum(cfg.targetWorkDays, 26)));
    const absentRate = toNonNegNum(cfg.absentDeductionPerDay, 0);

    return names.map((name) => {
        const nameLower = name.toLowerCase();
        const staffMeta = staffByName[nameLower] || {};
        const staffLogs = (Array.isArray(logs) ? logs : []).filter(l => {
            if (!l) return false;
            const dKey = l._dateKey || normalizeDateKey(l.tanggal || l.date || l.timestamp);
            return String(l.nama || l.name || '').trim().toLowerCase() === nameLower && dKey.startsWith(safeMonth);
        });

        const byDay = {};
        staffLogs.forEach(l => {
            const d = l._dateKey || normalizeDateKey(l.tanggal || l.date || l.timestamp);
            if (!d) return;
            if (!byDay[d]) byDay[d] = { inRec: null, outRec: null, late: false, earlyLeave: false };
            const tipe = String(l.tipe || l.type || '').toLowerCase();
            if (tipe.includes('masuk') || tipe === 'in') {
                if (!byDay[d].inRec) byDay[d].inRec = l;
                if (/terlambat|telat|late/i.test(String(l.status || ''))) byDay[d].late = true;
            } else if (tipe.includes('pulang') || tipe === 'out') {
                byDay[d].outRec = l;
                if (l.isPulangAwal || /pulang\s*awal|early/i.test(String(l.status || ''))) byDay[d].earlyLeave = true;
            }
        });

        let hadirDays = 0;
        let lateCount = 0;
        let earlyCount = 0;
        let overtimeHours = 0;

        Object.values(byDay).forEach(day => {
            if (day.inRec || day.outRec) hadirDays++;
            if (day.late) lateCount++;
            if (day.earlyLeave) earlyCount++;
            if (day.inRec && day.outRec) {
                const mIn = parseClockMinutes(day.inRec.jam || day.inRec.waktu || day.inRec.time);
                const mOut = parseClockMinutes(day.outRec.jam || day.outRec.waktu || day.outRec.time);
                if (mIn !== null && mOut !== null && mOut > mIn) {
                    const workedHours = (mOut - mIn) / 60;
                    const ot = workedHours - normalHours;
                    if (ot >= 0.5) overtimeHours += Math.round(ot * 2) / 2;
                }
            }
        });

        const ov = getEffectiveStaffOverride(cfg, name, safeMonth);
        const payTypeLower = String(staffMeta.payType || '').toLowerCase();
        const staffSalaryRaw = toNonNegNum(staffMeta.salary, 0);
        const staffIsMonthly = payTypeLower.includes('bulan') && staffSalaryRaw > 0;
        const staffDailyDefault = (!payTypeLower.includes('bulan') && staffSalaryRaw > 0)
            ? staffSalaryRaw
            : toNonNegNum(cfg.dailyWage, 80000);

        const dailyWage = ov.dailyWage !== undefined && ov.dailyWage !== '' ? toNonNegNum(ov.dailyWage, staffDailyDefault) : staffDailyDefault;
        const monthlyFixed = ov.monthlyFixed !== undefined && ov.monthlyFixed !== ''
            ? toNonNegNum(ov.monthlyFixed, 0)
            : (staffIsMonthly ? staffSalaryRaw : 0);
        const uangMakanHarian = ov.uangMakanHarian !== undefined && ov.uangMakanHarian !== ''
            ? toNonNegNum(ov.uangMakanHarian, 0)
            : toNonNegNum(staffMeta.uangMakanHarian ?? staffMeta.uangMakan, 0);

        const bonus = toNonNegNum(ov.bonus, 0);
        const extraDeduction = toNonNegNum(ov.extraDeduction, 0);
        const customAllowances = normalizeAllowanceList(ov.customAllowances);
        const customTaxes = normalizeTaxList(ov.customTaxes);
        const isPaid = ov.paymentStatus === 'lunas';
        const note = String(ov.note || '').trim();
        const roleLabel = String(staffMeta.role || staffMeta.jabatan || '').trim();
        const staffWa = String(staffMeta.wa || staffMeta.phone || staffMeta.hp || '').trim();
        const monthlyOvOnly = cfg.staffOverrides?.[getStaffOverrideKey(name, safeMonth)] || {};
        const paymentProof = (monthlyOvOnly.paymentProof && monthlyOvOnly.paymentProof.dataUrl)
            ? monthlyOvOnly.paymentProof
            : null;

        const isMonthlyMode = monthlyFixed > 0;
        const baseSalary = Math.round(isMonthlyMode ? monthlyFixed : (hadirDays * dailyWage));
        const mealAllowance = Math.round(hadirDays * uangMakanHarian);
        const overtimePay = Math.round(overtimeHours * otRate);
        const customAllowanceTotal = customAllowances.reduce((s, a) => s + a.amount, 0);
        const latePenalty = Math.round(lateCount * lateRate);
        const earlyPenalty = Math.round(earlyCount * earlyRate);
        const absentDays = Math.max(0, targetDays - hadirDays);
        const absentPenalty = isMonthlyMode ? Math.round(absentDays * absentRate) : 0;

        const grossPay = baseSalary + mealAllowance + overtimePay + bonus + customAllowanceTotal;
        const taxItems = customTaxes.map(t => ({
            ...t,
            computed: t.type === 'percent'
                ? Math.round((grossPay * Math.min(100, t.value)) / 100)
                : Math.round(t.value)
        }));
        const customTaxTotal = taxItems.reduce((s, t) => s + t.computed, 0);
        const totalDeduction = latePenalty + earlyPenalty + absentPenalty + extraDeduction + customTaxTotal;
        const netPay = Math.max(0, grossPay - totalDeduction);

        return {
            name,
            roleLabel,
            isMonthlyMode,
            hadirDays,
            absentDays,
            lateCount,
            earlyCount,
            overtimeHours,
            dailyWage,
            monthlyFixed,
            uangMakanHarian,
            mealAllowance,
            bonus,
            extraDeduction,
            customAllowances,
            customAllowanceTotal,
            customTaxes,
            taxItems,
            customTaxTotal,
            baseSalary,
            overtimePay,
            latePenalty,
            earlyPenalty,
            absentPenalty,
            grossPay,
            totalDeduction,
            netPay,
            isPaid,
            note,
            staffWa,
            paymentProof
        };
    });
}

function renderPayrollModal() {
    const cfg = readPayrollConfig();
    const rows = computePayrollRows(_payrollMonth, _payrollLogsCache);
    const totalPayroll = rows.reduce((a, r) => a + r.netPay, 0);
    const totalLembur = rows.reduce((a, r) => a + r.overtimePay, 0);
    const totalPotongan = rows.reduce((a, r) => a + r.totalDeduction, 0);
    const monthLabel = formatPayrollMonthLabel(_payrollMonth);

    const contentHtml = _payrollTab === 'aturan'
        ? `
            <div class="space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Gaji Pokok Harian (Default)</label>
                        <input type="number" min="0" id="pr-daily-wage" value="${toNonNegNum(cfg.dailyWage, 80000)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Jam Kerja Normal / Hari</label>
                        <input type="number" min="1" max="24" id="pr-normal-hours" step="0.5" value="${toNonNegNum(cfg.normalHoursPerDay, 8)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Tarif Lembur / Jam</label>
                        <input type="number" min="0" id="pr-ot-rate" value="${toNonNegNum(cfg.overtimeRatePerHour, 0)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Potongan Terlambat / Kejadian</label>
                        <input type="number" min="0" id="pr-late-ded" value="${toNonNegNum(cfg.lateDeductionPerEvent, 0)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Potongan Pulang Awal / Kejadian</label>
                        <input type="number" min="0" id="pr-early-ded" value="${toNonNegNum(cfg.earlyLeaveDeduction, 0)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Potongan Tidak Hadir / Hari (Gaji Tetap)</label>
                        <input type="number" min="0" id="pr-absent-ded" value="${toNonNegNum(cfg.absentDeductionPerDay, 0)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div class="sm:col-span-2">
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Target Hari Kerja / Bulan</label>
                        <input type="number" min="1" max="31" id="pr-target-days" value="${toNonNegNum(cfg.targetWorkDays, 26)}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                </div>
                <div class="flex justify-end">
                    <button type="button" onclick="window.posProFeatures.savePayrollRules()" class="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black cursor-pointer transition active:scale-95">
                        <i class="fa-solid fa-floppy-disk mr-1.5"></i> Simpan Aturan Gaji
                    </button>
                </div>
            </div>
        `
        : `
            <div class="grid grid-cols-3 gap-2.5 mb-4">
                <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
                    <p class="text-[10px] font-black uppercase text-emerald-700">Total Gaji Bersih</p>
                    <p class="text-sm sm:text-base font-black text-emerald-800 mt-0.5 tabular-nums">${rp(totalPayroll)}</p>
                </div>
                <div class="bg-indigo-50 border border-indigo-200 rounded-2xl p-3">
                    <p class="text-[10px] font-black uppercase text-indigo-700">Total Lembur</p>
                    <p class="text-sm sm:text-base font-black text-indigo-800 mt-0.5 tabular-nums">${rp(totalLembur)}</p>
                </div>
                <div class="bg-rose-50 border border-rose-200 rounded-2xl p-3">
                    <p class="text-[10px] font-black uppercase text-rose-700">Total Potongan</p>
                    <p class="text-sm sm:text-base font-black text-rose-800 mt-0.5 tabular-nums">${rp(totalPotongan)}</p>
                </div>
            </div>
            ${rows.length === 0
                ? `<div class="py-10 text-center text-xs font-bold text-slate-500">Belum ada data karyawan atau absensi di bulan ${esc(monthLabel)}.</div>`
                : `<div class="space-y-2.5">
                    ${rows.map(r => `
                        <div class="rounded-2xl border ${r.isPaid ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 bg-white'} p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div class="min-w-0 flex-1">
                                <div class="flex items-center gap-1.5 flex-wrap">
                                    <span class="text-xs sm:text-sm font-black text-slate-900">${esc(r.name)}</span>
                                    <span class="text-[9.5px] font-black uppercase ${r.isMonthlyMode ? 'text-blue-700 bg-blue-50 border border-blue-200' : 'text-amber-700 bg-amber-50 border border-amber-200'} px-1.5 py-0.5 rounded-md">${r.isMonthlyMode ? 'Bulanan' : 'Harian'}</span>
                                    ${r.isPaid ? `<span class="text-[9.5px] font-black uppercase text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md">Lunas</span>` : ''}
                                    ${r.paymentProof ? `<span class="text-[9.5px] font-black uppercase text-teal-800 bg-teal-100 border border-teal-200 px-1.5 py-0.5 rounded-md"><i class="fa-solid fa-paperclip mr-0.5"></i>Bukti</span>` : ''}
                                    <span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full tabular-nums">${r.hadirDays} hr hadir</span>
                                    ${r.lateCount > 0 ? `<span class="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full tabular-nums">${r.lateCount}x telat</span>` : ''}
                                    ${r.overtimeHours > 0 ? `<span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full tabular-nums">+${r.overtimeHours}j lembur</span>` : ''}
                                </div>
                                <p class="text-[11px] text-slate-500 mt-1 tabular-nums">Pokok ${rp(r.baseSalary)}${r.mealAllowance > 0 ? ` · Makan ${rp(r.mealAllowance)}` : ''}${r.customAllowanceTotal > 0 ? ` · Tunjangan ${rp(r.customAllowanceTotal)}` : ''} · Lembur ${rp(r.overtimePay)} · Bonus ${rp(r.bonus)} · Potongan <span class="text-rose-600 font-bold">-${rp(r.totalDeduction)}</span>${r.customTaxTotal > 0 ? ` (pajak ${rp(r.customTaxTotal)})` : ''}</p>
                            </div>
                            <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                <div class="text-left sm:text-right">
                                    <p class="text-[9.5px] font-bold uppercase text-slate-400">Diterima</p>
                                    <p class="text-sm font-black text-emerald-700 tabular-nums">${rp(r.netPay)}</p>
                                </div>
                                <button type="button" data-staff="${esc(r.name)}" onclick="window.posProFeatures.openSlipGajiModal(this.dataset.staff)" class="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black cursor-pointer transition active:scale-95">Slip Gaji</button>
                            </div>
                        </div>
                    `).join('')}
                   </div>`}
        `;

    openOverlay('modal-payroll-hrd', `
        <div class="bg-white rounded-3xl w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-4 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white flex items-center gap-2"><i class="fa-solid fa-money-check-dollar text-teal-400"></i> Rekap Gaji, Lembur &amp; Potongan</h3>
                    <p class="text-[11px] text-slate-300 font-medium">Dihitung otomatis dari data HRD &amp; absensi cabang aktif</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-payroll-hrd')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between flex-wrap gap-2 shrink-0">
                <div class="flex items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-xl">
                    <button type="button" onclick="window.posProFeatures.setPayrollTab('rekap')" class="px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition ${_payrollTab === 'rekap' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}">Rekap Bulanan</button>
                    <button type="button" onclick="window.posProFeatures.setPayrollTab('aturan')" class="px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition ${_payrollTab === 'aturan' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}">Aturan Tarif</button>
                </div>
                <input type="month" value="${esc(_payrollMonth)}" onchange="window.posProFeatures.setPayrollMonth(this.value)" class="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-slate-900">
            </div>
            <div class="p-4 overflow-y-auto flex-1">${contentHtml}</div>
        </div>
    `);
}

async function openPayrollModal() {
    _payrollTab = 'rekap';
    // Tampilkan instan dari cache lokal, lalu segarkan data cloud di belakang layar
    const { merged } = collectCachedAttendanceLogs();
    _payrollLogsCache = merged;
    renderPayrollModal();
    const prevCount = merged.length;
    await fetchAttendanceForPayroll();
    const modal = document.getElementById('modal-payroll-hrd');
    if (modal && !modal.classList.contains('hidden') && _payrollLogsCache.length !== prevCount) {
        renderPayrollModal();
    }
}

function setPayrollTab(tab) {
    _payrollTab = tab;
    renderPayrollModal();
}

function setPayrollMonth(val) {
    if (val && /^\d{4}-\d{2}$/.test(val)) {
        _payrollMonth = val;
        renderPayrollModal();
    }
}

function savePayrollRules() {
    const cfg = readPayrollConfig();
    cfg.dailyWage = Math.round(toNonNegNum(document.getElementById('pr-daily-wage')?.value, 0));
    cfg.normalHoursPerDay = Math.min(24, Math.max(1, toNonNegNum(document.getElementById('pr-normal-hours')?.value, 8)));
    cfg.overtimeRatePerHour = Math.round(toNonNegNum(document.getElementById('pr-ot-rate')?.value, 0));
    cfg.lateDeductionPerEvent = Math.round(toNonNegNum(document.getElementById('pr-late-ded')?.value, 0));
    cfg.earlyLeaveDeduction = Math.round(toNonNegNum(document.getElementById('pr-early-ded')?.value, 0));
    cfg.absentDeductionPerDay = Math.round(toNonNegNum(document.getElementById('pr-absent-ded')?.value, 0));
    cfg.targetWorkDays = Math.min(31, Math.max(1, Math.round(toNonNegNum(document.getElementById('pr-target-days')?.value, 26))));
    writePayrollConfig(cfg);
    _payrollTab = 'rekap';
    renderPayrollModal();
    notify('Aturan tarif gaji & lembur berhasil disimpan.', 'success');
}

function buildAllowanceRowHtml(item = { label: '', amount: '' }) {
    return `<div data-allow-row class="flex items-center gap-1.5">
        <input type="text" data-allow-label value="${esc(item.label || '')}" placeholder="Cth: Transport / Jabatan" class="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-800">
        <input type="number" min="0" data-allow-amount value="${item.amount !== '' && item.amount !== undefined ? toNonNegNum(item.amount, 0) : ''}" placeholder="Nominal" class="w-28 bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 tabular-nums">
        <button type="button" onclick="window.posProFeatures.removeSlipCustomRow(this)" title="Hapus baris" class="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 cursor-pointer transition"><i class="fa-solid fa-trash-can text-[11px]"></i></button>
    </div>`;
}

function buildTaxRowHtml(item = { label: '', type: 'percent', value: '' }) {
    const type = item.type === 'nominal' ? 'nominal' : 'percent';
    return `<div data-tax-row class="flex items-center gap-1.5">
        <input type="text" data-tax-label value="${esc(item.label || '')}" placeholder="Cth: PPh 21 / BPJS" class="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-800">
        <select data-tax-type class="bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs font-bold text-slate-800 shrink-0">
            <option value="percent" ${type === 'percent' ? 'selected' : ''}>%</option>
            <option value="nominal" ${type === 'nominal' ? 'selected' : ''}>Rp</option>
        </select>
        <input type="number" min="0" step="0.1" data-tax-value value="${item.value !== '' && item.value !== undefined ? toNonNegNum(item.value, 0) : ''}" placeholder="Nilai" class="w-20 bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 tabular-nums">
        <button type="button" onclick="window.posProFeatures.removeSlipCustomRow(this)" title="Hapus baris" class="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 cursor-pointer transition"><i class="fa-solid fa-trash-can text-[11px]"></i></button>
    </div>`;
}

function addSlipAllowanceRow() {
    const list = document.getElementById('slip-allowances-list');
    if (!list) return;
    const emptyHint = list.querySelector('[data-empty-hint]');
    if (emptyHint) emptyHint.remove();
    list.insertAdjacentHTML('beforeend', buildAllowanceRowHtml());
}

function addSlipTaxRow() {
    const list = document.getElementById('slip-taxes-list');
    if (!list) return;
    const emptyHint = list.querySelector('[data-empty-hint]');
    if (emptyHint) emptyHint.remove();
    list.insertAdjacentHTML('beforeend', buildTaxRowHtml());
}

function removeSlipCustomRow(btn) {
    const row = btn?.closest('[data-allow-row], [data-tax-row]');
    if (!row) return;
    const parent = row.parentElement;
    row.remove();
    if (parent && parent.children.length === 0) {
        const msg = parent.id === 'slip-taxes-list'
            ? 'Belum ada potongan pajak/wajib khusus.'
            : 'Belum ada tunjangan tambahan khusus.';
        parent.innerHTML = `<p data-empty-hint class="text-[11px] text-slate-400 italic">${msg}</p>`;
    }
}

function openSlipGajiModal(staffName) {
    const targetName = String(staffName || '').trim();
    const row = computePayrollRows(_payrollMonth, _payrollLogsCache).find(r => r.name === targetName);
    if (!row) {
        notify(`Data gaji untuk "${targetName || 'karyawan'}" tidak ditemukan.`, 'warning');
        return;
    }
    const cfg = readPayrollConfig();
    const ov = getEffectiveStaffOverride(cfg, targetName, _payrollMonth);
    const monthLabel = formatPayrollMonthLabel(_payrollMonth);
    const allowRowsHtml = row.customAllowances.length > 0
        ? row.customAllowances.map(a => buildAllowanceRowHtml(a)).join('')
        : `<p data-empty-hint class="text-[11px] text-slate-400 italic">Belum ada tunjangan tambahan khusus.</p>`;
    const taxRowsHtml = row.customTaxes.length > 0
        ? row.customTaxes.map(t => buildTaxRowHtml(t)).join('')
        : `<p data-empty-hint class="text-[11px] text-slate-400 italic">Belum ada potongan pajak/wajib khusus.</p>`;

    openOverlay('modal-slip-gaji', `
        <div class="bg-white rounded-3xl w-full max-w-lg max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-4 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white truncate">Slip Gaji · ${esc(row.name)}</h3>
                    <p class="text-[11px] text-slate-300 font-medium">${esc(monthLabel)}${row.roleLabel ? ` · ${esc(row.roleLabel)}` : ''} · ${row.isMonthlyMode ? 'Gaji Tetap' : 'Harian'}</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-slip-gaji')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="p-4 overflow-y-auto space-y-4 flex-1">
                <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5 text-xs">
                    <div class="flex items-center justify-between mb-1">
                        <span class="text-[10px] font-black uppercase tracking-wider text-slate-500">Rincian Pendapatan</span>
                        <span class="text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full ${row.isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}">${row.isPaid ? 'LUNAS' : 'BELUM DIBAYAR'}</span>
                    </div>
                    <div class="flex justify-between gap-2"><span class="text-slate-600">${row.isMonthlyMode ? 'Gaji Pokok Bulanan' : `Gaji Harian (${row.hadirDays} hr × ${rp(row.dailyWage)})`}</span><span class="font-bold tabular-nums shrink-0">${rp(row.baseSalary)}</span></div>
                    ${(row.mealAllowance > 0 || row.uangMakanHarian > 0) ? `<div class="flex justify-between gap-2"><span class="text-slate-600">Uang Makan (${row.hadirDays} hr × ${rp(row.uangMakanHarian)})</span><span class="font-bold text-indigo-700 tabular-nums shrink-0">+${rp(row.mealAllowance)}</span></div>` : ''}
                    <div class="flex justify-between gap-2"><span class="text-slate-600">Lembur (${row.overtimeHours} jam)</span><span class="font-bold text-indigo-700 tabular-nums shrink-0">+${rp(row.overtimePay)}</span></div>
                    <div class="flex justify-between gap-2"><span class="text-slate-600">Bonus / Insentif</span><span class="font-bold text-indigo-700 tabular-nums shrink-0">+${rp(row.bonus)}</span></div>
                    ${row.customAllowances.map(a => `<div class="flex justify-between gap-2"><span class="text-slate-600">Tunjangan: ${esc(a.label)}</span><span class="font-bold text-indigo-700 tabular-nums shrink-0">+${rp(a.amount)}</span></div>`).join('')}
                    <div class="border-t border-slate-200/80 pt-1.5 mt-1.5">
                        <span class="text-[10px] font-black uppercase tracking-wider text-slate-500">Potongan</span>
                    </div>
                    <div class="flex justify-between gap-2"><span class="text-slate-600">Potongan Telat (${row.lateCount}x)</span><span class="font-bold text-rose-600 tabular-nums shrink-0">-${rp(row.latePenalty)}</span></div>
                    <div class="flex justify-between gap-2"><span class="text-slate-600">Potongan Pulang Awal (${row.earlyCount}x)</span><span class="font-bold text-rose-600 tabular-nums shrink-0">-${rp(row.earlyPenalty)}</span></div>
                    ${row.absentPenalty > 0 ? `<div class="flex justify-between gap-2"><span class="text-slate-600">Potongan Tidak Hadir (${row.absentDays} hr)</span><span class="font-bold text-rose-600 tabular-nums shrink-0">-${rp(row.absentPenalty)}</span></div>` : ''}
                    <div class="flex justify-between gap-2"><span class="text-slate-600">Kasbon / Pot. Lain</span><span class="font-bold text-rose-600 tabular-nums shrink-0">-${rp(row.extraDeduction)}</span></div>
                    ${row.taxItems.map(t => `<div class="flex justify-between gap-2"><span class="text-slate-600">${esc(t.label)}${t.type === 'percent' ? ` (${t.value}%)` : ''}</span><span class="font-bold text-rose-600 tabular-nums shrink-0">-${rp(t.computed)}</span></div>`).join('')}
                    <div class="border-t border-slate-300 pt-2 mt-2 flex justify-between items-center text-sm font-black text-emerald-700"><span>TOTAL DITERIMA</span><span class="tabular-nums">${rp(row.netPay)}</span></div>
                    ${row.note ? `<p class="text-[11px] italic text-slate-600 pt-1 border-t border-dashed border-slate-200">Catatan: ${esc(row.note)}</p>` : ''}
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Bonus / Insentif (Rp)</label>
                        <input type="number" min="0" id="slip-bonus" value="${toNonNegNum(ov.bonus, 0)}" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Kasbon / Pot. Lain (Rp)</label>
                        <input type="number" min="0" id="slip-extra-ded" value="${toNonNegNum(ov.extraDeduction, 0)}" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Uang Makan / Hari (Rp)</label>
                        <input type="number" min="0" id="slip-uang-makan" value="${row.uangMakanHarian}" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Status Pembayaran</label>
                        <select id="slip-pay-status" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold">
                            <option value="belum" ${!row.isPaid ? 'selected' : ''}>Belum Dibayar</option>
                            <option value="lunas" ${row.isPaid ? 'selected' : ''}>Lunas</option>
                        </select>
                    </div>
                    <div class="col-span-2">
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Gaji Bulanan Tetap (Opsional, 0 = ikut harian/HRD)</label>
                        <input type="number" min="0" id="slip-monthly-fixed" value="${ov.monthlyFixed !== undefined ? toNonNegNum(ov.monthlyFixed, 0) : row.monthlyFixed}" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    </div>
                </div>

                <div class="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-3 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[10.5px] font-black uppercase tracking-wider text-indigo-800"><i class="fa-solid fa-plus-circle mr-1"></i> Tunjangan Kustom</span>
                        <button type="button" onclick="window.posProFeatures.addSlipAllowanceRow()" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black cursor-pointer transition">+ Tambah</button>
                    </div>
                    <div id="slip-allowances-list" class="space-y-2">${allowRowsHtml}</div>
                </div>

                <div class="rounded-2xl border border-rose-100 bg-rose-50/40 p-3 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[10.5px] font-black uppercase tracking-wider text-rose-800"><i class="fa-solid fa-percent mr-1"></i> Potongan Pajak / Wajib</span>
                        <button type="button" onclick="window.posProFeatures.addSlipTaxRow()" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black cursor-pointer transition">+ Tambah</button>
                    </div>
                    <p class="text-[10px] text-rose-700/80 leading-snug">Pilih <strong>%</strong> (dihitung dari total pendapatan kotor) atau <strong>Rp</strong> (nominal tetap).</p>
                    <div id="slip-taxes-list" class="space-y-2">${taxRowsHtml}</div>
                </div>

                <div>
                    <label class="block text-[10px] font-bold text-slate-500 mb-1">Catatan Slip (Opsional)</label>
                    <input type="text" id="slip-note" value="${esc(row.note)}" placeholder="Cth: Transfer BCA / dibayar tunai" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-medium">
                </div>

                <div class="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-3 space-y-2.5">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[10.5px] font-black uppercase tracking-wider text-emerald-900"><i class="fa-solid fa-receipt mr-1"></i> Bukti Sudah Bayar</span>
                        ${row.paymentProof ? `<span class="text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white">Terlampir</span>` : `<span class="text-[9.5px] font-bold text-slate-500">Opsional</span>`}
                    </div>
                    ${row.paymentProof ? `
                        <div class="flex items-center gap-3 bg-white border border-emerald-200 rounded-xl p-2">
                            <button type="button" data-staff="${esc(row.name)}" onclick="window.posProFeatures.previewSlipPaymentProof(this.dataset.staff)" class="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100 cursor-pointer relative group" title="Klik untuk perbesar bukti">
                                <img src="${esc(row.paymentProof.dataUrl)}" alt="Bukti bayar" class="w-full h-full object-cover">
                            </button>
                            <div class="min-w-0 flex-1">
                                <p class="text-[11px] font-black text-slate-800 truncate">${esc(row.paymentProof.fileName || 'Bukti Transfer')}</p>
                                <p class="text-[10px] text-slate-500 mt-0.5">${row.paymentProof.uploadedAt ? new Date(row.paymentProof.uploadedAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}</p>
                                <div class="flex items-center gap-1.5 mt-1.5">
                                    <button type="button" data-staff="${esc(row.name)}" onclick="window.posProFeatures.previewSlipPaymentProof(this.dataset.staff)" class="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold cursor-pointer">Lihat</button>
                                    <label class="px-2 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold cursor-pointer">
                                        Ganti
                                        <input type="file" accept="image/*" class="hidden" data-staff="${esc(row.name)}" onchange="window.posProFeatures.uploadSlipPaymentProof(this.dataset.staff, this.files?.[0])">
                                    </label>
                                    <button type="button" data-staff="${esc(row.name)}" onclick="window.posProFeatures.deleteSlipPaymentProof(this.dataset.staff)" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold cursor-pointer">Hapus</button>
                                </div>
                            </div>
                        </div>
                    ` : `
                        <label class="flex flex-col items-center justify-center gap-1 border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-white/80 rounded-xl py-3 px-3 cursor-pointer transition text-center">
                            <i class="fa-solid fa-cloud-arrow-up text-emerald-600 text-lg"></i>
                            <span class="text-[11px] font-black text-emerald-900">Upload Bukti Transfer / Struk</span>
                            <span class="text-[10px] text-slate-500">JPG / PNG · otomatis dikompres &amp; set status Lunas</span>
                            <input type="file" accept="image/*" class="hidden" data-staff="${esc(row.name)}" onchange="window.posProFeatures.uploadSlipPaymentProof(this.dataset.staff, this.files?.[0])">
                        </label>
                    `}
                </div>

                <button type="button" data-staff="${esc(row.name)}" onclick="window.posProFeatures.saveStaffPayrollOverride(this.dataset.staff)" class="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black cursor-pointer transition active:scale-95"><i class="fa-solid fa-floppy-disk mr-1.5"></i> Simpan Penyesuaian Slip</button>
            </div>
            <div class="px-4 py-3 border-t border-slate-100 bg-slate-50 grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
                <button type="button" data-staff="${esc(row.name)}" onclick="window.posProFeatures.downloadSlipGajiPdf(this.dataset.staff)" title="Unduh dokumen slip gaji format PDF A4" class="py-2.5 px-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-solid fa-download"></i> Unduh PDF</button>
                <button type="button" data-staff="${esc(row.name)}" onclick="window.posProFeatures.downloadSlipGajiImage(this.dataset.staff)" title="Unduh gambar slip gaji format struk" class="py-2.5 px-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-solid fa-download"></i> Unduh Struk</button>
                <button type="button" data-staff="${esc(row.name)}" onclick="window.posProFeatures.printSlipGaji(this.dataset.staff)" title="Lihat preview lalu cetak struk thermal" class="py-2.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-solid fa-receipt text-amber-400"></i> Cetak Struk</button>
                <button type="button" data-staff="${esc(row.name)}" onclick="window.posProFeatures.shareSlipGaji(this.dataset.staff)" title="Kirim draft &amp; gambar struk ke WhatsApp" class="py-2.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-brands fa-whatsapp"></i> Kirim WA</button>
            </div>
        </div>
    `);
}

function saveStaffPayrollOverride(staffName) {
    const targetName = String(staffName || '').trim();
    if (!targetName) {
        notify('Nama karyawan tidak valid.', 'error');
        return;
    }
    const allowList = [];
    document.querySelectorAll('#slip-allowances-list [data-allow-row]').forEach(el => {
        const label = String(el.querySelector('[data-allow-label]')?.value || '').trim();
        const amount = Math.round(toNonNegNum(el.querySelector('[data-allow-amount]')?.value, 0));
        if (label) allowList.push({ label, amount });
    });
    const taxList = [];
    document.querySelectorAll('#slip-taxes-list [data-tax-row]').forEach(el => {
        const label = String(el.querySelector('[data-tax-label]')?.value || '').trim();
        const type = el.querySelector('[data-tax-type]')?.value === 'nominal' ? 'nominal' : 'percent';
        const rawVal = toNonNegNum(el.querySelector('[data-tax-value]')?.value, 0);
        const value = type === 'percent' ? Math.min(100, Math.round(rawVal * 100) / 100) : Math.round(rawVal);
        if (label) taxList.push({ label, type, value });
    });

    const cfg = readPayrollConfig();
    if (!cfg.staffOverrides) cfg.staffOverrides = {};
    const mKey = getStaffOverrideKey(targetName, _payrollMonth);
    cfg.staffOverrides[mKey] = {
        ...(cfg.staffOverrides[mKey] || {}),
        bonus: Math.round(toNonNegNum(document.getElementById('slip-bonus')?.value, 0)),
        extraDeduction: Math.round(toNonNegNum(document.getElementById('slip-extra-ded')?.value, 0)),
        uangMakanHarian: Math.round(toNonNegNum(document.getElementById('slip-uang-makan')?.value, 0)),
        monthlyFixed: Math.round(toNonNegNum(document.getElementById('slip-monthly-fixed')?.value, 0)),
        customAllowances: allowList,
        customTaxes: taxList,
        paymentStatus: document.getElementById('slip-pay-status')?.value === 'lunas' ? 'lunas' : 'belum',
        note: String(document.getElementById('slip-note')?.value || '').trim(),
        updatedAt: Date.now()
    };
    writePayrollConfig(cfg);
    renderPayrollModal();
    openSlipGajiModal(targetName);
    notify(`Penyesuaian slip gaji ${targetName} disimpan.`, 'success');
}

function buildSlipText(row) {
    const storeName = window.storeSettings?.store_title || 'Mainstay Drink';
    const branchLabel = window.storeSettings?.branch_name || window.ACTIVE_BRANCH_ID || 'Pusat';
    const monthLabel = formatPayrollMonthLabel(_payrollMonth);
    const lines = [
        `*SLIP GAJI — ${String(storeName).toUpperCase()}*`,
        `Cabang: ${branchLabel}`,
        `Nama: ${row.name}${row.roleLabel ? ` (${row.roleLabel})` : ''}`,
        `Periode: ${monthLabel}`,
        `Status: ${row.isPaid ? 'LUNAS' : 'BELUM DIBAYAR'}`,
        `------------------------`,
        row.isMonthlyMode
            ? `Gaji Pokok Bulanan: ${rp(row.baseSalary)}`
            : `Gaji Harian (${row.hadirDays} hr × ${rp(row.dailyWage)}): ${rp(row.baseSalary)}`
    ];
    if (row.mealAllowance > 0) {
        lines.push(`Uang Makan (${row.hadirDays} hr × ${rp(row.uangMakanHarian)}): +${rp(row.mealAllowance)}`);
    }
    lines.push(`Lembur (${row.overtimeHours} jam): +${rp(row.overtimePay)}`);
    if (row.bonus > 0) lines.push(`Bonus/Insentif: +${rp(row.bonus)}`);
    row.customAllowances.forEach(a => lines.push(`Tunjangan ${a.label}: +${rp(a.amount)}`));
    lines.push(`Potongan Telat (${row.lateCount}x): -${rp(row.latePenalty)}`);
    if (row.earlyPenalty > 0) lines.push(`Potongan Pulang Awal (${row.earlyCount}x): -${rp(row.earlyPenalty)}`);
    if (row.absentPenalty > 0) lines.push(`Potongan Tidak Hadir (${row.absentDays} hr): -${rp(row.absentPenalty)}`);
    if (row.extraDeduction > 0) lines.push(`Kasbon/Potongan Lain: -${rp(row.extraDeduction)}`);
    row.taxItems.forEach(t => lines.push(`${t.label}${t.type === 'percent' ? ` (${t.value}%)` : ''}: -${rp(t.computed)}`));
    lines.push(`------------------------`);
    lines.push(`*TOTAL DITERIMA: ${rp(row.netPay)}*`);
    if (row.note) lines.push(`Catatan: ${row.note}`);
    return lines.join('\n');
}

function copyTextFallback(text) {
    try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
    } catch (_) {
        return false;
    }
}

function compressProofImageFile(file, maxDim = 900, quality = 0.72) {
    return new Promise((resolve, reject) => {
        if (!file || !String(file.type || '').startsWith('image/')) {
            reject(new Error('Pilih file gambar (JPG/PNG/WebP).'));
            return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
            img.onload = () => {
                let w = img.naturalWidth || img.width;
                let h = img.naturalHeight || img.height;
                if (w > maxDim || h > maxDim) {
                    const ratio = Math.min(maxDim / w, maxDim / h);
                    w = Math.max(1, Math.round(w * ratio));
                    h = Math.max(1, Math.round(h * ratio));
                }
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, w, h);
                ctx.drawImage(img, 0, 0, w, h);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

async function uploadSlipPaymentProof(staffName, file) {
    const targetName = String(staffName || '').trim();
    if (!targetName || !file) return;
    notify('Mengompres & menyimpan bukti pembayaran...', 'info');
    try {
        const dataUrl = await compressProofImageFile(file, 900, 0.72);
        const cfg = readPayrollConfig();
        if (!cfg.staffOverrides) cfg.staffOverrides = {};
        const mKey = getStaffOverrideKey(targetName, _payrollMonth);
        cfg.staffOverrides[mKey] = {
            ...(cfg.staffOverrides[mKey] || {}),
            paymentStatus: 'lunas',
            paymentProof: {
                dataUrl,
                fileName: String(file.name || 'bukti_transfer.jpg').slice(0, 80),
                uploadedAt: Date.now()
            },
            updatedAt: Date.now()
        };
        writePayrollConfig(cfg);
        renderPayrollModal();
        openSlipGajiModal(targetName);
        notify(`Bukti bayar ${targetName} tersimpan & status otomatis Lunas.`, 'success');
    } catch (err) {
        notify(err?.message || 'Gagal mengunggah bukti pembayaran.', 'error');
    }
}

function deleteSlipPaymentProof(staffName) {
    const targetName = String(staffName || '').trim();
    if (!targetName) return;
    const cfg = readPayrollConfig();
    const mKey = getStaffOverrideKey(targetName, _payrollMonth);
    if (cfg.staffOverrides?.[mKey]) {
        delete cfg.staffOverrides[mKey].paymentProof;
        cfg.staffOverrides[mKey].updatedAt = Date.now();
        writePayrollConfig(cfg);
    }
    renderPayrollModal();
    openSlipGajiModal(targetName);
    notify(`Bukti pembayaran ${targetName} dihapus.`, 'info');
}

function previewSlipPaymentProof(staffName) {
    const targetName = String(staffName || '').trim();
    const row = computePayrollRows(_payrollMonth, _payrollLogsCache).find(r => r.name === targetName);
    if (!row?.paymentProof?.dataUrl) return;
    const uploadedStr = row.paymentProof.uploadedAt
        ? new Date(row.paymentProof.uploadedAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        : '-';
    openOverlay('modal-slip-proof-preview', `
        <div class="bg-white rounded-3xl w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white truncate">Bukti Pembayaran · ${esc(row.name)}</h3>
                    <p class="text-[10.5px] text-slate-300 truncate">${esc(row.paymentProof.fileName || 'Bukti Transfer')} · ${esc(uploadedStr)}</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-slip-proof-preview')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="p-3 bg-slate-950/90 flex-1 overflow-auto flex items-center justify-center">
                <img src="${esc(row.paymentProof.dataUrl)}" alt="Bukti pembayaran" class="max-w-full max-h-[65dvh] object-contain rounded-xl">
            </div>
            <div class="px-4 py-3 border-t border-slate-200 bg-white flex items-center justify-between gap-2 shrink-0">
                <a href="${esc(row.paymentProof.dataUrl)}" download="Bukti_Bayar_${esc(safeSlipFilename(row.name))}.jpg" class="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black text-center cursor-pointer flex items-center justify-center gap-1.5"><i class="fa-solid fa-download"></i> Unduh Bukti</a>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-slip-proof-preview')" class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">Tutup</button>
            </div>
        </div>
    `);
}

async function shareSlipGaji(staffName) {
    const targetName = String(staffName || '').trim();
    const row = computePayrollRows(_payrollMonth, _payrollLogsCache).find(r => r.name === targetName);
    if (!row) {
        notify('Data slip gaji tidak ditemukan.', 'warning');
        return;
    }
    const text = buildSlipText(row);
    notify('Menyiapkan draft & gambar struk slip gaji...', 'info');
    let pngFile = null;
    let pngBlob = null;
    let pngDataUrl = '';
    let fileName = `Struk_${safeSlipFilename(row.name)}.png`;
    try {
        const res = await captureSlipElementCanvas(targetName, 'receipt');
        if (res?.canvas) {
            pngDataUrl = res.canvas.toDataURL('image/png', 1.0);
            pngBlob = await new Promise(resolve => res.canvas.toBlob(resolve, 'image/png'));
            if (pngBlob) {
                pngFile = new File([pngBlob], fileName, { type: 'image/png' });
            }
        }
    } catch (_) {}

    if (pngFile && navigator.share) {
        try {
            if (!navigator.canShare || navigator.canShare({ files: [pngFile] })) {
                await navigator.share({
                    title: `Slip Gaji ${row.name} (${formatPayrollMonthLabel(_payrollMonth)})`,
                    text,
                    files: [pngFile]
                });
                return;
            }
        } catch (err) {
            if (err && err.name === 'AbortError') return;
        }
    }

    // Fallback: unduh gambar struk + salin draft + buka WhatsApp langsung tanpa halaman perantara
    if (pngDataUrl) {
        try {
            const link = document.createElement('a');
            link.href = pngDataUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (_) {}
    }
    if (pngBlob && navigator.clipboard && window.ClipboardItem) {
        try {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
        } catch (_) {}
    }
    try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(text);
        } else {
            copyTextFallback(text);
        }
    } catch (_) {
        copyTextFallback(text);
    }

    const cleanWa = typeof window.formatNomorWAInternasional === 'function'
        ? window.formatNomorWAInternasional(row.staffWa || '')
        : String(row.staffWa || '').replace(/\D/g, '');
    if (typeof window.openWhatsAppDirect === 'function') {
        window.openWhatsAppDirect(cleanWa, text);
    } else {
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
        const waUrl = isMobile
            ? (cleanWa ? `whatsapp://send?phone=${cleanWa}&text=${encodeURIComponent(text)}` : `whatsapp://send?text=${encodeURIComponent(text)}`)
            : (cleanWa ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`);
        window.open(waUrl, '_blank');
    }
    notify('Gambar struk diunduh & draft WA dibuka. Lampirkan gambar struk di chat!', 'success', 4200);
}

function buildSlipExportCardHtml(row) {
    const storeName = window.storeSettings?.store_title || 'Mainstay Drink';
    const branchLabel = window.storeSettings?.branch_name || window.ACTIVE_BRANCH_ID || 'Pusat';
    const storeAddress = window.storeSettings?.store_address || '';
    const monthLabel = formatPayrollMonthLabel(_payrollMonth);
    const printedAt = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
    const rowLine = (label, value, color = '#0f172a') => `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:7px 0;border-bottom:1px dashed #e2e8f0;font-size:13px;">
            <span style="color:#334155;font-weight:500;">${label}</span>
            <span style="color:${color};font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums;">${value}</span>
        </div>`;

    const earningRows = [
        rowLine(row.isMonthlyMode ? 'Gaji Pokok Bulanan' : `Gaji Harian (${row.hadirDays} hr × ${rp(row.dailyWage)})`, rp(row.baseSalary)),
        (row.mealAllowance > 0 || row.uangMakanHarian > 0) ? rowLine(`Uang Makan (${row.hadirDays} hr × ${rp(row.uangMakanHarian)})`, `+${rp(row.mealAllowance)}`, '#3730a3') : '',
        row.overtimePay > 0 || row.overtimeHours > 0 ? rowLine(`Lembur (${row.overtimeHours} jam)`, `+${rp(row.overtimePay)}`, '#3730a3') : '',
        row.bonus > 0 ? rowLine('Bonus / Insentif', `+${rp(row.bonus)}`, '#3730a3') : '',
        ...row.customAllowances.map(a => rowLine(`Tunjangan: ${esc(a.label)}`, `+${rp(a.amount)}`, '#3730a3'))
    ].filter(Boolean).join('');

    const dedRows = [
        row.latePenalty > 0 || row.lateCount > 0 ? rowLine(`Potongan Telat (${row.lateCount}×)`, `-${rp(row.latePenalty)}`, '#be123c') : '',
        row.earlyPenalty > 0 || row.earlyCount > 0 ? rowLine(`Pulang Awal (${row.earlyCount}×)`, `-${rp(row.earlyPenalty)}`, '#be123c') : '',
        row.absentPenalty > 0 ? rowLine(`Tidak Hadir (${row.absentDays} hr)`, `-${rp(row.absentPenalty)}`, '#be123c') : '',
        row.extraDeduction > 0 ? rowLine('Kasbon / Potongan Lain', `-${rp(row.extraDeduction)}`, '#be123c') : '',
        ...row.taxItems.map(t => rowLine(`${esc(t.label)}${t.type === 'percent' ? ` (${t.value}%)` : ''}`, `-${rp(t.computed)}`, '#be123c'))
    ].filter(Boolean).join('') || `<div style="padding:10px 0;font-size:12.5px;color:#94a3b8;font-style:italic;">Tidak ada potongan</div>`;

    return `
    <div style="width:760px;background:#ffffff;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;border:1px solid #cbd5e1;border-radius:20px;overflow:hidden;box-sizing:border-box;">
        <div style="background:#0f172a;color:#ffffff;padding:26px 32px;display:flex;justify-content:space-between;align-items:flex-start;gap:20px;">
            <div>
                <div style="font-size:11px;font-weight:800;letter-spacing:0.14em;color:#5eead4;text-transform:uppercase;margin-bottom:4px;">Slip Gaji Karyawan</div>
                <div style="font-size:24px;font-weight:900;letter-spacing:-0.02em;line-height:1.15;">${esc(storeName)}</div>
                <div style="font-size:12.5px;color:#cbd5e1;margin-top:4px;">Cabang ${esc(branchLabel)}${storeAddress ? ` · ${esc(storeAddress)}` : ''}</div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
                <div style="display:inline-block;padding:6px 14px;border-radius:999px;font-size:11px;font-weight:900;letter-spacing:0.08em;background:${row.isPaid ? '#10b981' : '#f59e0b'};color:${row.isPaid ? '#ffffff' : '#0f172a'};">${row.isPaid ? 'LUNAS' : 'BELUM DIBAYAR'}</div>
                <div style="font-size:12.5px;color:#e2e8f0;margin-top:8px;font-weight:600;">Periode: ${esc(monthLabel)}</div>
            </div>
        </div>

        <div style="padding:24px 32px 28px;">
            <div style="display:flex;justify-content:space-between;gap:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:14px 18px;margin-bottom:22px;">
                <div>
                    <div style="font-size:10px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.08em;">Nama Karyawan</div>
                    <div style="font-size:16px;font-weight:900;color:#0f172a;margin-top:2px;">${esc(row.name)}</div>
                    ${row.roleLabel ? `<div style="font-size:12px;color:#475569;margin-top:1px;">${esc(row.roleLabel)}</div>` : ''}
                </div>
                <div style="display:flex;gap:22px;text-align:right;">
                    <div>
                        <div style="font-size:10px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.08em;">Sistem Gaji</div>
                        <div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:3px;">${row.isMonthlyMode ? 'Bulanan Tetap' : 'Harian'}</div>
                    </div>
                    <div>
                        <div style="font-size:10px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.08em;">Kehadiran</div>
                        <div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:3px;">${row.hadirDays} hari</div>
                    </div>
                    <div>
                        <div style="font-size:10px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.08em;">Lembur</div>
                        <div style="font-size:13px;font-weight:800;color:#3730a3;margin-top:3px;">${row.overtimeHours} jam</div>
                    </div>
                </div>
            </div>

            <div style="display:flex;gap:24px;margin-bottom:20px;">
                <div style="flex:1;min-width:0;border:1px solid #e2e8f0;border-radius:14px;padding:16px 18px;">
                    <div style="font-size:11px;font-weight:900;color:#0f766e;text-transform:uppercase;letter-spacing:0.08em;padding-bottom:8px;border-bottom:2px solid #0d9488;margin-bottom:4px;">Pendapatan</div>
                    ${earningRows}
                    <div style="display:flex;justify-content:space-between;padding-top:10px;margin-top:4px;font-size:13px;font-weight:900;color:#0f766e;">
                        <span>Total Pendapatan</span>
                        <span style="font-variant-numeric:tabular-nums;">${rp(row.grossPay)}</span>
                    </div>
                </div>
                <div style="flex:1;min-width:0;border:1px solid #e2e8f0;border-radius:14px;padding:16px 18px;">
                    <div style="font-size:11px;font-weight:900;color:#be123c;text-transform:uppercase;letter-spacing:0.08em;padding-bottom:8px;border-bottom:2px solid #e11d48;margin-bottom:4px;">Potongan</div>
                    ${dedRows}
                    <div style="display:flex;justify-content:space-between;padding-top:10px;margin-top:4px;font-size:13px;font-weight:900;color:#be123c;">
                        <span>Total Potongan</span>
                        <span style="font-variant-numeric:tabular-nums;">-${rp(row.totalDeduction)}</span>
                    </div>
                </div>
            </div>

            <div style="background:#ecfdf5;border:2px solid #10b981;border-radius:16px;padding:18px 22px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
                <div>
                    <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#047857;">Total Gaji Bersih Diterima (Take Home Pay)</div>
                    ${row.note ? `<div style="font-size:12px;color:#065f46;margin-top:3px;font-style:italic;">Catatan: ${esc(row.note)}</div>` : ''}
                </div>
                <div style="font-size:26px;font-weight:900;color:#065f46;white-space:nowrap;font-variant-numeric:tabular-nums;">${rp(row.netPay)}</div>
            </div>

            <div style="display:flex;justify-content:space-between;margin-top:36px;padding:0 18px;font-size:12px;color:#334155;text-align:center;">
                <div style="width:200px;">
                    <div style="font-weight:700;margin-bottom:54px;">Diterima Oleh,</div>
                    <div style="border-top:1px solid #334155;padding-top:6px;font-weight:800;color:#0f172a;">${esc(row.name)}</div>
                </div>
                <div style="width:200px;">
                    <div style="font-weight:700;margin-bottom:54px;">Disetujui Oleh (Owner / HRD),</div>
                    <div style="border-top:1px solid #334155;padding-top:6px;font-weight:800;color:#0f172a;">${esc(storeName)}</div>
                </div>
            </div>

            <div style="margin-top:24px;padding-top:12px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:10.5px;color:#94a3b8;">
                <span>Dokumen ini dicetak otomatis oleh sistem ${esc(storeName)}.</span>
                <span>Dicetak: ${esc(printedAt)}</span>
            </div>
        </div>
    </div>`;
}

function buildSlipReceiptInnerHtml(row) {
    const storeName = window.storeSettings?.store_title || 'Mainstay Drink';
    const branchLabel = window.storeSettings?.branch_name || window.ACTIVE_BRANCH_ID || 'Pusat';
    const monthLabel = formatPayrollMonthLabel(_payrollMonth);
    const printedAt = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    const rowHtml = (l, r, extraStyle = '') => `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin:3px 0;font-size:11.5px;${extraStyle}">
            <span style="min-width:0;word-break:break-word;">${l}</span>
            <span style="white-space:nowrap;font-variant-numeric:tabular-nums;">${r}</span>
        </div>`;

    return `
        <div style="width:320px;max-width:100%;margin:0 auto;background:#ffffff;color:#111827;font-family:'Courier New',Courier,monospace;font-size:11.5px;line-height:1.4;padding:18px 16px;box-sizing:border-box;">
            <div style="text-align:center;border-bottom:1px dashed #111827;padding-bottom:10px;margin-bottom:10px;">
                <div style="font-size:15px;font-weight:900;text-transform:uppercase;letter-spacing:0.05em;">${esc(storeName)}</div>
                <div style="font-size:10.5px;font-weight:700;margin-top:2px;">STRUK SLIP GAJI KARYAWAN</div>
                <div style="font-size:10px;color:#374151;margin-top:2px;">Cabang: ${esc(branchLabel)}</div>
                <div style="font-size:10px;color:#374151;">Periode: ${esc(monthLabel)}</div>
            </div>

            <div style="border-bottom:1px dashed #111827;padding-bottom:8px;margin-bottom:8px;">
                ${rowHtml('Nama', `<strong>${esc(row.name)}</strong>`)}
                ${row.roleLabel ? rowHtml('Jabatan', esc(row.roleLabel)) : ''}
                ${rowHtml('Sistem', row.isMonthlyMode ? 'Bulanan Tetap' : 'Harian')}
                ${rowHtml('Hadir', `${row.hadirDays} hari`)}
            </div>

            <div style="font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;border-bottom:1px dotted #6b7280;padding-bottom:2px;margin:8px 0 4px;">Pendapatan</div>
            ${rowHtml(row.isMonthlyMode ? 'Gaji Pokok Bulanan' : `Gaji (${row.hadirDays} hr x ${rp(row.dailyWage)})`, rp(row.baseSalary))}
            ${(row.mealAllowance > 0 || row.uangMakanHarian > 0) ? rowHtml(`Uang Makan (${row.hadirDays} hr)`, `+${rp(row.mealAllowance)}`) : ''}
            ${rowHtml(`Lembur (${row.overtimeHours} jam)`, `+${rp(row.overtimePay)}`)}
            ${rowHtml('Bonus / Insentif', `+${rp(row.bonus)}`)}
            ${row.customAllowances.map(a => rowHtml(esc(a.label), `+${rp(a.amount)}`)).join('')}
            ${rowHtml('Subtotal Pendapatan', rp(row.grossPay), 'border-top:1px dotted #111827;margin-top:5px;padding-top:4px;font-weight:700;')}

            <div style="font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;border-bottom:1px dotted #6b7280;padding-bottom:2px;margin:10px 0 4px;">Potongan</div>
            ${rowHtml(`Pot. Telat (${row.lateCount}x)`, `-${rp(row.latePenalty)}`)}
            ${rowHtml(`Pulang Awal (${row.earlyCount}x)`, `-${rp(row.earlyPenalty)}`)}
            ${row.absentPenalty > 0 ? rowHtml(`Tdk Hadir (${row.absentDays} hr)`, `-${rp(row.absentPenalty)}`) : ''}
            ${rowHtml('Kasbon / Lain', `-${rp(row.extraDeduction)}`)}
            ${row.taxItems.map(t => rowHtml(`${esc(t.label)}${t.type === 'percent' ? ` (${t.value}%)` : ''}`, `-${rp(t.computed)}`)).join('')}
            ${rowHtml('Subtotal Potongan', `-${rp(row.totalDeduction)}`, 'border-top:1px dotted #111827;margin-top:5px;padding-top:4px;font-weight:700;')}

            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px dashed #111827;border-bottom:1px dashed #111827;margin:10px 0 8px;padding:8px 0;font-size:13.5px;font-weight:900;">
                <span>TOTAL DITERIMA</span>
                <span style="white-space:nowrap;font-variant-numeric:tabular-nums;">${rp(row.netPay)}</span>
            </div>

            <div style="text-align:center;font-size:10.5px;font-weight:900;letter-spacing:0.08em;margin:6px 0 10px;">
                ${row.isPaid ? '[ LUNAS ]' : '[ BELUM DIBAYAR ]'}
            </div>

            ${row.note ? `<div style="font-size:10px;font-style:italic;border-bottom:1px dashed #111827;padding-bottom:8px;margin-bottom:10px;">Catatan: ${esc(row.note)}</div>` : ''}

            <div style="display:flex;justify-content:space-between;gap:12px;margin-top:16px;font-size:10px;text-align:center;">
                <div style="flex:1;">
                    <div>Penerima</div>
                    <div style="margin-top:30px;border-top:1px solid #111827;padding-top:3px;font-weight:700;">${esc(row.name)}</div>
                </div>
                <div style="flex:1;">
                    <div>Owner / HRD</div>
                    <div style="margin-top:30px;border-top:1px solid #111827;padding-top:3px;font-weight:700;">${esc(storeName)}</div>
                </div>
            </div>

            <div style="text-align:center;font-size:9.5px;color:#4b5563;margin-top:14px;border-top:1px dotted #9ca3af;padding-top:6px;">
                Dicetak: ${esc(printedAt)}
            </div>
        </div>
    `;
}

async function captureSlipElementCanvas(staffName, mode = 'pdf') {
    const targetName = String(staffName || '').trim();
    const row = computePayrollRows(_payrollMonth, _payrollLogsCache).find(r => r.name === targetName);
    if (!row) {
        notify('Data slip gaji tidak ditemukan.', 'warning');
        return null;
    }
    if (typeof window.html2canvas !== 'function') {
        notify('Fitur ekspor gambar sedang dimuat. Silakan coba beberapa saat lagi.', 'warning');
        return null;
    }
    const isReceipt = mode === 'receipt';
    const host = document.createElement('div');
    host.style.cssText = isReceipt
        ? 'position:fixed;left:-10000px;top:0;z-index:-1;background:#f1f5f9;padding:20px;'
        : 'position:fixed;left:-10000px;top:0;z-index:-1;background:#ffffff;padding:24px;';
    host.innerHTML = isReceipt
        ? `<div style="display:inline-block;background:#ffffff;border:1px solid #e2e8f0;box-shadow:0 4px 12px rgba(15,23,42,0.08);border-radius:4px;overflow:hidden;">${buildSlipReceiptInnerHtml(row)}</div>`
        : buildSlipExportCardHtml(row);
    document.body.appendChild(host);
    try {
        const card = host.firstElementChild;
        const canvas = await window.html2canvas(card, {
            scale: isReceipt ? 3 : 2.5,
            backgroundColor: '#ffffff',
            useCORS: true,
            logging: false
        });
        return { canvas, row };
    } finally {
        host.remove();
    }
}

function safeSlipFilename(name) {
    const clean = String(name || 'karyawan').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'karyawan';
    return `Slip_Gaji_${clean}_${_payrollMonth}`;
}

async function downloadSlipGajiImage(staffName) {
    notify('Menyiapkan gambar struk slip gaji...', 'info');
    try {
        const res = await captureSlipElementCanvas(staffName, 'receipt');
        if (!res) return;
        const dataUrl = res.canvas.toDataURL('image/png', 1.0);
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `Struk_${safeSlipFilename(res.row.name)}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        notify(`Struk slip gaji ${res.row.name} berhasil diunduh (PNG).`, 'success');
    } catch (err) {
        console.error('[Payroll Receipt PNG]', err);
        notify('Gagal mengunduh gambar struk slip gaji. Silakan coba lagi.', 'error');
    }
}

async function downloadSlipGajiPdf(staffName) {
    notify('Menyiapkan dokumen PDF slip gaji...', 'info');
    try {
        const res = await captureSlipElementCanvas(staffName, 'pdf');
        if (!res) return;
        const { jsPDF } = await import('jspdf');
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const pageW = pdf.internal.pageSize.getWidth();
        const pageH = pdf.internal.pageSize.getHeight();
        const margin = 12;
        const usableW = pageW - margin * 2;
        const usableH = pageH - margin * 2;
        const imgData = res.canvas.toDataURL('image/png', 1.0);
        let imgW = usableW;
        let imgH = (res.canvas.height * imgW) / res.canvas.width;
        if (imgH > usableH) {
            imgH = usableH;
            imgW = (res.canvas.width * imgH) / res.canvas.height;
        }
        const x = (pageW - imgW) / 2;
        const y = margin;
        pdf.addImage(imgData, 'PNG', x, y, imgW, imgH, undefined, 'FAST');
        pdf.save(`${safeSlipFilename(res.row.name)}.pdf`);
        notify(`Dokumen PDF slip gaji ${res.row.name} berhasil diunduh.`, 'success');
    } catch (err) {
        console.error('[Payroll PDF]', err);
        notify('Gagal membuat file PDF slip gaji. Silakan coba lagi.', 'error');
    }
}

function executePrintSlipGaji(staffName) {
    const targetName = String(staffName || '').trim();
    const row = computePayrollRows(_payrollMonth, _payrollLogsCache).find(r => r.name === targetName);
    if (!row) {
        notify('Data slip gaji tidak ditemukan.', 'warning');
        return;
    }
    printHtmlViaIframe(`<!doctype html><html lang="id"><head><meta charset="utf-8"><style>
        @page { size: 80mm auto; margin: 2mm; }
        * { box-sizing: border-box; }
        body { margin: 0; padding: 0; background: #fff; color: #111827; }
    </style></head><body>${buildSlipReceiptInnerHtml(row)}</body></html>`);
}

function printSlipGaji(staffName) {
    const targetName = String(staffName || '').trim();
    const row = computePayrollRows(_payrollMonth, _payrollLogsCache).find(r => r.name === targetName);
    if (!row) {
        notify('Data slip gaji tidak ditemukan.', 'warning');
        return;
    }
    const monthLabel = formatPayrollMonthLabel(_payrollMonth);
    openOverlay('modal-slip-struk-preview', `
        <div class="bg-white rounded-3xl w-full max-w-md max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-white flex items-center gap-2 truncate"><i class="fa-solid fa-receipt text-amber-400"></i> Preview Struk Slip Gaji</h3>
                    <p class="text-[11px] text-slate-300 font-medium truncate">${esc(row.name)} · ${esc(monthLabel)} · Format Thermal 80mm</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-slip-struk-preview')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="p-4 sm:p-5 overflow-y-auto flex-1 bg-slate-100 flex justify-center items-start">
                <div class="bg-white rounded-md shadow-lg border border-slate-200/90 overflow-hidden w-full max-w-[340px]">
                    <div class="h-1.5 bg-[repeating-linear-gradient(90deg,#e2e8f0_0,#e2e8f0_6px,transparent_6px,transparent_12px)] opacity-70"></div>
                    ${buildSlipReceiptInnerHtml(row)}
                    <div class="h-1.5 bg-[repeating-linear-gradient(90deg,#e2e8f0_0,#e2e8f0_6px,transparent_6px,transparent_12px)] opacity-70"></div>
                </div>
            </div>
            <div class="px-4 py-3 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0">
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-slip-struk-preview')" class="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition">Tutup</button>
                <button type="button" data-staff="${esc(row.name)}" onclick="window.posProFeatures.downloadSlipGajiImage(this.dataset.staff)" class="flex-1 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-solid fa-download"></i> Unduh Struk</button>
                <button type="button" data-staff="${esc(row.name)}" onclick="window.posProFeatures.executePrintSlipGaji(this.dataset.staff)" class="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 transition active:scale-95"><i class="fa-solid fa-print text-amber-400"></i> Cetak Sekarang</button>
            </div>
        </div>
    `);
}

// ============================================================================
// 5. MULTI-CABANG: PERBANDINGAN PROFIT, TRANSFER STOK & MARKUP OJOL
// ============================================================================
let _mbTab = 'profit';

function readOjolConfig() {
    const def = {
        estMarginPct: 45,
        gofoodFeePct: 20,
        grabfoodFeePct: 20,
        shopeefoodFeePct: 20,
        simBasePrice: 15000
    };
    const local = safeJsonParse(localStorage.getItem(OJOL_CONFIG_KEY) || '{}', {});
    const remote = window.storeSettings?.ojol_channel_config || {};
    const unified = typeof window.getOjolMarkupConfig === 'function' ? window.getOjolMarkupConfig() : null;
    return {
        ...def,
        ...remote,
        ...local,
        ...(unified ? {
            gofoodFeePct: Number(unified.gofood ?? def.gofoodFeePct),
            grabfoodFeePct: Number(unified.grabfood ?? def.grabfoodFeePct),
            shopeefoodFeePct: Number(unified.shopeefood ?? def.shopeefoodFeePct)
        } : {})
    };
}

function writeOjolConfig(cfg) {
    try { localStorage.setItem(OJOL_CONFIG_KEY, JSON.stringify({ estMarginPct: cfg.estMarginPct, simBasePrice: cfg.simBasePrice })); } catch (_) {}
    const unifiedMarkups = {
        ...(typeof window.getOjolMarkupConfig === 'function' ? window.getOjolMarkupConfig() : { lainnya: 0, biasa: 0 }),
        grabfood: Math.max(0, Number(cfg.grabfoodFeePct ?? 20)),
        gofood: Math.max(0, Number(cfg.gofoodFeePct ?? 20)),
        shopeefood: Math.max(0, Number(cfg.shopeefoodFeePct ?? 20))
    };
    try { localStorage.setItem('mainstay_ojol_markups', JSON.stringify(unifiedMarkups)); } catch (_) {}
    try {
        if (window.storeSettings) {
            window.storeSettings.ojol_markups = unifiedMarkups;
            window.storeSettings.ojol_channel_config = { estMarginPct: cfg.estMarginPct, simBasePrice: cfg.simBasePrice };
        }
        if (typeof window.syncStoreSettingsPatch === 'function') {
            window.syncStoreSettingsPatch({
                ojol_markups: unifiedMarkups,
                ojol_channel_config: { estMarginPct: cfg.estMarginPct, simBasePrice: cfg.simBasePrice }
            });
        }
        if (typeof window.previewOjolMarkupKatalog === 'function') {
            window.previewOjolMarkupKatalog('grabfood', unifiedMarkups.grabfood);
            window.previewOjolMarkupKatalog('gofood', unifiedMarkups.gofood);
            window.previewOjolMarkupKatalog('shopeefood', unifiedMarkups.shopeefood);
        }
    } catch (_) {}
}

function readBranchTransfers() {
    const arr = safeJsonParse(localStorage.getItem(BRANCH_TRANSFERS_KEY) || '[]', []);
    return Array.isArray(arr) ? arr : [];
}

function writeBranchTransfers(arr) {
    try { localStorage.setItem(BRANCH_TRANSFERS_KEY, JSON.stringify(arr.slice(0, 100))); } catch (_) {}
}

function getAllBranchesList() {
    const branches = window.globalBranches || {};
    const list = [{ id: 'pusat', name: window.pusatStoreSettings?.banner_location_label || 'Pusat Utama' }];
    Object.keys(branches).forEach(bid => {
        list.push({ id: bid, name: branches[bid]?.name || bid });
    });
    return list;
}

function renderMultiBranchModal() {
    const branches = getAllBranchesList();
    const ojolCfg = readOjolConfig();
    const transfers = readBranchTransfers();
    const cache = window._branchMetricsCache || {};

    let bodyHtml = '';
    if (_mbTab === 'profit') {
        const rows = branches.map(b => {
            const m = cache[b.id] || {};
            const omzet = Number(m.todayOmzet || 0);
            const orders = Number(m.todayOrders || 0);
            const target = Number(m.targetOmzet || 0);
            const estProfit = Math.round(omzet * (Number(ojolCfg.estMarginPct || 45) / 100));
            const aov = orders > 0 ? Math.round(omzet / orders) : 0;
            const pctTarget = target > 0 ? Math.min(100, Math.round((omzet / target) * 100)) : 0;
            return { ...b, omzet, orders, target, estProfit, aov, pctTarget };
        }).sort((a, b) => b.omzet - a.omzet);

        const maxOmzet = Math.max(1, ...rows.map(r => r.omzet));
        const totalOmzet = rows.reduce((a, r) => a + r.omzet, 0);
        const totalProfit = rows.reduce((a, r) => a + r.estProfit, 0);

        bodyHtml = `
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-4">
                <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3">
                    <p class="text-[10px] font-black uppercase text-slate-400">Omzet Hari Ini</p>
                    <p class="text-sm sm:text-base font-black text-slate-900 mt-0.5 tabular-nums">${rp(totalOmzet)}</p>
                </div>
                <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
                    <p class="text-[10px] font-black uppercase text-emerald-700">Est. Laba (${ojolCfg.estMarginPct}%)</p>
                    <p class="text-sm sm:text-base font-black text-emerald-800 mt-0.5 tabular-nums">${rp(totalProfit)}</p>
                </div>
                <div class="col-span-2 sm:col-span-1 bg-indigo-50 border border-indigo-200 rounded-2xl p-3 flex items-center justify-between gap-2">
                    <div>
                        <p class="text-[10px] font-black uppercase text-indigo-700">Asumsi Margin</p>
                        <p class="text-xs font-bold text-indigo-900">${ojolCfg.estMarginPct}% bersih</p>
                    </div>
                    <input type="number" min="5" max="95" value="${ojolCfg.estMarginPct}" onchange="window.posProFeatures.updateEstMargin(this.value)" class="w-14 bg-white border border-indigo-200 rounded-lg px-2 py-1 text-xs font-black text-center tabular-nums">
                </div>
            </div>
            <div class="space-y-2.5">
                ${rows.map((r, idx) => `
                    <div class="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <div class="flex items-center gap-2 min-w-0">
                                <span class="w-6 h-6 rounded-lg ${idx === 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'} text-[11px] font-black flex items-center justify-center shrink-0">#${idx + 1}</span>
                                <span class="text-xs sm:text-sm font-black text-slate-900 truncate">${esc(r.name)}</span>
                            </div>
                            <span class="text-xs sm:text-sm font-black text-emerald-700 tabular-nums shrink-0">${rp(r.omzet)}</span>
                        </div>
                        <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div class="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500" style="width:${Math.max(r.omzet > 0 ? 4 : 0, Math.round((r.omzet / maxOmzet) * 100))}%"></div>
                        </div>
                        <div class="flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-500 font-semibold tabular-nums">
                            <span>${r.orders} transaksi · Rata-rata ${rp(r.aov)}</span>
                            <span>Est. Laba: <strong class="text-emerald-700">${rp(r.estProfit)}</strong>${r.target > 0 ? ` · ${r.pctTarget}% target` : ''}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } else if (_mbTab === 'transfer') {
        const opts = branches.map(b => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join('');
        bodyHtml = `
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5 mb-4">
                <p class="text-[11px] font-black text-slate-800 uppercase tracking-wide">Catat Kirim / Transfer Stok</p>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <select id="trf-from" class="bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold">${opts}</select>
                    <select id="trf-to" class="bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold">${opts}</select>
                    <input type="text" id="trf-item" placeholder="Nama bahan (mis: Susu UHT)" class="col-span-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold">
                </div>
                <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    <input type="number" id="trf-qty" placeholder="Jumlah" min="1" value="1" class="bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    <input type="text" id="trf-unit" placeholder="Satuan (pack/ltr)" value="pcs" class="bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold">
                    <button type="button" onclick="window.posProFeatures.addBranchTransfer()" class="col-span-1 sm:col-span-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2 text-xs font-black cursor-pointer transition active:scale-95">
                        <i class="fa-solid fa-paper-plane mr-1"></i> Catat Transfer
                    </button>
                </div>
            </div>
            <div class="space-y-2">
                ${transfers.length === 0
                    ? `<p class="py-8 text-center text-xs font-bold text-slate-400">Belum ada riwayat transfer stok antar cabang.</p>`
                    : transfers.map(t => {
                        const statusCls = t.status === 'Diterima'
                            ? 'bg-emerald-100 text-emerald-700'
                            : (t.status === 'Dibatalkan' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800');
                        return `
                            <div class="rounded-2xl border border-slate-200 bg-white p-3 flex items-center justify-between gap-2 flex-wrap">
                                <div class="min-w-0">
                                    <p class="text-xs font-black text-slate-900">${esc(t.item)} <span class="text-indigo-600 tabular-nums">(${esc(t.qty)} ${esc(t.unit)})</span></p>
                                    <p class="text-[11px] text-slate-500 font-semibold">${esc(t.fromName)} → ${esc(t.toName)} · ${esc(t.date)}</p>
                                </div>
                                <div class="flex items-center gap-1.5">
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${statusCls}">${esc(t.status)}</span>
                                    ${t.status === 'Dikirim' ? `
                                        <button type="button" onclick="window.posProFeatures.setTransferStatus('${esc(t.id)}', 'Diterima')" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-black cursor-pointer">Terima</button>
                                        <button type="button" onclick="window.posProFeatures.setTransferStatus('${esc(t.id)}', 'Dibatalkan')" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 text-[10px] font-black cursor-pointer">Batal</button>
                                    ` : ''}
                                </div>
                            </div>
                        `;
                    }).join('')}
            </div>
        `;
    } else {
        const base = Math.max(1000, Number(ojolCfg.simBasePrice || 15000));
        const calcRec = (feePct) => {
            const f = Math.min(80, Math.max(0, Number(feePct || 0))) / 100;
            const rec = Math.ceil((base / (1 - f)) / 500) * 500;
            const net = Math.round(rec * (1 - f));
            return { rec, net, diff: net - base };
        };
        const channels = [
            { id: 'gofood', label: 'GoFood', fee: ojolCfg.gofoodFeePct, color: 'text-emerald-700' },
            { id: 'grabfood', label: 'GrabFood', fee: ojolCfg.grabfoodFeePct, color: 'text-green-700' },
            { id: 'shopeefood', label: 'ShopeeFood', fee: ojolCfg.shopeefoodFeePct, color: 'text-orange-600' }
        ];
        bodyHtml = `
            <div class="space-y-3">
                <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 flex items-center justify-between gap-3 flex-wrap">
                    <div>
                        <p class="text-xs font-black text-slate-900">Simulator Harga Menu Offline → Ojol</p>
                        <p class="text-[11px] text-slate-500">Hitung harga jual ideal agar uang diterima tetap sama dengan offline.</p>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <span class="text-xs font-bold text-slate-500">Rp</span>
                        <input type="number" id="ojol-sim-base" value="${base}" step="500" class="w-24 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-black tabular-nums">
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    ${channels.map(ch => {
                        const res = calcRec(ch.fee);
                        return `
                            <div class="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2">
                                <div class="flex items-center justify-between">
                                    <span class="text-xs font-black ${ch.color}">${ch.label}</span>
                                    <div class="flex items-center gap-1">
                                        <input type="number" id="ojol-fee-${ch.id}" min="0" max="70" value="${ch.fee}" class="w-12 bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-1 text-xs font-black text-center tabular-nums">
                                        <span class="text-[10px] font-bold text-slate-400">%</span>
                                    </div>
                                </div>
                                <div class="pt-1 border-t border-slate-100 text-[11px] space-y-0.5 tabular-nums">
                                    <p class="text-slate-500">Harga Rekomendasi:</p>
                                    <p class="text-sm font-black text-slate-900">${rp(res.rec)}</p>
                                    <p class="text-[10.5px] text-emerald-700 font-bold">Bersih diterima: ${rp(res.net)}</p>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
                <div class="flex justify-end">
                    <button type="button" onclick="window.posProFeatures.saveOjolMarkup()" class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer transition active:scale-95">
                        <i class="fa-solid fa-floppy-disk mr-1.5 text-amber-400"></i> Simpan &amp; Hitung Ulang
                    </button>
                </div>
            </div>
        `;
    }

    openOverlay('modal-multi-branch-pro', `
        <div class="bg-white rounded-3xl w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-4 flex items-center justify-between gap-3 shrink-0">
                <div>
                    <h3 class="text-sm font-black text-white flex items-center gap-2"><i class="fa-solid fa-scale-balanced text-indigo-400"></i> Profit Multi-Cabang &amp; Transfer Stok</h3>
                    <p class="text-[11px] text-slate-300 font-medium">Pantau performa outlet, mutasi stok &amp; kalkulator harga Ojol</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-multi-branch-pro')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-1.5 overflow-x-auto shrink-0">
                <button type="button" onclick="window.posProFeatures.setMultiBranchTab('profit')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer transition ${_mbTab === 'profit' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'}">Profit Cabang</button>
                <button type="button" onclick="window.posProFeatures.setMultiBranchTab('transfer')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer transition ${_mbTab === 'transfer' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'}">Transfer Stok (${transfers.length})</button>
                <button type="button" onclick="window.posProFeatures.setMultiBranchTab('ojol')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer transition ${_mbTab === 'ojol' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'}">Markup Ojol</button>
            </div>
            <div class="p-4 overflow-y-auto flex-1">${bodyHtml}</div>
        </div>
    `);
}

function openMultiBranchModal() {
    _mbTab = 'profit';
    renderMultiBranchModal();
}

function setMultiBranchTab(tab) {
    _mbTab = tab;
    renderMultiBranchModal();
}

function updateEstMargin(val) {
    const cfg = readOjolConfig();
    cfg.estMarginPct = Math.max(5, Math.min(95, Number(val || 45)));
    writeOjolConfig(cfg);
    renderMultiBranchModal();
}

function addBranchTransfer() {
    const fromId = document.getElementById('trf-from')?.value || 'pusat';
    const toId = document.getElementById('trf-to')?.value || 'pusat';
    const item = String(document.getElementById('trf-item')?.value || '').trim();
    const qty = Math.max(1, Number(document.getElementById('trf-qty')?.value || 1));
    const unit = String(document.getElementById('trf-unit')?.value || 'pcs').trim();
    if (!item) {
        notify('Masukkan nama bahan/stok yang ditransfer.', 'warning');
        return;
    }
    if (fromId === toId) {
        notify('Cabang asal dan tujuan harus berbeda.', 'warning');
        return;
    }
    const list = getAllBranchesList();
    const fromName = list.find(b => b.id === fromId)?.name || fromId;
    const toName = list.find(b => b.id === toId)?.name || toId;
    const entry = {
        id: 'trf_' + Date.now(),
        fromId,
        fromName,
        toId,
        toName,
        item,
        qty,
        unit,
        date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        status: 'Dikirim'
    };
    const all = readBranchTransfers();
    all.unshift(entry);
    writeBranchTransfers(all);
    renderMultiBranchModal();
    notify(`Transfer ${item} ke ${toName} dicatat.`, 'success');
}

function setTransferStatus(id, status) {
    const all = readBranchTransfers().map(t => t.id === id ? { ...t, status } : t);
    writeBranchTransfers(all);
    renderMultiBranchModal();
    notify(`Status transfer diperbarui: ${status}.`, 'success');
}

function saveOjolMarkup() {
    const cfg = readOjolConfig();
    cfg.simBasePrice = Math.max(1000, Number(document.getElementById('ojol-sim-base')?.value || 15000));
    cfg.gofoodFeePct = Math.max(0, Math.min(70, Number(document.getElementById('ojol-fee-gofood')?.value || 20)));
    cfg.grabfoodFeePct = Math.max(0, Math.min(70, Number(document.getElementById('ojol-fee-grabfood')?.value || 20)));
    cfg.shopeefoodFeePct = Math.max(0, Math.min(70, Number(document.getElementById('ojol-fee-shopeefood')?.value || 20)));
    writeOjolConfig(cfg);
    renderMultiBranchModal();
    notify('Konfigurasi markup Ojol berhasil disimpan.', 'success');
}

export const posProFeatures = {
    closeOverlay,
    syncHeldBillsBadge,
    holdCurrentBill,
    recallHeldBill,
    deleteHeldBill,
    openHeldBillsModal,
    updateSplitUI,
    syncSplitPanel,
    setSplitMode,
    changePatunganCount,
    splitPatunganEvenly,
    updatePatunganRow,
    openSplitQris,
    getSplitPaymentData,
    openLabelCupModal,
    setLabelCupSize,
    toggleLabelCupItem,
    printLabelCup,
    openPayrollModal,
    setPayrollTab,
    setPayrollMonth,
    savePayrollRules,
    openSlipGajiModal,
    addSlipAllowanceRow,
    addSlipTaxRow,
    removeSlipCustomRow,
    saveStaffPayrollOverride,
    uploadSlipPaymentProof,
    deleteSlipPaymentProof,
    previewSlipPaymentProof,
    shareSlipGaji,
    downloadSlipGajiPdf,
    downloadSlipGajiImage,
    executePrintSlipGaji,
    printSlipGaji,
    openMultiBranchModal,
    setMultiBranchTab,
    updateEstMargin,
    addBranchTransfer,
    setTransferStatus,
    saveOjolMarkup
};
