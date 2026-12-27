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
    }, 280);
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
    return { ...def, ...remote, ...stored, staffOverrides: { ...(remote.staffOverrides || {}), ...(stored.staffOverrides || {}) } };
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

function parseClockMinutes(str) {
    const m = String(str || '').match(/(\d{1,2})[:.](\d{2})/);
    if (!m) return null;
    return (Number(m[1]) * 60) + Number(m[2]);
}

async function fetchAttendanceForPayroll() {
    const merged = [];
    const seen = new Set();
    const pushRec = (r) => {
        if (!r || typeof r !== 'object') return;
        const key = `${r.tanggal || ''}_${r.nama || ''}_${r.tipe || ''}_${r.waktu || r.jam || ''}`;
        if (seen.has(key)) return;
        seen.add(key);
        merged.push(r);
    };
    if (Array.isArray(window._attendanceRawLogs)) {
        window._attendanceRawLogs.forEach(pushRec);
    }
    const localLogs = safeJsonParse(localStorage.getItem('mainstay_attendance_local_logs') || '[]', []);
    if (Array.isArray(localLogs)) localLogs.forEach(pushRec);
    try {
        if (typeof window.fetchAttendanceLogsForPayroll === 'function') {
            const remoteLogs = await window.fetchAttendanceLogsForPayroll();
            if (Array.isArray(remoteLogs)) remoteLogs.forEach(pushRec);
        }
    } catch (_) {}
    _payrollLogsCache = merged;
    return merged;
}

function computePayrollRows(monthStr, logs) {
    const cfg = readPayrollConfig();
    const staffMap = (typeof window.getEffectiveBranchStaffMap === 'function' ? window.getEffectiveBranchStaffMap() : null) || window.globalStaff || {};
    const namesSet = new Set();
    Object.values(staffMap).forEach(st => {
        if (st && st.name) namesSet.add(String(st.name).trim());
    });
    logs.forEach(l => {
        if (l && l.nama && String(l.tanggal || '').startsWith(monthStr)) {
            namesSet.add(String(l.nama).trim());
        }
    });

    const names = Array.from(namesSet).filter(Boolean).sort((a, b) => a.localeCompare(b));
    return names.map((name) => {
        const staffLogs = logs.filter(l => l && String(l.nama || '').trim().toLowerCase() === name.toLowerCase() && String(l.tanggal || '').startsWith(monthStr));
        const byDay = {};
        staffLogs.forEach(l => {
            const d = String(l.tanggal || '');
            if (!d) return;
            if (!byDay[d]) byDay[d] = { inRec: null, outRec: null, late: false, earlyLeave: false };
            const tipe = String(l.tipe || '').toLowerCase();
            if (tipe.includes('masuk') || tipe === 'in') {
                byDay[d].inRec = l;
                if (/terlambat|telat|late/i.test(String(l.status || ''))) byDay[d].late = true;
            } else if (tipe.includes('pulang') || tipe === 'out') {
                byDay[d].outRec = l;
                if (l.isPulangAwal) byDay[d].earlyLeave = true;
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
                const mIn = parseClockMinutes(day.inRec.jam || day.inRec.waktu);
                const mOut = parseClockMinutes(day.outRec.jam || day.outRec.waktu);
                if (mIn !== null && mOut !== null && mOut > mIn) {
                    const workedHours = (mOut - mIn) / 60;
                    const ot = workedHours - Number(cfg.normalHoursPerDay || 8);
                    if (ot >= 0.5) overtimeHours += Math.round(ot * 2) / 2;
                }
            }
        });

        const ov = cfg.staffOverrides?.[name] || {};
        const dailyWage = Number(ov.dailyWage ?? cfg.dailyWage ?? 80000);
        const monthlyFixed = Number(ov.monthlyFixed || 0);
        const bonus = Number(ov.bonus || 0);
        const extraDeduction = Number(ov.extraDeduction || 0);

        const baseSalary = monthlyFixed > 0 ? monthlyFixed : (hadirDays * dailyWage);
        const overtimePay = Math.round(overtimeHours * Number(cfg.overtimeRatePerHour || 0));
        const latePenalty = lateCount * Number(cfg.lateDeductionPerEvent || 0);
        const earlyPenalty = earlyCount * Number(cfg.earlyLeaveDeduction || 0);
        const absentDays = Math.max(0, Number(cfg.targetWorkDays || 26) - hadirDays);
        const absentPenalty = monthlyFixed > 0 ? (absentDays * Number(cfg.absentDeductionPerDay || 0)) : 0;
        const totalDeduction = latePenalty + earlyPenalty + absentPenalty + extraDeduction;
        const netPay = Math.max(0, baseSalary + overtimePay + bonus - totalDeduction);

        return {
            name,
            hadirDays,
            lateCount,
            earlyCount,
            overtimeHours,
            dailyWage,
            monthlyFixed,
            bonus,
            extraDeduction,
            baseSalary,
            overtimePay,
            latePenalty,
            earlyPenalty,
            absentPenalty,
            totalDeduction,
            netPay
        };
    });
}

