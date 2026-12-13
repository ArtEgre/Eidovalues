const valueIconExtensions = {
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
    return `icons/${category}/${id}.${extension}?v=nbv-content-1`;
}
