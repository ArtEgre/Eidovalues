// Shared scoring helpers for results.html, quiz.html and description.html. Load data.js first.
//
// Your answers (see loadAnswers) map a category to the values you added in it, each with how much it matches you,
// from -1 (opposite) through 0 (neutral) to +1 (match). A category you did not touch is missing.
//
// Rankings start with the support an ideology shares with your positive answers.
// An Opposite answer reduces a profile's likelihood only when the profile explicitly
// supports that value. Neutral ratings also reduce strong stated matches slightly.
// The displayed probability is the normalized likelihood across the catalog.

const HV = (function () {
    const categoryOf = {};
    Object.keys(resultsMapping).forEach(cat => {
        Object.keys(resultsMapping[cat]).forEach(id => {
            if (!(id in categoryOf)) categoryOf[id] = cat;
        });
    });

    const valueAliases = Object.freeze({ herrenvolk_democracy: 'ethnocracy', stirnerism: 'egoism', hegelianism: 'absolute_idealism', german_idealism: 'idealism' });
    function canonicalValueId(id) {
        return Object.hasOwn(valueAliases, id) ? valueAliases[id] : id;
    }

    // Order of the ideologies in data.js
    const labelOrder = {};
    Object.keys(labelMapping).forEach(key => {
        const label = labelMapping[key];
        if (!(label in labelOrder)) labelOrder[label] = Object.keys(labelOrder).length;
    });

    const STANCE_CHOICES = [
        [-1, 'Opposite'],
        [-0.67, 'Highly Opposite'],
        [-0.33, 'Leans Opposite'],
        [0, 'Neutral/Ambivalent'],
        [0.33, 'Leans Match'],
        [0.67, 'Matches Highly'],
        [1, 'Matches']
    ];

    // Map legacy answers and profile weights to the nearest choice, with ties away from neutral.
    function stanceLabel(score) {
        const magnitude = Math.abs(score);
        const steps = Math.round(magnitude * 3);
        return STANCE_CHOICES[3 + Math.sign(score) * steps][1];
    }

    const stanceWeights = new Map(STANCE_CHOICES.map(([weight, label]) => [label, weight]));

    // Read a canonical label or convert a legacy profile weight to the same category.
    function profileStance(text) {
        if (stanceWeights.has(text)) return text;
        if (!text.trim()) return undefined;
        const weight = Number(text);
        if (!Number.isFinite(weight) || Math.abs(weight) > 1) return undefined;
        return stanceLabel(weight);
    }

    // Keep stated positions for display and positive support for ranking.
    const statedStancesOf = {};
    const stancesOf = {};
    Object.keys(labelOrder).forEach(label => {
        const stances = {};
        const text = (typeof ideologyScores !== 'undefined' && ideologyScores[label]) || '';
        text.split('|').forEach(part => {
            const at = part.lastIndexOf(':');
            if (at < 1) return;
            const value = part.slice(0, at);
            const stance = profileStance(part.slice(at + 1));
            if (categoryOf[value] && stance !== undefined) stances[value] = stanceWeights.get(stance);
        });
        if (!Object.keys(stances).length) {
            const firstKey = Object.keys(labelMapping).find(key => labelMapping[key] === label);
            if (firstKey) firstKey.split('|').forEach(value => { if (categoryOf[value]) stances[value] = 1; });
        }
        statedStancesOf[label] = stances;
        stancesOf[label] = Object.fromEntries(Object.entries(stances).filter(([, weight]) => weight > 0));
    });

    const nationRoles = Object.freeze(['assessed', 'primary', 'secondary']);

    function cleanNationContext(context) {
        if (context?.version !== 1) return null;
        const records = {};
        for (const [id, selection] of Object.entries(context.records || {})) {
            if (!/^q(?:[1-9]|[12][0-9]|3[0-5])[a-g]?$/.test(id)) continue;
            const valid = value => typeof value === 'string' && value.startsWith(id + '_') && /^[a-i]$/.test(value.slice(id.length + 1));
            if (id === 'q17' && Array.isArray(selection)) records[id] = [...new Set(selection.filter(valid))];
            else if (valid(selection)) records[id] = selection;
        }
        const stances = ['affirmation', 'subordination', 'reject_primacy', 'reject_nationality', 'undetermined'];
        return { version: 1, stance: stances.includes(context.stance) ? context.stance : null, records };
    }

    // What the user answered: { category: [{ value, agree }] }. Answers saved by an older version
    // (one value per category) count as agreement 1.
    function cleanAnswers(raw) {
        const result = {};
        if (!raw || typeof raw !== 'object') return result;
        function addAnswer(value, agree, role) {
            const cat = categoryOf[value];
            const group = result[cat] || (result[cat] = []);
            if (group.some(item => item.value === value)) return;
            const item = { value, agree };
            if (cat === 'nation' && nationRoles.includes(role)) item.role = agree > 0 ? role : 'assessed';
            group.push(item);
        }
        // A rating for the current value takes precedence over a retired value's rating.
        const legacyAnswers = new Map();
        Object.values(raw).forEach(list => {
            if (typeof list === 'string') list = [{ value: list, agree: 1 }];
            if (!Array.isArray(list)) return;
            list.forEach(item => {
                if (!item || typeof item.value !== 'string') return;
                const value = canonicalValueId(item.value), agree = Number(item.agree);
                if (!Object.hasOwn(categoryOf, value) || !Number.isFinite(agree)) return;
                if (categoryOf[value] === 'nation' && (item.agree == null || item.agree === '')) return;
                const rating = Math.max(-1, Math.min(1, agree));
                if (value === item.value) addAnswer(value, rating, item.role);
                else if (!legacyAnswers.has(value)) legacyAnswers.set(value, rating);
            });
        });
        legacyAnswers.forEach((agree, value) => addAnswer(value, agree));
        const context = cleanNationContext(raw.nationContext);
        const nation = result.nation || [];
        if (context || nation.some(item => item.role)) {
            const multiplePrimaries = nation.filter(item => item.role === 'primary').length > 1;
            for (const item of nation) {
                if (!item.role || multiplePrimaries && item.role === 'primary') item.role = 'assessed';
            }
            result.nationContext = context || { version: 1, stance: null, records: {} };
        }
        return result;
    }

    // The selected mode belongs to this tab, not to the entire browser.
    let mode = 'quiz';
    try {
        const explicit = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('mode') : null;
        const previous = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('hv5_mode') : null;
        const fallback = localStorage.getItem('hv5_mode');
        mode = (explicit === 'custom' || explicit === 'quiz' ? explicit : previous || fallback) === 'custom' ? 'custom' : 'quiz';
        if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('hv5_mode', mode);
    } catch (e) { /* default to quiz if storage is unavailable */ }

    function getMode() { return mode; }
    function setMode(next) {
        mode = next === 'custom' ? 'custom' : 'quiz';
        try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('hv5_mode', mode); } catch (e) { /* tab-local fallback */ }
        return mode;
    }
    function answerKey(selected = mode) { return selected === 'custom' ? 'hv5_customAnswers' : 'hv5_quizAnswers'; }

    function loadAnswers(selected = mode) {
        try {
            const key = answerKey(selected), stored = localStorage.getItem(key);
            if (stored !== null) return cleanAnswers(JSON.parse(stored));
            const custom = key === 'hv5_customAnswers';
            const old = localStorage.getItem(custom ? 'customQuizAnswers' : 'quizAnswers') || localStorage.getItem(custom ? 'customQuizResults' : 'quizResults') || '{}';
            const migrated = cleanAnswers(JSON.parse(old));
            localStorage.setItem(key, JSON.stringify(migrated));
            return migrated;
        } catch (e) { return {}; }
    }

    function saveAnswers(answers, selected = mode) {
        try { localStorage.setItem(answerKey(selected), JSON.stringify(cleanAnswers(answers))); return true; } catch (e) { return false; }
    }

    // The value you agreed with most in a category (the first one if tied), or null if you agreed with none
    function primaryOf(list) {
        if (list?.some(item => categoryOf[item.value] === 'nation' && nationRoles.includes(item.role))) {
            const primary = list.filter(item => item.role === 'primary' && item.agree > 0);
            return primary.length === 1 ? primary[0].value : null;
        }
        let best = null;
        (list || []).forEach(item => {
            if (item.agree > 0 && (!best || item.agree > best.agree)) best = item;
        });
        return best ? best.value : null;
    }

    // An agreement or a score as text: +0.60, 0.00, \u22120.40
    function signed(number) {
        const rounded = Math.round(number * 100) / 100;
        return (rounded > 0 ? '+' : (rounded < 0 ? '\u2212' : '')) + Math.abs(rounded).toFixed(2);
    }

    // A probability (0 to 1) as text with one decimal, never 0% or 100% unless it is exactly so
    function percent(probability) {
        const value = Math.max(0, Math.min(1, Number(probability) || 0)) * 100;
        if (value < 0.1) return '<0.1%';
        if (value > 99.9) return '>99.9%';
        return value.toFixed(1) + '%';
    }
    // Fit runs from -1 to +1. Negative answers only conflict with stated support.
    function valueScore(reqVal, answers, stance, basis) {
        const list = answers[categoryOf[reqVal]];
        const entry = list && list.find(item => item.value === reqVal);
        if (!entry || (basis === 'E' && entry.agree < 0)) return 0;
        const given = stance === undefined ? 1 : Math.max(0, stance);
        return Math.max(-1, Math.min(1, (Number(entry.agree) || 0) * given));
    }

    // Ring color for a score: dark red at -1, gray at 0, dark green at +1
    const RING_RED = [168, 29, 29];
    const RING_GRAY = [139, 148, 158];
    const RING_GREEN = [26, 127, 55];
    function ringColor(score) {
        const t = Math.min(1, Math.abs(score));
        const end = score < 0 ? RING_RED : RING_GREEN;
        const rgb = RING_GRAY.map((from, i) => Math.round(from + (end[i] - from) * t));
        return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
    }

    // The values an ideology mentions, by category: { category: [{ value, stance }] }, strongest stance first
    // How many of the next closest ideologies the results page and the downloaded pictures show
    const CLOSEST_COUNT = 3;

    // The display name of a value (its title, or its id with spaces if it has no title)
    function nameOf(category, value) {
        const name = (resultsMapping[category] && resultsMapping[category][value]) ? resultsMapping[category][value] : value.replace(/_/g, ' ');
        return typeof HVLocale !== 'undefined' ? HVLocale.value(category, value, name) : name;
    }

    // Every value of each category for the ideology page. First the values the definition lists, from the one the
    // ideology supports most to least, then unlisted values by estimated support, so that no unlisted value
    // stands between two listed ones.
    function valueOrder(label) {
        const stances = statedStancesOf[label] || {};
        const net = {};
        guessedValues(label, Infinity).forEach(guess => { net[guess.value] = guess.net; });
        const byScore = (a, b) => b.stance - a.stance || (a.value < b.value ? -1 : 1);
        const order = {};
        Object.keys(resultsMapping).forEach(cat => {
            const ids = Object.keys(resultsMapping[cat]);
            const listed = ids.filter(v => stances[v] !== undefined).map(v => ({ value: v, stance: stances[v], listed: true })).sort(byScore);
            const unlisted = ids.filter(v => stances[v] === undefined).map(v => ({ value: v, stance: net[v] || 0, listed: false })).sort(byScore);
            order[cat] = listed.concat(unlisted);
        });
        return order;
    }
    function stancesByCategory(label, includeAll = false) {
        const byCategory = {};
        const stances = (includeAll ? statedStancesOf : stancesOf)[label] || {};
        Object.keys(stances).forEach(value => {
            const cat = categoryOf[value];
            if (cat) (byCategory[cat] = byCategory[cat] || []).push({ value, stance: stances[value] });
        });
        Object.keys(byCategory).forEach(cat => {
            byCategory[cat].sort((a, b) => Math.abs(b.stance) - Math.abs(a.stance));
        });
        return byCategory;
    }

    // How your answers meet the definition of an ideology: values you picked that it holds, other values of its
    // that you answered, and how many values it lists
    function countsOf(answers, label) {
        const stances = stancesOf[label] || {};
        let identicalCount = 0;
        let mismatchCount = 0;
        Object.keys(stances).forEach(value => {
            const list = answers[categoryOf[value]];
            const entry = list && list.find(item => item.value === value);
            if (!entry) return;
            if (stances[value] > 0 && Number(entry.agree) > 0) identicalCount++;
            else mismatchCount++;
        });
        return { identicalCount, mismatchCount, totalRequired: Object.keys(stances).length };
    }

    const rounded = score => Math.round(score * 1e9);

    // Higher likelihood first, then more shared answers.
    // Equal in all: the order in data.js decides.
    function compareItems(a, b) {
        return (rounded(b.rankScore) - rounded(a.rankScore)) ||
            (b.identicalCount - a.identicalCount) ||
            (labelOrder[a.label] - labelOrder[b.label]);
    }

    // ---------------------------------------------------------------------------------------------
    // The Bayesian ranking (built from the stances in data.js when the page loads)
    // ---------------------------------------------------------------------------------------------

    // tau: width of the noise around a stance; epsilon: chance of adding a value an ideology never mentions
    // (softened once you answer more than M0 values: epsilon ^ (M0 / max(m, M0)), see rankIdeologies)
    // (more when the guesses say the ideology would support it); guessScale: how much of the guessed
    // chance is believed; guessWidth: how far an answer may be from the guessed stance. The model averages over all
    // combinations of tau and epsilon. The numbers come from simulated answers, not from real people.
    const BAYES = { taus: [0.15, 0.3, 0.6, 0.9], epsilons: [0.01, 0.05], guessScale: 0.25, guessWidth: 0.6, epsilonBase: 10 };


    // ---------------------------------------------------------------------------------------------
    // Guesses for the stances an ideology does not list (worked out from data.js when the page loads)
    // ---------------------------------------------------------------------------------------------
    // For an ideology j and a value v it does not list, two sources of evidence are pooled into one weighted average:
    //   - the ideologies whose names and definitions are most similar to j's (the POOL.neighbors closest, by the
    //     cosine of their TF-IDF vectors of words and word pairs): the share of them that support v;
    //   - the values j does list that go together with v in the table (the shrunk cosine of the two columns): a value
    //     that goes together with a position the ideology lists suggests support.
    // Both are divided by their total weight plus a prior (kappa, beta) and scaled by POOL.scale, so little evidence
    // gives a small chance. The numbers come from simulated answers, not from real people.
    const POOL = { neighbors: 15, kappa: 3, beta: 3, scale: 4, shrink: 1 };
    const STOP_WORDS = new Set('a about above across after afterwards again against all almost alone along already also although always am among amongst amoungst amount an and another any anyhow anyone anything anyway anywhere are around as at back be became because become becomes becoming been before beforehand behind being below beside besides between beyond bill both bottom but by call can cannot cant co con could couldnt cry de describe detail do done down due during each eg eight either eleven else elsewhere empty enough etc even ever every everyone everything everywhere except few fifteen fifty fill find fire first five for former formerly forty found four from front full further get give go had has hasnt have he hence her here hereafter hereby herein hereupon hers herself him himself his how however hundred i ie if in inc indeed interest into is it its itself keep last latter latterly least less ltd made many may me meanwhile might mill mine more moreover most mostly move much must my myself name namely neither never nevertheless next nine no nobody none noone nor not nothing now nowhere of off often on once one only onto or other others otherwise our ours ourselves out over own part per perhaps please put rather re same see seem seemed seeming seems serious several she should show side since sincere six sixty so some somehow someone something sometime sometimes somewhere still such system take ten than that the their them themselves then thence there thereafter thereby therefore therein thereupon these they thick thin third this those though three through throughout thru thus to together too top toward towards twelve twenty two un under until up upon us very via was we well were what whatever when whence whenever where whereafter whereas whereby wherein whereupon wherever whether which while whither who whoever whole whom whose why will with within without would yet you your yours yourself yourselves'.split(' '));

    // The words of a text: lower case, without stop words, then single words and pairs of neighbouring words
    function termsOf(text) {
        const words = (text.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) || []).filter(word => !STOP_WORDS.has(word));
        const terms = words.slice();
        for (let i = 0; i + 1 < words.length; i++) terms.push(words[i] + ' ' + words[i + 1]);
        return terms;
    }

    // Cosine similarity between texts (TF-IDF: 1 + ln count, ln((1 + n) / (1 + df)) + 1, length 1): an n by n array
    function textSimilarity(texts) {
        const n = texts.length;
        const counts = texts.map(text => { const m = new Map(); termsOf(text).forEach(t => m.set(t, (m.get(t) || 0) + 1)); return m; });
        const df = new Map();
        counts.forEach(m => m.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
        const id = new Map();
        df.forEach((_, t) => id.set(t, id.size));
        const vectors = counts.map(m => {
            const entries = [];
            let norm = 0;
            m.forEach((count, t) => {
                const w = (1 + Math.log(count)) * (Math.log((1 + n) / (1 + df.get(t))) + 1);
                entries.push([id.get(t), w]);
                norm += w * w;
            });
            entries.sort((x, y) => x[0] - y[0]);
            norm = Math.sqrt(norm) || 1;
            return { idx: Int32Array.from(entries, e => e[0]), val: Float64Array.from(entries, e => e[1] / norm) };
        });
        const sim = Array.from({ length: n }, () => new Float64Array(n));
        for (let a = 0; a < n; a++) {
            for (let b = a + 1; b < n; b++) {
                const x = vectors[a], y = vectors[b];
                let i = 0, j = 0, dot = 0;
                while (i < x.idx.length && j < y.idx.length) {
                    if (x.idx[i] === y.idx[j]) { dot += x.val[i] * y.val[j]; i++; j++; }
                    else if (x.idx[i] < y.idx[j]) i++;
                    else j++;
                }
                sim[a][b] = dot;
                sim[b][a] = dot;
            }
        }
        return sim;
    }

    // support[j][i]: estimated support for an unlisted value
    function pooledGuesses(labels, V, stance) {
        const N = labels.length;
        const text = labels.map(label => label.replace(/-/g, ' ') + ' . ' + ((typeof descriptions !== 'undefined' && descriptions[label]) || ''));
        const sim = textSimilarity(text);
        const neighbours = labels.map((_, j) => {
            const order = [];
            for (let l = 0; l < N; l++) if (l !== j) order.push(l);
            order.sort((x, y) => (sim[j][y] - sim[j][x]) || (x - y));
            const top = order.slice(0, POOL.neighbors).map(l => [l, Math.max(0, sim[j][l])]);
            const total = top.reduce((sum, pair) => sum + pair[1], 0) + 1e-9;
            return top.map(pair => [pair[0], pair[1] / total]);
        });

        // A shrunk cosine measures how often two values are supported together.
        const norm = new Float64Array(V);
        const gram = new Float64Array(V * V);
        const supported = stance.map(row => {
            const own = [];
            row.forEach((value, i) => {
                if (value > 0) { own.push(i); norm[i] += value * value; }
            });
            own.forEach(u => own.forEach(v => { gram[u * V + v] += row[u] * row[v]; }));
            return own;
        });
        const association = new Float64Array(V * V);
        for (let u = 0; u < V; u++) {
            for (let v = 0; v < V; v++) {
                if (u !== v) association[u * V + v] =
                    gram[u * V + v] / (Math.sqrt(norm[u] * norm[v]) + POOL.shrink);
            }
        }

        return stance.map((row, j) => {
            const estimates = new Float64Array(V);
            for (let v = 0; v < V; v++) {
                if (row[v] > 0) continue;
                let evidence = 0;
                for (const [neighbour, weight] of neighbours[j]) {
                    if (stance[neighbour][v] > 0) evidence += POOL.kappa * weight;
                }
                let mass = 0;
                for (const u of supported[j]) {
                    const weight = association[u * V + v];
                    evidence += row[u] * weight;
                    mass += weight;
                }
                estimates[v] = Math.min(1, POOL.scale * evidence / (POOL.kappa + mass + POOL.beta));
            }
            return estimates;
        });
    }

    const model = (function () {
        const labels = Object.keys(labelOrder);
        const values = Object.keys(categoryOf);
        const valueIndex = {};
        values.forEach((value, i) => { valueIndex[value] = i; });
        const N = labels.length;
        const V = values.length;
        const stance = labels.map(label => {
            const row = new Float64Array(V);
            const own = stancesOf[label] || {};
            Object.keys(own).forEach(value => { if (value in valueIndex) row[valueIndex[value]] = own[value]; });
            return row;
        });
        const categoryCount = Object.keys(resultsMapping).length;
        const categoryIndex = new Map(Object.keys(resultsMapping).map((category, i) => [category, i]));
        const valueCategory = values.map(value => categoryIndex.get(categoryOf[value]));
        const listedByCategory = stance.map(row => {
            const counts = new Uint16Array(categoryCount);
            row.forEach((value, i) => { if (value > 0) counts[valueCategory[i]]++; });
            return counts;
        });
        // Keep values with no profile data in saved answers and the catalog.
        const hasProfileData = values.map((value, i) => stance.some(row => row[i] > 0));
        let sum = 0;
        let count = 0;
        stance.forEach(row => row.forEach(value => {
            if (value > 0) { sum += value; count++; }
        }));
        const typicalSupport = count ? sum / count : 0.6;
        const support = pooledGuesses(labels, V, stance);
        // Require an explicit profile stance for these narrowly defined values.
        const explicitOnlyIndices = [
            ...Object.keys(resultsMapping.church_state_relations || {}),
            'fichtean_instrumental_state', 'marxist_transitional_state',
            'liberal_constitutional_state', 'nazi_racial_state',
            'ethnoracial_organic_statism', 'fuhrerprinzip', 'sociocracy'
        ].map(value => valueIndex[value]);
        support.forEach(row => explicitOnlyIndices.forEach(index => { row[index] = 0; }));
        labels.forEach((label, index) => {
            Object.entries(statedStancesOf[label]).forEach(([value, weight]) => {
                if (weight <= 0) support[index][valueIndex[value]] = 0;
            });
        });

        // These custom-profile positions are intentionally unassigned.
        const custom = labels.indexOf('Legionarism');
        if (custom !== -1) {
            for (const id of ['centralism', 'disciplinarianism']) {
                const i = valueIndex[id];
                if (i !== undefined && stance[custom][i] === 0) support[custom][i] = 0;
            }
        }

        const logFactorial = [0];
        for (let k = 1; k <= V; k++) logFactorial[k] = logFactorial[k - 1] + Math.log(k);

        return { labels, values, valueIndex, N, V, stance, hasProfileData, listedByCategory, valueCategory, support, typicalSupport, logFactorial };
    })();

    // Every ideology, best first. rankScore: ln of the average likelihood; probability: its share among all
    // ideologies (equal chances to start with), 0 to 1
    function rankIdeologies(answers) {
        const given = [];
        Object.keys(answers).filter(cat => Array.isArray(answers[cat])).forEach(cat => answers[cat].forEach(item => {
            const i = model.valueIndex[item.value];
            const level = Number(item.agree);
            if (i === undefined || !model.hasProfileData[i] || item.agree === null || item.agree === undefined || !Number.isFinite(level)) return;
            given.push([i, Math.max(-1, Math.min(1, level))]);
        }));
        const { labels, N, stance, listedByCategory, valueCategory, support, typicalSupport, logFactorial } = model;
        const primary = given.filter(([, answer]) => answer > 0);
        const other = given.filter(([, answer]) => answer <= 0);
        const answeredCategories = [...new Set(primary.map(([i]) => valueCategory[i]))];
        const taus = BAYES.taus;
        // epsilon_eff = epsilon ^ (m0 / max(m, m0)): unchanged for up to m0 answers, softer for more
        const exponent = BAYES.epsilonBase / Math.max(primary.length, BAYES.epsilonBase);
        const epsilons = BAYES.epsilons.map(epsilon => Math.pow(epsilon, exponent));
        const widths = taus.map(tau => tau * tau + BAYES.guessWidth * BAYES.guessWidth);
        const rank = new Array(N);
        const silent = new Float64Array(taus.length * epsilons.length);
        const logChoice = (size, picked) => logFactorial[picked] + logFactorial[size - picked] - logFactorial[size];

        for (let j = 0; j < N; j++) {
            let matched = 0;
            let squares = 0;
            silent.fill(0);
            for (let g = 0; g < primary.length; g++) {
                const i = primary[g][0];
                const x = primary[g][1];
                const s = stance[j][i];
                if (s > 0) {
                    matched++;
                    squares += (x - s) * (x - s);
                } else {
                    const estimatedSupport = support[j][i];
                    for (let t = 0; t < taus.length; t++) {
                        const guess = BAYES.guessScale * 2 / Math.sqrt(2 * Math.PI * widths[t]) *
                            estimatedSupport * Math.exp(-(x - typicalSupport) * (x - typicalSupport) / (2 * widths[t]));
                        for (let e = 0; e < epsilons.length; e++) silent[t * epsilons.length + e] += Math.log(Math.min(50, epsilons[e] + guess));
                    }
                }
            }
            let likelihood = 0;
            if (primary.length) {
                // A long list in an unanswered category supplies no extra choices for this response.
                let listed = 0;
                for (const category of answeredCategories) listed += listedByCategory[j][category];
                const choice = 0.5 * logChoice(listed, matched);
                const terms = [];
                taus.forEach((tau, t) => {
                    const perMatch = -Math.log(tau) - 0.5 * Math.log(2 * Math.PI) + Math.log(2);
                    for (let e = 0; e < epsilons.length; e++) {
                        terms.push(-squares / (2 * tau * tau) + matched * perMatch + silent[t * epsilons.length + e] + choice);
                    }
                });
                const top = Math.max.apply(null, terms);
                likelihood = top + Math.log(terms.reduce((sum, t) => sum + Math.exp(t - top), 0)) - Math.log(terms.length);
            }
            // One fully opposed, fully supported position halves the likelihood.
            // Silence and estimates carry no opposition penalty.
            let conflict = 0;
            let neutral = 0;
            for (const [i, answer] of other) {
                const statedSupport = stance[j][i];
                if (answer < 0) conflict -= answer * statedSupport;
                else neutral += statedSupport * statedSupport;
            }
            likelihood -= Math.LN2 * (conflict + neutral / (1 + neutral));
            rank[j] = { label: labels[j], rankScore: likelihood };
        }

        const best = Math.max.apply(null, rank.map(item => item.rankScore));
        const total = rank.reduce((sum, item) => sum + Math.exp(item.rankScore - best), 0);
        return rank
            .map(item => Object.assign(countsOf(answers, item.label), {
                key: item.label,
                label: item.label,
                rankScore: item.rankScore,
                probability: Math.exp(item.rankScore - best) / total
            }))
            .sort(compareItems);
    }

    // The unlisted values an ideology is most likely to support.
    function guessedValues(label, count) {
        const j = model.labels.indexOf(label);
        if (j < 0) return [];
        const result = [];
        for (let i = 0; i < model.V; i++) {
            const p = model.support[j][i];
            if (p > 0) result.push({ value: model.values[i], probability: p, net: p, direction: 1 });
        }
        return result.sort((x, y) => y.probability - x.probability).slice(0, count || 10);
    }

    // The best ideologies other than excludeLabel; each must have at least one of your values
    function closestIdeologies(answers, excludeLabel, count) {
        return rankIdeologies(answers)
            .filter(item => item.label !== excludeLabel && item.identicalCount > 0)
            .slice(0, count);
    }

    return {
        categoryOf, valueAliases, canonicalValueId, cleanAnswers, cleanNationContext, nationRoles, getMode, setMode, loadAnswers, saveAnswers, primaryOf, signed, percent, stancesByCategory, valueOrder, nameOf, CLOSEST_COUNT, rankIdeologies, closestIdeologies,
        guessedValues, valueScore, ringColor, STANCE_CHOICES, stanceLabel, profileStance
    };
})();
