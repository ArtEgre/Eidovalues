// Versioned saved sets: no account, network or shared legacy storage.
const HVProfiles = (function () {
    const key = 'hv5_savedProfiles';
    const modeOf = mode => mode === 'custom' ? 'custom' : 'quiz';
    // Older automatic backups have no marker; recognise their generated names.
    const isAutomatic = row => row.automatic === true ||
        (row.automatic == null && /^Before clearing\s+\p{N}/u.test(row.name));
    function prune(rows) {
        const seen = new Set();
        return rows.filter(row => {
            if (!isAutomatic(row)) return true;
            const mode = modeOf(row.mode);
            if (seen.has(mode)) return false;
            seen.add(mode);
            return true;
        });
    }
    function load() {
        try {
            const rows = JSON.parse(localStorage.getItem(key) || '[]');
            if (!Array.isArray(rows)) return [];
            const valid = rows.filter(x => x && typeof x.name === 'string' && x.answers && typeof x.answers === 'object' && typeof x.id === 'string').slice(0,100);
            const kept = prune(valid);
            if (kept.length !== valid.length) write(kept);
            return kept;
        } catch (e) { return []; }
    }
    function write(rows) {
        try { localStorage.setItem(key, JSON.stringify(rows.slice(0,100))); return true; } catch (e) { return false; }
    }
    function saveProfile(name, answers, mode, automatic) {
        name = String(name || '').trim().slice(0,80);
        if (!name || !answers || !(answers.nationContext?.version === 1 || Object.values(answers).some(list => Array.isArray(list) && list.length))) return false;
        mode = modeOf(mode);
        let rows = load();
        if (automatic) rows = rows.filter(row => !(isAutomatic(row) && modeOf(row.mode) === mode));
        if (rows.length >= 100) return false;
        const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
        return write([{ id, name, answers: JSON.parse(JSON.stringify(answers)), mode, automatic }, ...rows]);
    }
    function save(name, answers, mode = typeof HV !== 'undefined' ? HV.getMode() : 'quiz') {
        return saveProfile(name, answers, mode, false);
    }
    function backup(answers, mode = typeof HV !== 'undefined' ? HV.getMode() : 'quiz') {
        return saveProfile('Before clearing ' + new Date().toLocaleString(), answers, mode, true);
    }
    function remove(id) { return write(load().filter(row => row.id !== id)); }
    return { load, save, backup, remove };
})();
