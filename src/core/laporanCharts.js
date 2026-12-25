// Lazy-loaded D3 Charts & Sales Trend module (extracted from app.js)
const formatUang = (num) => "Rp " + Math.round(Number(num) || 0).toLocaleString("id-ID");
const formatLocalIsoDate = (dt) => {
    if (typeof window.formatLocalIsoDate === "function") return window.formatLocalIsoDate(dt);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
};
const parseOrderDateToObj = (order) => (typeof window.parseOrderDateToObj === "function" ? window.parseOrderDateToObj(order) : new Date(Number(order?.timestamp || order?.createdAt || Date.now())));
// ==========================================
// D3.JS SALES TREND (PAST 7 DAYS REVENUE - SWIPEABLE HORIZONTAL)
// ==========================================
window.computePast7DaysRevenue = (scopedOrdersPool) => {
    const pool = [];
    const seen = new Set();
    const addOrder = (o) => {
        if (!o || typeof o !== 'object') return;
        const uid = String(o.orderId || o.id || o.firebaseKey || (o.timestamp ? String(o.timestamp) : '')).trim();
        if (uid && seen.has(uid)) return;
        if (uid) seen.add(uid);
        pool.push(o);
    };

    if (Array.isArray(scopedOrdersPool)) {
        scopedOrdersPool.forEach(addOrder);
    } else if (scopedOrdersPool && typeof scopedOrdersPool === 'object') {
        Object.values(scopedOrdersPool).forEach(addOrder);
    } else {
        Object.values(window._latestOrdersSnapshot || (typeof window.getGlobalOrdersMap === "function" ? window.getGlobalOrdersMap() : {}) || {}).forEach(addOrder);
        try {
            const cachedOffline = JSON.parse(localStorage.getItem('mainstay_offline_orders') || '[]');
            if (Array.isArray(cachedOffline)) cachedOffline.forEach(addOrder);
        } catch (e) {}
    }

    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const fullDayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        const isoDate = `${yyyy}-${mm}-${dd}`;
        const tglStr = `${dd}-${mm}-${yyyy}`;
        const dayIdx = d.getDay();

        days.push({
            date: tglStr,
            isoDate,
            shortDay: dayNames[dayIdx],
            fullDay: fullDayNames[dayIdx],
            displayLabel: i === 0 ? 'Hari Ini' : `${dayNames[dayIdx]}, ${dd} ${monthNames[d.getMonth()]}`,
            rawDate: d,
            isToday: i === 0,
            omzet: 0,
            trx: 0,
            cashAmount: 0,
            cashTrx: 0,
            qrisAmount: 0,
            qrisTrx: 0
        });
    }

    const dayMap = {};
    days.forEach(d => { dayMap[d.isoDate] = d; });

    pool.forEach(order => {
        if (!order) return;
        const status = String(order.status || '').toLowerCase().trim();
        if (status === 'batal' || status === 'dibatalkan' || status === 'cancelled' || order.isRefunded === true || order.isPreOrderCancelled === true) return;
        const ordChLow = String(order.channel || order.tipePesanan || order.source || '').toLowerCase().trim();
        if (order.isSuguhan === true || order.isComplimentary === true || ordChLow === 'suguhan') return;
        const isPre = typeof window.isPreOrderObject === 'function' ? window.isPreOrderObject(order) : Boolean(order.isPreOrder || status === 'preorder');
        const isCompleted = isPre
            ? (typeof window.isPreOrderPaidUpfront === 'function' ? window.isPreOrderPaidUpfront(order) : true)
            : ((typeof window.isSelesaiStatus === 'function' && window.isSelesaiStatus(status)) ||
                status === 'selesai' || status === 'completed' || status === 'lunas' || status === 'dapur' ||
                order.isLunas === true || order.paid === true || Boolean(order.paymentMethod));
        if (!isCompleted) return;

        const dt = (typeof window.getOrderFinancialDateObj === 'function' ? window.getOrderFinancialDateObj(order) : parseOrderDateToObj(order));
        if (!dt) return;
        const oIso = formatLocalIsoDate(dt);

        if (dayMap[oIso]) {
            const total = Number(order.totalAmount || order.total || 0);
            dayMap[oIso].omzet += total;
            dayMap[oIso].trx += 1;

            const payMethod = String((order.preOrderSubPay || '') + ' ' + (order.paymentMethod || order.payMethod || order.metode_bayar || order.metode || 'Cash')).toLowerCase();
            if (payMethod.includes('qris') || payMethod.includes('transfer') || payMethod.includes('non') || payMethod.includes('ojol') || payMethod.includes('grab') || payMethod.includes('go') || payMethod.includes('shopee')) {
                dayMap[oIso].qrisAmount += total;
                dayMap[oIso].qrisTrx += 1;
            } else {
                dayMap[oIso].cashAmount += total;
                dayMap[oIso].cashTrx += 1;
            }
        }
    });

    return days;
};

