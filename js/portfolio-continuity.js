(function () {
    "use strict";

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const section = document.getElementById("portfolio-trabajos");
    const shell = section && section.querySelector(":scope > .content-shell");
    const grid = section && section.querySelector("#public-portfolio-grid");
    const chapters = grid ? Array.from(grid.querySelectorAll(".portfolio-work-card")) : [];
    const serviceCards = Array.from(document.querySelectorAll("#portfolio-cards-wrapper .portfolio-card"));

    if (!section || !shell || !grid || chapters.length === 0) return;

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const mix = (start, end, amount) => start + ((end - start) * amount);
    const smooth = (start, end, value) => {
        const x = clamp((value - start) / Math.max(0.0001, end - start), 0, 1);
        return x * x * (3 - (2 * x));
    };

    let transitionLayer = null;
    let serviceGhosts = [];
    let progressSegments = [];
    let active = false;
    let ticking = false;

    function buildTransitionLayer() {
        if (transitionLayer) return;

        transitionLayer = document.createElement("div");
        transitionLayer.className = "portfolio-editorial-transition";
        transitionLayer.setAttribute("aria-hidden", "true");
        transitionLayer.innerHTML = [
            '<div class="portfolio-editorial-aura"></div>',
            '<div class="portfolio-editorial-grid"></div>',
            '<div class="portfolio-editorial-ghosts"></div>',
            '<div class="portfolio-editorial-progress"></div>'
        ].join("");

        const ghostLayer = transitionLayer.querySelector(".portfolio-editorial-ghosts");
        const progress = transitionLayer.querySelector(".portfolio-editorial-progress");

        serviceGhosts = serviceCards.map((source, index) => {
            const image = source.querySelector(".card-thumb-img, .card-ugc-posters img, img");
            const title = source.querySelector(".card-title, h3");
            const ghost = document.createElement("div");
            ghost.className = "portfolio-editorial-ghost";
            ghost.style.setProperty("--ghost-column", String(index % 3));
            ghost.style.setProperty("--ghost-row", String(index < 3 ? 0 : 1));
            ghost.innerHTML = '<div class="portfolio-editorial-ghost-media"></div><span></span>';
            const media = ghost.querySelector(".portfolio-editorial-ghost-media");
            if (image) media.style.backgroundImage = `url("${image.currentSrc || image.src}")`;
            ghost.querySelector("span").textContent = title ? title.textContent.trim() : `Servicio ${index + 1}`;
            ghostLayer.appendChild(ghost);
            return ghost;
        });

        progressSegments = chapters.map((_, index) => {
            const segment = document.createElement("i");
            segment.setAttribute("data-chapter", String(index + 1).padStart(2, "0"));
            progress.appendChild(segment);
            return segment;
        });

        section.insertBefore(transitionLayer, shell);
    }

    function clearChapterStyles() {
        chapters.forEach((chapter) => {
            chapter.classList.remove("is-editorial-active");
            [
                "--chapter-opacity", "--chapter-scale", "--chapter-x", "--chapter-z",
                "--chapter-media-scale", "--chapter-media-x", "--chapter-copy-opacity",
                "--chapter-copy-y", "--chapter-pointer-events", "--chapter-shade"
            ].forEach((property) => chapter.style.removeProperty(property));
        });
    }

    function setChapterState(chapter, state) {
        chapter.style.setProperty("--chapter-opacity", state.opacity.toFixed(3));
        chapter.style.setProperty("--chapter-scale", state.scale.toFixed(4));
        chapter.style.setProperty("--chapter-x", `${state.x.toFixed(2)}vw`);
        chapter.style.setProperty("--chapter-z", String(state.z));
        chapter.style.setProperty("--chapter-media-scale", state.mediaScale.toFixed(4));
        chapter.style.setProperty("--chapter-media-x", `${state.mediaX.toFixed(2)}vw`);
        chapter.style.setProperty("--chapter-copy-opacity", state.copyOpacity.toFixed(3));
        chapter.style.setProperty("--chapter-copy-y", `${state.copyY.toFixed(2)}px`);
        chapter.style.setProperty("--chapter-pointer-events", state.interactive ? "auto" : "none");
        chapter.style.setProperty("--chapter-shade", state.shade.toFixed(3));
        chapter.classList.toggle("is-editorial-active", state.active);
    }

    function updateGhosts(progress) {
        const dissolve = smooth(0.015, 0.135, progress);
        const frameFade = smooth(0.012, 0.075, progress);

        serviceGhosts.forEach((ghost, index) => {
            const direction = index % 3 === 0 ? -1 : (index % 3 === 2 ? 1 : 0);
            const rowDirection = index < 3 ? -1 : 1;
            ghost.style.setProperty("--ghost-opacity", (1 - dissolve).toFixed(3));
            ghost.style.setProperty("--ghost-frame-opacity", (1 - frameFade).toFixed(3));
            ghost.style.setProperty("--ghost-x", `${(direction * dissolve * 4.5).toFixed(2)}vw`);
            ghost.style.setProperty("--ghost-y", `${(rowDirection * dissolve * 4).toFixed(2)}vh`);
            ghost.style.setProperty("--ghost-scale", mix(1, 1.055, dissolve).toFixed(4));
            ghost.style.setProperty("--ghost-blur", `${(dissolve * 4).toFixed(2)}px`);
        });
    }

    function updateProgress(frame) {
        progressSegments.forEach((segment, index) => {
            const fill = clamp(frame - index + 0.45, 0, 1);
            segment.style.setProperty("--segment-fill", fill.toFixed(3));
            segment.classList.toggle("is-current", frame >= index - 0.35 && frame < index + 0.85);
        });
    }

    function update() {
        ticking = false;
        if (!active) return;

        const rect = section.getBoundingClientRect();
        const travel = Math.max(1, section.offsetHeight - window.innerHeight);
        const progress = clamp(-rect.top / travel, 0, 1);
        const sequence = clamp((progress - 0.075) / 0.84, 0, 1);
        const frame = (sequence * chapters.length) - 0.62;
        const introOpacity = (1 - smooth(0.085, 0.145, progress)) * smooth(0.008, 0.055, progress);

        section.style.setProperty("--portfolio-intro-opacity", introOpacity.toFixed(3));
        section.style.setProperty("--portfolio-intro-y", `${mix(22, 0, smooth(0.008, 0.055, progress)).toFixed(2)}px`);
        transitionLayer.style.setProperty("--editorial-field-opacity", smooth(0.015, 0.11, progress).toFixed(3));
        transitionLayer.style.setProperty("--editorial-field-shift", `${(-progress * 18).toFixed(2)}vh`);

        updateGhosts(progress);
        updateProgress(frame);

        chapters.forEach((chapter, index) => {
            const local = frame - index;
            const enter = smooth(-0.62, -0.04, local);
            const exit = smooth(0.66, 1.02, local);
            const opacity = enter * (1 - exit);
            const copyIn = smooth(-0.28, 0.06, local);
            const copyOut = smooth(0.54, 0.84, local);
            const direction = index % 2 === 0 ? 1 : -1;
            const activeChapter = local >= -0.12 && local < 0.84;

            setChapterState(chapter, {
                opacity,
                scale: mix(0.93, 1, enter) + (exit * 0.045),
                x: (direction * (1 - enter) * 5.5) - (direction * exit * 2.8),
                z: activeChapter ? 20 : Math.max(1, 12 - Math.abs(Math.round(local * 4))),
                mediaScale: mix(1.12, 1, enter) + (exit * 0.075),
                mediaX: direction * ((1 - enter) * 3.5 - (exit * 2.2)),
                copyOpacity: copyIn * (1 - copyOut),
                copyY: ((1 - copyIn) * 34) - (copyOut * 22),
                interactive: activeChapter && opacity > 0.72,
                shade: 0.42 + (exit * 0.28),
                active: activeChapter
            });
        });
    }

    function requestUpdate() {
        if (!active || ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
    }

    function enable() {
        if (active || !desktopQuery.matches || reducedMotionQuery.matches) return;
        buildTransitionLayer();
        active = true;
        document.body.classList.add("portfolio-continuity-ready");
        section.classList.add("portfolio-continuity-enabled", "portfolio-continuity-editorial");
        update();
    }

    function disable() {
        if (!active) return;
        active = false;
        document.body.classList.remove("portfolio-continuity-ready");
        section.classList.remove("portfolio-continuity-enabled", "portfolio-continuity-editorial");
        section.style.removeProperty("--portfolio-intro-opacity");
        section.style.removeProperty("--portfolio-intro-y");
        clearChapterStyles();
    }

    function handleEnvironmentChange() {
        if (desktopQuery.matches && !reducedMotionQuery.matches) enable();
        else disable();
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    desktopQuery.addEventListener("change", handleEnvironmentChange);
    reducedMotionQuery.addEventListener("change", handleEnvironmentChange);

    handleEnvironmentChange();
})();
