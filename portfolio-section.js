// portfolio-section.js

// MODO CALIBRACIÓN (Regla 5)
const DEBUG_PORTFOLIO = true;

document.addEventListener("DOMContentLoaded", () => {
    // Encapsulamos en Try/Catch para cumplir Regla 6: Aislar fallos del Hero
    try {
        const portfolio = document.getElementById("portfolio");
        if (!portfolio) return;

        const vikingWrapper = document.querySelector(".portfolio-viking-wrapper");
        const vikingImg = document.querySelector(".portfolio-viking-img");
        const eyeOrigin = document.getElementById("portfolio-eye-origin");
        const cards = document.querySelectorAll(".portfolio-card");
        const svgRays = document.getElementById("portfolio-rays-svg");
        const particlesContainer = document.getElementById("portfolio-particles");

        // Regla 5: Cero panel visible.


        // FUNCIONES HELPER (Regla 4)
        const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
        const mapRange = (value, start1, stop1, start2, stop2) => {
            const val = clamp(value, start1, stop1);
            return start2 + (stop2 - start2) * ((val - start1) / (stop1 - start1));
        };

        // VARIABLES DE MOTOR LERP UNIFICADO (Regla 6)
        let currentProgress = 0;
        let targetProgress = 0;
        let isNearViewport = false;

        const portalTransition = document.getElementById("ia-portal-transition");
        const wormholeLayer = document.getElementById("wormhole-layer");
        const iaCloneAnchor = document.getElementById("ia-clone-anchor");
        const iaPortalAnchor = document.getElementById("ia-portal-anchor");
        const postHeroUi = document.getElementById("post-hero-ui");
        const btnVerPortfolio = document.getElementById("btn-ver-portfolio");
        const vikingZoomImg = document.getElementById("viking-zoom-img");

        let cloneLocked = false;
        function updateIaClone() {
            if (!iaPortalAnchor || !iaCloneAnchor || cloneLocked) return;
            const rect = iaPortalAnchor.getBoundingClientRect();
            iaCloneAnchor.style.left = rect.left + 'px';
            iaCloneAnchor.style.top = rect.top + 'px';
            iaCloneAnchor.style.width = rect.width + 'px';
            iaCloneAnchor.style.height = rect.height + 'px';
            
            const comp = window.getComputedStyle(iaPortalAnchor);
            iaCloneAnchor.style.fontSize = comp.fontSize;
            iaCloneAnchor.style.lineHeight = comp.lineHeight;
        }

        // AUTO-SCROLL CINEMÁTICO (Reglas 5 y 6)
        function cinematicScrollTo(targetY, duration) {
            const startY = window.scrollY;
            const distance = targetY - startY;
            let startTime = null;

            function animation(currentTime) {
                if (startTime === null) startTime = currentTime;
                const timeElapsed = currentTime - startTime;
                const progress = Math.min(timeElapsed / duration, 1);
                const ease = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;
                window.scrollTo(0, startY + distance * ease);
                if (timeElapsed < duration) requestAnimationFrame(animation);
            }
            requestAnimationFrame(animation);
        }

        if (btnVerPortfolio) {
            btnVerPortfolio.addEventListener("click", (e) => {
                e.preventDefault();
                const portRect = portfolio.getBoundingClientRect();
                const wHeight = window.innerHeight;
                const totalScrollArea = portfolio.scrollHeight - wHeight;
                // Target: Fase interactiva (progress aprox 0.8)
                // targetProgress = (wHeight - portRect.top) / (wHeight + totalScrollArea)
                // 0.8 = (wHeight - targetTop) / (wHeight + totalScrollArea)
                // targetTop = wHeight - 0.8 * (wHeight + totalScrollArea)
                const targetY = window.scrollY + portRect.top - (wHeight - 0.8 * (wHeight + totalScrollArea));
                cinematicScrollTo(targetY, 2500); 
            });
        }

        // INICIALIZACIÓN DE PARTÍCULAS SUTILES
        if (particlesContainer) {
            for(let i=0; i<40; i++) {
                const p = document.createElement("div");
                p.className = "portfolio-particle";
                p.style.left = Math.random() * 100 + "%";
                p.style.top = Math.random() * 100 + "%";
                p.style.animationDelay = (Math.random() * 8) + "s";
                p.style.animationDuration = (8 + Math.random() * 4) + "s";
                particlesContainer.appendChild(p);
            }
        }

        // INICIALIZACIÓN DE RAYOS SVG Y LISTENERS INTERACTIVOS
        const rays = [];
        cards.forEach((card, i) => {
            const ns = "http://www.w3.org/2000/svg";
            const line = document.createElementNS(ns, "line");
            line.setAttribute("class", `portfolio-ray ray-${i}`);
            if(svgRays) svgRays.appendChild(line);
            rays.push(line);

            card.addEventListener("mouseenter", () => {
                if(portfolio.classList.contains("portfolio-interactive")) {
                    portfolio.classList.add(`hover-card-${i}`);
                }
            });
            card.addEventListener("mouseleave", () => {
                portfolio.classList.remove(`hover-card-${i}`);
            });
        });

        // CÁLCULO VECTORIAL (Origen de Ojo -> Destino de Card)
        function updateVectors() {
            if(!eyeOrigin || cards.length === 0 || !portfolio) return;
            
            // Usamos bounding box del contenedor sticky interno que cubre el viewport exacto
            const stickyContainer = portfolio.querySelector(".sticky");
            if(!stickyContainer) return;

            const stickyRect = stickyContainer.getBoundingClientRect();
            const eyeRect = eyeOrigin.getBoundingClientRect();
            
            // Coordenadas relativas al contenedor sticky (que empata con el SVG)
            const x1 = eyeRect.left - stickyRect.left + (eyeRect.width / 2);
            const y1 = eyeRect.top - stickyRect.top + (eyeRect.height / 2);

            cards.forEach((card, i) => {
                const cardRect = card.getBoundingClientRect();
                const x2 = cardRect.right - stickyRect.left;
                const y2 = cardRect.top - stickyRect.top + (cardRect.height / 2);

                if(rays[i]) {
                    rays[i].setAttribute("x1", x1);
                    rays[i].setAttribute("y1", y1);
                    rays[i].setAttribute("x2", x2);
                    rays[i].setAttribute("y2", y2);
                }
            });

            // Calibración estática de orígenes basados en la imagen "left" (60% width)
            portfolio.style.setProperty('--eye-zoom-origin-x', '75%');
            portfolio.style.setProperty('--eye-zoom-origin-y', '38%');
            portfolio.style.setProperty('--eye-origin-x', '45%'); 
            portfolio.style.setProperty('--eye-origin-y', '38%'); 
        }

        // EVENTO SCROLL - UNIFICADO
        window.addEventListener("scroll", () => {
            const portRect = portfolio.getBoundingClientRect();
            const wHeight = window.innerHeight;
            
            isNearViewport = (portRect.top < wHeight * 1.5 && portRect.bottom > -wHeight * 0.5);

            if(isNearViewport) {
                const totalScrollArea = portfolio.scrollHeight - wHeight;
                // Progreso 0.0: Bottom de viewport toca Top de portfolio
                // Progreso 1.0: Bottom de viewport toca Bottom de portfolio
                const combinedRaw = (wHeight - portRect.top) / (wHeight + totalScrollArea);
                targetProgress = clamp(combinedRaw, 0, 1);
            }
        });

        window.addEventListener("resize", () => {
            if(isNearViewport) updateVectors();
        });

        // MOTOR LERP DE TIMELINE (Portal + Portfolio)
        function portfolioMotor() {
            if (isNearViewport) {
                currentProgress += (targetProgress - currentProgress) * 0.08;
                
                if(Math.abs(targetProgress - currentProgress) > 0.0005) {
                    
                    // --- TIMELINE COREOGRAFÍA CINEMÁTICA --- //

                    // FASE 1, 2 y 3: PORTAL Y WORMHOLE (0.00 - 0.50)
                    if (currentProgress > 0.05 && currentProgress < 0.50) {
                        if (postHeroUi) postHeroUi.style.setProperty('visibility', 'hidden', 'important');
                        if (portalTransition) {
                            portalTransition.style.opacity = 1;
                            // Oscurecer para tragar el Hero y luego disolver para revelar al Vikingo
                            const bgDark = currentProgress < 0.35 
                                ? mapRange(currentProgress, 0.10, 0.25, 0, 1) 
                                : mapRange(currentProgress, 0.40, 0.50, 1, 0);
                            portalTransition.style.backgroundColor = `rgba(0, 0, 0, ${bgDark})`;
                        }
                        
                        cloneLocked = true; 
                        
                        // IA Text Zooming
                        if (currentProgress < 0.35) {
                            const scale = mapRange(currentProgress, 0.15, 0.35, 1, 200);
                            const blurAmt = mapRange(currentProgress, 0.15, 0.35, 0, 10);
                            const tunnelFade = mapRange(currentProgress, 0.22, 0.30, 1, 0); 
                            if (iaCloneAnchor) {
                                iaCloneAnchor.style.transform = `scale(${scale})`;
                                iaCloneAnchor.style.filter = `blur(${blurAmt}px)`;
                                iaCloneAnchor.style.opacity = tunnelFade;
                            }
                        } else {
                            if (iaCloneAnchor) iaCloneAnchor.style.opacity = 0;
                        }
                        
                        if(!portalTransition.classList.contains('portal-active')) portalTransition.classList.add('portal-active');
                    } else {
                        cloneLocked = false;
                        if (currentProgress <= 0.05) {
                            if (postHeroUi) postHeroUi.style.visibility = 'visible';
                            if (portalTransition) {
                                portalTransition.style.opacity = 0;
                                portalTransition.style.backgroundColor = 'rgba(0, 0, 0, 0)';
                            }
                            updateIaClone();
                        } else if (currentProgress >= 0.50) {
                            if (portalTransition) {
                                portalTransition.style.opacity = 0;
                            }
                        }
                        if(portalTransition && portalTransition.classList.contains('portal-active')) portalTransition.classList.remove('portal-active');
                    }

                    // FASE 3: ZOOM OUT VIKINGO (Match cut desde la oscuridad) (0.35 - 0.70)
                    // Fusión de físicas: salimos del negro de las letras directo al ojo.
                    if (vikingZoomImg) {
                        // Inicia enorme (escala 20 o más), bajando hasta 1
                        const vScale = mapRange(currentProgress, 0.35, 0.70, 25, 1);
                        // Aparece paulatinamente desde el negro mientras achica
                        const vOp = mapRange(currentProgress, 0.35, 0.50, 0, 1);
                        // Motion blur de velocidad para dar realismo a la frenada
                        const vBlur = mapRange(currentProgress, 0.35, 0.60, 20, 0);

                        vikingZoomImg.style.transform = `scale(${vScale})`;
                        vikingZoomImg.style.opacity = vOp;
                        vikingZoomImg.style.filter = `blur(${vBlur}px)`;
                    }

                    // FASE 5: IGNICIÓN DE OJOS (0.70 - 0.85)
                    const eyeOp = mapRange(currentProgress, 0.70, 0.85, 0, 1);
                    const eyeScale = mapRange(currentProgress, 0.70, 0.85, 0, 1.5);
                    const vikingGlow = mapRange(currentProgress, 0.70, 0.85, 0, 1);
                    portfolio.style.setProperty('--eye-opacity', eyeOp);
                    portfolio.style.setProperty('--eye-scale', eyeScale);
                    portfolio.style.setProperty('--viking-glow', vikingGlow);

                    // FASE 6: PROYECCIÓN DE CARDS (0.85 - 1.00)
                    const raysOff = mapRange(currentProgress, 0.85, 0.95, 2000, 0);
                    const cardsOp = mapRange(currentProgress, 0.85, 1.00, 0, 1);
                    const cardsY = mapRange(currentProgress, 0.85, 1.00, 40, 0);

                    // APLICACIÓN DOM (CSS Variables)
                    // (vikingOp se re-calcula para las partículas que dependen de esta variable)
                    const vikingOpVars = mapRange(currentProgress, 0.35, 0.50, 0, 1);
                    portfolio.style.setProperty('--viking-opacity', vikingOpVars);
                    portfolio.style.setProperty('--rays-offset', raysOff);
                    portfolio.style.setProperty('--cards-opacity', cardsOp);
                    portfolio.style.setProperty('--cards-y', cardsY + 'px');

                    // MODO INTERACTIVO
                    if(currentProgress >= 0.95) {
                        if(!portfolio.classList.contains("portfolio-interactive")) portfolio.classList.add("portfolio-interactive");
                    } else {
                        if(portfolio.classList.contains("portfolio-interactive")) portfolio.classList.remove("portfolio-interactive");
                    }

                    updateVectors();
                }
            }
            requestAnimationFrame(portfolioMotor);
        }

        // Kickstart seguro
        setTimeout(() => {
            updateVectors();
            window.dispatchEvent(new Event('scroll'));
        }, 150);

        requestAnimationFrame(portfolioMotor);

    } catch(err) {
        // Regla 6: Failsafe silencioso para no matar el ecosistema del Hero
        console.error("Portfolio Section Engine Exception:", err);
    }
});