window.renderSalesTrendChart = (data) => {
    window._latestSalesTrendData = data;

    const d3Inst = window.d3 || null;
    if (!d3Inst) {
        if (typeof window.ensureD3Loaded === 'function') {
            window.ensureD3Loaded().then((loaded) => loaded && window.renderSalesTrendChart(data));
        }
        return;
    }

    const chartContainer = d3Inst.select("#sales-trend-chart");
    const tooltip = d3Inst.select("#sales-trend-tooltip");
    if (!chartContainer.node()) return;
    chartContainer.selectAll("*").remove();

    if (!data || data.length === 0) {
        chartContainer.html(`
            <div class="flex flex-col items-center justify-center h-48 w-full text-center text-slate-400">
                <i class="fa-solid fa-chart-line text-2xl text-slate-300 mb-2"></i>
                <p class="text-xs font-bold text-slate-500">Belum ada data pendapatan 7 hari terakhir</p>
            </div>
        `);
        return;
    }

    const totalOmzet = d3Inst.sum(data, d => d.omzet || 0);
    const avgOmzet = Math.round(totalOmzet / data.length);
    const maxOmzet = d3Inst.max(data, d => d.omzet || 0) || 0;
    const totalTrx = d3Inst.sum(data, d => d.trx || 0);
    const peakDay = data.find(d => (d.omzet || 0) === maxOmzet && maxOmzet > 0);

    const todayData = data[data.length - 1];
    const yesterdayData = data[data.length - 2];
    let growthBadgeHtml = `<span class="text-slate-400 font-bold text-[10px]">Stabil</span>`;
    if (yesterdayData && yesterdayData.omzet > 0) {
        const diff = todayData.omzet - yesterdayData.omzet;
        const pct = Math.round((diff / yesterdayData.omzet) * 100);
        if (pct > 0) growthBadgeHtml = `<i class="fa-solid fa-arrow-trend-up text-emerald-500 mr-1"></i>+${pct}% vs Kemarin`;
        else if (pct < 0) growthBadgeHtml = `<i class="fa-solid fa-arrow-trend-down text-rose-500 mr-1"></i>${pct}% vs Kemarin`;
        else growthBadgeHtml = `<i class="fa-solid fa-minus text-slate-400 mr-1"></i>0% vs Kemarin`;
    } else if (todayData && todayData.omzet > 0) {
        growthBadgeHtml = `<i class="fa-solid fa-arrow-trend-up text-emerald-500 mr-1"></i>+100% (Hari Ini)`;
    }

    const badgeEl = document.getElementById('sales-trend-growth-badge');
    if (badgeEl) badgeEl.innerHTML = growthBadgeHtml;
    const totalEl = document.getElementById('sales-trend-stat-total');
    if (totalEl) totalEl.innerText = formatUang(totalOmzet);
    const avgEl = document.getElementById('sales-trend-stat-avg');
    if (avgEl) avgEl.innerText = formatUang(avgOmzet);
    const peakEl = document.getElementById('sales-trend-stat-peak');
    if (peakEl) peakEl.innerText = peakDay ? `${formatUang(peakDay.omzet)} (${peakDay.shortDay})` : formatUang(0);
    const trxEl = document.getElementById('sales-trend-stat-trx');
    if (trxEl) trxEl.innerText = `${totalTrx} Transaksi`;

    const dateRangeEl = document.getElementById('sales-trend-date-range');
    if (dateRangeEl && data.length >= 7) {
        dateRangeEl.innerText = `Periode: ${data[0].date} s/d ${data[data.length - 1].date}`;
    }

    // Dimensi Lebar Longgar & Swipeable agar TIDAK gepeng di layar HP
    const scrollEl = document.getElementById('sales-trend-scroll');
    const outerWrapper = scrollEl ? scrollEl.parentElement : chartContainer.node();
    const viewportWidth = (scrollEl && scrollEl.getBoundingClientRect().width) || 320;
    const margin = { top: 26, right: 28, bottom: 38, left: 56 };
    const minStep = 74;
    const width = Math.max(viewportWidth - margin.left - margin.right, data.length * minStep, 460);
    const height = 156;

    const svg = chartContainer.append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .attr("class", "overflow-visible select-none shrink-0")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3Inst.scalePoint()
        .domain(data.map(d => d.isoDate))
        .range([0, width])
        .padding(0.25);

    const yMax = maxOmzet > 0 ? maxOmzet * 1.25 : 100000;
    const y = d3Inst.scaleLinear()
        .domain([0, yMax])
        .range([height, 0])
        .nice();

    const defs = svg.append("defs");
    const areaGradient = defs.append("linearGradient")
        .attr("id", "sales-trend-area-grad")
        .attr("x1", "0%").attr("y1", "0%")
        .attr("x2", "0%").attr("y2", "100%");
    areaGradient.append("stop").attr("offset", "0%").attr("stop-color", "#2563eb").attr("stop-opacity", 0.36);
    areaGradient.append("stop").attr("offset", "100%").attr("stop-color", "#60a5fa").attr("stop-opacity", 0.0);

    const strokeGradient = defs.append("linearGradient")
        .attr("id", "sales-trend-line-grad")
        .attr("x1", "0%").attr("y1", "0%")
        .attr("x2", "100%").attr("y2", "0%");
    strokeGradient.append("stop").attr("offset", "0%").attr("stop-color", "#3b82f6");
    strokeGradient.append("stop").attr("offset", "100%").attr("stop-color", "#1d4ed8");

    svg.append("g")
        .attr("class", "grid")
        .call(d3Inst.axisLeft(y).ticks(4).tickSize(-width).tickFormat(""))
        .selectAll(".tick line")
        .attr("stroke", "#f1f5f9")
        .attr("stroke-dasharray", "3,3");
    svg.select(".grid .domain").remove();

    if (avgOmzet > 0) {
        const avgY = y(avgOmzet);
        svg.append("line")
            .attr("x1", 0).attr("x2", width)
            .attr("y1", avgY).attr("y2", avgY)
            .attr("stroke", "#94a3b8")
            .attr("stroke-dasharray", "4,4")
            .attr("stroke-width", 1.2)
            .attr("opacity", 0.75);
        svg.append("text")
            .attr("x", width + 4).attr("y", avgY + 3)
            .attr("class", "text-[8px] font-bold fill-slate-400 select-none")
            .text("Avg");
    }

    const areaGen = d3Inst.area()
        .x(d => x(d.isoDate))
        .y0(height)
        .y1(d => y(d.omzet || 0))
        .curve(d3Inst.curveMonotoneX);

    const lineGen = d3Inst.line()
        .x(d => x(d.isoDate))
        .y(d => y(d.omzet || 0))
        .curve(d3Inst.curveMonotoneX);

    svg.append("path").datum(data).attr("fill", "url(#sales-trend-area-grad)").attr("d", areaGen);
    const pathLine = svg.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "url(#sales-trend-line-grad)")
        .attr("stroke-width", 3)
        .attr("stroke-linecap", "round")
        .attr("stroke-linejoin", "round")
        .attr("d", lineGen);

    const totalLength = pathLine.node()?.getTotalLength() || 600;
    pathLine
        .attr("stroke-dasharray", totalLength + " " + totalLength)
        .attr("stroke-dashoffset", totalLength)
        .transition().duration(700).ease(d3Inst.easeCubicOut)
        .attr("stroke-dashoffset", 0);

    const xAxis = svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3Inst.axisBottom(x).tickFormat(iso => {
            const item = data.find(d => d.isoDate === iso);
            if (!item) return iso;
            const [, m, d] = iso.split('-');
            return `${item.shortDay} ${d}/${m}`;
        }));
    xAxis.select(".domain").attr("stroke", "#e2e8f0");
    xAxis.selectAll(".tick line").remove();
    xAxis.selectAll("text").attr("class", "text-[9px] font-bold fill-slate-500").attr("dy", "10px");

    const yAxis = svg.append("g")
        .call(d3Inst.axisLeft(y).ticks(4).tickFormat(d => {
            if (d === 0) return "0";
            if (d >= 1000000) return (d / 1000000).toFixed(1).replace('.0', '') + ' jt';
            if (d >= 1000) return Math.round(d / 1000) + ' rb';
            return d;
        }));
    yAxis.select(".domain").remove();
    yAxis.selectAll(".tick line").remove();
    yAxis.selectAll("text").attr("class", "text-[9px] font-bold fill-slate-400").attr("dx", "-4px");

    const guideLine = svg.append("line")
        .attr("class", "sales-guide-line")
        .attr("y1", 0).attr("y2", height)
        .attr("stroke", "#94a3b8")
        .attr("stroke-dasharray", "3,3")
        .attr("stroke-width", 1.5)
        .style("opacity", 0)
        .style("pointer-events", "none");

    const pointsGroup = svg.append("g");
    data.forEach((d) => {
        const cx = x(d.isoDate);
        const cy = y(d.omzet || 0);
        const isPeak = peakDay && d.isoDate === peakDay.isoDate;

        if (isPeak) {
            svg.append("text")
                .attr("x", cx).attr("y", cy - 11)
                .attr("text-anchor", "middle")
                .attr("class", "text-[10px] select-none fill-amber-500 font-black")
                .text("👑");
        }

        pointsGroup.append("circle")
            .attr("cx", cx).attr("cy", cy)
            .attr("r", isPeak ? 5.5 : 4.5)
            .attr("fill", isPeak ? "#f59e0b" : "#2563eb")
            .attr("stroke", "#ffffff")
            .attr("stroke-width", 2.5);
    });

    const bandWidth = width / data.length;
    svg.append("g").selectAll(".hover-area")
        .data(data)
        .enter()
        .append("rect")
        .attr("class", "hover-area cursor-pointer")
        .attr("x", d => x(d.isoDate) - bandWidth / 2)
        .attr("y", 0)
        .attr("width", bandWidth)
        .attr("height", height)
        .attr("fill", "transparent")
        .on("mouseenter touchstart", function(event, d) {
            const cx = x(d.isoDate);
            const cy = y(d.omzet || 0);
            guideLine.attr("x1", cx).attr("x2", cx).style("opacity", 1);

            let vsAvgText = "";
            if (avgOmzet > 0) {
                const diffPct = Math.round((((d.omzet || 0) - avgOmzet) / avgOmzet) * 100);
                if (diffPct > 0) vsAvgText = `<span class="text-emerald-400 font-bold ml-1">(+${diffPct}% vs avg)</span>`;
                else if (diffPct < 0) vsAvgText = `<span class="text-rose-400 font-bold ml-1">(${diffPct}% vs avg)</span>`;
                else vsAvgText = `<span class="text-slate-400 font-bold ml-1">(Sama dgn avg)</span>`;
            }

            tooltip.html(`
                <div class="space-y-1">
                    <div class="flex items-center justify-between gap-2 border-b border-slate-700 pb-1">
                        <span class="font-black text-white text-[11px]">${d.fullDay}, ${d.date}</span>
                        ${d.isToday ? '<span class="bg-blue-600 text-white text-[8px] px-1.5 py-0.2 rounded font-black">Hari Ini</span>' : ''}
                    </div>
                    <div class="flex items-center justify-between gap-3 pt-0.5">
                        <span class="text-slate-300">Pendapatan:</span>
                        <span class="font-black text-amber-300 text-xs">${formatUang(d.omzet || 0)} ${vsAvgText}</span>
                    </div>
                    <div class="flex items-center justify-between gap-3 text-[10px] text-slate-400">
                        <span>Pesanan:</span>
                        <span class="font-bold text-white">${d.trx || 0} Transaksi</span>
                    </div>
                    <div class="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800 text-[9px]">
                        <div><span class="text-emerald-400 font-bold">Tunai:</span> ${formatUang(d.cashAmount || 0)}</div>
                        <div><span class="text-blue-400 font-bold">QRIS:</span> ${formatUang(d.qrisAmount || 0)}</div>
                    </div>
                </div>
            `).style("display", "block").style("opacity", 1);

            const wrapRect = outerWrapper.getBoundingClientRect();
            const scrollLeft = scrollEl ? scrollEl.scrollLeft : 0;
            const posX = (cx + margin.left) - scrollLeft;
            const posY = cy + margin.top;
            const tipW = tooltip.node()?.offsetWidth || 180;
            let left = posX - tipW / 2;
            if (left < 8) left = 8;
            if (left + tipW > wrapRect.width - 8) left = Math.max(8, wrapRect.width - tipW - 8);
            let top = posY - 88;
            if (top < 8) top = posY + 18;
            tooltip.style("left", `${left}px`).style("top", `${top}px`);
        })
        .on("mouseleave touchend", function() {
            guideLine.style("opacity", 0);
            tooltip.style("display", "none").style("opacity", 0);
        });

    if (scrollEl && scrollEl.scrollWidth > scrollEl.clientWidth) {
        scrollEl.scrollLeft = scrollEl.scrollWidth;
    }
};

