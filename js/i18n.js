const supportedLocalizations = ["az", "en", "ru"];

let currentLocalization = "az";
let translations = {};

async function initLocalization() {
    const saved = localStorage.getItem("localization");
    const browser = navigator.language.slice(0, 2);

    if (saved && supportedLocalizations.includes(saved)) {
        currentLocalization = saved;
    } else if (supportedLocalizations.includes(browser)) {
        currentLocalization = browser;
    } else {
        currentLocalization = supportedLocalizations[0];
    }

    await loadLocalization(currentLocalization);
};

async function loadLocalization(localization) {
    if (!supportedLocalizations.includes(localization))
         localization = supportedLocalizations[0];

    currentLocalization = localization;
    localStorage.setItem("localization", localization);

    translations = await fetch(`./localization/${localization}.json`).then(r => r.json());

    applyTranslations();
    highlightActiveButton();
}

window.loadLocalization = loadLocalization;

function t(key) {
    return key
        .split(".")
        .reduce((obj, part) => obj && obj[part], translations)
        || key;
}

function applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach(el => {
        el.innerText = t(el.getAttribute("data-i18n"));
    });
}

function highlightActiveButton() {
    supportedLocalizations.forEach(localization => {
        const btn = document.getElementById('localization-' + localization);
        if (localization === currentLocalization) {
            btn.classList.remove('text-gray-500', 'hover:text-primary', 'transition');
            btn.classList.add('text-primary', 'font-medium', 'border-b-2', 'border-primary');
        } else {
            btn.classList.remove('text-primary', 'font-medium', 'border-b-2', 'border-primary');
            btn.classList.add('text-gray-500', 'hover:text-primary', 'transition');
        }
    });
}
