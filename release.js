const EIDOVALUES_VERSION = '5.1.2';

document.querySelectorAll('[data-release-version]').forEach(element => {
    element.textContent = 'v' + EIDOVALUES_VERSION;
});
