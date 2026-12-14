/*
 * Share links: your answers packed into a short code that fits in a URL hash, and back.
 *   HVShare.encode(answers) -> "AQ..." (url-safe base64)
 *   HVShare.decode(code)    -> answers ({ category: [{ value, agree }] }) or null if the code is not valid
 *   HVShare.link(page, answers) -> absolute link such as ".../shared.html#r=AQ..."
 *   HVShare.codeFromText(text)  -> the code inside a pasted link or a bare code, or null
 * Needs data.js and scoring.js (HV.categoryOf) to be loaded first.
 *
 * Format: 1 version byte, then 4 bytes per value: a 24-bit hash of the value's id (so the code stays valid when
 * values are added or reordered in data.js) and the agreement in hundredths + 100 (0..200).
 * tools/check_share.js fails if two values ever get the same hash.
 */
const HVShare = (function () {
    const VERSION = 1;

    // FNV-1a, cut to 24 bits
    function hashOf(id) {
        let h = 0x811c9dc5;
        for (let i = 0; i < id.length; i++) {
            h ^= id.charCodeAt(i);
            h = Math.imul(h, 0x01000193);
        }
        return (h >>> 0) & 0xffffff;
    }

    const byHash = {};
    [...Object.keys(HV.categoryOf), ...Object.keys(HV.valueAliases)].forEach(id => {
        const h = hashOf(id);
        if (byHash[h] === undefined) byHash[h] = id;
    });

    function toBase64Url(bytes) {
        let binary = '';
        bytes.forEach(b => { binary += String.fromCharCode(b); });
        return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    function fromBase64Url(text) {
        const padded = text.replace(/-/g, '+').replace(/_/g, '/');
        const binary = atob(padded + '='.repeat((4 - padded.length % 4) % 4));
        return Uint8Array.from(binary, ch => ch.charCodeAt(0));
    }

    // Version 2 prefixes the record count, adds a role byte, and appends ASCII context JSON.
    // Ordinary results and legacy flat Nation results still use version 1.
    function encode(answers) {
        const clean = HV.cleanAnswers(answers);
        const groups = Object.values(clean).filter(Array.isArray);
        const context = clean.nationContext;
        const count = groups.reduce((sum, group) => sum + group.length, 0);
        const bytes = context ? [2, count >> 8, count & 255] : [VERSION];
        for (const group of groups) {
            for (const item of group) {
                const h = hashOf(item.value);
                bytes.push((h >> 16) & 255, (h >> 8) & 255, h & 255, Math.round(item.agree * 100) + 100);
                if (context) bytes.push(HV.nationRoles.indexOf(item.role) + 1);
            }
        }
        if (context) for (const char of JSON.stringify(context)) bytes.push(char.charCodeAt(0));
        return toBase64Url(bytes);
    }

    function decode(code) {
        let bytes;
        try { bytes = fromBase64Url(String(code || '').trim()); } catch (e) { return null; }
        const extended = bytes[0] === 2;
        const start = extended ? 3 : 1;
        const stride = extended ? 5 : 4;
        const end = extended ? start + ((bytes[1] << 8) | bytes[2]) * stride : bytes.length;
        if (!extended && (bytes[0] !== VERSION || end < 5 || (end - 1) % 4 !== 0)) return null;
        if (end > bytes.length || extended && bytes.length - end > 4096) return null;
        const answers = {};
        const seen = new Set();
        for (let i = start; i < end; i += stride) {
            const h = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
            const raw = bytes[i + 3];
            const id = byHash[h];
            if (!id || raw > 200 || seen.has(id)) continue;
            seen.add(id);
            const category = HV.categoryOf[HV.canonicalValueId(id)];
            const item = { value: id, agree: (raw - 100) / 100 };
            if (extended && category === 'nation') item.role = HV.nationRoles[bytes[i + 4] - 1];
            (answers[category] = answers[category] || []).push(item);
        }
        if (extended) {
            try { answers.nationContext = HV.cleanNationContext(JSON.parse(String.fromCharCode(...bytes.slice(end)))); }
            catch { return null; }
        }
        if (!Object.values(answers).some(Array.isArray) && !answers.nationContext) return null;
        return HV.cleanAnswers(answers);
    }

    function link(page, answers) {
        const base = location.href.split('#')[0].replace(/[^/]*$/, '');
        return base + page + '#r=' + encode(answers);
    }

    // A pasted link (...#r=CODE, ...#a=CODE, ...#b=CODE) or just the code
    function codeFromText(text) {
        const value = String(text || '').trim();
        if (!value) return null;
        const match = value.match(/[#&?](?:r|a|b)=([A-Za-z0-9_-]+)/);
        const code = match ? match[1] : value;
        return /^[A-Za-z0-9_-]+$/.test(code) && decode(code) ? code : null;
    }

    return { encode, decode, link, codeFromText, hashOf };
})();
