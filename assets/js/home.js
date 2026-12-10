// ======================================
// NODRA HOME
// home.js
// ======================================

// ===============================
// NAVBAR
// ===============================

const navbar = document.querySelector(".navbar");

window.addEventListener("scroll", () => {
    if (window.scrollY > 30) {
        navbar.classList.add("navbar-solid");
    } else {
        navbar.classList.remove("navbar-solid");
    }
});

// ===============================
// THEME TOGGLE — claro (papel/creme) vs escuro (padrão
// Nodra). Escuro é sempre o inicial pra quem nunca visitou;
// depois disso lembra a última escolha. O quadrado azul da
// logo nunca muda de cor nos dois temas (é marca, não tema)
// - por isso o toggle só mexe no atributo data-theme, nunca
// toca em .logo-icon diretamente.
// ===============================

const THEME_STORAGE_KEY = "nodra-home-theme";
const themeToggleBtn = document.getElementById("theme-toggle");

function applyTheme(theme) {
    if (theme === "light") {
        document.documentElement.setAttribute("data-theme", "light");
    } else {
        document.documentElement.removeAttribute("data-theme");
    }
}

const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
applyTheme(savedTheme === "light" ? "light" : "dark");

themeToggleBtn?.addEventListener("click", () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const nextTheme = isLight ? "dark" : "light";
    applyTheme(nextTheme);
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    updateToggleLabels();
});

// ===============================
// LANGUAGE TOGGLE — um botão só em vez de EN/PT separados
// (reportado ao vivo: "tem como deixar como sendo só 1?").
// window.nodraTranslator precisou ser exposto global em
// translations.js pra isso funcionar - antes só existia como
// variável local daquele arquivo.
// ===============================

const langToggleBtn = document.getElementById("lang-toggle");

const homeTranslator = window.nodraTranslator;

function updateToggleLabels() {
    const isPortuguese = homeTranslator.currentLanguage === "pt";
    const isLight = document.documentElement.dataset.theme === "light";

    langToggleBtn.textContent = isPortuguese ? "EN" : "PT";
    langToggleBtn.lang = isPortuguese ? "en" : "pt-BR";
    langToggleBtn.setAttribute("aria-label", isPortuguese ? "Switch to English" : "Mudar para português");

    themeToggleBtn.textContent = isLight ? "☾" : "☀";
    const themeLabel = isLight
        ? (isPortuguese ? "Ativar tema escuro" : "Switch to dark theme")
        : (isPortuguese ? "Ativar tema claro" : "Switch to light theme");
    themeToggleBtn.setAttribute("aria-label", themeLabel);
}

langToggleBtn.disabled = true;
homeTranslator.ready.then(() => {
    updateToggleLabels();
    langToggleBtn.disabled = false;
});

langToggleBtn.addEventListener("click", async () => {
    langToggleBtn.disabled = true;
    try {
        const nextLanguage = homeTranslator.currentLanguage === "en" ? "pt" : "en";
        await homeTranslator.changeLanguage(nextLanguage);
        updateToggleLabels();
    } catch (error) {
        console.error(error);
    } finally {
        langToggleBtn.disabled = false;
    }
});
