// Nation's classification and reversible question transitions. Only ratings feed the matcher.
const HVNation = (() => {
    const national = ['civic_nationalism', 'cultural_nationalism', 'religious_nationalism',
        'ethnic_nationalism', 'racial_nationalism', 'romantic_nationalism', 'pan_nationalism'];
    const inherited = ['ethnic_nationalism', 'racial_nationalism'];
    const alternative = ['civilizationism', 'localism', 'Tribalism', 'dynastic_loyalty'];
    const exceptional = new Set(['assimilationism', 'multiculturalism', 'ethnopluralism']);
    const clarificationIds = ['q33a', 'q33b', 'q33c', 'q33d', 'q33e', 'q33f', 'q33g'];

    function start(answers = {}, adding = false) {
        const clean = HV.cleanAnswers(answers);
        return {
            node: adding ? 'review' : 'q1',
            rows: adding ? structuredClone(clean.nation || []) : [],
            context: adding && clean.nationContext ? structuredClone(clean.nationContext) :
                { version: 1, stance: null, records: {} },
            pending: null,
            review: adding ? { next: 'q34', values: null } : null
        };
    }

    function affirmed(state, id) {
        return state.rows.some(item => item.value === id && item.agree > 0 &&
            (item.role === 'primary' || item.role === 'secondary'));
    }

    function affected(state) {
        const has = id => affirmed(state, id);
        const nations = national.filter(has);
        const others = alternative.filter(has);
        const inheritedMembers = inherited.filter(has);
        const foundations = national.slice(1, 5).filter(has);
        return {
            q33a: has('civic_nationalism') && foundations.length ? ['civic_nationalism', ...foundations] : [],
            q33b: has('anationalism') && nations.length ? ['anationalism', ...nations] : [],
            q33c: has('assimilationism') && inheritedMembers.length ? ['assimilationism', ...inheritedMembers] : [],
            q33d: ['assimilationism', 'multiculturalism'].filter(has),
            q33e: ['multiculturalism', 'ethnopluralism'].filter(has),
            q33f: ['individualism', 'communitarianism'].filter(has),
            q33g: nations.length && others.length ? [...nations, ...others] : []
        };
    }

    function revise(state, value, agree, role) {
        const before = affected(state);
        const existing = state.rows.find(item => item.value === value);
        if (agree === null) state.rows = state.rows.filter(item => item.value !== value);
        else {
            const designation = agree > 0 ? (role || existing?.role || 'assessed') : 'assessed';
            if (designation === 'primary') {
                for (const item of state.rows) {
                    if (item.value !== value && item.role === 'primary') item.role = 'secondary';
                }
            }
            if (existing) Object.assign(existing, { agree, role: designation });
            else state.rows.push({ value, agree, role: designation });
        }
        const after = affected(state);
        for (const id of clarificationIds) {
            if (before[id].join() !== after[id].join()) delete state.context.records[id];
        }
        if (agree === null || agree <= 0 || !affirmed(state, value)) {
            const detail = { pan_nationalism: 'q17', assimilationism: 'q29a',
                multiculturalism: 'q30a', ethnopluralism: 'q32' }[value];
            if (detail) delete state.context.records[detail];
        }
    }

    function clearPrimary(state) {
        const item = state.rows.find(item => item.role === 'primary');
        if (item) item.role = 'secondary';
    }

    function resolve(state, tree) {
        // Only these defined transitions run automatically. Menu returns always require a user choice.
        for (let steps = 0; steps < tree.size; steps++) {
            if (state.node === 'q33') {
                const groups = affected(state);
                const clarification = clarificationIds.find(id => groups[id].length >= 2 && !state.context.records[id]);
                state.node = clarification || state.afterClarifications || 'q34';
                if (!clarification) delete state.afterClarifications;
                return;
            }
            const node = tree.get(state.node);
            const item = node?.subject && state.rows.find(row => row.value === node.subject);
            if (!item) return;
            state.node = affirmed(state, item.value) ? node.whenAssessed : node.otherwise;
        }
        throw new Error('Invalid automatic Nation transition');
    }

    function choose(state, option) {
        const id = state.node;
        state.context.records[id] = option.id;
        if (option.stance) state.context.stance = option.stance;
        if (option.review) {
            const values = option.review === 'affected' ? affected(state)[id] :
                option.review === 'primary' ? state.rows.filter(item => item.role === 'primary').map(item => item.value) :
                option.review;
            state.review = { next: option.next, values };
            state.node = 'review';
            return;
        }
        const retains = ['affirmation', 'subordination'].includes(state.context.stance) ||
            ['q4_b', 'q4_c'].includes(state.context.records.q4) || state.rows.some(item => national.includes(item.value) && affirmed(state, item.value));
        const next = option.ifRetains && retains ? option.ifRetains : option.next;
        if (option.value && !state.rows.some(item => item.value === option.value)) {
            state.pending = { value: option.value, role: option.role, next, ifPositive: option.ifPositive, origin: id };
            state.node = 'rate';
        } else state.node = next;
    }

    function rate(state, agree) {
        const { value, role, next, ifPositive, origin } = state.pending;
        if (agree !== null) revise(state, value, agree, role);
        state.pending = null;
        state.node = role === 'primary' && !(agree > 0) ? 'retry' : agree > 0 && ifPositive ? ifPositive : next;
        if (state.node === 'retry') state.retry = origin;
    }

    function snapshot(answers) {
        return JSON.stringify([answers.nation || [], answers.nationContext || null]);
    }

    return { start, revise, clearPrimary, resolve, choose, rate, snapshot, exceptional, affected };
})();
