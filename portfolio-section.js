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
        const debugContainer = document.getElementById("portfolio-debug");

        let debugPanel = null;
        if(DEBUG_PORTFOLIO && debugContainer) {
            debugContainer.classList.remove('hidden');
            debugPanel = document.createElement('div');
            debugPanel.className = 'debug-panel';
            document.body.appendChild(debugPanel);
        }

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

        const portalOverlay = document.getElementById("ia-portal-overlay");
        const portalZoomText = document.getElementById("ia-portal-zoom");
        const portalFades = document.querySelectorAll(".portal-fade");
        const postHeroUi = document.getElementById("post-hero-ui");
        const btnVerPortfolio = document.getElementById("btn-ver-portfolio");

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

            // MODO CALIBRACIÓN (Regla 5)
            if(DEBUG_PORTFOLIO && debugContainer) {
                debugContainer.innerHTML = ''; 
                
                // Bounding Box Vikingo
                const vwRect = vikingImg.getBoundingClientRect();
                const vwBox = document.createElement('div');
                vwBox.style.left = (vwRect.left - stickyRect.left) + 'px';
                vwBox.style.top = (vwRect.top - stickyRect.top) + 'px';
                vwBox.style.width = vwRect.width + 'px';
                vwBox.style.height = vwRect.height + 'px';
                vwBox.style.border = '1px dashed lime';
                vwBox.style.position = 'absolute';
                vwBox.innerHTML = '<span style="color:lime; font-size:9px; position:absolute; top:-12px;">Viking Box</span>';
                debugContainer.appendChild(vwBox);

                // Origen Ojo
                const eBox = document.createElement('div');
                eBox.style.left = x1 + 'px';
                eBox.style.top = y1 + 'px';
                eBox.style.width = '10px';
                eBox.style.height = '10px';
                eBox.style.background = 'cyan';
                eBox.style.borderRadius = '50%';
                eBox.style.position = 'absolute';
                eBox.style.transform = 'translate(-50%, -50%)';
                eBox.innerHTML = '<span style="color:cyan; font-size:10px; margin-left:12px;">Ojo</span>';
                debugContainer.appendChild(eBox);

                // Destinos
                cards.forEach((card, i) => {
                    const cRect = card.getBoundingClientRect();
                    const rx2 = cRect.right - stickyRect.left;
                    const ry2 = cRect.top - stickyRect.top + (cRect.height/2);
                    const tgt = document.createElement('div');
                    tgt.style.left = rx2 + 'px';
                    tgt.style.top = ry2 + 'px';
                    tgt.style.width = '8px';
                    tgt.style.height = '8px';
                    tgt.style.background = 'yellow';
                    tgt.style.position = 'absolute';
                    tgt.style.transform = 'translate(-50%, -50%)';
                    tgt.innerHTML = `<span style="color:yellow; font-size:9px; margin-left:10px;">Target ${i}</span>`;
                    debugContainer.appendChild(tgt);
                });
            }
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
                    
                    // --- TIMELINE COREOGRAFÍA UNIFICADA --- //

                    // FASE PORTAL (0.00 - 0.33)
                    if (currentProgress > 0.02 && currentProgress < 0.40) {
                        if (postHeroUi) postHeroUi.style.setProperty('visibility', 'hidden', 'important');
                        if (portalOverlay) portalOverlay.style.opacity = 1;

                        const scale = mapRange(currentProgress, 0.10, 0.33, 1, 60);
                        const blurAmt = mapRange(currentProgress, 0.15, 0.33, 0, 10);
                        const tunnelFade = mapRange(currentProgress, 0.28, 0.33, 1, 0);
                        const wordsFade = mapRange(currentProgress, 0.05, 0.15, 1, 0);
                        
                        portalFades.forEach(el => el.style.opacity = wordsFade);
                        
                        if (portalZoomText) {
                            portalZoomText.style.transform = `scale(${scale})`;
                            portalZoomText.style.filter = `blur(${blurAmt}px)`;
                            portalZoomText.style.opacity = tunnelFade;
                        }
                        if(!portalOverlay.classList.contains('portal-active')) portalOverlay.classList.add('portal-active');
                    } else {
                        if (currentProgress <= 0.02) {
                            if (postHeroUi) postHeroUi.style.visibility = 'visible';
                            if (portalOverlay) portalOverlay.style.opacity = 0;
                        } else if (currentProgress >= 0.40) {
                            if (portalOverlay) portalOverlay.style.opacity = 0;
                        }
                        if(portalOverlay && portalOverlay.classList.contains('portal-active')) portalOverlay.classList.remove('portal-active');
                    }

                    // FASE VIKINGO (Revelado a través del portal)
                    const vikingOp = mapRange(currentProgress, 0.20, 0.35, 0, 0.85);
                    const vikingX = mapRange(currentProgress, 0.20, 0.35, 80, 0);
                    const vikingGlow = mapRange(currentProgress, 0.25, 0.45, 0, 1);
                    
                    // FASE ÓPTICA (Ojos y láseres)
                    const eyeOp = mapRange(currentProgress, 0.35, 0.45, 0, 1);
                    const eyeScale = mapRange(currentProgress, 0.35, 0.45, 0, 1.5);
                    const raysOff = mapRange(currentProgress, 0.40, 0.55, 2000, 0);

                    // FASE CARDS (Aparición UI)
                    const cardsOp = mapRange(currentProgress, 0.55, 0.75, 0, 1);
                    const cardsY = mapRange(currentProgress, 0.55, 0.75, 40, 0);

                    // APLICACIÓN DOM
                    portfolio.style.setProperty('--viking-opacity', vikingOp);
                    portfolio.style.setProperty('--viking-x', vikingX + 'px');
                    portfolio.style.setProperty('--viking-glow', vikingGlow);
                    portfolio.style.setProperty('--eye-opacity', eyeOp);
                    portfolio.style.setProperty('--eye-scale', eyeScale);
                    portfolio.style.setProperty('--rays-offset', raysOff);
                    portfolio.style.setProperty('--cards-opacity', cardsOp);
                    portfolio.style.setProperty('--cards-y', cardsY + 'px');

                    // MODO INTERACTIVO
                    if(currentProgress >= 0.75) {
                        if(!portfolio.classList.contains("portfolio-interactive")) portfolio.classList.add("portfolio-interactive");
                    } else {
                        if(portfolio.classList.contains("portfolio-interactive")) portfolio.classList.remove("portfolio-interactive");
                    }

                    updateVectors();
                }

                // UI Debug
                if(DEBUG_PORTFOLIO && debugPanel) {
                    let phase = "[ Fase 0 ] Acercamiento Portal";
                    if(currentProgress > 0.10) phase = "[ Fase 1 ] Túnel IA (Portal activo)";
                    if(currentProgress > 0.25) phase = "[ Fase 2 ] Revelación Vikingo";
                    if(currentProgress > 0.35) phase = "[ Fase 3 ] Láseres Conectando";
                    if(currentProgress > 0.55) phase = "[ Fase 4 ] Despliegue Portfolio";
                    if(currentProgress > 0.75) phase = "[ Fase 5 ] Modo Interactivo";
                    
                    debugPanel.innerHTML = `
                        <b>TIMELINE UNIFICADA (DEBUG)</b><br>
                        <hr style="border-color:cyan; margin:5px 0;">
                        Progreso LERP : ${(currentProgress).toFixed(4)}<br>
                        Progreso META : ${(targetProgress).toFixed(4)}<br>
                        Estado        : ${phase}<br>
                    `;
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
