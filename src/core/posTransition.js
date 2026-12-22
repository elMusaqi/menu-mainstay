// Mobile-friendly POS transition & formatting helpers (zero forced synchronous layout reflow)

const _rafTokens = new WeakMap();

export function runSmoothClassTransition(el, animClass, resetClasses = []) {
    if (!el || !animClass) return;
    const prevRaf = _rafTokens.get(el);
    if (prevRaf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(prevRaf);
    }
    if (Array.isArray(resetClasses) && resetClasses.length > 0) {
        el.classList.remove(...resetClasses);
    }
    el.classList.remove(animClass);
    if (typeof requestAnimationFrame === 'function') {
        const token = requestAnimationFrame(() => {
            _rafTokens.delete(el);
            el.classList.add(animClass);
        });
        _rafTokens.set(el, token);
    } else {
        el.classList.add(animClass);
    }
}

export function scheduleIdleWork(fn, timeout = 120) {
    if (typeof fn !== 'function') return;
    if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(() => fn(), { timeout });
    } else {
        setTimeout(fn, 16);
    }
}

export function formatMetodeBayar(m) {
    if (!m) return 'Tunai';
    let str = String(m).trim();
    // Standarkan penyebutan Tunai & bersihkan embel-embel
    str = str
        .replace(/Cash/gi, 'Tunai')
        .replace(/\(Kasir\)/gi, '')
        .replace(/Tunai\s+Kasir/gi, 'Tunai')
        .trim();
    const lower = str.toLowerCase();
    if (lower === 'cash' || lower === 'tunai (kasir)' || lower === 'tunai kasir' || str === '') {
        return 'Tunai';
    }
    // Standarkan penamaan Pre-Order
    if (lower === 'preorder' || lower === 'pre-order') {
        return 'Pre-Order';
    }
    if (/^preorder\s*\((.*?)\)$/i.test(str)) {
        const sub = str.replace(/^preorder\s*\((.*?)\)$/i, '$1').trim();
        const cleanSub = sub.toLowerCase() === 'cash' ? 'Tunai' : sub;
        return `${cleanSub} (Pre-Order)`;
    }
    return str;
}

export const posTransition = {
    runSmoothClassTransition,
    scheduleIdleWork,
    formatMetodeBayar
};
