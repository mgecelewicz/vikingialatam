// portfolio-section.js — Pure Timeline Engine (Reversible, Gap-Free)

document.addEventListener("DOMContentLoaded", () => {
    try {
        const portfolio = document.getElementById("portfolio");
        if (!portfolio) return;

        const vikingZoomImg = document.getElementById("viking-zoom-img");
        const eyeOrigin = document.getElementById("portfolio-eye-origin");
        const cards = document.querySelectorAll(".portfolio-card");
        const cardsWrapper = document.getElementById("portfolio-cards-wrapper");
        const svgRays = document.getElementById("portfolio-rays-svg");
        const particlesContainer = document.getElementById("portfolio-particles");
        const wormholeCanvas = document.getElementById("wormhole-canvas");
        const iaCloneAnchor = document.getElementById("ia-clone-anchor");
        const iaPortalAnchor = document.getElementById("ia-portal-anchor");
        const postHeroUi = document.getElementById("post-hero-ui");
        const btnVerPortfolio = document.getElementById("btn-ver-portfolio");

        const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
        const mapRange = (v, a, b, c, d) => c + (d - c) * clamp((v - a) / (b - a), 0, 1);

        let currentProgress = 0;
        let targetProgress = 0;
        let isNearViewport = false;

        const whCtx = wormholeCanvas ? wormholeCanvas.getContext("2d") : null;
        let whW = 0, whH = 0;
        let rootStyles;
        
        function getVar(name, fallback) {
            if(!rootStyles) rootStyles = getComputedStyle(document.documentElement);
            const val = rootStyles.getPropertyValue(name);
            return val ? parseFloat(val) / 100 : fallback;
        }

        function resizeWormhole() {
            if (!wormholeCanvas) return;
            whW = window.innerWidth;
            whH = window.innerHeight;
            wormholeCanvas.width = whW;
            wormholeCanvas.height = whH;
        }
        resizeWormhole();
        window.addEventListener("resize", resizeWormhole);

        const NUM_STREAKS = 150;
        const streaks = [];
        for (let i = 0; i < NUM_STREAKS; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.5 + Math.random() * 2.5;
            const hue = Math.random() < 0.6 ? (180 + Math.random() * 20) : (40 + Math.random() * 15);
            const lightness = 50 + Math.random() * 50;
            const baseLen = 50 + Math.random() * 200;
            streaks.push({ angle, speed, hue, lightness, baseLen, dist: Math.random() });
        }

        // Dibuja puramente las estelas. NO hay pantalla negra ni flash blanco plano.
        function drawWormhole(intensity) {
            if (!whCtx || intensity <= 0.001) {
                if (wormholeCanvas) wormholeCanvas.style.opacity = 0;
                return;
            }
            wormholeCanvas.style.opacity = 1;

            const cx = whW * getVar('--viking-eye-origin-x', 0.45);
            const cy = whH * getVar('--viking-eye-origin-y', 0.38);
            const maxR = Math.hypot(Math.max(cx, whW - cx), Math.max(cy, whH - cy));

            whCtx.clearRect(0, 0, whW, whH);

            const now = performance.now() * 0.001;
            whCtx.save();
            whCtx.translate(cx, cy);
            whCtx.globalCompositeOperation = "screen";

            for (let i = 0; i < NUM_STREAKS; i++) {
                const s = streaks[i];
                const phase = (s.dist + now * s.speed * 0.4) % 1;
                const r0 = phase * maxR * 0.15;
                const r1 = r0 + s.baseLen * intensity * (0.5 + phase * 0.5);
                
                const alpha = intensity * (1 - phase) * 0.8;

                if (alpha < 0.01) continue;

                const x0 = Math.cos(s.angle) * r0;
                const y0 = Math.sin(s.angle) * r0;
                const x1 = Math.cos(s.angle) * r1;
                const y1 = Math.sin(s.angle) * r1;

                const grad = whCtx.createLinearGradient(x0, y0, x1, y1);
                grad.addColorStop(0, `hsla(${s.hue}, 90%, ${s.lightness}%, 0)`);
                grad.addColorStop(0.3, `hsla(${s.hue}, 100%, ${s.lightness}%, ${alpha})`);
                grad.addColorStop(1, `hsla(${s.hue}, 90%, ${s.lightness}%, 0)`);

                whCtx.strokeStyle = grad;
                whCtx.lineWidth = 1 + intensity * 3;
                whCtx.beginPath();
                whCtx.moveTo(x0, y0);
                whCtx.lineTo(x1, y1);
                whCtx.stroke();
            }

            whCtx.restore();
        }

        function syncIaClone() {
            if (!iaPortalAnchor || !iaCloneAnchor) return;
            const rect = iaPortalAnchor.getBoundingClientRect();
            iaCloneAnchor.style.left = rect.left + "px";
            iaCloneAnchor.style.top = rect.top + "px";
            iaCloneAnchor.style.width = rect.width + "px";
            iaCloneAnchor.style.height = rect.height + "px";
            const comp = window.getComputedStyle(iaPortalAnchor);
            iaCloneAnchor.style.fontSize = comp.fontSize;
            iaCloneAnchor.style.lineHeight = comp.lineHeight;
        }

        function cinematicScrollTo(targetY, duration) {
            const startY = window.scrollY;
            const distance = targetY - startY;
            let startTime = null;
            function anim(ts) {
                if (!startTime) startTime = ts;
                const elapsed = ts - startTime;
                const p = Math.min(elapsed / duration, 1);
                const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
                window.scrollTo(0, startY + distance * ease);
                if (elapsed < duration) requestAnimationFrame(anim);
            }
            requestAnimationFrame(anim);
        }

        if (btnVerPortfolio) {
            btnVerPortfolio.addEventListener("click", (e) => {
                e.preventDefault();
                const portRect = portfolio.getBoundingClientRect();
                const wHeight = window.innerHeight;
                const totalScrollArea = portfolio.scrollHeight - wHeight;
                const targetY = window.scrollY + portRect.top - (wHeight - 0.8 * (wHeight + totalScrollArea));
                cinematicScrollTo(targetY, 2500);
            });
        }

        if (particlesContainer) {
            for (let i = 0; i < 40; i++) {
                const p = document.createElement("div");
                p.className = "portfolio-particle";
                p.style.left = Math.random() * 100 + "%";
                p.style.top = Math.random() * 100 + "%";
                p.style.animationDelay = Math.random() * 8 + "s";
                p.style.animationDuration = 8 + Math.random() * 4 + "s";
                particlesContainer.appendChild(p);
            }
        }

        const rays = [];
        cards.forEach((card, i) => {
            const ns = "http://www.w3.org/2000/svg";
            const line = document.createElementNS(ns, "line");
            line.setAttribute("class", "portfolio-ray ray-" + i);
            if (svgRays) svgRays.appendChild(line);
            rays.push(line);

            card.addEventListener("mouseenter", () => {
                if (portfolio.classList.contains("portfolio-interactive")) portfolio.classList.add("hover-card-" + i);
            });
            card.addEventListener("mouseleave", () => {
                portfolio.classList.remove("hover-card-" + i);
            });
        });

        function updateVectors() {
            if (!eyeOrigin || cards.length === 0 || !portfolio) return;
            const stickyContainer = portfolio.querySelector(".sticky");
            if (!stickyContainer) return;
            const stickyRect = stickyContainer.getBoundingClientRect();
            const eyeRect = eyeOrigin.getBoundingClientRect();
            const x1 = eyeRect.left - stickyRect.left + eyeRect.width / 2;
            const y1 = eyeRect.top - stickyRect.top + eyeRect.height / 2;

            cards.forEach((card, i) => {
                const cardRect = card.getBoundingClientRect();
                const x2 = cardRect.right - stickyRect.left;
                const y2 = cardRect.top - stickyRect.top + cardRect.height / 2;
                if (rays[i]) {
                    rays[i].setAttribute("x1", x1);
                    rays[i].setAttribute("y1", y1);
                    rays[i].setAttribute("x2", x2);
                    rays[i].setAttribute("y2", y2);
                }
            });
            rootStyles = getComputedStyle(document.documentElement);
        }

        window.addEventListener("scroll", () => {
            const portRect = portfolio.getBoundingClientRect();
            const wHeight = window.innerHeight;
            isNearViewport = portRect.top < wHeight * 1.5 && portRect.bottom > -wHeight * 0.5;

            if (isNearViewport) {
                const totalScrollArea = portfolio.scrollHeight - wHeight;
                const combinedRaw = (wHeight - portRect.top) / (wHeight + totalScrollArea);
                targetProgress = clamp(combinedRaw, 0, 1);
            }
        });

        window.addEventListener("resize", () => {
            resizeWormhole();
            if (isNearViewport) updateVectors();
        });

        function applyTimeline(p) {
            // LAYER 1: UI Post-Hero 
            const postHeroOpacity = mapRange(p, 0.02, 0.12, 1, 0);
            if (postHeroUi) {
                postHeroUi.style.setProperty("visibility", postHeroOpacity > 0.01 ? "visible" : "hidden", "important");
                postHeroUi.style.opacity = postHeroOpacity;
            }

            // LAYER 2: IA CLONE ZOOM IN
            if (p < 0.08) syncIaClone();
            const iaScale = mapRange(p, 0.05, 0.30, 1, 300);
            // La letra se vuelve invisible suavemente para no estorbar
            const iaOpacity = mapRange(p, 0.15, 0.25, 1, 0);

            if (iaCloneAnchor) {
                iaCloneAnchor.style.transform = "scale(" + iaScale + ")";
                iaCloneAnchor.style.opacity = clamp(iaOpacity, 0, 1);
            }

            // LAYER 3: WORMHOLE STREAKS
            // Se intensifican mientras pasamos por la letra y se solapan con el vikingo
            const whIntensity = p < 0.40 
                ? mapRange(p, 0.10, 0.25, 0, 1) 
                : mapRange(p, 0.40, 0.55, 1, 0);

            drawWormhole(clamp(whIntensity, 0, 1));

            // LAYER 4: VIKING ZOOM OUT
            // Aparece superponiéndose al túnel. Brightness arranca en 0 (negro pupila) para matar la saturación extrema.
            const vScale = mapRange(p, 0.30, 0.70, 25, 1);
            const vOpacity = mapRange(p, 0.30, 0.45, 0, 1);
            const vBlur = mapRange(p, 0.30, 0.60, 20, 0);
            const vBrightness = mapRange(p, 0.30, 0.50, 0, 1);

            if (vikingZoomImg) {
                vikingZoomImg.style.transform = "scale(" + vScale + ")";
                vikingZoomImg.style.opacity = clamp(vOpacity, 0, 1);
                vikingZoomImg.style.filter = "blur(" + vBlur + "px) brightness(" + vBrightness + ")";
            }

            // LAYER 5: EYE IGNITION
            const eyeOp = mapRange(p, 0.60, 0.80, 0, 1);
            const eyeScale = mapRange(p, 0.60, 0.80, 0, 1.5);
            const vikingGlow = mapRange(p, 0.60, 0.80, 0, 1);
            portfolio.style.setProperty("--eye-opacity", eyeOp);
            portfolio.style.setProperty("--eye-scale", eyeScale);
            portfolio.style.setProperty("--viking-glow", vikingGlow);

            // LAYER 6: CARDS
            const cardsOp = mapRange(p, 0.70, 0.95, 0, 1);
            const cardsY = mapRange(p, 0.70, 0.95, 40, 0);
            const raysOff = mapRange(p, 0.75, 0.95, 2000, 0);

            if (cardsWrapper) {
                cardsWrapper.style.opacity = clamp(cardsOp, 0, 1);
                cardsWrapper.style.transform = "translateY(" + cardsY + "px)";
                cardsWrapper.style.pointerEvents = cardsOp > 0.5 ? "auto" : "none";
            }

            portfolio.style.setProperty("--viking-opacity", clamp(vOpacity, 0, 1));
            portfolio.style.setProperty("--rays-offset", raysOff);

            if (p >= 0.95) {
                if (!portfolio.classList.contains("portfolio-interactive")) portfolio.classList.add("portfolio-interactive");
            } else {
                if (portfolio.classList.contains("portfolio-interactive")) portfolio.classList.remove("portfolio-interactive");
            }
        }

        function portfolioMotor() {
            if (isNearViewport) {
                currentProgress += (targetProgress - currentProgress) * 0.08;
                applyTimeline(currentProgress);
            }
            requestAnimationFrame(portfolioMotor);
        }

        setTimeout(() => {
            syncIaClone();
            updateVectors();
            window.dispatchEvent(new Event("scroll"));
        }, 150);

        requestAnimationFrame(portfolioMotor);

    } catch (err) {
        console.error("Portfolio Engine Exception:", err);
    }
});
