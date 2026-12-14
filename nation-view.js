// The Nation hierarchy is rendered the same way on editable and shared results.
const HVNationView = (() => {
    const t = text => HVLocale.t(text);
    function element(tag, text, className) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = t(text);
        return node;
    }
    function button(text, action) {
        const control = element('button', text);
        control.type = 'button';
        control.onclick = action;
        return control;
    }
    const stanceNames = {
        affirmation: 'Affirmation of the Nation',
        subordination: 'Subordination of the Nation',
        reject_primacy: 'Rejection of National Primacy',
        reject_nationality: 'Rejection of Nationality',
        undetermined: 'Undetermined National Stance'
    };

    function render(container, list = [], context, options = {}) {
        const editable = typeof options.change === 'function';
        const explicit = Boolean(options.explicit || context || list.some(item => item.role));
        const primaryId = explicit ? list.find(item => item.role === 'primary' && item.agree > 0)?.value : HV.primaryOf(list);
        const primary = list.find(item => item.value === primaryId);
        const secondary = list.filter(item => item.role === 'secondary' && item.agree > 0 && item !== primary);
        const other = list.filter(item => item !== primary && !secondary.includes(item));
        const region = element('div', null, 'nation-result');
        const stance = stanceNames[context?.stance];
        if (stance) region.append(element('p', stance, 'nation-stance'));

        function tile(item, prominent = false) {
            const name = HV.nameOf('nation', item.value);
            const card = element('article', null, prominent ? 'nation-value nation-primary-value' : 'nation-value');
            card.dataset.nationValue = item.value;
            const face = element(options.descriptionLinks === false ? 'div' : 'a', null, 'nation-value-face');
            if (face.tagName === 'A') face.href = 'description.html?id=' + encodeURIComponent(item.value) +
                '&cat=nation' + (editable ? '&edit=1&mode=' + HV.getMode() : '');
            const icon = makeValueIcon('nation', item.value);
            icon.alt = '';
            icon.className = 'nation-value-icon';
            icon.style.boxShadow = '0 0 0 2px var(--bg-color), 0 0 0 4px ' + HV.ringColor(item.agree);
            icon.onerror = () => { icon.hidden = true; };
            const text = element('span', null, 'nation-value-text');
            const title = element('strong');
            title.textContent = name;
            text.append(title, element('span', HVLocale.t(HV.stanceLabel(item.agree))));
            face.append(icon, text);
            card.append(face);
            if (!editable) return card;
            const details = element('details');
            const summary = element('summary', 'Edit rating');
            summary.setAttribute('aria-label', t('Edit rating for {value}').replace('{value}', name));
            details.append(summary);
            details.ontoggle = () => {
                if (!details.open || details.children.length > 1) return;
                const change = (agree, role) => options.change(item.value, agree, role);
                const rating = makeValueRating(item.agree, agree => change(agree));
                rating.setAttribute('aria-label', name);
                details.append(rating);
                if (item.agree > 0) {
                    if (item.role !== 'primary') details.append(button('Make Primary', () => change(undefined, 'primary')));
                    if (item.role !== 'secondary') details.append(button('Make Secondary', () => change(undefined, 'secondary')));
                    if (item.role === 'primary' || item.role === 'secondary') {
                        details.append(button('Keep assessed without a role', () => change(undefined, 'assessed')));
                    }
                }
                details.append(button('Leave unanswered', () => change(null)));
            };
            card.append(details);
            return card;
        }

        const hierarchy = element('div', null, primary && secondary.length ? 'nation-hierarchy nation-two-columns' : 'nation-hierarchy');
        if (primary) {
            const main = element('div', null, 'nation-primary');
            main.append(element('h3', explicit ? 'Primary Characteristic Value' : 'Suggested primary from a legacy result'), tile(primary, true));
            hierarchy.append(main);
        } else if (list.length) {
            hierarchy.append(element('p', 'No primary characteristic selected.'));
        }
        if (secondary.length) {
            const features = element('div', null, 'nation-features');
            features.append(element('h3', 'Secondary Feature Values'), ...secondary.map(item => tile(item)));
            hierarchy.append(features);
        }
        region.append(hierarchy);
        if (other.length) {
            const details = element('details', null, 'nation-other');
            details.open = !primary;
            details.append(element('summary', 'Other Assessed Values'), ...other.map(item => tile(item)));
            region.append(details);
        }
        if (!list.length && options.explicit) region.append(element('p', 'No Nation values assessed.'));
        if (editable) {
            const links = element('div', null, 'nation-actions');
            for (const [label, href] of [
                ['Add New Value', 'pick.html?cat=nation'],
                ['Guided assessment of additional values', 'quiz.html?cat=nation&add=1&guidedAdd=1'],
                ['Retake Nation questionnaire', 'quiz.html?cat=nation']
            ]) {
                const link = element('a', label);
                link.href = href + '&mode=' + HV.getMode();
                links.append(link);
            }
            region.append(links);
        }
        container.append(region);
    }

    return { render };
})();
