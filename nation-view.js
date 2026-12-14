// The Nation hierarchy is rendered the same way on editable and shared results.
const HVNationView = (() => {
    const t = text => HVLocale.t(text);
    function element(tag, text, className) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = t(text);
        return node;
    }
    const stanceNames = {
        affirmation: 'Affirmation of the Nation',
        subordination: 'Subordination of the Nation',
        reject_primacy: 'Rejection of National Primacy',
        reject_nationality: 'Rejection of Nationality',
        undetermined: 'Undetermined National Stance'
    };

    function render(container, list = [], context, options = {}) {
        const editable = options.editable === true;
        const explicit = Boolean(options.explicit || context || list.some(item => item.role));
        const primaryId = explicit ? list.find(item => item.role === 'primary' && item.agree > 0)?.value : HV.primaryOf(list);
        const primary = list.find(item => item.value === primaryId);
        const secondary = list.filter(item => item.role === 'secondary' && item.agree > 0 && item !== primary);
        const other = list.filter(item => item !== primary && !secondary.includes(item));
        const region = element('div', null, 'nation-result');
        const stance = stanceNames[context?.stance];
        if (stance) region.append(element('p', stance, 'nation-stance'));

        function tile(item, prominent = false, feature = false) {
            const name = HV.nameOf('nation', item.value);
            const card = element('article', null, prominent ? 'nation-value nation-primary-value' : 'nation-value');
            card.dataset.nationValue = item.value;
            const face = element(options.descriptionLinks === false ? 'div' : 'a', null, 'nation-value-face');
            const standardTile = prominent || feature;
            if (standardTile) face.classList.add('result-item');
            if (face.tagName === 'A') face.href = 'description.html?id=' + encodeURIComponent(item.value) +
                '&cat=nation' + (editable ? '&edit=1&mode=' + HV.getMode() : '');
            const icon = makeValueIcon('nation', item.value);
            icon.alt = '';
            icon.style.borderRadius = '50%';
            icon.className = standardTile ? 'result-icon' : 'nation-value-icon';
            icon.style.boxShadow = (prominent ? '0 0 0 3px var(--bg-color), 0 0 0 6px ' : '0 0 0 2px var(--bg-color), 0 0 0 4px ') + HV.ringColor(item.agree);
            icon.onerror = () => { icon.hidden = true; };
            const text = element('span', null, 'nation-value-text');
            const title = element('strong', null, standardTile ? 'result-text' : null);
            title.textContent = name;
            text.append(title, element('span', HVLocale.t(HV.stanceLabel(item.agree)), standardTile ? 'result-agree' : null));
            face.append(icon, text);
            card.append(face);
            return card;
        }

        function addTile(role) {
            const add = element('a', null, 'result-item nation-add-value');
            add.href = 'pick.html?cat=nation&role=' + role + '&mode=' + HV.getMode();
            const icon = element('div', null, 'result-icon result-none add-icon');
            icon.setAttribute('aria-hidden', 'true');
            add.append(icon, element('p', role === 'primary' ? 'Add Primary Value' : 'Add Secondary Value', 'result-text'));
            return add;
        }

        const hierarchy = element('div', null, editable || primary && secondary.length ? 'nation-hierarchy nation-two-columns' : 'nation-hierarchy');
        if (primary || editable) {
            const main = element('div', null, 'nation-primary');
            main.append(element('h3', primary && !explicit ? 'Suggested primary from a legacy result' : 'Primary Characteristic Value'));
            const tiles = element('div', null, 'nation-primary-tiles');
            if (primary) tiles.append(tile(primary, true));
            if (editable) tiles.append(addTile('primary'));
            main.append(tiles);
            hierarchy.append(main);
        } else if (list.length) {
            hierarchy.append(element('p', 'No primary characteristic selected.'));
        }
        if (secondary.length || editable) {
            const features = element('div', null, 'nation-features');
            features.append(element('h3', 'Secondary Feature Values'));
            const content = element('div', null, 'nation-feature-content');
            if (secondary.length) {
                const tiles = element('ul', null, 'nation-feature-tiles' + (primary ? ' nation-feature-branch' : ''));
                tiles.setAttribute('role', 'list');
                for (const item of secondary) {
                    const row = element('li');
                    row.append(tile(item, false, true));
                    tiles.append(row);
                }
                content.append(tiles);
            }
            if (editable) content.append(addTile('secondary'));
            features.append(content);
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
        if (editable && HV.getMode() !== 'custom') {
            const links = element('div', null, 'nation-actions');
            for (const [label, href] of [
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