window.renderD3Chart = (data) => {
    window._latestLaporanChartData = data;

    const d3Inst = window.d3 || null;
    if (!d3Inst) {
        if (typeof window.ensureD3Loaded === 'function') {
            window.ensureD3Loaded().then((loaded) => loaded && window.renderD3Chart(data));
        }
        return;
    }

    const chartContainer = d3Inst.select("#laporan-chart");
    const tooltip = d3Inst.select("#d3-chart-tooltip");
    if (!chartContainer.node()) return;
    chartContainer.selectAll("*").remove();

    if (!data || data.length === 0) {
        chartContainer.html(`
            <div class="flex flex-col items-center justify-center h-44 w-full text-center text-slate-400">
                <i class="fa-solid fa-chart-column text-2xl text-slate-300 mb-2"></i>
                <p class="text-xs font-bold text-slate-600">Tidak ada transaksi pada tanggal ini</p>
            </div>
        `);
        return;
    }

    const totalOmzet = d3Inst.sum(data, d => d.omzet || 0);
    const avgOmzet = data.length > 0 ? Math.round(totalOmzet / data.length) : 0;
    const maxOmzet = d3Inst.max(data, d => d.omzet || 0) || 0;
    const maxItem = data.find(d => (d.omzet || 0) === maxOmzet && maxOmzet > 0);

    const statTotalEl = document.getElementById('chart-stat-total');
    if (statTotalEl) statTotalEl.innerText = formatUang(totalOmzet);
    const statAvgEl = document.getElementById('chart-stat-avg');
    if (statAvgEl) statAvgEl.innerText = formatUang(avgOmzet);
    const statMaxEl = document.getElementById('chart-stat-max');
    if (statMaxEl) statMaxEl.innerText = formatUang(maxOmzet);

    const bestEl = document.getElementById('chart-bestseller-badge');
    if (bestEl) {
        if (maxItem) {
            const [dDd, dMm] = maxItem.date.split('-');
            bestEl.innerHTML = `<i class="fa-solid fa-crown text-amber-500 mr-1"></i>Puncak: ${dDd}/${dMm} (${formatUang(maxItem.omzet)})`;
        } else {
            bestEl.innerHTML = `<span class="text-slate-400 font-normal">Belum ada transaksi</span>`;
        }
    }

    // Dimensi Anti-Gepeng & Swipeable Horizontal
    const scrollEl = document.getElementById('laporan-chart-scroll');
    const outerWrapper = scrollEl ? scrollEl.parentElement : chartContainer.node();
    const viewportWidth = (scrollEl && scrollEl.getBoundingClientRect().width) || 320;
    const margin = { top: 26, right: 18, bottom: 38, left: 48 };
    const minStep = 52; // Jarak minimal antar tanggal supaya batang & teks tanggal tidak pernah gepeng
    const width = Math.max(viewportWidth - margin.left - margin.right, data.length * minStep, 300);
    const height = 152;

    const swipeHintEl = document.getElementById('lap-chart-swipe-hint');
    if (swipeHintEl) {
        swipeHintEl.style.display = (width + margin.left + margin.right) > viewportWidth + 10 ? 'flex' : 'none';
    }

    const svg = chartContainer.append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .attr("class", "overflow-visible select-none shrink-0")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3Inst.scaleBand()
        .domain(data.map(d => d.date))
        .range([0, width])
        .padding(0.28);

    const yMax = maxOmzet > 0 ? maxOmzet * 1.2 : 100000;
    const y = d3Inst.scaleLinear()
        .domain([0, yMax])
        .range([height, 0])
        .nice();

    const defs = svg.append("defs");
    const blueGrad = defs.append("linearGradient")
        .attr("id", "omzet-gradient-blue")
        .attr("x1", "0%").attr("y1", "0%").attr("x2", "0%").attr("y2", "100%");
    blueGrad.append("stop").attr("offset", "0%").attr("stop-color", "#3b82f6");
    blueGrad.append("stop").attr("offset", "100%").attr("stop-color", "#1d4ed8");

    const emeraldGrad = defs.append("linearGradient")
        .attr("id", "omzet-gradient-peak")
        .attr("x1", "0%").attr("y1", "0%").attr("x2", "0%").attr("y2", "100%");
    emeraldGrad.append("stop").attr("offset", "0%").attr("stop-color", "#10b981");
    emeraldGrad.append("stop").attr("offset", "100%").attr("stop-color", "#047857");

    svg.append("g")
        .attr("class", "grid")
        .call(d3Inst.axisLeft(y).ticks(4).tickSize(-width).tickFormat(""))
        .selectAll(".tick line")
        .attr("stroke", "#f1f5f9")
        .attr("stroke-dasharray", "3,3");
    svg.select(".grid .domain").remove();

    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const fullDayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    const barGroups = svg.selectAll(".bar-group")
        .data(data)
        .enter().append("g")
        .attr("class", "bar-group cursor-pointer");

    barGroups.append("rect")
        .attr("x", d => x(d.date)).attr("y", 0)
        .attr("width", x.bandwidth()).attr("height", height)
        .attr("fill", "#f8fafc").attr("rx", 5).attr("ry", 5);

    const placeTooltip = (event, d) => {
        const parts = d.date.split('-');
        const dt = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
        const fullDate = `${fullDayNames[dt.getDay()]}, ${parts[0]} ${monthNames[dt.getMonth()]} ${parts[2]}`;
        tooltip.html(`
            <div class="flex items-center gap-1.5 text-slate-300 font-bold border-b border-slate-700/60 pb-1 mb-1">
                <i class="fa-regular fa-calendar text-[9px] text-blue-400"></i>
                <span>${fullDate}</span>
            </div>
            <div class="text-amber-400 font-black text-xs leading-none mt-1">${formatUang(d.omzet)}</div>
            <div class="text-emerald-300 font-bold text-[9px] mt-1">HPP Menu: ${formatUang(d.hpp || 0)}</div>
            <div class="text-slate-300 font-bold text-[9px] mt-0.5 flex items-center justify-between gap-3">
                <span>Transaksi:</span>
                <span class="text-white font-black">${d.trx || 0} Selesai</span>
            </div>
        `);
        tooltip.classed("hidden", false);

        const wrapRect = outerWrapper.getBoundingClientRect();
        const clientX = event.touches?.[0]?.clientX ?? event.clientX ?? (wrapRect.left + wrapRect.width / 2);
        const clientY = event.touches?.[0]?.clientY ?? event.clientY ?? (wrapRect.top + wrapRect.height / 2);
        const mouseX = clientX - wrapRect.left;
        const mouseY = clientY - wrapRect.top;
        const tipW = tooltip.node()?.offsetWidth || 130;
        let leftPos = mouseX - (tipW / 2);
        if (leftPos < 8) leftPos = 8;
        if (leftPos + tipW > wrapRect.width - 8) leftPos = Math.max(8, wrapRect.width - tipW - 8);
        let topPos = mouseY - 78;
        if (topPos < 5) topPos = mouseY + 15;
        tooltip.style("left", `${leftPos}px`).style("top", `${topPos}px`);
    };

    barGroups.append("rect")
        .attr("class", "bar-rect")
        .attr("x", d => x(d.date))
        .attr("y", d => d.omzet > 0 ? y(d.omzet) : height - 3)
        .attr("width", x.bandwidth())
        .attr("height", d => d.omzet > 0 ? Math.max(height - y(d.omzet), 3) : 3)
        .attr("fill", d => {
            if (d.omzet === 0) return "#cbd5e1";
            if (maxItem && d.date === maxItem.date) return "url(#omzet-gradient-peak)";
            return "url(#omzet-gradient-blue)";
        })
        .attr("rx", 5).attr("ry", 5)
        .on("mouseenter touchstart", function(event, d) {
            d3Inst.select(this).attr("opacity", "0.85");
            placeTooltip(event, d);
        })
        .on("mousemove", function(event, d) {
            placeTooltip(event, d);
        })
        .on("mouseleave touchend", function() {
            d3Inst.select(this).attr("opacity", "1");
            tooltip.classed("hidden", true);
        });

    barGroups.each(function(d) {
        const g = d3Inst.select(this);
        const isPeak = maxItem && d.date === maxItem.date;
        if (isPeak) {
            g.append("text")
                .attr("class", "text-[10px]")
                .attr("x", x(d.date) + (x.bandwidth() / 2))
                .attr("y", y(d.omzet) - 13)
                .attr("text-anchor", "middle")
                .text("👑");
        }
        if (d.omzet > 0) {
            const labelText = d.omzet >= 1000000
                ? (d.omzet / 1000000).toFixed(1).replace('.0', '') + 'M'
                : (d.omzet >= 1000 ? Math.round(d.omzet / 1000) + 'K' : d.omzet);
            g.append("text")
                .attr("class", `label text-[8px] font-black ${isPeak ? 'fill-emerald-600' : 'fill-slate-600'}`)
                .attr("x", x(d.date) + (x.bandwidth() / 2))
                .attr("y", y(d.omzet) - 3)
                .attr("text-anchor", "middle")
                .text(labelText);
        }
    });

    const xAxis = svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3Inst.axisBottom(x).tickSize(0).tickPadding(6));
    xAxis.select(".domain").remove();
    xAxis.selectAll(".tick text").each(function(tgl) {
        const parts = tgl.split('-');
        const dt = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
        const dName = dayNames[dt.getDay()];
        const dNum = `${parts[0]}/${parts[1]}`;
        const t = d3Inst.select(this).text("").attr("class", "text-[8px] font-bold fill-slate-500");
        t.append("tspan").attr("x", 0).attr("dy", "0.8em").text(dName);
        t.append("tspan").attr("x", 0).attr("dy", "1.1em").attr("class", "text-[7px] font-semibold fill-slate-400").text(dNum);
    });

    const yAxis = svg.append("g")
        .call(d3Inst.axisLeft(y).ticks(4).tickFormat(d => {
            if (d === 0) return "0";
            if (d >= 1000000) return (d / 1000000).toFixed(1).replace('.0', '') + 'M';
            if (d >= 1000) return Math.round(d / 1000) + 'K';
            return d;
        }).tickSize(0).tickPadding(6));
    yAxis.select(".domain").remove();
    yAxis.selectAll("text").attr("class", "text-[8px] font-bold fill-slate-400");

    // Scroll ke akhir (hari terbaru) jika grafik melebar horizontal
    if (scrollEl && scrollEl.scrollWidth > scrollEl.clientWidth) {
        const idxPeak = data.findIndex(d => d.omzet > 0);
        if (idxPeak >= 0) {
            scrollEl.scrollLeft = Math.max(0, scrollEl.scrollWidth - scrollEl.clientWidth);
        }
    }
};

