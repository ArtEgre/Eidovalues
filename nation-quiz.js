// Guided, Nation-only, and supplementary sessions use independent reversible drafts.
function mountNationQuiz(tree, ui) {
    const mode = HV.getMode();
    const adding = !ui.guided && ui.params.get('add') === '1';
    const picked = ui.params.get('value');
    const target = adding && Object.hasOwn(resultsMapping.nation, picked) ? picked : null;
    const key = 'hvNationDraft:1:' + mode + ':' + (ui.guided ? 'guided' : adding ? target || 'add' : 'replace');
    const committed = HV.loadAnswers(mode);
    const baseline = HVNation.snapshot(committed);
    let history = [];
    let state = HVNation.start(committed, adding);
    const guidedAdd = adding && !target && ui.params.get('guidedAdd') === '1';
    if (guidedAdd) state.node = 'q9';
    try {
        const saved = JSON.parse(sessionStorage.getItem(key));
        if (saved?.baseline === baseline && Array.isArray(saved.history) && saved.state) {
            ({ state, history } = saved);
        } else if (target) beginAssessment(state, target, 'review');
    } catch { if (target) beginAssessment(state, target, 'review'); }

    const t = HVLocale.t;
    const name = value => HV.nameOf('nation', value);
    const answer = (label, action) => ui.makeButton(label, action, 'answer-card');
    const push = change => {
        history.push(structuredClone(state));
        change(state);
        HVNation.resolve(state, tree);
        render();
    };
    const next = id => push(draft => { draft.node = id; });
    const add = (text, action) => ui.buttons.append(answer(text, action));
    const review = (destination, values = null) => push(draft => {
        draft.review = { next: destination, values };
        draft.node = 'review';
    });
    function beginAssessment(draft, value, destination) {
        draft.pending = { value, next: destination, origin: draft.node };
        draft.node = 'rate';
    }

    function discard() {
        try { sessionStorage.removeItem(key); } catch { /* No draft on disk. */ }
    }

    function finish() {
        const fresh = HV.loadAnswers(mode);
        if (HVNation.snapshot(fresh) !== baseline) {
            ui.status.textContent = t('Nation results changed in another tab. Return to results before editing again.');
            return;
        }
        if (state.rows.length) fresh.nation = state.rows.map(item => ({ ...item, role: item.role || 'assessed' }));
        else delete fresh.nation;
        fresh.nationContext = state.context;
        if (!HV.saveAnswers(fresh, mode)) {
            ui.status.textContent = t('Could not save your changes. Browser storage may be unavailable.');
            return;
        }
        discard();
        ui.advance();
    }

    function renderRate() {
        const value = state.pending.value;
        const actual = state.rows.find(item => item.value === value);
        const previous = actual || committed.nation?.find(item => item.value === value);
        ui.question.textContent = name(value);
        ui.definition.textContent = HVLocale.description(value, descriptions[value]);
        ui.definition.hidden = false;
        showValueArtwork(ui.valueIcon, ui.wip, 'nation', value);
        if (previous) {
            ui.savedRating.hidden = false;
            ui.savedRating.textContent = t('Saved rating') + ' ' + t(HV.stanceLabel(previous.agree));
        }
        ui.buttons.className = 'quiz-rating';
        for (const [agree, label] of HV.STANCE_CHOICES) {
            ui.buttons.append(ui.makeButton(label, () => push(draft => HVNation.rate(draft, agree)), 'quiz-rate'));
        }
        if (previous) ui.buttons.append(ui.makeButton('Keep saved rating', () => push(draft => HVNation.rate(draft, previous.agree)), 'quiz-skip-value'));
        ui.buttons.append(ui.makeButton('Skip', () => push(draft => HVNation.rate(draft, null)), 'quiz-skip-value'));
        if (actual) ui.buttons.append(ui.makeButton('Leave unanswered', () => push(draft => {
            HVNation.revise(draft, value, null);
            HVNation.rate(draft, null);
        }), 'quiz-skip-value'));
    }

    function selectPrimary(value) {
        if (HVNation.exceptional.has(value) &&
            !confirm(t('Make this your primary value because cultural relations best express your position?'))) return;
        push(draft => {
            const item = draft.rows.find(row => row.value === value);
            HVNation.revise(draft, value, item.agree, 'primary');
            draft.node = 'q35';
        });
    }

    function renderPriority() {
        const primary = state.rows.find(item => item.role === 'primary');
        if (primary) add(t('Retain current primary') + ' · ' + name(primary.value), () => next('q35'));
        const legacy = adding && !committed.nationContext && HV.primaryOf(committed.nation);
        if (!primary && legacy && state.rows.some(item => item.value === legacy && item.agree > 0)) {
            add(t('Confirm suggested primary') + ' · ' + name(legacy), () => selectPrimary(legacy));
        }
        for (const item of state.rows) {
            if (item.agree > 0 && item !== primary) add(t('Make Primary') + ' · ' + name(item.value), () => selectPrimary(item.value));
        }
        add('Continue without a primary value', () => push(draft => {
            HVNation.clearPrimary(draft);
            draft.node = 'q35';
        }));
        add('Review Nation Values', () => review('q34'));
        if (Object.keys(resultsMapping.nation).some(id => !state.rows.some(item => item.value === id))) {
            add('Assess another Nation value', () => next('manual'));
        }
    }

    function renderReview() {
        const allowed = state.review?.values;
        for (const item of state.rows.filter(row => !allowed || allowed.includes(row.value))) {
            const entry = document.createElement('details');
            entry.className = 'nation-review-entry';
            const label = document.createElement('summary');
            label.textContent = name(item.value) + ' · ' + t(HV.stanceLabel(item.agree));
            entry.append(label, answer('Edit rating', () => push(draft => beginAssessment(draft, item.value, 'review'))));
            if (item.agree > 0) {
                for (const [role, caption] of [['primary', 'Make Primary'], ['secondary', 'Make Secondary'], ['assessed', 'Keep assessed without a role']]) {
                    if (item.role === role) continue;
                    entry.append(answer(caption, () => {
                        if (role === 'primary' && HVNation.exceptional.has(item.value) &&
                            !confirm(t('Make this your primary value because cultural relations best express your position?'))) return;
                        push(draft => HVNation.revise(draft, item.value, item.agree, role));
                    }));
                }
            }
            entry.append(answer('Leave unanswered', () => push(draft => HVNation.revise(draft, item.value, null))));
            ui.buttons.append(entry);
        }
        if (!allowed) add('Assess another Nation value', () => next('manual'));
        add('Continue', () => push(draft => {
            const destination = draft.review?.next || 'q34';
            if (destination !== 'q33') draft.afterClarifications = destination;
            draft.node = 'q33';
        }));
    }

    function renderManual() {
        for (const value of Object.keys(resultsMapping.nation)) {
            if (state.rows.some(item => item.value === value)) continue;
            add(name(value), () => push(draft => {
                draft.review = { next: 'q34', values: null };
                beginAssessment(draft, value, 'review');
            }));
        }
        add('Review Nation Values', () => review('q34'));
    }

    function render() {
        const node = tree.get(state.node);
        ui.buttons.replaceChildren();
        ui.buttons.className = 'quiz-options';
        ui.definition.hidden = ui.valueIcon.hidden = ui.wip.hidden = ui.savedRating.hidden = true;
        ui.status.textContent = '';
        ui.back.textContent = t(history.length ? 'Previous Question' : 'Back');
        ui.skipCategory.hidden = !ui.guided;
        ui.question.textContent = HVLocale.question(node?.text || ({
            retry: 'Choose another primary candidate?',
            review: 'Review Nation Values',
            manual: 'Assess another Nation value'
        })[state.node] || 'Nation');
        if (state.node === 'rate') renderRate();
        else if (state.node === 'retry') {
            add('Choose another primary candidate', () => next(state.retry));
            add('Continue without a primary value', () => next('q9'));
        } else if (state.node === 'review') renderReview();
        else if (state.node === 'manual') renderManual();
        else if (state.node === 'q34') renderPriority();
        else if (state.node === 'q35') {
            const summary = document.createElement('div');
            HVNationView.render(summary, state.rows, state.context, { explicit: true, descriptionLinks: false });
            ui.buttons.append(summary);
            add('Review Nation Values', () => review('q35'));
            const replacing = !adding && (committed.nation?.length || committed.nationContext);
            add(replacing ? 'Replace saved Nation result' : 'Save Nation result', finish);
        } else if (node?.multiple) {
            const form = document.createElement('fieldset');
            form.className = 'nation-context-options';
            const selected = new Set(state.context.records[node.id] || []);
            for (const option of node.options) {
                const input = document.createElement('input');
                input.type = option.record ? 'checkbox' : 'radio';
                input.checked = option.record ? selected.has(option.id) : state.context.records[node.id]?.length === 0;
                const label = document.createElement('label');
                label.append(input, HVLocale.question(option.text));
                form.append(label);
                input.addEventListener('change', () => {
                    if (!option.record) {
                        selected.clear();
                        form.querySelectorAll('input[type=checkbox]').forEach(box => { box.checked = false; });
                    } else {
                        form.querySelector('input[type=radio]').checked = false;
                        if (input.checked) selected.add(option.id);
                        else selected.delete(option.id);
                    }
                    state.context.records[node.id] = [...selected];
                    saveProgress();
                });
            }
            ui.buttons.append(form);
            add('Continue', () => push(draft => {
                draft.context.records[node.id] = [...selected];
                draft.node = node.options[0].next;
            }));
        } else if (node) {
            for (const option of node.options) add(HVLocale.question(option.text), () => push(draft => HVNation.choose(draft, option)));
            if (/^q[2-8]a?$/.test(node.id)) add('Continue without a primary value', () => next('q9'));
            if (/^q33[a-g]$/.test(node.id)) add('Leave unresolved', () => push(draft => {
                draft.context.records[node.id] = node.id + '_i';
                draft.node = 'q33';
            }));
        }
        if (!ui.guided) add('Cancel Nation edit', () => { discard(); ui.advance(); });
        saveProgress();
        ui.question.focus();
    }

    function saveProgress() {
        try { sessionStorage.setItem(key, JSON.stringify({ baseline, state, history })); } catch { /* Draft remains in memory. */ }
    }

    function previous() {
        if (history.length) {
            state = history.pop();
            render();
        } else {
            discard();
            ui.previousCategory();
        }
    }
    HVNation.resolve(state, tree);
    render();
    return { previous, discard };
}
