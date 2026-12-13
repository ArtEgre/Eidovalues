const EIDOVALUES_VERSION = '5.0.0';

document.querySelectorAll('[data-release-version]').forEach(element => {
    element.textContent = 'v' + EIDOVALUES_VERSION;
});