window.renderGlobalBranchChart = (outlets) => {
    window._latestGlobalBranchData = outlets;
    const d3Inst = window.d3 || null;
    if (!d3Inst) {
        if (typeof window.ensureD3Loaded === 'function') {
            window.ensureD3Loaded().then((loaded) => loaded && window.renderGlobalBranchChart(outlets));
        }
        return;
    }

    const chartContainer = d3Inst.select("#global-branch-chart");
    const tooltip = d3Inst.select("#global-branch-tooltip");
    if (!chartContainer.node()) return;
    chartContainer.selectAll("*").remove();

    if (!outlets || outlets.length === 0) {
        chartContainer.html(`<div class="flex items-center justify-center h-44 w-full text-xs text-slate-400 font-bold">Belum ada data outlet</div>`);
        return;
    }

    const scrollEl = document.getElementById('global-branch-scroll');
    const outerWrapper = scrollEl ? scrollEl.parentElement : chartContainer.node();
    const viewportWidth = (scrollEl && scrollEl.getBoundingClientRect().width) || 320;
    const margin = { top: 24, right: 20, bottom: 42, left: 54 };
    const minStep = 148;
    const width = Math.max(viewportWidth - margin.left - margin.right, outlets.length * minStep, 320);
    const height = 152;

    const svg = chartContainer.append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .attr("class", "overflow-visible select-none shrink-0")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x0 = d3Inst.scaleBand()
        .domain(outlets.map(o => o.label))
        .range([0, width])
        .paddingInner(0.24);

    const subKeys = ['omzet', 'biaya', 'laba'];
    const x1 = d3Inst.scaleBand()
        .domain(subKeys)
        .range([0, x0.bandwidth()])
        .padding(0.12);

    const calcBiayaTotal = (o) => (Number(o.hppTerjual) || 0) + (Number(o.bebanOps) || 0) + (Number(o.gajiPeriode) || 0) + (Number(o.wasteLoss) || 0) + (Number(o.jamuanHpp) || 0) + (Number(o.priveHpp) || 0);
    const maxVal = d3Inst.max(outlets, o => Math.max(o.omzet, calcBiayaTotal(o), Math.max(o.labaBersihHpp, 0))) || 100000;
    const y = d3Inst.scaleLinear()
        .domain([0, maxVal * 1.2])
        .range([height, 0])
        .nice();

    svg.append("g")
        .attr("class", "grid")
        .call(d3Inst.axisLeft(y).ticks(4).tickSize(-width).tickFormat(""))
        .selectAll(".tick line")
        .attr("stroke", "#f1f5f9")
        .attr("stroke-dasharray", "3,3");
    svg.select(".grid .domain").remove();

    const colorMap = { omzet: '#3b82f6', biaya: '#f59e0b', laba: '#10b981' };
    const labelMap = { omzet: 'Omzet', biaya: 'Modal+Gaji', laba: 'Laba' };

    const groups = svg.selectAll(".outlet-group")
        .data(outlets)
        .enter().append("g")
        .attr("transform", d => `translate(${x0(d.label)},0)`)
        .attr("class", "cursor-pointer");

    groups.each(function(o) {
        const g = d3Inst.select(this);
        const biayaTotal = calcBiayaTotal(o);
        const series = [
            { key: 'omzet', val: o.omzet },
            { key: 'biaya', val: biayaTotal },
            { key: 'laba', val: Math.max(o.labaBersihHpp, 0) }
        ];

        g.selectAll("rect")
            .data(series)
            .enter().append("rect")
            .attr("x", s => x1(s.key))
            .attr("y", s => s.val > 0 ? y(s.val) : height - 2)
            .attr("width", x1.bandwidth())
            .attr("height", s => s.val > 0 ? Math.max(height - y(s.val), 2) : 2)
            .attr("fill", s => colorMap[s.key])
            .attr("rx", 4);

        series.forEach(s => {
            if (s.val > 0) {
                const txt = s.val >= 1000000
                    ? (s.val / 1000000).toFixed(1).replace('.0', '') + 'M'
                    : (s.val >= 1000 ? Math.round(s.val / 1000) + 'K' : s.val);
                g.append("text")
                    .attr("x", x1(s.key) + x1.bandwidth() / 2)
                    .attr("y", y(s.val) - 4)
                    .attr("text-anchor", "middle")
                    .attr("class", "text-[7px] font-black fill-slate-600")
                    .text(txt);
            }
        });
    })
    .on("mouseenter touchstart", function(event, o) {
        const biayaTotal = calcBiayaTotal(o);
        const extraWasteSug = (Number(o.wasteLoss) || 0) + (Number(o.jamuanHpp) || 0) + (Number(o.priveHpp) || 0);
        tooltip.html(`
            <div class="font-black text-white text-[11px] border-b border-slate-700 pb-1 mb-1">${o.label} (${o.trx} Trx)</div>
            <div class="flex justify-between gap-3"><span class="text-blue-300">Omzet:</span><span class="font-black">${formatUang(o.omzet)}</span></div>
            <div class="flex justify-between gap-3"><span class="text-amber-300">HPP+Ops+Gaji${extraWasteSug > 0 ? '+W/S' : ''}:</span><span class="font-black">${formatUang(biayaTotal)}</span></div>
            ${extraWasteSug > 0 ? `<div class="flex justify-between gap-3 text-[9px] text-rose-300"><span>Waste+Suguhan+Prive:</span><span>${formatUang(extraWasteSug)}</span></div>` : ''}
            <div class="flex justify-between gap-3"><span class="text-emerald-300">Laba Bersih:</span><span class="font-black">${formatUang(o.labaBersihHpp)}</span></div>
            <div class="flex justify-between gap-3 text-[9px] text-slate-400 pt-1 border-t border-slate-800 mt-1"><span>Kulakan: ${formatUang(o.kulakan)}</span><span>Stok: ${formatUang(o.nilaiAsetStok)}</span></div>
        `).classed("hidden", false);

        const wrapRect = outerWrapper.getBoundingClientRect();
        const clientX = event.touches?.[0]?.clientX ?? event.clientX ?? (wrapRect.left + wrapRect.width / 2);
        const mouseX = clientX - wrapRect.left;
        const tipW = tooltip.node()?.offsetWidth || 160;
        let left = mouseX - tipW / 2;
        if (left < 8) left = 8;
        if (left + tipW > wrapRect.width - 8) left = Math.max(8, wrapRect.width - tipW - 8);
        tooltip.style("left", `${left}px`).style("top", `8px`);
    })
    .on("mouseleave touchend", function() {
        tooltip.classed("hidden", true);
    });

    const xAxis = svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3Inst.axisBottom(x0).tickSize(0).tickPadding(8));
    xAxis.select(".domain").remove();
    xAxis.selectAll("text")
        .attr("class", "text-[9px] font-black fill-slate-700")
        .text(lbl => lbl.length > 16 ? lbl.slice(0, 15) + '…' : lbl);

    // Legend inline top-right
    const leg = svg.append("g").attr("transform", `translate(0, -14)`);
    subKeys.forEach((k, idx) => {
        const lg = leg.append("g").attr("transform", `translate(${idx * 78}, 0)`);
        lg.append("rect").attr("width", 8).attr("height", 8).attr("rx", 2).attr("fill", colorMap[k]);
        lg.append("text").attr("x", 11).attr("y", 7).attr("class", "text-[8px] font-bold fill-slate-500").text(labelMap[k]);
    });

    const yAxis = svg.append("g")
        .call(d3Inst.axisLeft(y).ticks(4).tickFormat(d => {
            if (d === 0) return "0";
            if (d >= 1000000) return (d / 1000000).toFixed(1).replace('.0', '') + 'M';
            if (d >= 1000) return Math.round(d / 1000) + 'K';
            return d;
        }).tickSize(0).tickPadding(6));
    yAxis.select(".domain").remove();
    yAxis.selectAll("text").attr("class", "text-[8px] font-bold fill-slate-400");
};

