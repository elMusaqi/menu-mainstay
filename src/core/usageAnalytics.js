// Lazy-loaded App Usage Analytics & Ojol Commission Config module (extracted from app.js)
const _rtdb = () => window._mainstayRtdb || {};
const ref = (...args) => _rtdb().ref?.(...args);
const get = (...args) => _rtdb().get?.(...args);
const update = (...args) => _rtdb().update?.(...args);
// ==========================================
// PANEL ANALITIK PENGGUNAAN APLIKASI (PENGGANTI PANEL OJOL)
// ==========================================
window._analyticsFilterRange = window._analyticsFilterRange || 'hari-ini';
window._analyticsFilterMode = window._analyticsFilterMode || 'all';
window._cachedAnalyticsDaily = window._cachedAnalyticsDaily || {};
window._cachedAnalyticsRecentVisitors = window._cachedAnalyticsRecentVisitors || {};
window._analyticsTrackedRoles = window._analyticsTrackedRoles || new Set();

window.getLocalAnalyticsDateKey = (dateObj = new Date()) => {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

window.getOrCreateAppVisitorId = () => {
    try {
        let vid = localStorage.getItem('mainstay_visitor_id');
        if (!vid) {
            vid = 'v_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
            localStorage.setItem('mainstay_visitor_id', vid);
        }
        return vid;
    } catch (e) {
        return 'v_anon_' + Date.now().toString(36);
    }
};

window.detectVisitorDeviceDetails = async () => {
    const ua = String(navigator.userAgent || '');
    const touchPts = Number(navigator.maxTouchPoints || 0);
    const screenW = Math.min(window.screen?.width || window.innerWidth || 0, window.innerWidth || 9999);

    let highModel = '';
    let highPlatform = '';
    let highPlatformVer = '';
    try {
        if (navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === 'function') {
            const hev = await Promise.race([
                navigator.userAgentData.getHighEntropyValues(['model', 'platform', 'platformVersion']),
                new Promise(r => setTimeout(() => r(null), 600))
            ]);
            if (hev && typeof hev === 'object') {
                highModel = String(hev.model || '').trim();
                highPlatform = String(hev.platform || '').trim();
                highPlatformVer = String(hev.platformVersion || '').trim();
            }
        }
    } catch (e) {}

    // 1. Deteksi Jenis Perangkat (HP / Tablet / Desktop / Laptop)
    const isIpad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && touchPts > 1);
    const isAndroidTablet = /Android/i.test(ua) && !/Mobile/i.test(ua);
    const isGenericTablet = /Tablet|PlayBook|Silk/i.test(ua);
    const isMobileUA = /iPhone|iPod|Android.*Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua);

    let deviceType = 'desktop';
    let deviceCategory = 'PC / Laptop';
    if (isIpad || isAndroidTablet || isGenericTablet) {
        deviceType = 'tablet';
        deviceCategory = 'Tablet';
    } else if (isMobileUA || (touchPts > 1 && screenW > 0 && screenW < 768)) {
        deviceType = 'mobile';
        deviceCategory = 'HP';
    }

    // 2. Deteksi Sistem Operasi
    let osLabel = 'Lainnya';
    const andMatch = ua.match(/Android\s+([\d.]+)/i);
    const iosMatch = ua.match(/OS\s+([\d_]+)\s+like Mac OS X/i);
    if (isIpad) {
        osLabel = iosMatch ? `iPadOS ${iosMatch[1].replace(/_/g, '.')}` : 'iPadOS';
    } else if (/iPhone|iPod/i.test(ua)) {
        osLabel = iosMatch ? `iOS ${iosMatch[1].replace(/_/g, '.')}` : 'iOS';
    } else if (andMatch) {
        osLabel = `Android ${andMatch[1]}`;
    } else if (/Windows NT 10\.0/i.test(ua)) {
        osLabel = (highPlatformVer && Number(highPlatformVer.split('.')[0]) >= 13) ? 'Windows 11' : 'Windows 10/11';
    } else if (/Windows NT/i.test(ua)) {
        osLabel = 'Windows';
    } else if (/CrOS/i.test(ua)) {
        osLabel = 'ChromeOS';
    } else if (/Mac OS X/i.test(ua)) {
        osLabel = 'macOS';
    } else if (/Linux/i.test(ua)) {
        osLabel = 'Linux';
    } else if (highPlatform) {
        osLabel = highPlatform;
    }

    // 3. Deteksi Browser
    let browserLabel = 'Browser';
    if (/EdgA?|Edge/i.test(ua)) browserLabel = 'Edge';
    else if (/SamsungBrowser/i.test(ua)) browserLabel = 'Samsung Internet';
    else if (/OPR|Opera/i.test(ua)) browserLabel = 'Opera';
    else if (/Firefox|FxiOS/i.test(ua)) browserLabel = 'Firefox';
    else if (/Chrome|CriOS/i.test(ua)) browserLabel = 'Chrome';
    else if (/Safari/i.test(ua)) browserLabel = 'Safari';
    else if (/wv\)|WebView/i.test(ua)) browserLabel = 'WebView';

    // 4. Deteksi Merk & Model Perangkat
    const rawModelCandidate = highModel || ((() => {
        const m = ua.match(/Android\s+[\d.]+;\s*(?:[^;]*;\s*)?([^;)]+?)(?:\s+Build\/|;|\))/i);
        return m ? String(m[1] || '').trim() : '';
    })());
    const cleanCandidate = rawModelCandidate.replace(/^(wv|K)$/i, '').trim();
    const probe = `${cleanCandidate} ${ua}`;

    let brand = 'Lainnya';
    if (isIpad || /iPhone|iPod|Macintosh|Mac OS X/i.test(ua)) brand = 'Apple';
    else if (/Samsung|SM-[A-Z0-9]+|GT-[A-Z0-9]+|SCH-/i.test(probe)) brand = 'Samsung';
    else if (/POCO|2312|2210|M2102J20/i.test(probe)) brand = 'POCO';
    else if (/Redmi|\b2[2-5]\d{2}[0-9A-Z]{2,}/i.test(probe)) brand = 'Redmi / Xiaomi';
    else if (/Xiaomi|Mi\s?\d|MIX/i.test(probe)) brand = 'Xiaomi';
    else if (/OPPO|CPH\d{4}|P[A-Z]{2}[A-Z0-9]{2,}/i.test(probe)) brand = 'OPPO';
    else if (/realme|RMX\d{4}/i.test(probe)) brand = 'Realme';
    else if (/vivo|V\d{4}[A-Z]?|iQOO/i.test(probe)) brand = 'Vivo';
    else if (/Infinix|X6\d{2,3}/i.test(probe)) brand = 'Infinix';
    else if (/TECNO| TECNO|KG\d|KL\d|CK\d|LH\d/i.test(probe)) brand = 'Tecno';
    else if (/itel/i.test(probe)) brand = 'Itel';
    else if (/HUAWEI|HARMONY|ELS-|ANA-|VOG-|JNY-/i.test(probe)) brand = 'Huawei';
    else if (/HONOR/i.test(probe)) brand = 'Honor';
    else if (/Pixel/i.test(probe)) brand = 'Google Pixel';
    else if (/OnePlus|IN20|KB20|LE21|CPH2449/i.test(probe)) brand = 'OnePlus';
    else if (/ASUS|ZS\d+|AI\d{4}|Zenfone|ROG/i.test(probe)) brand = 'ASUS';
    else if (/Nokia/i.test(probe)) brand = 'Nokia';
    else if (/Moto|Motorola/i.test(probe)) brand = 'Motorola';
    else if (/Sony|XQ-|SO-/i.test(probe)) brand = 'Sony';
    else if (/Lenovo|TB-/i.test(probe)) brand = 'Lenovo';
    else if (/Windows/i.test(ua)) brand = 'PC Windows';
    else if (/CrOS/i.test(ua)) brand = 'Chromebook';

    let modelLabel = cleanCandidate;
    if (isIpad) modelLabel = 'iPad';
    else if (/iPhone/i.test(ua)) modelLabel = 'iPhone';
    else if (/iPod/i.test(ua)) modelLabel = 'iPod Touch';
    else if (!modelLabel) {
        if (/Macintosh|Mac OS X/i.test(ua)) modelLabel = 'MacBook / Mac';
        else if (/Windows/i.test(ua)) modelLabel = 'PC / Laptop Windows';
        else if (deviceType === 'tablet') modelLabel = `Tablet ${brand !== 'Lainnya' ? brand : 'Android'}`;
        else if (deviceType === 'mobile') modelLabel = `HP ${brand !== 'Lainnya' ? brand : 'Android'}`;
        else modelLabel = 'Desktop';
    } else if (brand !== 'Lainnya' && !modelLabel.toLowerCase().includes(brand.toLowerCase().split(' ')[0])) {
        modelLabel = `${brand.split(' ')[0]} ${modelLabel}`;
    }

    const brandKey = brand.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'lainnya';
    const modelKey = modelLabel.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48) || 'lainnya';

    return {
        deviceType,
        deviceCategory,
        deviceBrand: brand,
        brandKey,
        deviceModel: modelLabel,
        modelKey,
        osLabel,
        browserLabel,
        platformLabel: `${modelLabel} · ${osLabel}`
    };
};

