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
// LANGUAGE TOGGLE
// ===============================

const langToggleBtn = document.getElementById("lang-toggle");

const homeTranslator = window.nodraTranslator;

function updateLanguageToggle() {
    const isPortuguese = homeTranslator.currentLanguage === "pt";

    langToggleBtn.textContent = isPortuguese ? "EN" : "PT";
    langToggleBtn.lang = isPortuguese ? "en" : "pt-BR";
    langToggleBtn.setAttribute("aria-label", isPortuguese ? "Switch to English" : "Mudar para português");
}

langToggleBtn.disabled = true;
homeTranslator.ready.then(() => {
    updateLanguageToggle();
    langToggleBtn.disabled = false;
});

langToggleBtn.addEventListener("click", async () => {
    langToggleBtn.disabled = true;
    try {
        const nextLanguage = homeTranslator.currentLanguage === "en" ? "pt" : "en";
        await homeTranslator.changeLanguage(nextLanguage);
        updateLanguageToggle();
    } catch (error) {
        console.error(error);
    } finally {
        langToggleBtn.disabled = false;
    }
});