// Registrasi Listener Resize & ResizeObserver Otomatis Responsif untuk Semua Grafik D3.js
window.redrawActiveLaporanCharts = () => {
    const hasilEl = document.getElementById('hasil-laporan');
    if (!hasilEl || hasilEl.classList.contains('hidden')) return;
    if (window._latestSalesTrendData && document.getElementById('sales-trend-chart')) {
        window.renderSalesTrendChart(window._latestSalesTrendData);
    }
    if (window._latestLaporanChartData && document.getElementById('laporan-chart')) {
        window.renderD3Chart(window._latestLaporanChartData);
    }
    if (window._latestGlobalBranchData && document.getElementById('global-branch-chart') && !document.getElementById('panel-global-outlets')?.classList.contains('hidden')) {
        window.renderGlobalBranchChart(window._latestGlobalBranchData);
    }
    if (window._latestKategoriData && document.getElementById('laporan-pie-chart')) {
        window.renderPieChart(window._latestKategoriData);
    }
};

window.attachLaporanResizeObserver = () => {
    const hasilEl = document.getElementById('hasil-laporan');
    if (!hasilEl || typeof ResizeObserver === 'undefined') return;
    if (window._laporanObservedEl === hasilEl) return;
    if (window._laporanResizeObserver) {
        try { window._laporanResizeObserver.disconnect(); } catch (e) {}
    }
    window._laporanObservedEl = hasilEl;
    let lastW = hasilEl.clientWidth;
    window._laporanResizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const newW = Math.round(entry.contentRect.width);
        if (newW <= 0 || Math.abs(newW - lastW) < 4) return;
        lastW = newW;
        clearTimeout(window._laporanResizeDebounce);
        window._laporanResizeDebounce = setTimeout(() => {
            window.redrawActiveLaporanCharts();
        }, 90);
    });
    window._laporanResizeObserver.observe(hasilEl);
};

