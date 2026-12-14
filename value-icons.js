const valueIconExtensions = {
    "leviathan_statism": "png",
    "moral_statism": "png",
    "fichtean_instrumental_state": "png",
    "marxist_transitional_state": "png",
    "liberal_constitutional_state": "png",
    "nazi_racial_state": "png",
    "phyletism": "png",
    "royal_dictatorship": "png",
    "sociocracy": "png",
    "ethnoracial_organic_statism": "png",
    "fuhrerprinzip": "png",

    "metamodernism": "png",
    "ethnocracy": "png",
    "ethnopluralism": "png",
    "cellular_democracy": "png",
    "archeofuturism": "png",
    "post_civilizationalism": "png",
    "anationalism": "png",
    "constitutional_republicanism": "png",
    "classical_republicanism": "png",
    "neo_republicanism": "png",
    "crowned_republicanism": "png",
    "constitutional_dictatorship": "png",
    "sovereign_dictatorship": "png",
    "caesarism": "png",
    "deterrence": "png",
    "restorative_justice": "png",
    "incapacitation": "png",
    "penal_abolitionism": "png",
    "judicial_independence": "png",
    "judicial_supremacy": "png",
    "legal_pluralism": "png",
    "customary_justice": "png",
    "community_justice": "png",
    "penal_minimalism": "png",
    "procedural_justice": "png",
    "sufficientarianism": "png",
    "egalitarianism": "png",
    "prioritarianism": "png",
    "luck_egalitarianism": "png",
    "relational_egalitarianism": "png",
    "rawlsian_justice": "png",
    "entitlement_theory": "png",
    "desert_based_justice": "png",
    "capability_approach": "png",
    "limitarianism": "png",
    "statolatry": "png",
    "theonomy": "png",
    "absolutism": "png",

    "crony_capitalism": "png",
    "freiwirtschaft": "webp",
    "caesaropapism": "png",
    "clericalism": "png",
    "confessionalism": "png",
    "gelasian_two_powers": "png",
    "laicism": "png",
    "negative_secularism": "png",
    "papocaesarism": "png",
    "positive_secularism": "png",
    "religious_establishment": "png",
    "state_atheism": "png",
    "symphonia": "png",

    "epicureanism": "png",
    "absurdism": "png",
    "humanism": "png",
    "hedonism": "png",
    "ethical_egoism": "png",
    "reformism": "png",
    "spontaneous_insurrection": "png",
    "revolutionary_vanguardism": "png",
    "general_strike": "png",
    "dual_power": "png",
    "traditional_progressivism": "png"
};

function getValueIconPath(category, id) {
    const extension = Object.hasOwn(valueIconExtensions, id) ? valueIconExtensions[id] : "svg";
    let revision = category === "church_state_relations" ? "church-state-2" : "nbv-content-1";
    if (id === "leviathan_statism" || id === "moral_statism") revision = "state-theory-2";
    if (id === "fichtean_instrumental_state") revision = "state-theory-fichte-2";
    return `icons/${category}/${id}.${extension}?v=${revision}`;
}

const pendingValueArtwork = new Set();
function isValueArtworkPending(id) { return pendingValueArtwork.has(id); }
function makeValueIcon(category, id) {
    if (isValueArtworkPending(id)) {
        const placeholder = document.createElement('span');
        placeholder.dataset.imageWip = '';
        placeholder.textContent = 'Image W.I.P.';
        return placeholder;
    }
    const image = document.createElement('img');
    image.src = getValueIconPath(category, id);
    return image;
}
function showValueArtwork(image, placeholder, category, id) {
    const pending = isValueArtworkPending(id);
    image.hidden = pending;
    placeholder.hidden = !pending;
    if (pending) image.removeAttribute('src');
    else image.src = getValueIconPath(category, id);
}
