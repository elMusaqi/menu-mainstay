// Pure backup compression & integrity utilities (SHA-256, JSON schema check, verified GZIP round-trip)

export async function sha256Hex(bufferOrBytes) {
    if (typeof crypto === 'undefined' || !crypto.subtle || typeof crypto.subtle.digest !== 'function') {
        return '';
    }
    try {
        const view = bufferOrBytes instanceof Uint8Array
            ? bufferOrBytes
            : new Uint8Array(bufferOrBytes);
        const digest = await crypto.subtle.digest('SHA-256', view);
        return Array.from(new Uint8Array(digest))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');
    } catch (_) {
        return '';
    }
}

export function validateBackupJsonText(rawText) {
    const text = String(rawText || '').trim();
    if (!text || (text[0] !== '{' && text[0] !== '[')) {
        throw new Error('Isi backup tidak valid atau terpotong (bukan format JSON).');
    }
    let parsed;
    try {
        parsed = JSON.parse(text);
    } catch (_) {
        throw new Error('Data backup korup: struktur JSON gagal diurai.');
    }
    const dataObj = parsed && typeof parsed === 'object' ? (parsed.data || parsed) : null;
    if (!dataObj || typeof dataObj !== 'object' || Array.isArray(dataObj)) {
        throw new Error('Struktur backup tidak sesuai skema POS.');
    }
    const hasOrders = dataObj.orders && typeof dataObj.orders === 'object';
    const hasMenus = dataObj.menus && typeof dataObj.menus === 'object';
    if (!hasOrders && !hasMenus) {
        throw new Error('Data inti (orders/menus) tidak ditemukan dalam file backup.');
    }
    return {
        parsed,
        dataObj,
        ordersCount: hasOrders ? Object.keys(dataObj.orders).length : 0,
        menusCount: hasMenus ? Object.keys(dataObj.menus).length : 0
    };
}

export async function decompressBufferToText(arrayBuffer) {
    const bytes = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
    if (!bytes || bytes.byteLength === 0) {
        throw new Error('File backup kosong (0 byte).');
    }
    const isGzip = bytes.byteLength >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
    if (isGzip) {
        if (bytes.byteLength < 18) {
            throw new Error('File backup .gz terpotong atau rusak (header/footer tidak lengkap).');
        }
        if (typeof DecompressionStream !== 'function') {
            throw new Error('Browser ini belum mendukung dekompresi file .json.gz. Gunakan Chrome/Edge/Safari versi terbaru.');
        }
        const ds = new DecompressionStream('gzip');
        const writer = ds.writable.getWriter();
        const readPromise = new Response(ds.readable).arrayBuffer();
        await writer.write(bytes);
        await writer.close();
        const outBuf = await readPromise;
        // Validasi ISIZE footer GZIP (4 byte terakhir little-endian, modulo 2^32)
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const expectedSizeMod = view.getUint32(bytes.byteLength - 4, true);
        const actualSizeMod = outBuf.byteLength >>> 0;
        if (actualSizeMod !== expectedSizeMod) {
            throw new Error('Integritas file GZIP tidak cocok (ukuran hasil dekompresi berbeda).');
        }
        return new TextDecoder('utf-8', { fatal: true }).decode(outBuf);
    }
    return new TextDecoder('utf-8').decode(bytes);
}

export async function compressJsonIfPossible(jsonString) {
    const rawText = String(jsonString || '{}');
    const rawBytesArr = new TextEncoder().encode(rawText);
    const rawBytes = rawBytesArr.byteLength;
    const rawSha256 = await sha256Hex(rawBytesArr);
    if (typeof CompressionStream === 'function') {
        try {
            const cs = new CompressionStream('gzip');
            const writer = cs.writable.getWriter();
            const readPromise = new Response(cs.readable).arrayBuffer();
            await writer.write(rawBytesArr);
            await writer.close();
            const buf = await readPromise;
            const gzBytes = new Uint8Array(buf);
            const validHeader = gzBytes.byteLength >= 18 && gzBytes[0] === 0x1f && gzBytes[1] === 0x8b;
            if (validHeader && gzBytes.byteLength < rawBytes) {
                // Verifikasi round-trip dekompresi agar file terkompresi dijamin bebas korupsi sebelum diunggah
                const roundTripText = await decompressBufferToText(buf);
                const roundTripBytes = new TextEncoder().encode(roundTripText);
                const roundTripMatchesLen = roundTripBytes.byteLength === rawBytes;
                const roundTripSha = rawSha256 ? await sha256Hex(roundTripBytes) : '';
                const roundTripOk = roundTripMatchesLen && (!rawSha256 || roundTripSha === rawSha256);
                if (roundTripOk) {
                    const finalSha256 = await sha256Hex(gzBytes);
                    const savedPct = Math.round(((rawBytes - gzBytes.byteLength) / rawBytes) * 100);
                    return {
                        blob: new Blob([gzBytes], { type: 'application/gzip' }),
                        mimeType: 'application/gzip',
                        compressed: true,
                        verified: true,
                        rawBytes,
                        finalBytes: gzBytes.byteLength,
                        rawSha256,
                        finalSha256,
                        savedPct
                    };
                }
            }
        } catch (_) {}
    }
    return {
        blob: new Blob([rawBytesArr], { type: 'application/json; charset=UTF-8' }),
        mimeType: 'application/json; charset=UTF-8',
        compressed: false,
        verified: true,
        rawBytes,
        finalBytes: rawBytes,
        rawSha256,
        finalSha256: rawSha256,
        savedPct: 0
    };
}

export const backupIntegrity = {
    sha256Hex,
    validateBackupJsonText,
    decompressBufferToText,
    compressJsonIfPossible
};