function renderPayrollModal() {
    const cfg = readPayrollConfig();
    const rows = computePayrollRows(_payrollMonth, _payrollLogsCache);
    const totalPayroll = rows.reduce((a, r) => a + r.netPay, 0);
    const totalLembur = rows.reduce((a, r) => a + r.overtimePay, 0);
    const totalPotongan = rows.reduce((a, r) => a + r.totalDeduction, 0);

    const contentHtml = _payrollTab === 'aturan'
        ? `
            <div class="space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Gaji Pokok Harian (Default)</label>
                        <input type="number" id="pr-daily-wage" value="${cfg.dailyWage}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Jam Kerja Normal / Hari</label>
                        <input type="number" id="pr-normal-hours" step="0.5" value="${cfg.normalHoursPerDay}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Tarif Lembur / Jam</label>
                        <input type="number" id="pr-ot-rate" value="${cfg.overtimeRatePerHour}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Potongan Terlambat / Kejadian</label>
                        <input type="number" id="pr-late-ded" value="${cfg.lateDeductionPerEvent}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Potongan Pulang Awal / Kejadian</label>
                        <input type="number" id="pr-early-ded" value="${cfg.earlyLeaveDeduction}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Target Hari Kerja / Bulan</label>
                        <input type="number" id="pr-target-days" value="${cfg.targetWorkDays}" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 tabular-nums">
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
                ? `<div class="py-10 text-center text-xs font-bold text-slate-500">Belum ada data karyawan atau absensi di bulan ${esc(_payrollMonth)}.</div>`
                : `<div class="space-y-2.5">
                    ${rows.map(r => `
                        <div class="rounded-2xl border border-slate-200 bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div class="min-w-0 flex-1">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span class="text-xs sm:text-sm font-black text-slate-900">${esc(r.name)}</span>
                                    <span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full tabular-nums">${r.hadirDays} hari hadir</span>
                                    ${r.lateCount > 0 ? `<span class="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full tabular-nums">${r.lateCount}x telat</span>` : ''}
                                    ${r.overtimeHours > 0 ? `<span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full tabular-nums">+${r.overtimeHours}j lembur</span>` : ''}
                                </div>
                                <p class="text-[11px] text-slate-500 mt-1 tabular-nums">Pokok ${rp(r.baseSalary)} · Lembur ${rp(r.overtimePay)} · Bonus ${rp(r.bonus)} · Potongan <span class="text-rose-600 font-bold">-${rp(r.totalDeduction)}</span></p>
                            </div>
                            <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                <div class="text-left sm:text-right">
                                    <p class="text-[9.5px] font-bold uppercase text-slate-400">Diterima</p>
                                    <p class="text-sm font-black text-emerald-700 tabular-nums">${rp(r.netPay)}</p>
                                </div>
                                <button type="button" onclick="window.posProFeatures.openSlipGajiModal('${esc(r.name)}')" class="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black cursor-pointer transition active:scale-95">Slip Gaji</button>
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
                    <p class="text-[11px] text-slate-300 font-medium">Dihitung otomatis dari data absensi cabang aktif</p>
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
    await fetchAttendanceForPayroll();
    renderPayrollModal();
}

function setPayrollTab(tab) {
    _payrollTab = tab;
    renderPayrollModal();
}

function setPayrollMonth(val) {
    if (val) _payrollMonth = val;
    renderPayrollModal();
}

function savePayrollRules() {
    const cfg = readPayrollConfig();
    cfg.dailyWage = Math.max(0, Number(document.getElementById('pr-daily-wage')?.value || 0));
    cfg.normalHoursPerDay = Math.max(1, Number(document.getElementById('pr-normal-hours')?.value || 8));
    cfg.overtimeRatePerHour = Math.max(0, Number(document.getElementById('pr-ot-rate')?.value || 0));
    cfg.lateDeductionPerEvent = Math.max(0, Number(document.getElementById('pr-late-ded')?.value || 0));
    cfg.earlyLeaveDeduction = Math.max(0, Number(document.getElementById('pr-early-ded')?.value || 0));
    cfg.targetWorkDays = Math.max(1, Number(document.getElementById('pr-target-days')?.value || 26));
    writePayrollConfig(cfg);
    _payrollTab = 'rekap';
    renderPayrollModal();
    notify('Aturan tarif gaji & lembur berhasil disimpan.', 'success');
}

function openSlipGajiModal(staffName) {
    const row = computePayrollRows(_payrollMonth, _payrollLogsCache).find(r => r.name === staffName);
    if (!row) return;
    const cfg = readPayrollConfig();
    const ov = cfg.staffOverrides?.[staffName] || {};

    openOverlay('modal-slip-gaji', `
        <div class="bg-white rounded-3xl w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div class="bg-slate-900 px-5 py-4 flex items-center justify-between gap-3 shrink-0">
                <div>
                    <h3 class="text-sm font-black text-white">Slip Gaji · ${esc(row.name)}</h3>
                    <p class="text-[11px] text-slate-300 font-medium">Periode ${esc(_payrollMonth)}</p>
                </div>
                <button type="button" onclick="window.posProFeatures.closeOverlay('modal-slip-gaji')" class="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="p-4 overflow-y-auto space-y-4 flex-1">
                <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5 text-xs">
                    <div class="flex justify-between"><span class="text-slate-600">Kehadiran (${row.hadirDays} hari)</span><span class="font-bold tabular-nums">${rp(row.baseSalary)}</span></div>
                    <div class="flex justify-between"><span class="text-slate-600">Lembur (${row.overtimeHours} jam)</span><span class="font-bold text-indigo-700 tabular-nums">+${rp(row.overtimePay)}</span></div>
                    <div class="flex justify-between"><span class="text-slate-600">Bonus / Tunjangan</span><span class="font-bold text-indigo-700 tabular-nums">+${rp(row.bonus)}</span></div>
                    <div class="flex justify-between"><span class="text-slate-600">Potongan Telat (${row.lateCount}x)</span><span class="font-bold text-rose-600 tabular-nums">-${rp(row.latePenalty)}</span></div>
                    <div class="flex justify-between"><span class="text-slate-600">Potongan Pulang Awal (${row.earlyCount}x)</span><span class="font-bold text-rose-600 tabular-nums">-${rp(row.earlyPenalty)}</span></div>
                    <div class="flex justify-between"><span class="text-slate-600">Potongan Kasbon / Lain</span><span class="font-bold text-rose-600 tabular-nums">-${rp(row.extraDeduction)}</span></div>
                    <div class="border-t border-slate-200 pt-2 mt-2 flex justify-between text-sm font-black text-emerald-700"><span>TOTAL DITERIMA</span><span class="tabular-nums">${rp(row.netPay)}</span></div>
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Bonus / Tunjangan (Rp)</label>
                        <input type="number" id="slip-bonus" value="${Number(ov.bonus || 0)}" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Kasbon / Pot. Lain (Rp)</label>
                        <input type="number" id="slip-extra-ded" value="${Number(ov.extraDeduction || 0)}" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    </div>
                    <div class="col-span-2">
                        <label class="block text-[10px] font-bold text-slate-500 mb-1">Gaji Bulanan Tetap (Opsional, 0 = hitung per hari hadir)</label>
                        <input type="number" id="slip-monthly-fixed" value="${Number(ov.monthlyFixed || 0)}" class="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums">
                    </div>
                </div>
                <button type="button" onclick="window.posProFeatures.saveStaffPayrollOverride('${esc(row.name)}')" class="w-full py-2 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 text-xs font-black cursor-pointer">Terapkan Penyesuaian</button>
            </div>
            <div class="px-4 py-3 border-t border-slate-100 bg-slate-50 flex items-center gap-2 shrink-0">
                <button type="button" onclick="window.posProFeatures.printSlipGaji('${esc(row.name)}')" class="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer flex items-center justify-center gap-1.5"><i class="fa-solid fa-print text-amber-400"></i> Cetak Slip</button>
                <button type="button" onclick="window.posProFeatures.shareSlipGaji('${esc(row.name)}')" class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer flex items-center justify-center gap-1.5"><i class="fa-brands fa-whatsapp"></i> Bagikan WA</button>
            </div>
        </div>
    `);
}

function saveStaffPayrollOverride(staffName) {
    const cfg = readPayrollConfig();
    if (!cfg.staffOverrides) cfg.staffOverrides = {};
    cfg.staffOverrides[staffName] = {
        ...(cfg.staffOverrides[staffName] || {}),
        bonus: Math.max(0, Number(document.getElementById('slip-bonus')?.value || 0)),
        extraDeduction: Math.max(0, Number(document.getElementById('slip-extra-ded')?.value || 0)),
        monthlyFixed: Math.max(0, Number(document.getElementById('slip-monthly-fixed')?.value || 0))
    };
    writePayrollConfig(cfg);
    renderPayrollModal();
    openSlipGajiModal(staffName);
    notify(`Penyesuaian gaji ${staffName} disimpan.`, 'success');
}

function buildSlipText(row) {
    const storeName = window.storeSettings?.store_title || 'Mainstay Drink';
    return [
        `*SLIP GAJI — ${storeName.toUpperCase()}*`,
        `Nama: ${row.name}`,
        `Periode: ${_payrollMonth}`,
        `------------------------`,
        `Hadir: ${row.hadirDays} hari → ${rp(row.baseSalary)}`,
        `Lembur: ${row.overtimeHours} jam → +${rp(row.overtimePay)}`,
        `Bonus/Tunjangan: +${rp(row.bonus)}`,
        `Potongan Telat (${row.lateCount}x): -${rp(row.latePenalty)}`,
        `Potongan Pulang Awal (${row.earlyCount}x): -${rp(row.earlyPenalty)}`,
        `Kasbon/Potongan Lain: -${rp(row.extraDeduction)}`,
        `------------------------`,
        `*TOTAL DITERIMA: ${rp(row.netPay)}*`
    ].join('\n');
}

async function shareSlipGaji(staffName) {
    const row = computePayrollRows(_payrollMonth, _payrollLogsCache).find(r => r.name === staffName);
    if (!row) return;
    const text = buildSlipText(row);
    try {
        if (navigator.share) {
            await navigator.share({ title: `Slip Gaji ${row.name} (${_payrollMonth})`, text });
            return;
        }
    } catch (_) {}
    try {
        await navigator.clipboard.writeText(text);
        notify('Ringkasan slip gaji disalin! Siap ditempel ke WhatsApp.', 'success');
    } catch (_) {
        notify('Slip gaji siap dicetak.', 'info');
    }
}

function printSlipGaji(staffName) {
    const row = computePayrollRows(_payrollMonth, _payrollLogsCache).find(r => r.name === staffName);
    if (!row) return;
    const storeName = window.storeSettings?.store_title || 'Mainstay Drink';
    printHtmlViaIframe(`<!doctype html><html lang="id"><head><meta charset="utf-8"><style>
        @page { size: 80mm auto; margin: 4mm; }
        body { font-family: 'Courier New', monospace; font-size: 11px; color: #000; }
        h2 { text-align: center; font-size: 14px; margin-bottom: 2px; }
        .sub { text-align: center; font-size: 10px; margin-bottom: 10px; border-bottom: 1px dashed #000; padding-bottom: 6px; }
        .row { display: flex; justify-content: space-between; margin: 4px 0; }
        .total { border-top: 1px dashed #000; margin-top: 8px; padding-top: 6px; font-weight: 900; font-size: 13px; }
    </style></head><body>
        <h2>${esc(storeName)}</h2>
        <div class="sub">SLIP GAJI · PERIODE ${esc(_payrollMonth)}<br><strong>${esc(row.name)}</strong></div>
        <div class="row"><span>Hadir (${row.hadirDays} hari)</span><span>${rp(row.baseSalary)}</span></div>
        <div class="row"><span>Lembur (${row.overtimeHours} jam)</span><span>+${rp(row.overtimePay)}</span></div>
        <div class="row"><span>Bonus / Tunjangan</span><span>+${rp(row.bonus)}</span></div>
        <div class="row"><span>Pot. Telat (${row.lateCount}x)</span><span>-${rp(row.latePenalty)}</span></div>
        <div class="row"><span>Pot. Pulang Awal (${row.earlyCount}x)</span><span>-${rp(row.earlyPenalty)}</span></div>
        <div class="row"><span>Kasbon / Lain</span><span>-${rp(row.extraDeduction)}</span></div>
        <div class="row total"><span>TOTAL DITERIMA</span><span>${rp(row.netPay)}</span></div>
    </body></html>`);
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
    saveStaffPayrollOverride,
    shareSlipGaji,
    printSlipGaji,
    openMultiBranchModal,
    setMultiBranchTab,
    updateEstMargin,
    addBranchTransfer,
    setTransferStatus,
    saveOjolMarkup
};
