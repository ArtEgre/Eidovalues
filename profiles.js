// Versioned saved sets: no account, network or shared legacy storage.
const HVProfiles = (function () {
    const key = 'hv5_savedProfiles';
    function load() {
        try {
            const rows = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(rows) ? rows.filter(x => x && typeof x.name === 'string' && x.answers && typeof x.answers === 'object' && typeof x.id === 'string').slice(0,100) : [];
        } catch (e) { return []; }
    }
    function write(rows) {
        try { localStorage.setItem(key, JSON.stringify(rows.slice(0,100))); return true; } catch (e) { return false; }
    }
    function save(name, answers) {
        name = String(name || '').trim().slice(0,80);
        if (!name || !answers || !Object.values(answers).some(list => Array.isArray(list) && list.length)) return false;
        const rows = load();
        if (rows.length >= 100) return false;
        const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
        let mode = 'quiz';
        try { if (localStorage.getItem('hv5_mode') === 'custom') mode = 'custom'; } catch (e) { return false; }
        return write([{ id, name, answers: JSON.parse(JSON.stringify(answers)), mode }, ...rows]);
    }
    function remove(id) { return write(load().filter(row => row.id !== id)); }
    return { load, save, remove };
})();
