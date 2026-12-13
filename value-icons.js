const valueIconExtensions = {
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
    const revision = category === "church_state_relations" ? "church-state-2" : "nbv-content-1";
    return `icons/${category}/${id}.${extension}?v=${revision}`;
}

const pendingValueArtwork = new Set(["metamodernism","ethnocracy","ethnopluralism","cellular_democracy","archeofuturism","herrenvolk_democracy","post_civilizationalism","anationalism","constitutional_republicanism","classical_republicanism","neo_republicanism","crowned_republicanism","constitutional_dictatorship","sovereign_dictatorship","caesarism","deterrence","restorative_justice","incapacitation","penal_abolitionism","judicial_independence","judicial_supremacy","legal_pluralism","customary_justice","community_justice","penal_minimalism","procedural_justice","sufficientarianism","egalitarianism","prioritarianism","luck_egalitarianism","relational_egalitarianism","rawlsian_justice","entitlement_theory","desert_based_justice","capability_approach","limitarianism"]);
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
