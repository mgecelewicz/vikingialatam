(function () {
    "use strict";

    function scrollToSemanticSection(targetId, behavior = "smooth") {
        if (targetId === "#inicio") {
            window.scrollTo({ top: 0, behavior });
            return;
        }

        const isCompact = window.innerWidth < 1025 || window.matchMedia("(max-width: 1024px)").matches;

        if (targetId === "#servicios") {
            if (isCompact) {
                const mobileServices = document.getElementById("portfolio");
                if (mobileServices) {
                    const targetY = mobileServices.getBoundingClientRect().top + window.scrollY;
                    window.scrollTo({ top: targetY, behavior });
                }
                return;
            }

            const wrapper = document.getElementById("scroll-wrapper");
            if (wrapper) {
                const viewportHeight = window.innerHeight;
                const heroEndOffset = 2 * viewportHeight;
                const pauseScrollArea = 0.5 * viewportHeight;
                const fadeScrollArea = 0.5 * viewportHeight;
                const transitionScrollArea = 2 * viewportHeight;
                const portfolioScrollArea = 1.5 * viewportHeight;
                const stableY = wrapper.offsetTop
                    + heroEndOffset
                    + pauseScrollArea
                    + fadeScrollArea
                    + transitionScrollArea
                    + (portfolioScrollArea * 0.5);

                window.scrollTo({ top: stableY, behavior });
            }
            return;
        }

        const target = document.querySelector(targetId);
        if (!target) return;

        const targetY = target.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: targetY, behavior });
    }

    function initSemanticNavigation() {
        window.scrollToSectionExact = scrollToSemanticSection;

        const semanticTargets = new Set([
            "#inicio",
            "#servicios",
            "#portfolio-trabajos",
            "#sobre-mi",
            "#contacto"
        ]);

        document.addEventListener("click", (event) => {
            const link = event.target.closest("a[href^='#']");
            if (!link) return;

            const targetId = link.getAttribute("href");
            if (!semanticTargets.has(targetId)) return;

            event.preventDefault();
            scrollToSemanticSection(targetId, "smooth");
            history.replaceState(null, "", targetId);

            const drawer = document.getElementById("mobile-menu-drawer");
            const menuButton = document.getElementById("mobile-menu-btn");
            if (drawer && drawer.classList.contains("mobile-menu-open")) {
                drawer.classList.remove("mobile-menu-open");
                drawer.setAttribute("aria-hidden", "true");
                drawer.setAttribute("inert", "");
                document.body.classList.remove("mobile-menu-active");
                document.body.style.overflow = "";
                if (menuButton) menuButton.setAttribute("aria-expanded", "false");
            }
        }, true);
    }

    function initPortfolioActions() {
        document.querySelectorAll(
            ".portfolio-work-trigger[data-action], .portfolio-work-trigger[data-service-index], .portfolio-case-link[data-service-index]"
        ).forEach((trigger) => {
            trigger.addEventListener("click", () => {
                if (trigger.dataset.action === "ugc" && typeof window.openUgcModal === "function") {
                    window.openUgcModal();
                    return;
                }

                const serviceIndex = trigger.dataset.serviceIndex;
                if (!serviceIndex) return;

                const sourceCard = document.querySelector(
                    `#portfolio-cards-wrapper .portfolio-card[data-index="${serviceIndex}"]`
                );
                if (sourceCard) sourceCard.click();
            });
        });
    }

    async function loadUgcPosters() {
        const posterContainer = document.getElementById("public-ugc-posters");
        if (!posterContainer) return;

        try {
            const response = await fetch("assets/data/portfolio-videos.json", {
                cache: "no-store"
            });
            if (!response.ok) return;

            const items = await response.json();
            const selected = Array.isArray(items)
                ? items.filter((item) => item && item.poster && item.show_in_portfolio !== false).slice(0, 3)
                : [];

            if (!selected.length) return;

            const fragment = document.createDocumentFragment();
            selected.forEach((item) => {
                const image = document.createElement("img");
                image.src = item.poster;
                image.alt = item.title ? `Video UGC: ${item.title}` : "Video UGC";
                image.loading = "lazy";
                fragment.appendChild(image);
            });

            posterContainer.replaceChildren(fragment);
        } catch (error) {
            console.warn("No se pudieron cargar los posters UGC del portfolio.", error);
        }
    }

    function initPublicPortfolio() {
        initSemanticNavigation();
        initPortfolioActions();
        loadUgcPosters();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initPublicPortfolio, { once: true });
    } else {
        initPublicPortfolio();
    }
})();