if (!window._laporanChartsResizeBound) {
    window._laporanChartsResizeBound = true;
    window.addEventListener('resize', () => {
        clearTimeout(window._laporanResizeDebounce);
        window._laporanResizeDebounce = setTimeout(() => {
            window.redrawActiveLaporanCharts();
        }, 90);
    });
};

window.renderPieChart = (kategoriData) => {
    window._latestKategoriData = kategoriData;

    const d3Inst = window.d3 || null;
    if (!d3Inst) {
        if (typeof window.ensureD3Loaded === 'function') {
            window.ensureD3Loaded().then((loaded) => loaded && window.renderPieChart(kategoriData));
        }
        return;
    }

    const chartContainer = d3Inst.select("#laporan-pie-chart");
    const legendContainer = d3Inst.select("#pie-legend");
    const tooltip = d3Inst.select("#d3-pie-tooltip");

    if (!chartContainer.node()) return;

    chartContainer.selectAll("*").remove();
    legendContainer.selectAll("*").remove();

    // Validasi data kosong
    if (!kategoriData || Object.keys(kategoriData).length === 0) {
        chartContainer.html(`
            <div class="flex flex-col items-center justify-center h-48 text-center text-slate-400">
                <div class="w-12 h-12 shrink-0 rounded-full bg-slate-100 flex items-center justify-center text-slate-300 mb-2">
                    <i class="fa-solid fa-chart-pie text-xl"></i>
                </div>
                <p class="text-xs font-bold text-slate-600">Belum ada produk terjual</p>
                <p class="text-[10px] text-slate-400">Data rincian produk belum tersedia pada rentang waktu ini.</p>
                <button onclick="window.setFilterCepat('bulan-ini')" class="mt-2 text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-100 hover:bg-amber-100 transition">
                    <i class="fa-solid fa-layer-group mr-1"></i>Lihat Komposisi Bulan Ini
                </button>
            </div>
        `);
        const statQty = document.getElementById('pie-stat-qty');
        if (statQty) statQty.innerText = '0 Pcs';
        const statCat = document.getElementById('pie-stat-top-cat');
        if (statCat) statCat.innerText = '-';
        const statProd = document.getElementById('pie-stat-top-product');
        if (statProd) statProd.innerText = '-';
        const footerBest = document.getElementById('pie-bestseller-footer');
        if (footerBest) footerBest.innerHTML = `<span class="text-slate-400 font-normal">Belum ada transaksi</span>`;
        return;
    }

    // Normalisasi struktur data kategori (mendukung objek lengkap maupun nominal angka)
    const data = Object.entries(kategoriData).map(([catKey, val]) => {
        if (typeof val === 'number') {
            return {
                label: catKey,
                omzet: val,
                qty: 1,
                topProduct: { name: catKey, qty: 1, omzet: val },
                topProductsList: [{ name: catKey, qty: 1, omzet: val }]
            };
        }
        return {
            label: val.name || catKey,
            omzet: Number(val.omzet || 0),
            qty: Number(val.qty || 0),
            topProduct: val.topProduct || null,
            topProductsList: val.topProductsList || []
        };
    }).filter(d => d.qty > 0 || d.omzet > 0)
      .sort((a, b) => b.qty - a.qty || b.omzet - a.omzet);

    if (data.length === 0) {
        chartContainer.html(`
            <div class="flex flex-col items-center justify-center h-48 text-center text-slate-400">
                <div class="w-12 h-12 shrink-0 rounded-full bg-slate-100 flex items-center justify-center text-slate-300 mb-2">
                    <i class="fa-solid fa-chart-pie text-xl"></i>
                </div>
                <p class="text-xs font-bold text-slate-600">Belum ada penjualan selesai</p>
                <button onclick="window.setFilterCepat('bulan-ini')" class="mt-2 text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-100 hover:bg-amber-100 transition">
                    <i class="fa-solid fa-layer-group mr-1"></i>Lihat Komposisi Bulan Ini
                </button>
            </div>
        `);
        return;
    }

    // Kalkulasi Total Kuantitas dan Omzet
    const totalQty = d3Inst.sum(data, d => d.qty || 0);
    const totalOmzet = d3Inst.sum(data, d => d.omzet || 0);

    // Cari Menu Juara Terlaris Absolut di Seluruh Kategori
    let topOverallProduct = null;
    data.forEach(catItem => {
        (catItem.topProductsList || []).forEach(prod => {
            if (!topOverallProduct || prod.qty > topOverallProduct.qty || (prod.qty === topOverallProduct.qty && prod.omzet > topOverallProduct.omzet)) {
                topOverallProduct = { ...prod, category: catItem.label };
            }
        });
    });

    // Perbarui 3 Kartu Statistik di Header Panel Pie Chart
    const statQtyEl = document.getElementById('pie-stat-qty');
    if (statQtyEl) statQtyEl.innerText = `${totalQty} Pcs`;

    const statTopCatEl = document.getElementById('pie-stat-top-cat');
    if (statTopCatEl && data[0]) {
        const topCatPct = totalQty > 0 ? Math.round((data[0].qty / totalQty) * 100) : 0;
        statTopCatEl.innerText = `${data[0].label} (${topCatPct}%)`;
    }

    const statTopProdEl = document.getElementById('pie-stat-top-product');
    if (statTopProdEl) {
        statTopProdEl.innerText = topOverallProduct ? `${topOverallProduct.name} (${topOverallProduct.qty}x)` : '-';
    }

    const footerBestEl = document.getElementById('pie-bestseller-footer');
    if (footerBestEl) {
        if (topOverallProduct) {
            footerBestEl.innerHTML = `<i class="fa-solid fa-crown text-amber-500 mr-1"></i>Menu Juara: ${topOverallProduct.name} (${topOverallProduct.qty} Pcs)`;
        } else {
            footerBestEl.innerHTML = `<span class="text-slate-400 font-normal">Belum ada transaksi</span>`;
        }
    }

    // Dimensi Responsif
    const containerNode = chartContainer.node();
    const clientWidth = (containerNode && containerNode.getBoundingClientRect().width) || 300;
    const width = Math.max(clientWidth, 220);
    const height = 208; // Sesuai dengan h-52 grafik batang
    const radius = Math.min(width, height) / 2 - 12;
    const innerRadius = radius * 0.52; // Lubang Donut Modern
    const outerRadius = radius * 0.88;
    const hoverOuterRadius = radius * 0.95;

    // Palette Warna High-Contrast & Elegan
    const colorScale = d3Inst.scaleOrdinal()
        .domain(data.map(d => d.label))
        .range(["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316", "#14b8a6", "#64748b"]);

    // Buat Wadah SVG D3
    const svg = chartContainer.append("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("class", "overflow-visible select-none")
        .append("g")
        .attr("transform", `translate(${width / 2},${height / 2})`);

    // D3 Pie Layout & Generator Arc
    const pie = d3Inst.pie()
        .value(d => d.qty > 0 ? d.qty : (d.omzet || 1))
        .sort(null);

    const arc = d3Inst.arc()
        .innerRadius(innerRadius)
        .outerRadius(outerRadius)
        .cornerRadius(4)
        .padAngle(0.025);

    const hoverArc = d3Inst.arc()
        .innerRadius(innerRadius)
        .outerRadius(hoverOuterRadius)
        .cornerRadius(4)
        .padAngle(0.025);

    const arcLabel = d3Inst.arc()
        .innerRadius(radius * 0.70)
        .outerRadius(radius * 0.70);

    // Grup Donut Center (Informasi Dinamis di Tengah Lingkaran)
    const centerGroup = svg.append("g")
        .attr("class", "center-donut-info pointer-events-none");

    const centerTop = centerGroup.append("text")
        .attr("class", "fill-slate-400 text-[8px] font-black uppercase tracking-wider")
        .attr("text-anchor", "middle")
        .attr("dy", "-0.8em")
        .text("TOTAL TERJUAL");

    const centerMain = centerGroup.append("text")
        .attr("class", "fill-slate-800 text-sm font-black tracking-tight")
        .attr("text-anchor", "middle")
        .attr("dy", "0.45em")
        .text(`${totalQty} Pcs`);

    const centerSub = centerGroup.append("text")
        .attr("class", "fill-emerald-600 text-[8px] font-bold")
        .attr("text-anchor", "middle")
        .attr("dy", "1.75em")
        .text(`${data.length} Kategori`);

    // Gambar Irisan Pie Chart (Slices)
    const slices = svg.selectAll(".slice")
        .data(pie(data))
        .enter().append("g")
        .attr("class", "slice cursor-pointer");

    slices.append("path")
        .attr("d", arc)
        .attr("fill", d => colorScale(d.data.label))
        .attr("stroke", "#ffffff")
        .attr("stroke-width", "2.5px")
        .style("transition", "opacity 0.2s, transform 0.2s")
        .on("mouseenter", function(event, d) {
            d3Inst.select(this)
                .transition().duration(150)
                .attr("d", hoverArc)
                .attr("opacity", 0.9);

            const percentage = totalQty > 0 ? ((d.data.qty / totalQty) * 100).toFixed(1) : '0';

            // Perbarui Pusat Donut Secara Realtime
            centerTop.text(d.data.label.length > 11 ? d.data.label.substring(0, 10) + '..' : d.data.label);
            centerMain.text(`${percentage}%`);
            centerSub.text(`${d.data.qty} Pcs (${formatUang(d.data.omzet)})`);

            // Isi Tooltip Melayang
            let bestProductHtml = "";
            if (d.data.topProduct && d.data.topProduct.name && d.data.topProduct.name !== '-') {
                bestProductHtml = `
                    <div class="mt-1 pt-1 border-t border-slate-700/60 flex items-center justify-between text-[9px]">
                        <span class="text-amber-400 font-black flex items-center gap-1"><i class="fa-solid fa-crown text-[8px]"></i> Menu Terlaris:</span>
                        <span class="text-white font-bold truncate max-w-[130px] ml-1">${d.data.topProduct.name} (${d.data.topProduct.qty}x)</span>
                    </div>
                `;
            }

            tooltip.html(`
                <div class="flex items-center justify-between gap-2 text-slate-300 font-bold border-b border-slate-700/60 pb-1 mb-1">
                    <div class="flex items-center gap-1.5 truncate">
                        <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${colorScale(d.data.label)}"></span>
                        <span class="text-white font-black truncate">${d.data.label}</span>
                    </div>
                    <span class="bg-amber-400/20 text-amber-300 border border-amber-400/30 px-1.5 py-0.2 rounded text-[8px] font-black">${percentage}%</span>
                </div>
                <div class="flex items-center justify-between text-[9px] text-slate-300 font-bold mt-1">
                    <span>Kuantitas:</span>
                    <span class="text-white font-black">${d.data.qty} Pcs Terjual</span>
                </div>
                <div class="flex items-center justify-between text-[9px] text-slate-300 font-bold mt-0.5">
                    <span>Total Omzet:</span>
                    <span class="text-emerald-400 font-black">${formatUang(d.data.omzet)}</span>
                </div>
                ${bestProductHtml}
            `);
            tooltip.classed("hidden", false);

            // Posisi Tooltip Melayang
            const chartBox = chartContainer.node().getBoundingClientRect();
            const mouseX = event.clientX - chartBox.left;
            const mouseY = event.clientY - chartBox.top;

            const tooltipNode = tooltip.node();
            const tipWidth = tooltipNode ? tooltipNode.offsetWidth : 140;
            let leftPos = mouseX - (tipWidth / 2);
            if (leftPos < 6) leftPos = 6;
            if (leftPos + tipWidth > chartBox.width - 6) leftPos = chartBox.width - tipWidth - 6;
            let topPos = mouseY - 70;
            if (topPos < 5) topPos = mouseY + 18;

            tooltip.style("left", `${leftPos}px`).style("top", `${topPos}px`);
        })
        .on("mousemove", function(event) {
            const chartBox = chartContainer.node().getBoundingClientRect();
            const mouseX = event.clientX - chartBox.left;
            const mouseY = event.clientY - chartBox.top;

            const tooltipNode = tooltip.node();
            const tipWidth = tooltipNode ? tooltipNode.offsetWidth : 140;
            let leftPos = mouseX - (tipWidth / 2);
            if (leftPos < 6) leftPos = 6;
            if (leftPos + tipWidth > chartBox.width - 6) leftPos = chartBox.width - tipWidth - 6;
            let topPos = mouseY - 70;
            if (topPos < 5) topPos = mouseY + 18;

            tooltip.style("left", `${leftPos}px`).style("top", `${topPos}px`);
        })
        .on("mouseleave", function() {
            d3Inst.select(this)
                .transition().duration(150)
                .attr("d", arc)
                .attr("opacity", 1);

            // Kembalikan Teks Donut Center ke Status Default
            centerTop.text("TOTAL TERJUAL");
            centerMain.text(`${totalQty} Pcs`);
            centerSub.text(`${data.length} Kategori`);

            tooltip.classed("hidden", true);
        });

    // Label Persentase di atas Arc Irisan Besar (> 7%)
    slices.append("text")
        .attr("transform", d => `translate(${arcLabel.centroid(d)})`)
        .attr("text-anchor", "middle")
        .attr("class", "text-[8px] font-black fill-white pointer-events-none drop-shadow-sm")
        .text(d => {
            const pct = totalQty > 0 ? Math.round((d.data.qty / totalQty) * 100) : 0;
            return pct >= 8 ? `${pct}%` : '';
        });

    // Render Legenda Interaktif dengan Rincian Produk Terlaris Tiap Kategori
    data.forEach((d, idx) => {
        const percentage = totalQty > 0 ? ((d.qty / totalQty) * 100).toFixed(1) : '0';
        const color = colorScale(d.label);

        const card = legendContainer.append("div")
            .attr("class", "flex flex-col p-2 bg-slate-50 hover:bg-slate-100 transition rounded-xl border border-slate-100 cursor-pointer shadow-2xs")
            .on("mouseenter", () => {
                slices.filter(s => s.data.label === d.label)
                    .select("path")
                    .transition().duration(150)
                    .attr("d", hoverArc)
                    .attr("opacity", 0.9);

                centerTop.text(d.label.length > 11 ? d.label.substring(0, 10) + '..' : d.label);
                centerMain.text(`${percentage}%`);
                centerSub.text(`${d.qty} Pcs (${formatUang(d.omzet)})`);
            })
            .on("mouseleave", () => {
                slices.filter(s => s.data.label === d.label)
                    .select("path")
                    .transition().duration(150)
                    .attr("d", arc)
                    .attr("opacity", 1);

                centerTop.text("TOTAL TERJUAL");
                centerMain.text(`${totalQty} Pcs`);
                centerSub.text(`${data.length} Kategori`);
            });

        card.html(`
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-1.5 min-w-0">
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ${color}"></span>
                    <span class="text-[10px] font-black text-slate-800 truncate">${d.label}</span>
                </div>
                <span class="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 shadow-2xs">${percentage}%</span>
            </div>
            <div class="flex items-center justify-between mt-1 text-[8px] font-bold text-slate-400">
                <span>${d.qty} Pcs Terjual</span>
                <span class="text-slate-700 font-black">${formatUang(d.omzet)}</span>
            </div>
            ${d.topProduct && d.topProduct.name && d.topProduct.name !== '-' ? `
                <div class="mt-1 pt-1 border-t border-slate-200/60 text-[8px] font-bold text-amber-600 truncate flex items-center gap-1">
                    <i class="fa-solid fa-crown text-[7px] text-amber-500 shrink-0"></i>
                    <span class="truncate">Top: ${d.topProduct.name} (${d.topProduct.qty}x)</span>
                </div>
            ` : ''}
        `);
    });
};

