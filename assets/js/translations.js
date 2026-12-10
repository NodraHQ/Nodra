const TRANSLATIONS_BASE_URL = new URL("../../translations/", document.currentScript.src);

class Translator {
    constructor() {
        this.currentLanguage = localStorage.getItem("nodra-language") === "pt" ? "pt" : "en";
        this.translations = {};
    }

    async changeLanguage(language) {
        const url = new URL(`${language}.json`, TRANSLATIONS_BASE_URL);
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Could not load ${language} translations`);

        this.translations = await response.json();
        this.currentLanguage = language;
        localStorage.setItem("nodra-language", language);
        document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
        document.documentElement.dataset.lang = language;

        document.querySelectorAll("[data-i18n]").forEach(element => {
            const message = this.translations[element.dataset.i18n];
            if (!message) return;

            if (element instanceof HTMLMetaElement) {
                element.content = message;
            } else {
                element.textContent = message;
            }
        });
    }
}

const translator = new Translator();
window.nodraTranslator = translator;
translator.ready = translator.changeLanguage(translator.currentLanguage).catch(error => {
    translator.currentLanguage = "en";
    console.error(error);
});