window.detectAppDeviceLabel = () => {
    try {
        const ua = navigator.userAgent || '';
        const touchPts = Number(navigator.maxTouchPoints || 0);
        const isIpad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && touchPts > 1);
        if (isIpad || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 'tablet';
        const isMobile = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) || (window.innerWidth > 0 && window.innerWidth < 768);
        return isMobile ? 'mobile' : 'desktop';
    } catch (e) {
        return 'desktop';
    }
};

window.detectVisitorLocationMeta = async (forceGps = false) => {
    const CACHE_KEY = 'mainstay_visitor_geo_cache_v1';
    const TTL_MS = 6 * 60 * 60 * 1000;
    const FAIL_TTL_MS = 30 * 60 * 1000;
    try {
        if (!forceGps) {
            const raw = localStorage.getItem(CACHE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                const maxAge = (parsed && parsed.locationLabel && parsed.locationLabel !== 'Tidak terdeteksi') ? TTL_MS : FAIL_TTL_MS;
                if (parsed && parsed.locationLabel && (Date.now() - Number(parsed.ts || 0)) < maxAge) {
                    return parsed;
                }
            }
        }
    } catch (e) {}

    let lat = null;
    let lon = null;
    let city = '';
    let district = '';
    let region = '';
    let source = 'ip';

    const fetchWithTimeout = async (url, timeoutMs = 3000) => {
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
        try {
            const res = await fetch(url, ctrl ? { signal: ctrl.signal } : {});
            if (!res || !res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        } finally {
            if (timer) clearTimeout(timer);
        }
    };

    // 1. Gunakan GPS hanya jika diminta manual atau izin lokasi browser sudah diberikan (tanpa popup paksa)
    let gpsAllowed = forceGps;
    if (!gpsAllowed && navigator.permissions && typeof navigator.permissions.query === 'function') {
        try {
            const perm = await navigator.permissions.query({ name: 'geolocation' });
            if (perm && perm.state === 'granted') gpsAllowed = true;
        } catch (e) {}
    }

    if (gpsAllowed && navigator.geolocation) {
        try {
            const pos = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: Boolean(forceGps),
                    timeout: 4500,
                    maximumAge: forceGps ? 0 : 600000
                });
            });
            if (pos && pos.coords) {
                lat = pos.coords.latitude;
                lon = pos.coords.longitude;
                source = 'gps';
            }
        } catch (e) {}
    }

    // 2. Fallback senyap berbasis IP jika koordinat GPS belum tersedia
    if (lat === null || lon === null) {
        const ip1 = await fetchWithTimeout('https://ipwho.is/', 3000);
        if (ip1 && ip1.success !== false) {
            lat = Number.isFinite(Number(ip1.latitude)) ? Number(ip1.latitude) : null;
            lon = Number.isFinite(Number(ip1.longitude)) ? Number(ip1.longitude) : null;
            city = String(ip1.city || '').trim();
            region = String(ip1.region || '').trim();
        } else {
            const ip2 = await fetchWithTimeout('https://get.geojs.io/v1/ip/geo.json', 3000);
            if (ip2) {
                lat = Number.isFinite(Number(ip2.latitude)) ? Number(ip2.latitude) : null;
                lon = Number.isFinite(Number(ip2.longitude)) ? Number(ip2.longitude) : null;
                city = String(ip2.city || '').trim();
                region = String(ip2.region || '').trim();
            }
        }
    }

    // 3. Reverse geocode untuk mendapatkan Kecamatan & Kota/Kabupaten secara akurat
    if (lat !== null && lon !== null) {
        const bdc = await fetchWithTimeout(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=id`,
            3200
        );
        if (bdc && typeof bdc === 'object') {
            const admins = Array.isArray(bdc.localityInfo?.administrative) ? bdc.localityInfo.administrative : [];
            const sortedAdmins = admins.slice().sort((a, b) => Number(a?.adminLevel || 99) - Number(b?.adminLevel || 99));
            const lvlDist = sortedAdmins.find(a => Number(a?.adminLevel) === 6 || Number(a?.adminLevel) === 7 || /kec\.|kecamatan/i.test(String(a?.description || a?.name || '')));
            const lvlCity = sortedAdmins.find(a => Number(a?.adminLevel) === 5 || /kota|kabupaten|regency|city/i.test(String(a?.description || '')));
            const lvlProv = sortedAdmins.find(a => Number(a?.adminLevel) === 4);

            const cleanDist = String(lvlDist?.name || bdc.locality || '').replace(/^Kecamatan\s+/i, '').trim();
            const cleanCity = String(lvlCity?.name || bdc.city || city || '').trim();
            const cleanProv = String(lvlProv?.name || bdc.principalSubdivision || region || '').trim();

            if (cleanDist) district = cleanDist;
            if (cleanCity) city = cleanCity;
            if (cleanProv) region = cleanProv;
        }
    }

    const parts = [];
    if (district) parts.push(`Kec. ${district.replace(/^Kec\.?\s*/i, '')}`);
    if (city && city.toLowerCase() !== district.toLowerCase()) parts.push(city);
    const locationLabel = parts.join(', ') || region || 'Tidak terdeteksi';
    const locationKey = locationLabel
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 64) || 'tidak_terdeteksi';

    const meta = {
        district: district || '',
        city: city || '',
        region: region || '',
        locationLabel,
        locationKey,
        source,
        ts: Date.now()
    };

    try {
        // Simpan juga hasil gagal agar perangkat tidak terus menembak API geolokasi saat terkena rate-limit
        localStorage.setItem(CACHE_KEY, JSON.stringify(meta));
    } catch (e) {}

    return meta;
};

window.refreshMyAnalyticsLocation = async () => {
    try {
        const meta = await window.detectVisitorLocationMeta(true);
        const visitorId = window.getOrCreateAppVisitorId();
        const todayKey = window.getLocalAnalyticsDateKey(new Date());
        if (_rtdb().getDb?.() && typeof update === 'function' && typeof ref === 'function') {
            await update(ref(_rtdb().getDb(), `app_analytics/recent_visitors/${visitorId}`), {
                district: meta.district || '',
                city: meta.city || '',
                region: meta.region || '',
                locationLabel: meta.locationLabel || 'Tidak terdeteksi',
                locationSource: meta.source || 'gps',
                lastSeen: Date.now()
            }).catch(() => {});
            const locDailyRef = ref(_rtdb().getDb(), `app_analytics/daily/${todayKey}/locations/${meta.locationKey}`);
            const locSnap = await get(locDailyRef).catch(() => null);
            const curLoc = (locSnap && locSnap.exists()) ? (locSnap.val() || {}) : {};
            await update(locDailyRef, {
                label: meta.locationLabel,
                district: meta.district || '',
                city: meta.city || '',
                count: Math.max(1, Number(curLoc.count || 0))
            }).catch(() => {});
        }
        await window.fetchAppAnalyticsData(true);
        if (typeof window.renderPanelAnalitik === 'function') window.renderPanelAnalitik(false);
        if (typeof window.tampilkanNotifikasi === 'function') {
            window.tampilkanNotifikasi(`Lokasi terdeteksi: ${meta.locationLabel}`, 'success');
        }
    } catch (e) {}
};

window.trackAppUsageVisit = async (roleOverride = null) => {
    try {
        const role = String(roleOverride || localStorage.getItem('mainstay_session_role') || 'customer').toLowerCase();
        const safeRole = (role === 'kasir' || role === 'owner') ? role : 'customer';
        const todayKey = window.getLocalAnalyticsDateKey(new Date());
        const dedupeKey = `${todayKey}__${safeRole}`;

        let sessionLogged = {};
        try {
            sessionLogged = JSON.parse(sessionStorage.getItem('mainstay_analytics_session_roles') || '{}') || {};
        } catch (e) { sessionLogged = {}; }

        const nowTs = Date.now();
        const lastRolePing = Number(sessionLogged[dedupeKey] || 0);
        // Cegah pencatatan ganda dalam 3 menit untuk role yang sama di sesi yang sama
        if (lastRolePing && (nowTs - lastRolePing) < 180000) return;

        sessionLogged[dedupeKey] = nowTs;
        try {
            sessionStorage.setItem('mainstay_analytics_session_roles', JSON.stringify(sessionLogged));
        } catch (e) {}

        const visitorId = window.getOrCreateAppVisitorId();
        const devInfo = typeof window.detectVisitorDeviceDetails === 'function'
            ? await window.detectVisitorDeviceDetails().catch(() => ({ deviceType: window.detectAppDeviceLabel(), deviceCategory: 'PC / Laptop', deviceBrand: 'Lainnya', brandKey: 'lainnya', deviceModel: 'Browser', modelKey: 'browser', osLabel: '-', browserLabel: 'Browser', platformLabel: 'Browser' }))
            : { deviceType: window.detectAppDeviceLabel(), deviceCategory: 'PC / Laptop', deviceBrand: 'Lainnya', brandKey: 'lainnya', deviceModel: 'Browser', modelKey: 'browser', osLabel: '-', browserLabel: 'Browser', platformLabel: 'Browser' };
        const deviceType = devInfo.deviceType === 'tablet' ? 'tablet' : (devInfo.deviceType === 'mobile' ? 'mobile' : 'desktop');
        const hourKey = String(new Date().getHours()).padStart(2, '0');
        const isNewDailyVisitor = localStorage.getItem('mainstay_visitor_last_day') !== todayKey;
        if (isNewDailyVisitor) {
            try { localStorage.setItem('mainstay_visitor_last_day', todayKey); } catch (e) {}
        }

        // Update cache lokal agar langsung responsif
        const dailyLocal = window._cachedAnalyticsDaily[todayKey] || { totalVisits: 0, uniqueCount: 0, mobileVisits: 0, tabletVisits: 0, desktopVisits: 0, customerViews: 0, kasirViews: 0, ownerViews: 0, hourly: {}, locations: {}, deviceBrands: {}, deviceModels: {} };
        dailyLocal.totalVisits = Number(dailyLocal.totalVisits || 0) + 1;
        if (isNewDailyVisitor) dailyLocal.uniqueCount = Number(dailyLocal.uniqueCount || 0) + 1;
        if (deviceType === 'mobile') dailyLocal.mobileVisits = Number(dailyLocal.mobileVisits || 0) + 1;
        else if (deviceType === 'tablet') dailyLocal.tabletVisits = Number(dailyLocal.tabletVisits || 0) + 1;
        else dailyLocal.desktopVisits = Number(dailyLocal.desktopVisits || 0) + 1;
        if (safeRole === 'customer') dailyLocal.customerViews = Number(dailyLocal.customerViews || 0) + 1;
        else if (safeRole === 'kasir') dailyLocal.kasirViews = Number(dailyLocal.kasirViews || 0) + 1;
        else dailyLocal.ownerViews = Number(dailyLocal.ownerViews || 0) + 1;
        dailyLocal.hourly = dailyLocal.hourly || {};
        dailyLocal.hourly[hourKey] = Number(dailyLocal.hourly[hourKey] || 0) + 1;
        dailyLocal.deviceBrands = dailyLocal.deviceBrands || {};
        dailyLocal.deviceBrands[devInfo.brandKey] = {
            label: devInfo.deviceBrand,
            count: Number(dailyLocal.deviceBrands[devInfo.brandKey]?.count || 0) + 1
        };
        dailyLocal.deviceModels = dailyLocal.deviceModels || {};
        dailyLocal.deviceModels[devInfo.modelKey] = {
            label: devInfo.deviceModel,
            brand: devInfo.deviceBrand,
            os: devInfo.osLabel,
            category: devInfo.deviceCategory,
            count: Number(dailyLocal.deviceModels[devInfo.modelKey]?.count || 0) + 1
        };
        window._cachedAnalyticsDaily[todayKey] = dailyLocal;

        if (!_rtdb().getDb?.() || typeof get !== 'function' || typeof update !== 'function' || typeof ref !== 'function') {
            return;
        }

        const geoPromise = window.detectVisitorLocationMeta(false).catch(() => null);
        const dailyRef = ref(_rtdb().getDb(), `app_analytics/daily/${todayKey}`);
        const snap = await get(dailyRef).catch(() => null);
        const cur = (snap && snap.exists()) ? (snap.val() || {}) : {};
        const curHourly = (cur.hourly && typeof cur.hourly === 'object') ? cur.hourly : {};
        const curVisitorsMap = (cur.visitors && typeof cur.visitors === 'object') ? cur.visitors : {};
        const curBrands = (cur.deviceBrands && typeof cur.deviceBrands === 'object') ? cur.deviceBrands : {};
        const curModels = (cur.deviceModels && typeof cur.deviceModels === 'object') ? cur.deviceModels : {};
        const visitorAlreadyLoggedToday = Boolean(curVisitorsMap[visitorId]);

        const nextDailyUpdates = {
            date: todayKey,
            totalVisits: Number(cur.totalVisits || 0) + 1,
            uniqueCount: Number(cur.uniqueCount || Object.keys(curVisitorsMap).length || 0) + (visitorAlreadyLoggedToday ? 0 : 1),
            mobileVisits: Number(cur.mobileVisits || 0) + (deviceType === 'mobile' ? 1 : 0),
            tabletVisits: Number(cur.tabletVisits || 0) + (deviceType === 'tablet' ? 1 : 0),
            desktopVisits: Number(cur.desktopVisits || 0) + (deviceType === 'desktop' ? 1 : 0),
            customerViews: Number(cur.customerViews || 0) + (safeRole === 'customer' ? 1 : 0),
            kasirViews: Number(cur.kasirViews || 0) + (safeRole === 'kasir' ? 1 : 0),
            ownerViews: Number(cur.ownerViews || 0) + (safeRole === 'owner' ? 1 : 0),
            lastUpdatedAt: nowTs
        };
        nextDailyUpdates[`hourly/${hourKey}`] = Number(curHourly[hourKey] || 0) + 1;
        nextDailyUpdates[`visitors/${visitorId}`] = nowTs;
        nextDailyUpdates[`deviceBrands/${devInfo.brandKey}`] = {
            label: devInfo.deviceBrand,
            count: Number(curBrands[devInfo.brandKey]?.count || 0) + 1
        };
        nextDailyUpdates[`deviceModels/${devInfo.modelKey}`] = {
            label: devInfo.deviceModel,
            brand: devInfo.deviceBrand,
            os: devInfo.osLabel,
            category: devInfo.deviceCategory,
            count: Number(curModels[devInfo.modelKey]?.count || 0) + 1
        };

        await update(dailyRef, nextDailyUpdates).catch(() => {});

        const geo = await Promise.race([geoPromise, new Promise(r => setTimeout(() => r(null), 2400))]);
        const locMeta = geo || { district: '', city: '', region: '', locationLabel: 'Tidak terdeteksi', locationKey: 'tidak_terdeteksi', source: 'none' };

        if (locMeta.locationLabel && locMeta.locationLabel !== 'Tidak terdeteksi') {
            const curLocations = (cur.locations && typeof cur.locations === 'object') ? cur.locations : {};
            const prevLocObj = curLocations[locMeta.locationKey] || {};
            await update(ref(_rtdb().getDb(), `app_analytics/daily/${todayKey}/locations/${locMeta.locationKey}`), {
                label: locMeta.locationLabel,
                district: locMeta.district || '',
                city: locMeta.city || '',
                count: Number(prevLocObj.count || 0) + 1
            }).catch(() => {});
            dailyLocal.locations = dailyLocal.locations || {};
            dailyLocal.locations[locMeta.locationKey] = {
                label: locMeta.locationLabel,
                district: locMeta.district || '',
                city: locMeta.city || '',
                count: Number(dailyLocal.locations[locMeta.locationKey]?.count || prevLocObj.count || 0) + 1
            };
        }

        const visitorPayload = {
            visitorId,
            lastSeen: nowTs,
            lastDate: todayKey,
            lastRole: safeRole,
            device: deviceType,
            deviceCategory: devInfo.deviceCategory,
            deviceBrand: devInfo.deviceBrand,
            deviceModel: devInfo.deviceModel,
            osLabel: devInfo.osLabel,
            browserLabel: devInfo.browserLabel,
            platformLabel: devInfo.platformLabel,
            district: locMeta.district || '',
            city: locMeta.city || '',
            region: locMeta.region || '',
            locationLabel: locMeta.locationLabel || 'Tidak terdeteksi',
            locationSource: locMeta.source || 'none',
            visitCount: Number(curVisitorsMap[visitorId] ? (window._cachedAnalyticsRecentVisitors[visitorId]?.visitCount || 1) : 0) + 1
        };
        window._cachedAnalyticsRecentVisitors[visitorId] = visitorPayload;

        await update(ref(_rtdb().getDb(), `app_analytics/recent_visitors/${visitorId}`), visitorPayload).catch(() => {});
    } catch (err) {
        console.warn('[Analytics Track]', err);
    }
};

window.fetchAppAnalyticsData = async (forceRefresh = false) => {
    const rtdbInstance = _rtdb().getDb?.();
    if (!rtdbInstance || typeof get !== 'function' || typeof ref !== 'function') return;
    if (window._analyticsFetching && !forceRefresh) return;
    window._analyticsFetching = true;
    try {
        const [dailySnap, recentSnap] = await Promise.all([
            get(ref(_rtdb().getDb(), 'app_analytics/daily')).catch(() => null),
            get(ref(_rtdb().getDb(), 'app_analytics/recent_visitors')).catch(() => null)
        ]);
        if (dailySnap && dailySnap.exists()) {
            window._cachedAnalyticsDaily = dailySnap.val() || {};
        }
        if (recentSnap && recentSnap.exists()) {
            window._cachedAnalyticsRecentVisitors = recentSnap.val() || {};
        }
    } catch (err) {
        console.warn('[Analytics Fetch]', err);
    } finally {
        window._analyticsFetching = false;
    }
};

window.buildAnalyticsRangeDateKeys = (range) => {
    const now = new Date();
    const allKnownKeys = Object.keys(window._cachedAnalyticsDaily || {}).filter(Boolean).sort();
    if (range === 'hari-ini') {
        return [window.getLocalAnalyticsDateKey(now)];
    }
    if (range === 'kemarin') {
        const y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        return [window.getLocalAnalyticsDateKey(y)];
    }
    if (range === '7-hari') {
        const keys = [];
        for (let i = 6; i >= 0; i--) {
            keys.push(window.getLocalAnalyticsDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
        }
        return keys;
    }
    if (range === '30-hari') {
        const keys = [];
        for (let i = 29; i >= 0; i--) {
            keys.push(window.getLocalAnalyticsDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
        }
        return keys;
    }
    if (allKnownKeys.length > 0) return allKnownKeys;
    return [window.getLocalAnalyticsDateKey(now)];
};

window.renderPanelAnalitik = async (shouldFetch = true) => {
    const container = document.getElementById('owner-inner-panels-container');
    if (!container) return;

    if (shouldFetch) {
        window.fetchAppAnalyticsData(false).then(() => {
            if (localStorage.getItem('mainstay_active_panel') === 'panel-analitik' || localStorage.getItem('mainstay_active_panel') === 'panel-ojol') {
                window.renderPanelAnalitik(false);
            }
        });
    }

    const curRange = window._analyticsFilterRange || 'hari-ini';
    const curMode = window._analyticsFilterMode || 'all';
    const dateKeys = window.buildAnalyticsRangeDateKeys(curRange);
    const dailyMap = window._cachedAnalyticsDaily || {};
    const recentMap = window._cachedAnalyticsRecentVisitors || {};

    let totalVisits = 0;
    let mobileVisits = 0;
    let tabletVisits = 0;
    let desktopVisits = 0;
    let customerViews = 0;
    let kasirViews = 0;
    let ownerViews = 0;
    const uniqueVisitorSet = new Set();
    const hourlyTotals = {};
    const locationAggMap = {};
    const brandAggMap = {};
    const modelAggMap = {};
    const dailySeries = [];

    dateKeys.forEach(dk => {
        const dayData = dailyMap[dk] || {};
        const dVisits = Number(dayData.totalVisits || 0);
        const dMobile = Number(dayData.mobileVisits || 0);
        const dTablet = Number(dayData.tabletVisits || 0);
        const dDesktop = Number(dayData.desktopVisits || 0);
        const dCust = Number(dayData.customerViews || 0);
        const dKasir = Number(dayData.kasirViews || 0);
        const dOwner = Number(dayData.ownerViews || 0);

        totalVisits += dVisits;
        mobileVisits += dMobile;
        tabletVisits += dTablet;
        desktopVisits += dDesktop;
        customerViews += dCust;
        kasirViews += dKasir;
        ownerViews += dOwner;

        const vMap = dayData.visitors && typeof dayData.visitors === 'object' ? Object.keys(dayData.visitors) : [];
        vMap.forEach(vid => uniqueVisitorSet.add(vid));
        const dayUniqueCount = vMap.length > 0 ? vMap.length : Number(dayData.uniqueCount || 0);

        const hMap = dayData.hourly && typeof dayData.hourly === 'object' ? dayData.hourly : {};
        Object.entries(hMap).forEach(([hr, cnt]) => {
            hourlyTotals[hr] = (hourlyTotals[hr] || 0) + Number(cnt || 0);
        });

        const lMap = dayData.locations && typeof dayData.locations === 'object' ? dayData.locations : {};
        Object.entries(lMap).forEach(([lk, lObj]) => {
            if (!lObj || typeof lObj !== 'object') return;
            const lbl = String(lObj.label || '').trim();
            if (!lbl || lbl === 'Tidak terdeteksi') return;
            if (!locationAggMap[lk]) {
                locationAggMap[lk] = { label: lbl, district: lObj.district || '', city: lObj.city || '', count: 0 };
            }
            locationAggMap[lk].count += Number(lObj.count || 0);
        });

        const bMap = dayData.deviceBrands && typeof dayData.deviceBrands === 'object' ? dayData.deviceBrands : {};
        Object.entries(bMap).forEach(([bk, bObj]) => {
            if (!bObj || typeof bObj !== 'object') return;
            const lbl = String(bObj.label || '').trim();
            if (!lbl) return;
            if (!brandAggMap[bk]) brandAggMap[bk] = { label: lbl, count: 0 };
            brandAggMap[bk].count += Number(bObj.count || 0);
        });

        const mMap = dayData.deviceModels && typeof dayData.deviceModels === 'object' ? dayData.deviceModels : {};
        Object.entries(mMap).forEach(([mk, mObj]) => {
            if (!mObj || typeof mObj !== 'object') return;
            const lbl = String(mObj.label || '').trim();
            if (!lbl) return;
            if (!modelAggMap[mk]) modelAggMap[mk] = { label: lbl, brand: mObj.brand || '', os: mObj.os || '', category: mObj.category || '', count: 0 };
            modelAggMap[mk].count += Number(mObj.count || 0);
        });

        let selectedModeVisits = dVisits;
        if (curMode === 'customer') selectedModeVisits = dCust;
        else if (curMode === 'kasir') selectedModeVisits = dKasir;
        else if (curMode === 'owner') selectedModeVisits = dOwner;

        dailySeries.push({
            dateKey: dk,
            label: dk.slice(5).split('-').reverse().join('/'),
            visits: selectedModeVisits,
            totalVisits: dVisits,
            unique: dayUniqueCount
        });
    });

    if (Object.keys(brandAggMap).length === 0) {
        Object.values(recentMap).forEach(v => {
            if (!v) return;
            const b = String(v.deviceBrand || v.platformLabel || '').trim();
            if (!b) return;
            const bk = b.toLowerCase().replace(/[^a-z0-9]+/g, '_');
            if (!brandAggMap[bk]) brandAggMap[bk] = { label: b, count: 0 };
            brandAggMap[bk].count += 1;
        });
    }
    if (Object.keys(modelAggMap).length === 0) {
        Object.values(recentMap).forEach(v => {
            if (!v) return;
            const m = String(v.deviceModel || v.platformLabel || '').trim();
            if (!m) return;
            const mk = m.toLowerCase().replace(/[^a-z0-9]+/g, '_');
            if (!modelAggMap[mk]) modelAggMap[mk] = { label: m, brand: v.deviceBrand || '', os: v.osLabel || '', category: v.deviceCategory || (v.device === 'tablet' ? 'Tablet' : (v.device === 'mobile' ? 'HP' : 'PC / Laptop')), count: 0 };
            modelAggMap[mk].count += 1;
        });
    }

    const topBrands = Object.values(brandAggMap).filter(x => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 6);
    const totalBrandHits = Math.max(1, topBrands.reduce((s, x) => s + x.count, 0));
    const topModels = Object.values(modelAggMap).filter(x => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 6);
    const totalModelHits = Math.max(1, topModels.reduce((s, x) => s + x.count, 0));

    if (Object.keys(locationAggMap).length === 0) {
        Object.values(recentMap).forEach(v => {
            if (!v || !v.locationLabel || v.locationLabel === 'Tidak terdeteksi') return;
            const lk = String(v.locationLabel).toLowerCase().replace(/[^a-z0-9]+/g, '_');
            if (!locationAggMap[lk]) {
                locationAggMap[lk] = { label: v.locationLabel, district: v.district || '', city: v.city || '', count: 0 };
            }
            locationAggMap[lk].count += 1;
        });
    }

    const topLocations = Object.values(locationAggMap)
        .filter(x => x.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);
    const totalLocHits = Math.max(1, topLocations.reduce((s, x) => s + x.count, 0));

    const uniqueVisitors = uniqueVisitorSet.size > 0
        ? uniqueVisitorSet.size
        : dateKeys.reduce((sum, dk) => sum + Number((dailyMap[dk] || {}).uniqueCount || 0), 0);

    const allOrders = window.getOjolAllOrders();
    const dateSet = new Set(dateKeys);
    const ordersInRange = allOrders.filter(ord => {
        const status = String(ord.status || '').toLowerCase();
        if (status === 'batal' || status === 'cancelled' || status === 'dibatalkan') return false;
        let ts = Number(ord.timestamp || ord.originalTimestamp || 0);
        if (!ts && ord.createdAt) ts = new Date(ord.createdAt).getTime();
        if (!ts && ord.tanggal) {
            const p = String(ord.tanggal).split(/[-/]/);
            if (p.length >= 3) ts = new Date(Number(p[2]), Number(p[1]) - 1, Number(p[0])).getTime();
        }
        if (!ts) return false;
        return dateSet.has(window.getLocalAnalyticsDateKey(new Date(ts)));
    });

    const totalOrdersCount = ordersInRange.length;
    const customerBaseForConv = Math.max(customerViews, uniqueVisitors, 1);
    const conversionPct = totalVisits > 0 ? Math.min(100, Math.round((totalOrdersCount / customerBaseForConv) * 100)) : 0;

    const nowTs = Date.now();
    const activeVisitors15m = Object.values(recentMap).filter(v => v && (nowTs - Number(v.lastSeen || 0)) <= 15 * 60 * 1000).length;

    let peakHour = '-';
    let peakHourCount = 0;
    Object.entries(hourlyTotals).forEach(([hr, cnt]) => {
        if (cnt > peakHourCount) {
            peakHourCount = cnt;
            peakHour = `${hr}:00 - ${hr}:59`;
        }
    });

    const totalDeviceSum = Math.max(1, mobileVisits + tabletVisits + desktopVisits);
    const mobilePct = Math.round((mobileVisits / totalDeviceSum) * 100);
    const tabletPct = Math.round((tabletVisits / totalDeviceSum) * 100);
    const desktopPct = Math.max(0, 100 - mobilePct - tabletPct);
    const dominantDeviceLabel = mobilePct >= desktopPct && mobilePct >= tabletPct
        ? `HP ${mobilePct}%`
        : (tabletPct >= desktopPct ? `Tablet ${tabletPct}%` : `PC ${desktopPct}%`);

    const totalRoleSum = Math.max(1, customerViews + kasirViews + ownerViews);
    const custRolePct = Math.round((customerViews / totalRoleSum) * 100);
    const kasirRolePct = Math.round((kasirViews / totalRoleSum) * 100);
    const ownerRolePct = Math.max(0, 100 - custRolePct - kasirRolePct);

    const maxSeriesVisits = Math.max(1, ...dailySeries.map(d => d.visits));
    const recentList = Object.values(recentMap)
        .filter(v => v && v.lastSeen && (curMode === 'all' || v.lastRole === curMode))
        .sort((a, b) => Number(b.lastSeen || 0) - Number(a.lastSeen || 0))
        .slice(0, 30);

    const escA = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    container.innerHTML = `
        <div class="fixed inset-0 bg-slate-100 z-[300] flex flex-col fade-in pb-safe overflow-hidden">
            <!-- Header Panel Analitik Aplikasi -->
            <header class="bg-gradient-to-r from-slate-950 via-slate-900 to-violet-950 text-white shrink-0 z-10 shadow-md border-b border-white/10">
                <div class="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0 flex-1">
                        <button onclick="closePanel()" aria-label="Kembali" class="w-9 h-9 bg-white/10 hover:bg-white/20 text-white active:scale-95 rounded-xl flex items-center justify-center transition shrink-0 cursor-pointer border border-white/10">
                            <i class="fa-solid fa-arrow-left text-sm"></i>
                        </button>
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2 flex-wrap">
                                <h2 class="text-sm sm:text-base font-black text-white leading-snug truncate">Analitik Penggunaan Aplikasi</h2>
                                <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-500/20 text-sky-200 border border-sky-400/30 shrink-0">
                                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> ${activeVisitors15m} Aktif (15 mnt)
                                </span>
                            </div>
                            <p class="text-[11px] text-slate-300 mt-0.5 leading-snug truncate">Pantau pengunjung unik, frekuensi buka aplikasi, perangkat &amp; konversi order</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <button type="button" onclick="window.fetchAppAnalyticsData(true).then(() => window.renderPanelAnalitik(false))" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-200 text-xs font-black transition inline-flex items-center gap-1.5 border border-white/15 active:scale-95 cursor-pointer whitespace-nowrap" title="Refresh Data Analitik">
                            <i class="fa-solid fa-rotate text-[11px]"></i>
                            <span class="hidden sm:inline">Refresh</span>
                        </button>
                        <button type="button" onclick="window.exportAppAnalyticsCSV()" class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition inline-flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer whitespace-nowrap" title="Unduh CSV Analitik">
                            <i class="fa-solid fa-file-csv text-[11px]"></i>
                            <span class="hidden sm:inline">Export CSV</span>
                        </button>
                    </div>
                </div>
            </header>

            <!-- Kontrol Filter Waktu & Mode -->
            <div class="bg-white border-b border-slate-200 shrink-0 z-10 shadow-xs">
                <div class="max-w-6xl mx-auto px-4 sm:px-6 py-3 space-y-2.5">
                    <div class="flex items-center justify-between flex-wrap gap-2">
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <button onclick="window.setAnalyticsRange('hari-ini')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${curRange === 'hari-ini' ? 'bg-sky-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">Hari Ini</button>
                            <button onclick="window.setAnalyticsRange('kemarin')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${curRange === 'kemarin' ? 'bg-sky-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">Kemarin</button>
                            <button onclick="window.setAnalyticsRange('7-hari')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${curRange === '7-hari' ? 'bg-sky-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">7 Hari</button>
                            <button onclick="window.setAnalyticsRange('30-hari')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${curRange === '30-hari' ? 'bg-sky-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">30 Hari</button>
                            <button onclick="window.setAnalyticsRange('semua')" class="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${curRange === 'semua' ? 'bg-sky-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">Semua</button>
                        </div>
                        <span class="text-[11px] font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl shrink-0">
                            Jam Ramai: <strong class="text-slate-900">${peakHour}</strong>
                        </span>
                    </div>

                    <div class="flex items-center gap-2 overflow-x-auto hide-scrollbar pt-0.5">
                        <button onclick="window.filterAnalyticsMode('all')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${curMode === 'all' ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">
                            Semua Mode (${totalVisits})
                        </button>
                        <button onclick="window.filterAnalyticsMode('customer')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${curMode === 'customer' ? 'bg-purple-600 text-white shadow-xs' : 'bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100'}">
                            Self-Order Pelanggan (${customerViews})
                        </button>
                        <button onclick="window.filterAnalyticsMode('kasir')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${curMode === 'kasir' ? 'bg-blue-600 text-white shadow-xs' : 'bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100'}">
                            Kasir / POS (${kasirViews})
                        </button>
                        <button onclick="window.filterAnalyticsMode('owner')" class="px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition cursor-pointer ${curMode === 'owner' ? 'bg-amber-600 text-white shadow-xs' : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'}">
                            Master Owner (${ownerViews})
                        </button>
                    </div>
                </div>
            </div>

            <!-- Isi Panel Scrollable -->
            <div class="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5 hide-scrollbar">
                <div class="max-w-6xl mx-auto space-y-5">
                <!-- 4 KPI Utama -->
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-sky-200/80 shadow-xs bg-gradient-to-br from-sky-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-sky-800 leading-tight">Pengunjung Unik</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center text-xs"><i class="fa-solid fa-users"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-slate-900 leading-tight">${uniqueVisitors.toLocaleString('id-ID')}</h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">Perangkat berbeda yang membuka web</p>
                    </div>

                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-indigo-200/80 shadow-xs bg-gradient-to-br from-indigo-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-indigo-800 leading-tight">Total Kunjungan</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs"><i class="fa-solid fa-arrow-pointer"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-indigo-700 leading-tight">${totalVisits.toLocaleString('id-ID')}</h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">Total sesi buka aplikasi</p>
                    </div>

                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-emerald-200/80 shadow-xs bg-gradient-to-br from-emerald-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-emerald-800 leading-tight">Konversi Order</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs"><i class="fa-solid fa-bag-shopping"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-emerald-700 leading-tight">${conversionPct}% <span class="text-xs font-bold text-slate-500 whitespace-nowrap">(${totalOrdersCount} order)</span></h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">Rasio transaksi dibanding kunjungan</p>
                    </div>

                    <div class="p-4 sm:p-5 bg-white rounded-2xl border border-amber-200/80 shadow-xs bg-gradient-to-br from-amber-50/60 to-white min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <span class="text-[10px] font-black uppercase tracking-wider text-amber-800 leading-tight">Perangkat Dominan</span>
                            <span class="w-8 h-8 shrink-0 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-xs"><i class="fa-solid fa-mobile-screen-button"></i></span>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-black text-slate-900 leading-tight">${dominantDeviceLabel}</h3>
                        <p class="text-[11px] text-slate-500 font-semibold mt-1 leading-snug">HP: ${mobileVisits} &middot; Tablet: ${tabletVisits} &middot; PC: ${desktopVisits}</p>
                    </div>
                </div>

                <!-- Grafik Tren Harian + Distribusi Mode & Perangkat -->
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div class="lg:col-span-2 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
                        <div class="flex items-center justify-between gap-2">
                            <div>
                                <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                    <i class="fa-solid fa-chart-column text-sky-600"></i> Tren Kunjungan Harian
                                </h4>
                                <p class="text-[11px] text-slate-500 mt-0.5">Grafik jumlah buka aplikasi (${dateKeys.length} hari terpilih)</p>
                            </div>
                        </div>
                        <div class="overflow-x-auto pb-1">
                            <div class="flex items-end gap-2 min-h-[155px] pt-6 px-1" style="min-width: ${Math.max(280, dailySeries.slice(-14).length * 36)}px;">
                                ${dailySeries.slice(-14).map(d => {
                                    const barH = Math.max(6, Math.round((d.visits / maxSeriesVisits) * 110));
                                    return `
                                        <div class="flex-1 flex flex-col items-center gap-1 min-w-[28px]">
                                            <span class="text-[9px] font-black text-slate-700 tabular-nums">${d.visits}</span>
                                            <div class="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-sky-600 to-cyan-400 transition-all" style="height: ${barH}px;" title="${d.dateKey}: ${d.visits} kunjungan, ${d.unique} pengunjung unik"></div>
                                            <span class="text-[9px] font-bold text-slate-400 tabular-nums whitespace-nowrap">${d.label}</span>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3.5">
                        <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                            <i class="fa-solid fa-layer-group text-purple-600"></i> Penggunaan Per Mode
                        </h4>
                        <div class="space-y-3 text-xs">
                            <div class="space-y-1">
                                <div class="flex justify-between font-bold text-slate-700">
                                    <span>Self-Order Pelanggan</span>
                                    <span class="tabular-nums">${customerViews} (${custRolePct}%)</span>
                                </div>
                                <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-purple-600 rounded-full" style="width:${custRolePct}%"></div></div>
                            </div>
                            <div class="space-y-1">
                                <div class="flex justify-between font-bold text-slate-700">
                                    <span>Kasir / POS</span>
                                    <span class="tabular-nums">${kasirViews} (${kasirRolePct}%)</span>
                                </div>
                                <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-blue-600 rounded-full" style="width:${kasirRolePct}%"></div></div>
                            </div>
                            <div class="space-y-1">
                                <div class="flex justify-between font-bold text-slate-700">
                                    <span>Master Owner</span>
                                    <span class="tabular-nums">${ownerViews} (${ownerRolePct}%)</span>
                                </div>
                                <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-amber-500 rounded-full" style="width:${ownerRolePct}%"></div></div>
                            </div>
                        </div>
                        <div class="pt-3 border-t border-slate-100 space-y-1.5 text-[11px]">
                            <div class="flex justify-between font-bold text-slate-600">
                                <span>HP / Mobile</span>
                                <span class="font-black text-slate-900 tabular-nums">${mobilePct}% (${mobileVisits})</span>
                            </div>
                            <div class="flex justify-between font-bold text-slate-600">
                                <span>Tablet / iPad</span>
                                <span class="font-black text-slate-900 tabular-nums">${tabletPct}% (${tabletVisits})</span>
                            </div>
                            <div class="flex justify-between font-bold text-slate-600">
                                <span>PC / Laptop</span>
                                <span class="font-black text-slate-900 tabular-nums">${desktopPct}% (${desktopVisits})</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Rincian Perangkat Pengunjung (Merk, Tipe / Model & OS) -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
                        <div>
                            <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-mobile-screen-button text-indigo-600"></i> Merk Perangkat Pengunjung
                            </h4>
                            <p class="text-[10px] text-slate-500">Distribusi brand (Apple, Samsung, Xiaomi, OPPO, Vivo, PC, dll.)</p>
                        </div>
                        ${topBrands.length === 0 ? `<p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data merk perangkat tercatat.</p>` : `
                            <div class="space-y-2.5 tabular-nums">
                                ${topBrands.map(b => {
                                    const pct = Math.max(4, Math.round((b.count / totalBrandHits) * 100));
                                    return `
                                        <div class="space-y-1">
                                            <div class="flex items-center justify-between text-xs">
                                                <span class="font-bold text-slate-900 truncate">${escA(b.label)}</span>
                                                <span class="font-black text-indigo-700 whitespace-nowrap">${b.count}x (${pct}%)</span>
                                            </div>
                                            <div class="h-1.5 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-indigo-600 rounded-full" style="width:${pct}%"></div></div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        `}
                    </div>

                    <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
                        <div>
                            <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-microchip text-sky-600"></i> Tipe / Model &amp; OS
                            </h4>
                            <p class="text-[10px] text-slate-500">Chrome/Android mengirim seri model; Safari/iOS menyembunyikan seri detail iPhone demi privasi browser.</p>
                        </div>
                        ${topModels.length === 0 ? `<p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data model perangkat tercatat.</p>` : `
                            <div class="space-y-2.5 tabular-nums">
                                ${topModels.map(m => {
                                    const pct = Math.max(4, Math.round((m.count / totalModelHits) * 100));
                                    const metaSub = [m.category, m.os].filter(Boolean).join(' · ');
                                    return `
                                        <div class="space-y-1">
                                            <div class="flex items-center justify-between gap-2 text-xs">
                                                <span class="font-bold text-slate-900 truncate">${escA(m.label)} ${metaSub ? `<span class="font-medium text-slate-400">&middot; ${escA(metaSub)}</span>` : ''}</span>
                                                <span class="font-black text-sky-700 whitespace-nowrap shrink-0">${m.count}x (${pct}%)</span>
                                            </div>
                                            <div class="h-1.5 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-sky-600 rounded-full" style="width:${pct}%"></div></div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        `}
                    </div>
                </div>

                <!-- Sebaran Lokasi Pengunjung (Kecamatan & Kota) -->
                <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
                    <div class="flex items-center justify-between gap-2 flex-wrap">
                        <div>
                            <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-location-dot text-rose-500"></i> Sebaran Lokasi Pengunjung (Kecamatan &amp; Kota)
                            </h4>
                            <p class="text-[10px] text-slate-500">Deteksi wilayah asal pengunjung berdasarkan kecamatan &amp; kota/kabupaten</p>
                        </div>
                        <button type="button" onclick="window.refreshMyAnalyticsLocation && window.refreshMyAnalyticsLocation()" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-black flex items-center gap-1.5 transition active:scale-95 cursor-pointer">
                            <i class="fa-solid fa-location-crosshairs"></i> Deteksi Lokasi Saya
                        </button>
                    </div>
                    ${topLocations.length === 0 ? `
                        <p class="text-xs text-slate-400 font-medium py-3 text-center">Belum ada data lokasi kecamatan/kota tercatat pada rentang waktu ini.</p>
                    ` : `
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
                            ${topLocations.map(loc => {
                                const pct = Math.max(4, Math.round((loc.count / totalLocHits) * 100));
                                return `
                                    <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                                        <div class="flex items-center justify-between gap-2 text-xs">
                                            <span class="font-black text-slate-900 truncate">${escA(loc.label)}</span>
                                            <span class="font-black text-rose-700 whitespace-nowrap shrink-0">${loc.count}x (${pct}%)</span>
                                        </div>
                                        <div class="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                                            <div class="h-full bg-rose-500 rounded-full" style="width:${pct}%"></div>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    `}
                </div>

                <!-- Tabel Pengunjung & Aktivitas Terbaru -->
                <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div class="p-3.5 sm:p-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
                        <div class="flex items-center gap-2">
                            <h4 class="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <i class="fa-solid fa-clock-rotate-left text-sky-600"></i> Aktivitas Pengunjung Terbaru
                            </h4>
                            <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 tabular-nums">${recentList.length} Perangkat</span>
                        </div>
                    </div>
                    <div class="overflow-x-auto hide-scrollbar">
                        <table class="w-full min-w-[700px] text-left text-xs tabular-nums">
                            <thead class="bg-slate-100/80 text-[10px] font-black text-slate-500 uppercase tracking-wider border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-3.5 text-center">No</th>
                                    <th class="py-3 px-3.5">ID Pengunjung</th>
                                    <th class="py-3 px-3.5">Lokasi (Kecamatan / Kota)</th>
                                    <th class="py-3 px-3.5">Jenis, Merk &amp; Tipe Perangkat</th>
                                    <th class="py-3 px-3.5">Mode Terakhir</th>
                                    <th class="py-3 px-3.5 text-center">Total Kunjungan</th>
                                    <th class="py-3 px-3.5 text-right">Terakhir Aktif</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                ${recentList.length === 0 ? `
                                    <tr>
                                        <td colspan="7" class="py-8 text-center text-slate-400">
                                            <i class="fa-solid fa-users-viewfinder text-3xl mb-2 text-slate-300"></i>
                                            <p class="font-bold text-xs">Belum ada log pengunjung tercatat pada filter ini.</p>
                                        </td>
                                    </tr>
                                ` : recentList.map((v, idx) => {
                                    const roleBadge = v.lastRole === 'kasir'
                                        ? '<span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-black">Kasir POS</span>'
                                        : (v.lastRole === 'owner'
                                            ? '<span class="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-black">Owner</span>'
                                            : '<span class="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-black">Pelanggan</span>');
                                    const isOnline = (nowTs - Number(v.lastSeen || 0)) <= 15 * 60 * 1000;
                                    const seenStr = v.lastSeen ? new Date(v.lastSeen).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-';
                                    const locDisplay = v.locationLabel || [v.district ? `Kec. ${v.district}` : '', v.city || ''].filter(Boolean).join(', ') || 'Belum terdeteksi';
                                    const devCat = v.deviceCategory || (v.device === 'tablet' ? 'Tablet' : (v.device === 'mobile' ? 'HP' : 'PC / Laptop'));
                                    const devMain = v.deviceModel || v.platformLabel || devCat;
                                    const devSub = [devCat, v.deviceBrand, v.osLabel, v.browserLabel].filter(Boolean).join(' · ');
                                    return `
                                        <tr class="hover:bg-slate-50 transition">
                                            <td class="py-3 px-3.5 text-center font-bold text-slate-400">${idx + 1}</td>
                                            <td class="py-3 px-3.5 font-mono text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                                                <span class="w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-slate-300'}"></span>
                                                <span>${escA(String(v.visitorId || '').slice(0, 14))}</span>
                                            </td>
                                            <td class="py-3 px-3.5 font-bold text-slate-800">
                                                <span class="inline-flex items-center gap-1.5">
                                                    <i class="fa-solid fa-location-dot text-rose-500 text-[10px]"></i>
                                                    <span>${escA(locDisplay)}</span>
                                                </span>
                                            </td>
                                            <td class="py-3 px-3.5">
                                                <p class="font-bold text-slate-900 leading-tight">${escA(devMain)}</p>
                                                <p class="text-[10px] text-slate-500 font-medium mt-0.5">${escA(devSub)}</p>
                                            </td>
                                            <td class="py-3 px-3.5">${roleBadge}</td>
                                            <td class="py-3 px-3.5 text-center font-black text-slate-900">${Number(v.visitCount || 1)}x</td>
                                            <td class="py-3 px-3.5 text-right text-slate-500 font-bold">${seenStr}</td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
                </div>
            </div>
        </div>
    `;
};

window.renderPanelOjol = window.renderPanelAnalitik;

window.setAnalyticsRange = (range) => {
    window._analyticsFilterRange = range || 'hari-ini';
    window.renderPanelAnalitik(false);
};

window.filterAnalyticsMode = (mode) => {
    window._analyticsFilterMode = mode || 'all';
    window.renderPanelAnalitik(false);
};

window.exportAppAnalyticsCSV = () => {
    const curRange = window._analyticsFilterRange || 'hari-ini';
    const dateKeys = window.buildAnalyticsRangeDateKeys(curRange);
    const dailyMap = window._cachedAnalyticsDaily || {};
    let csv = "Tanggal,Total Kunjungan,Pengunjung Unik,Self-Order Pelanggan,Kasir POS,Master Owner,HP/Mobile,Tablet,PC/Desktop,Merk Perangkat,Tipe/Model,Sebaran Lokasi (Kecamatan & Kota)\n";
    dateKeys.forEach(dk => {
        const d = dailyMap[dk] || {};
        const uniq = d.visitors && typeof d.visitors === 'object' ? Object.keys(d.visitors).length : Number(d.uniqueCount || 0);
        const brands = d.deviceBrands && typeof d.deviceBrands === 'object'
            ? Object.values(d.deviceBrands).map(b => `${b?.label || '-'} (${b?.count || 0})`).join('; ')
            : '-';
        const models = d.deviceModels && typeof d.deviceModels === 'object'
            ? Object.values(d.deviceModels).map(m => `${m?.label || '-'} (${m?.count || 0})`).join('; ')
            : '-';
        const locs = d.locations && typeof d.locations === 'object'
            ? Object.values(d.locations).map(l => `${l?.label || '-'} (${l?.count || 0})`).join('; ')
            : '-';
        csv += `"${dk}",${Number(d.totalVisits || 0)},${uniq},${Number(d.customerViews || 0)},${Number(d.kasirViews || 0)},${Number(d.ownerViews || 0)},${Number(d.mobileVisits || 0)},${Number(d.tabletVisits || 0)},${Number(d.desktopVisits || 0)},"${String(brands).replace(/"/g, '""')}","${String(models).replace(/"/g, '""')}","${String(locs).replace(/"/g, '""')}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Analitik_Aplikasi_Mainstay_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

window.onChangeOjolCommMode = (chKey) => {
    const mode = document.getElementById(`comm-mode-${chKey}`)?.value || 'persen';
    const pctWrap = document.getElementById(`comm-pct-wrap-${chKey}`);
    const nomWrap = document.getElementById(`comm-nom-wrap-${chKey}`);
    if (pctWrap) pctWrap.classList.toggle('hidden', mode === 'nominal');
    if (nomWrap) nomWrap.classList.toggle('hidden', mode === 'persen');
    window.updateOjolCommPreview(chKey);
};

window.updateOjolCommPreview = (chKey) => {
    const mode = document.getElementById(`comm-mode-${chKey}`)?.value || 'persen';
    const pct = Number(document.getElementById(`comm-pct-${chKey}`)?.value || 0);
    const nom = Number(document.getElementById(`comm-nom-${chKey}`)?.value || 0);
    const lbl = document.getElementById(`label-comm-${chKey}`);
    if (lbl) {
        lbl.innerText = window.formatOjolCommissionLabel({ mode, percent: pct, nominal: nom });
    }
};

window.bukaModalKomisiOjol = () => {
    document.getElementById('modal-ojol-komisi')?.remove();
    const comms = window.getOjolCommissions();
    const customSources = typeof window.getCustomOrderSources === 'function' ? window.getCustomOrderSources() : [];
    const channelRows = [
        { key: 'grabfood', name: 'GrabFood', icon: 'fa-motorcycle', textCls: 'text-emerald-700', iconCls: 'text-emerald-600' },
        { key: 'gofood', name: 'GoFood', icon: 'fa-bag-shopping', textCls: 'text-rose-700', iconCls: 'text-rose-600' },
        { key: 'shopeefood', name: 'ShopeeFood', icon: 'fa-bowl-food', textCls: 'text-orange-700', iconCls: 'text-orange-600' },
        ...customSources.filter(cs => cs && cs.id).map(cs => ({
            key: String(cs.id),
            name: `${String(cs.name || cs.id)} (${String(cs.code || 'KST').toUpperCase()})`,
            icon: cs.isOjol ? 'fa-motorcycle' : 'fa-tag',
            textCls: 'text-slate-700',
            iconCls: 'text-slate-600'
        })),
        { key: 'biasa', name: 'Kasir & Self-Order', icon: 'fa-cash-register', textCls: 'text-blue-700', iconCls: 'text-blue-600' }
    ];

    const rowsHtml = channelRows.map(ch => {
        const rule = window.normalizeOjolCommissionRule(comms[ch.key], (ch.key === 'grabfood' || ch.key === 'gofood' || ch.key === 'shopeefood') ? 20 : 0);
        const label = window.formatOjolCommissionLabel(rule);
        return `
            <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div class="flex items-center justify-between gap-2">
                    <span class="font-black text-slate-800 text-xs flex items-center gap-1.5">
                        <i class="fa-solid ${ch.icon} ${ch.iconCls}"></i>
                        <span>${ch.name.replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]))}</span>
                    </span>
                    <span id="label-comm-${ch.key}" class="${ch.textCls} font-black text-[11px] bg-white px-2 py-0.5 rounded-lg border border-slate-200 tabular-nums">${label}</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Kategori Komisi</label>
                        <select id="comm-mode-${ch.key}" onchange="window.onChangeOjolCommMode('${ch.key}')" class="w-full px-2.5 py-2 rounded-xl bg-white border border-slate-200 text-[11px] font-black text-slate-800 outline-none focus:border-orange-500">
                            <option value="persen" ${rule.mode === 'persen' ? 'selected' : ''}>Persen (%)</option>
                            <option value="nominal" ${rule.mode === 'nominal' ? 'selected' : ''}>Nominal (Rp)</option>
                            <option value="keduanya" ${rule.mode === 'keduanya' ? 'selected' : ''}>Keduanya (% + Rp)</option>
                        </select>
                    </div>
                    <div id="comm-pct-wrap-${ch.key}" class="${rule.mode === 'nominal' ? 'hidden' : ''}">
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Persentase (%)</label>
                        <div class="relative">
                            <input type="number" id="comm-pct-${ch.key}" min="0" max="60" step="0.5" value="${rule.percent}" oninput="window.updateOjolCommPreview('${ch.key}')" class="w-full pl-2.5 pr-7 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black text-slate-800 outline-none focus:border-orange-500 tabular-nums">
                            <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">%</span>
                        </div>
                    </div>
                    <div id="comm-nom-wrap-${ch.key}" class="${rule.mode === 'persen' ? 'hidden' : ''}">
                        <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Nominal / Order</label>
                        <div class="relative">
                            <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">Rp</span>
                            <input type="number" id="comm-nom-${ch.key}" min="0" step="100" value="${rule.nominal}" oninput="window.updateOjolCommPreview('${ch.key}')" class="w-full pl-8 pr-2.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black text-slate-800 outline-none focus:border-orange-500 tabular-nums">
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    const modalHtml = `
        <div id="modal-ojol-komisi" class="fixed inset-0 bg-black/60 backdrop-blur-xs z-[400] flex items-center justify-center p-3 sm:p-4 fade-in">
            <div class="bg-white rounded-3xl max-w-lg w-full max-h-[88dvh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden">
                <div class="flex items-center justify-between border-b border-slate-100 p-4 sm:p-5 shrink-0">
                    <div class="flex items-center gap-2.5">
                        <div class="w-9 h-9 shrink-0 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center text-sm">
                            <i class="fa-solid fa-sliders"></i>
                        </div>
                        <div>
                            <h4 class="font-black text-sm text-slate-900 leading-tight">Pengaturan Komisi Platform</h4>
                            <p class="text-[10px] text-slate-500">Pilih skema Persen (%), Nominal (Rp), atau Gabungan (% + Rp, mis. 20% + Rp 1.000)</p>
                        </div>
                    </div>
                    <button onclick="document.getElementById('modal-ojol-komisi').remove()" class="w-8 h-8 shrink-0 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-xs cursor-pointer">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <div class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5 hide-scrollbar">
                    ${rowsHtml}
                </div>

                <div class="p-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2 shrink-0">
                    <button onclick="document.getElementById('modal-ojol-komisi').remove()" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-200 transition cursor-pointer">Batal</button>
                    <button onclick="window.simpanKomisiOjolDariModal()" class="px-4 py-2 rounded-xl text-xs font-black bg-orange-500 hover:bg-orange-600 text-white shadow-xs transition cursor-pointer">Simpan &amp; Terapkan</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.simpanKomisiOjolDariModal = () => {
    const readRule = (chKey, defaultPct) => {
        const mode = document.getElementById(`comm-mode-${chKey}`)?.value || 'persen';
        const percent = Math.max(0, Number(document.getElementById(`comm-pct-${chKey}`)?.value ?? defaultPct) || 0);
        const nominal = Math.max(0, Math.round(Number(document.getElementById(`comm-nom-${chKey}`)?.value || 0) || 0));
        return window.normalizeOjolCommissionRule({ mode, percent, nominal }, defaultPct);
    };

    const customSources = typeof window.getCustomOrderSources === 'function' ? window.getCustomOrderSources() : [];
    const updated = {
        grabfood: readRule('grabfood', 20),
        gofood: readRule('gofood', 20),
        shopeefood: readRule('shopeefood', 20),
        biasa: readRule('biasa', 0)
    };
    customSources.forEach(cs => {
        if (cs && cs.id) {
            updated[String(cs.id)] = readRule(String(cs.id), 0);
        }
    });

    localStorage.setItem('mainstay_ojol_commissions', JSON.stringify(updated));
    document.getElementById('modal-ojol-komisi')?.remove();
    if (localStorage.getItem('mainstay_active_panel') === 'panel-menu' && typeof window.renderPanelMenu === 'function') {
        window.renderPanelMenu();
    }
    if (typeof window.tampilkanNotifikasi === 'function') {
        window.tampilkanNotifikasi('Pengaturan skema komisi platform berhasil diperbarui.', 'success');
    }
};

