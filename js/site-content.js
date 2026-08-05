(function () {
    "use strict";

    const SERVICE_SELECTORS = [
        "#portfolio-cards-wrapper .portfolio-card[data-index='0']",
        "#portfolio-cards-wrapper .portfolio-card[data-index='1']",
        "#portfolio-cards-wrapper .portfolio-card[data-index='2']",
        "#portfolio-cards-wrapper .portfolio-card[data-index='3']",
        "#portfolio-cards-wrapper .portfolio-card[data-index='4']",
        "#portfolio-cards-wrapper .portfolio-card[data-index='5']"
    ];

    function setText(element, value) {
        if (element && typeof value === "string" && value.trim()) {
            element.textContent = value.trim();
        }
    }

    function setImage(element, value) {
        if (element && typeof value === "string" && value.trim()) {
            element.src = value.trim();
        }
    }

    function setUgcPosters(card, posters) {
        const media = card.querySelector(".card-image-box");
        const fallback = card.querySelector(".card-thumb-img");
        let gallery = media && media.querySelector(".card-ugc-posters");
        const validPosters = Array.isArray(posters)
            ? posters.filter((path) => typeof path === "string" && path.trim()).slice(0, 3)
            : [];

        if (!media || !validPosters.length) {
            if (gallery) gallery.remove();
            if (fallback) fallback.hidden = false;
            return;
        }

        if (!gallery) {
            gallery = document.createElement("div");
            gallery.className = "card-ugc-posters";
            media.insertBefore(gallery, media.firstChild);
        }
        gallery.innerHTML = validPosters.map((path, index) => `
            <img src="${path.trim()}" alt="Muestra UGC ${index + 1}" loading="lazy">
        `).join("");
        if (fallback) fallback.hidden = true;
    }

    function hydrateServices(services) {
        if (!Array.isArray(services)) return;

        services.slice(0, SERVICE_SELECTORS.length).forEach((service, index) => {
            const card = document.querySelector(SERVICE_SELECTORS[index]);
            if (!card || !service) return;

            setText(card.querySelector(".card-title"), service.title);
            setText(card.querySelector(".card-subtitle"), service.subtitle);
            setImage(card.querySelector(".card-thumb-img"), service.cover);
            if (service.id === "ugc") {
                setUgcPosters(card, service.ugcPosters);
            }
            card.hidden = service.visible === false;
        });
    }

    function hydratePortfolio(collections) {
        if (!Array.isArray(collections)) return;

        collections.forEach((collection) => {
            if (!collection || !collection.id) return;
            const card = document.querySelector(
                `#public-portfolio-grid .portfolio-work-card[data-collection="${collection.id}"]`
            );
            if (!card) return;

            setText(card.querySelector(".portfolio-work-kicker"), collection.kicker);
            setText(card.querySelector("h3"), collection.title);
            setText(card.querySelector(".portfolio-work-copy > p"), collection.description);

            if (collection.id !== "ugc") {
                setImage(card.querySelector(".portfolio-work-media img"), collection.cover);
            }
            card.hidden = collection.visible === false;
        });
    }

    function hydrateAbout(about) {
        if (!about || typeof about !== "object") return;
        const section = document.querySelector("#sobre-mi");
        if (!section) return;

        setText(section.querySelector("h2"), about.heading);
        const paragraphs = section.querySelectorAll(".about-copy > p");
        if (Array.isArray(about.paragraphs)) {
            about.paragraphs.slice(0, paragraphs.length).forEach((value, index) => {
                setText(paragraphs[index], value);
            });
        }
    }

    function hydrateContact(contact) {
        if (!contact || typeof contact !== "object") return;
        const section = document.querySelector("#contacto");
        if (!section) return;

        setText(section.querySelector("h2"), contact.heading);
        setText(section.querySelector(".contact-panel > div:first-child > p"), contact.description);
    }

    async function hydrateSiteContent() {
        try {
            const response = await fetch(`assets/data/site-content.json?t=${Date.now()}`, {
                cache: "no-store"
            });
            if (!response.ok) return;

            const content = await response.json();
            hydrateServices(content.services);
            hydratePortfolio(content.portfolioCollections);
            hydrateAbout(content.about);
            hydrateContact(content.contact);
        } catch (error) {
            console.warn("Se usa el contenido integrado porque el CMS no está disponible.", error);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", hydrateSiteContent, { once: true });
    } else {
        hydrateSiteContent();
    }
})();
