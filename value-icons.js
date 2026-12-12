const valueIconExtensions = {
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
