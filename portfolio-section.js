// portfolio-section.js — Pure Timeline Engine (Reversible, Gap-Free)
// NO flags, NO locks, NO class toggling for main states.
// Every visual property is a pure function of progress (0–1).

document.addEventListener("DOMContentLoaded", () => {
    try {
        // ========= DOM REFS =========
        const portfolio = document.getElementById("portfolio");
        if (!portfolio) return;

        const vikingZoomImg = document.getElementById("viking-zoom-img");
        const eyeOrigin = document.getElementById("portfolio-eye-origin");
        const cards = document.querySelectorAll(".portfolio-card");
        const cardsWrapper = document.getElementById("portfolio-cards-wrapper");
        const svgRays = document.getElementById("portfolio-rays-svg");
        const particlesContainer = document.getElementById("portfolio-particles");
        const portalTransition = document.getElementById("ia-portal-transition");
        const wormholeCanvas = document.getElementById("wormhole-canvas");
        const iaCloneAnchor = document.getElementById("ia-clone-anchor");
        const iaPortalAnchor = document.getElementById("ia-portal-anchor");
        const postHeroUi = document.getElementById("post-hero-ui");
        const btnVerPortfolio = document.getElementById("btn-ver-portfolio");

        // ========= HELPERS =========
        const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
        const mapRange = (v, a, b, c, d) => {
            const t = clamp((v - a) / (b - a), 0, 1);
            return c + (d - c) * t;
        };

        // ========= LERP MOTOR =========
        let currentProgress = 0;
        let targetProgress = 0;
        let isNearViewport = false;

        // ========= WORMHOLE CANVAS RENDERER =========
        const whCtx = wormholeCanvas ? wormholeCanvas.getContext("2d") : null;
        let whW = 0, whH = 0;

        function resizeWormhole() {
            if (!wormholeCanvas) return;
            whW = window.innerWidth;
            whH = window.innerHeight;
            wormholeCanvas.width = whW;
            wormholeCanvas.height = whH;
        }
        resizeWormhole();
        window.addEventListener("resize", resizeWormhole);

        // Persistent streaks — generated once, animated every frame
        const NUM_STREAKS = 80;
        const streaks = [];
        for (let i = 0; i < NUM_STREAKS; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.3 + Math.random() * 1.2;
            const hue = Math.random() < 0.6 ? (180 + Math.random() * 20) : (40 + Math.random() * 15); // cyan or gold
            const lightness = 50 + Math.random() * 30;
            const baseLen = 40 + Math.random() * 120;
            streaks.push({ angle, speed, hue, lightness, baseLen, dist: Math.random() });
        }

        function drawWormhole(intensity) {
            // intensity: 0 = invisible, 1 = full tunnel
            if (!whCtx || intensity <= 0.001) {
                if (wormholeCanvas) wormholeCanvas.style.opacity = 0;
                return;
            }
            wormholeCanvas.style.opacity = 1;

            const cx = whW / 2;
            const cy = whH / 2;
            const maxR = Math.hypot(cx, cy);

            whCtx.clearRect(0, 0, whW, whH);

            // Deep dark vignette center — never flat, always radial
            const vignette = whCtx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
            vignette.addColorStop(0, `rgba(0, 0, 0, ${0.95 * intensity})`);
            vignette.addColorStop(0.25, `rgba(2, 8, 15, ${0.9 * intensity})`);
            vignette.addColorStop(0.5, `rgba(0, 15, 20, ${0.7 * intensity})`);
            vignette.addColorStop(0.75, `rgba(0, 10, 15, ${0.4 * intensity})`);
            vignette.addColorStop(1, `rgba(0, 0, 0, ${0.1 * intensity})`);
            whCtx.fillStyle = vignette;
            whCtx.fillRect(0, 0, whW, whH);

            // Speed streaks radiating from center
            const now = performance.now() * 0.001;
            whCtx.save();
            whCtx.translate(cx, cy);
            whCtx.globalCompositeOperation = "screen";

            for (let i = 0; i < NUM_STREAKS; i++) {
                const s = streaks[i];
                const phase = (s.dist + now * s.speed * 0.3) % 1;
                const r0 = phase * maxR * 0.2;
                const r1 = r0 + s.baseLen * intensity * (0.5 + phase * 0.5);
                const alpha = intensity * (1 - phase) * 0.6;

                if (alpha < 0.01) continue;

                const x0 = Math.cos(s.angle) * r0;
                const y0 = Math.sin(s.angle) * r0;
                const x1 = Math.cos(s.angle) * r1;
                const y1 = Math.sin(s.angle) * r1;

                const grad = whCtx.createLinearGradient(x0, y0, x1, y1);
                grad.addColorStop(0, `hsla(${s.hue}, 90%, ${s.lightness}%, 0)`);
                grad.addColorStop(0.3, `hsla(${s.hue}, 90%, ${s.lightness}%, ${alpha})`);
                grad.addColorStop(1, `hsla(${s.hue}, 90%, ${s.lightness}%, 0)`);

                whCtx.strokeStyle = grad;
                whCtx.lineWidth = 1 + intensity * 1.5;
                whCtx.beginPath();
                whCtx.moveTo(x0, y0);
                whCtx.lineTo(x1, y1);
                whCtx.stroke();
            }

            // Central energy glow
            const coreGrad = whCtx.createRadialGradient(0, 0, 0, 0, 0, 60 * intensity);
            coreGrad.addColorStop(0, `rgba(0, 229, 255, ${0.4 * intensity})`);
            coreGrad.addColorStop(0.5, `rgba(0, 180, 220, ${0.15 * intensity})`);
            coreGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
            whCtx.globalCompositeOperation = "screen";
            whCtx.fillStyle = coreGrad;
            whCtx.fillRect(-80, -80, 160, 160);

            whCtx.restore();
        }

        // ========= IA CLONE SYNC =========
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

        // ========= CINEMATIC SCROLL =========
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

        // ========= PARTICLES =========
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

        // ========= RAYS SVG =========
        const rays = [];
        cards.forEach((card, i) => {
            const ns = "http://www.w3.org/2000/svg";
            const line = document.createElementNS(ns, "line");
            line.setAttribute("class", "portfolio-ray ray-" + i);
            if (svgRays) svgRays.appendChild(line);
            rays.push(line);

            card.addEventListener("mouseenter", () => {
                if (portfolio.classList.contains("portfolio-interactive")) {
                    portfolio.classList.add("hover-card-" + i);
                }
            });
            card.addEventListener("mouseleave", () => {
                portfolio.classList.remove("hover-card-" + i);
            });
        });

        // ========= VECTOR CALC (Eye → Card) =========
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

            portfolio.style.setProperty("--eye-zoom-origin-x", "75%");
            portfolio.style.setProperty("--eye-zoom-origin-y", "38%");
            portfolio.style.setProperty("--eye-origin-x", "45%");
            portfolio.style.setProperty("--eye-origin-y", "38%");
        }

        // ========= SCROLL EVENT =========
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
            if (isNearViewport) updateVectors();
        });

        // ====================================================================
        //  PURE TIMELINE FUNCTION — applyTimeline(p)
        //  Every property is computed from p. No branching, no flags.
        //  Overlapping ranges ensure NO visual gaps.
        //
        //  0.00–0.20 : Hero final + IA visible
        //  0.10–0.40 : IA zoom-in + wormhole starts
        //  0.25–0.55 : Wormhole tunnel active (canvas)
        //  0.35–0.70 : Viking zoom-out from eye
        //  0.55–0.80 : Viking settles + eye ignition
        //  0.70–1.00 : Cards + rays appear
        // ====================================================================
        function applyTimeline(p) {

            // --- LAYER 1: POST-HERO UI visibility ---
            // Visible when p < 0.10, hidden during transition
            const postHeroOpacity = mapRange(p, 0.02, 0.12, 1, 0);
            if (postHeroUi) {
                postHeroUi.style.setProperty("visibility", postHeroOpacity > 0.01 ? "visible" : "hidden", "important");
            }

            // --- LAYER 2: PORTAL OVERLAY (container) ---
            // Active from p=0.05 to p=0.65 (covers IA zoom + wormhole + handoff to viking)
            const portalOpacity = p < 0.35
                ? mapRange(p, 0.05, 0.15, 0, 1)
                : mapRange(p, 0.50, 0.65, 1, 0);
            if (portalTransition) {
                portalTransition.style.opacity = clamp(portalOpacity, 0, 1);
            }

            // --- LAYER 2a: IA CLONE (inside portal) ---
            // Syncs to real IA text position when p < 0.08
            if (p < 0.08) {
                syncIaClone();
            }
            // Zoom from scale 1 → 200 between p=0.10 → 0.35
            const iaScale = mapRange(p, 0.10, 0.35, 1, 200);
            const iaBlur = mapRange(p, 0.10, 0.35, 0, 12);
            const iaOpacity = mapRange(p, 0.20, 0.32, 1, 0);
            // Glow intensifies as it zooms
            const iaGlow = mapRange(p, 0.10, 0.25, 0, 1);

            if (iaCloneAnchor) {
                iaCloneAnchor.style.transform = "scale(" + iaScale + ")";
                iaCloneAnchor.style.filter = "blur(" + iaBlur + "px)";
                iaCloneAnchor.style.opacity = clamp(iaOpacity, 0, 1);
                const glowPx = iaGlow * 200;
                iaCloneAnchor.style.textShadow = iaGlow > 0.01
                    ? "0 0 " + (glowPx * 0.25) + "px #00ffff, 0 0 " + (glowPx * 0.5) + "px #00ffff, 0 0 " + glowPx + "px rgba(0,255,255,0.8)"
                    : "none";
            }

            // --- LAYER 2b: WORMHOLE CANVAS (inside portal) ---
            // Tunnel visible from p=0.20 → 0.55
            const whIntensity = p < 0.38
                ? mapRange(p, 0.20, 0.30, 0, 1)
                : mapRange(p, 0.42, 0.55, 1, 0);
            drawWormhole(clamp(whIntensity, 0, 1));

            // --- LAYER 3: VIKING ZOOM-OUT ---
            // Fades in from scale 20 → 1 across p=0.35 → 0.70
            // Overlaps with wormhole (0.35–0.55) to avoid gaps
            const vScale = mapRange(p, 0.35, 0.70, 20, 1);
            const vOpacity = mapRange(p, 0.35, 0.50, 0, 1);
            const vBlur = mapRange(p, 0.35, 0.60, 18, 0);

            if (vikingZoomImg) {
                vikingZoomImg.style.transform = "scale(" + vScale + ")";
                vikingZoomImg.style.opacity = clamp(vOpacity, 0, 1);
                vikingZoomImg.style.filter = "blur(" + vBlur + "px)";
            }

            // --- LAYER 4: EYE IGNITION ---
            // Visible from p=0.60 → 0.80
            const eyeOp = mapRange(p, 0.60, 0.80, 0, 1);
            const eyeScale = mapRange(p, 0.60, 0.80, 0, 1.5);
            const vikingGlow = mapRange(p, 0.60, 0.80, 0, 1);
            portfolio.style.setProperty("--eye-opacity", eyeOp);
            portfolio.style.setProperty("--eye-scale", eyeScale);
            portfolio.style.setProperty("--viking-glow", vikingGlow);

            // --- LAYER 5: CARDS + RAYS ---
            // Visible from p=0.70 → 1.00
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

            // --- INTERACTIVE MODE (only affects hover transitions on cards) ---
            if (p >= 0.95) {
                if (!portfolio.classList.contains("portfolio-interactive")) {
                    portfolio.classList.add("portfolio-interactive");
                }
            } else {
                if (portfolio.classList.contains("portfolio-interactive")) {
                    portfolio.classList.remove("portfolio-interactive");
                }
            }

            updateVectors();
        }

        // ========= MOTOR LOOP =========
        function portfolioMotor() {
            if (isNearViewport) {
                currentProgress += (targetProgress - currentProgress) * 0.08;

                // Always apply timeline — even tiny deltas — for perfect reversibility
                applyTimeline(currentProgress);
            }
            requestAnimationFrame(portfolioMotor);
        }

        // ========= KICKSTART =========
        setTimeout(() => {
            syncIaClone();
            updateVectors();
            window.dispatchEvent(new Event("scroll"));
        }, 150);

        requestAnimationFrame(portfolioMotor);

    } catch (err) {
        console.error("Portfolio Section Engine Exception:", err);
    }
});
