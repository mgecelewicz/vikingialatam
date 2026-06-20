// portfolio-section.js — Video Bridge & Portfolio Logic

document.addEventListener("DOMContentLoaded", () => {
    try {
        const portfolio = document.getElementById("portfolio");

        const eyeOrigin = document.getElementById("portfolio-eye-origin");
        const cards = document.querySelectorAll(".portfolio-card");
        const cardsWrapper = document.getElementById("portfolio-cards-wrapper");
        const svgRays = document.getElementById("portfolio-rays-svg");
        const particlesContainer = document.getElementById("portfolio-particles");

        const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
        const mapRange = (v, a, b, c, d) => c + (d - c) * clamp((v - a) / (b - a), 0, 1);

        // --- TRANSITION VIDEO ENGINE RESTORED ---
        const wrapper = document.getElementById("scroll-wrapper");
        const bridgeContainer = document.getElementById("hero2-bridge-container");
        const nav = document.getElementById("main-nav");
        const postHeroUI = document.getElementById("post-hero-ui");
        
        const transVideoElement = document.getElementById("hero2-transition-video");
        let transCurrentScroll = 0;
        let transTargetScroll = 0;
        let transLoaded = false;
        let transVideoDuration = 8.01;
        let lastTransSeekTime = -1;

        if (transVideoElement) {
            transVideoElement.addEventListener('loadedmetadata', () => {
                let d = transVideoElement.duration;
                if (!d || d === Infinity || isNaN(d)) d = 8.01;
                transVideoDuration = d;
                transLoaded = true;
                console.log("[Trans] Video cargado nativo. Dur:", transVideoDuration);
            });
            if (transVideoElement.readyState >= 1) {
                let d = transVideoElement.duration;
                if (!d || d === Infinity || isNaN(d)) d = 8.01;
                transVideoDuration = d;
                transLoaded = true;
            }
        }

        // --- PORTFOLIO ENGINE ---
        let portCurrentProgress = 0;
        let portTargetProgress = 0;
        let isPortNearViewport = false;
        
        const rays = [];
        cards.forEach((card, i) => {
            const ns = "http://www.w3.org/2000/svg";
            const polygon = document.createElementNS(ns, "polygon");
            polygon.setAttribute("class", "portfolio-ray ray-" + i);
            if (svgRays) svgRays.appendChild(polygon);
            rays.push(polygon);

            card.addEventListener("mouseenter", () => {
                if (portfolio.classList.contains("portfolio-interactive")) portfolio.classList.add("hover-card-" + i);
            });
            card.addEventListener("mouseleave", () => {
                portfolio.classList.remove("hover-card-" + i);
            });
        });

        function updateVectors() {
            if (!eyeOrigin || cards.length === 0 || !portfolio) return;
            const stickyContainer = document.querySelector("#scroll-wrapper .sticky");
            if (!stickyContainer) return;
            const stickyRect = stickyContainer.getBoundingClientRect();
            const eyeRect = eyeOrigin.getBoundingClientRect();
            const x1 = eyeRect.left - stickyRect.left + eyeRect.width / 2;
            const y1 = eyeRect.top - stickyRect.top + eyeRect.height / 2;

            cards.forEach((card, i) => {
                const cardRect = card.getBoundingClientRect();
                const pad = 15; // Un poco de padding para que la luz envuelva la tarjeta
                const cL = cardRect.left - stickyRect.left - pad;
                const cR = cardRect.right - stickyRect.left + pad;
                const cT = cardRect.top - stickyRect.top - pad;
                const cB = cardRect.bottom - stickyRect.top + pad;
                
                if (rays[i]) {
                    // Crea un cono (frustum) de luz desde el ojo hacia las 4 esquinas de la tarjeta
                    rays[i].setAttribute("points", `${x1},${y1} ${cL},${cT} ${cR},${cT} ${cR},${cB} ${cL},${cB}`);
                }
            });
        }

        window.addEventListener("scroll", () => {
            const wHeight = window.innerHeight;

            if (wrapper) {
                const wrapperRect = wrapper.getBoundingClientRect();
                const scrollIntoWrapper = -wrapperRect.top;
                
                // Hero 1 (200vh) | PAUSE (50vh) | Acomodación Fade (50vh) | Video Zoom (200vh) | Portfolio (150vh)
                const heroEndOffset = 2.0 * wHeight;
                const pauseScrollArea = 0.5 * wHeight;
                const fadeScrollArea = 0.5 * wHeight;
                const transScrollArea = 2.0 * wHeight; 
                // La altura de scrolleo disponible final es (7.5vh - 1vh viewport) - 5vh = 1.5vh
                const portScrollArea = 1.5 * wHeight; 
                // Suma total = 7.5vh
                
                const startVideoOffset = heroEndOffset + pauseScrollArea;
                const endVideoOffset = startVideoOffset + fadeScrollArea + transScrollArea;

                // 1. Fase de Pausa Estática
                if (scrollIntoWrapper >= heroEndOffset && scrollIntoWrapper < startVideoOffset) {
                    transTargetScroll = 0; portTargetProgress = 0;
                    if (bridgeContainer) bridgeContainer.style.opacity = 0;
                    document.documentElement.style.setProperty('--crossfade-opacity', 0);
                    if (nav) nav.classList.remove("crossfade-active");
                    if (postHeroUI) postHeroUI.classList.remove("crossfade-active");
                    const bridgeImg = document.getElementById("bridge-image");
                    const energyLayer = document.getElementById("energy-subject-layer");
                    if (bridgeImg) bridgeImg.style.opacity = 1;
                    if (energyLayer) energyLayer.style.opacity = 1;
                    isPortNearViewport = false;
                }
                // 2. Fase de Transición y Video Zoom
                else if (scrollIntoWrapper >= startVideoOffset && scrollIntoWrapper < endVideoOffset) {
                    const totalProgress = (scrollIntoWrapper - startVideoOffset) / (fadeScrollArea + transScrollArea);
                    transTargetScroll = clamp(totalProgress, 0, 1);
                    portTargetProgress = 0;
                    isPortNearViewport = false;
                    
                    const crossfadeProgress = Math.min(1, totalProgress * 5);
                    if (bridgeContainer) bridgeContainer.style.opacity = crossfadeProgress;
                    const bridgeImg = document.getElementById("bridge-image");
                    if (bridgeImg) bridgeImg.style.opacity = 1 - crossfadeProgress;
                    
                    let endFadeProgress = 0;
                    if (totalProgress > 0.9) endFadeProgress = (totalProgress - 0.9) * 10;
                    document.documentElement.style.setProperty('--crossfade-opacity', endFadeProgress);
                    if (nav) nav.classList.toggle("crossfade-active", endFadeProgress === 0);
                    if (postHeroUI) postHeroUI.classList.toggle("crossfade-active", endFadeProgress === 0);
                    const energyLayer = document.getElementById("energy-subject-layer");
                    if (energyLayer) energyLayer.style.opacity = 1 - endFadeProgress;
                } 
                // 3. Fase Portfolio (Video pausado al final, pantallas 3D entran)
                else if (scrollIntoWrapper >= endVideoOffset) {
                    transTargetScroll = 1; // Video anclado al final
                    isPortNearViewport = true; // Activa animaciones de portfolio
                    
                    if (bridgeContainer) bridgeContainer.style.opacity = 1;
                    document.documentElement.style.setProperty('--crossfade-opacity', 1);
                    if (nav) nav.classList.remove("crossfade-active");
                    if (postHeroUI) postHeroUI.classList.remove("crossfade-active");
                    const bridgeImg = document.getElementById("bridge-image");
                    const energyLayer = document.getElementById("energy-subject-layer");
                    if (bridgeImg) bridgeImg.style.opacity = 0;
                    if (energyLayer) energyLayer.style.opacity = 0;
                    
                    const portScroll = scrollIntoWrapper - endVideoOffset;
                    portTargetProgress = clamp(portScroll / portScrollArea, 0, 1);
                } 
                // 0. Fase Hero 1
                else {
                    transTargetScroll = 0; portTargetProgress = 0; isPortNearViewport = false;
                    if (bridgeContainer) bridgeContainer.style.opacity = 0;
                    if (nav) nav.classList.remove("crossfade-active");
                    if (postHeroUI) postHeroUI.classList.remove("crossfade-active");
                }
            }
        });

        window.addEventListener("resize", () => {
            if (isPortNearViewport) updateVectors();
            syncHeroUIText();
        });

        function syncHeroUIText() {
            const title = document.getElementById('hero-sync-title');
            const subtitle = document.getElementById('hero-sync-subtitle');
            const btn = document.getElementById('btn-ver-portfolio');
            
            // Calculamos el mismo scale que hace object-cover para 1920x1080
            const scale = Math.max(window.innerWidth / 1920, window.innerHeight / 1080);
            
            // Calculamos el desplazamiento vertical causado por object-position: 50% 10%
            // El video dibujado tiene un height de (1080 * scale). El exceso es ese height menos el viewport.
            // 50% 50% recorta la mitad del exceso arriba y la mitad abajo.
            // 50% 10% recorta solo el 10% del exceso arriba.
            // Por lo tanto, todo el contenido del video baja un (50% - 10%) = 40% del exceso.
            const excessHeight = Math.max(0, (1080 * scale) - window.innerHeight);
            const shiftDown = excessHeight * 0.4;
            
            // Escalamos los textos para que coincidan EXACTO con el texto horneado en el video de 1920x1080
            if (title) {
                title.style.fontSize = (88 * scale) + 'px';
                title.style.marginBottom = (24 * scale) + 'px';
                // Aplicamos el shiftDown para que el texto baje junto con el video
                title.style.marginTop = shiftDown + 'px';
            }
            if (subtitle) {
                subtitle.style.fontSize = (14 * scale) + 'px';
            }
            if (btn) {
                btn.style.fontSize = (10 * scale) + 'px';
                btn.style.marginTop = (40 * scale) + 'px';
                btn.style.padding = `${12 * scale}px ${32 * scale}px`;
                const svg = btn.querySelector('svg');
                if (svg) {
                    svg.style.width = (16 * scale) + 'px';
                    svg.style.height = (16 * scale) + 'px';
                }
            }
        }
        
        // Ejecutar inmediatamente
        syncHeroUIText();

        function applyTransTimeline(p) {
            if (!transLoaded || !transVideoElement) return;
            
            let targetTime = p * transVideoDuration;
            targetTime = Math.max(0, Math.min(transVideoDuration - 0.05, targetTime));
            
            transCurrentScroll += (p - transCurrentScroll) * 0.18;
            let smoothedTargetTime = transCurrentScroll * transVideoDuration;
            smoothedTargetTime = Math.max(0, Math.min(transVideoDuration - 0.05, smoothedTargetTime));
            
            const seekTime = Math.round(smoothedTargetTime * 24) / 24;
            
            if (seekTime !== lastTransSeekTime) {
                transVideoElement.currentTime = seekTime;
                lastTransSeekTime = seekTime;
            }
        }


        function applyPortTimeline(p) {
            // El portfolio inicia con el vikingo 3/4 ya estable porque el video conectó ahí.
            // Solo animamos la ignición del ojo y la entrada elegante de las cards.
            
            // Hacemos aparecer el portfolio completo (con sus partículas) de golpe o con un pequeño fade.
            if (portfolio) {
                portfolio.style.opacity = clamp(p * 5, 0, 1);
            }

            // Fade out the hero UI (VikingIA LATAM text)
            const uiOp = mapRange(p, 0.0, 0.20, 1, 0);
            document.documentElement.style.setProperty("--port-ui-opacity", uiOp);

            const eyeOp = mapRange(p, 0.0, 0.30, 0, 1);
            const eyeScale = mapRange(p, 0.0, 0.30, 0, 1.5);
            const vikingGlow = mapRange(p, 0.0, 0.30, 0, 1);
            portfolio.style.setProperty("--eye-opacity", eyeOp);
            portfolio.style.setProperty("--eye-scale", eyeScale);
            portfolio.style.setProperty("--viking-glow", vikingGlow);

            const cardsOp = mapRange(p, 0.20, 0.60, 0, 1);
            const cardsY = mapRange(p, 0.20, 0.60, 100, 0);
            const raysOff = mapRange(p, 0.30, 0.70, 2000, 0);

            if (cardsWrapper) {
                cardsWrapper.style.opacity = clamp(cardsOp, 0, 1);
                // Mantenemos la rotación 3D fuerte mientras animamos la entrada vertical
                cardsWrapper.style.transform = "translateY(" + cardsY + "px) rotateY(-38deg) rotateX(12deg)";
                cardsWrapper.style.pointerEvents = cardsOp > 0.5 ? "auto" : "none";
            }

            portfolio.style.setProperty("--rays-offset", raysOff);

            if (p >= 0.70) {
                if (!portfolio.classList.contains("portfolio-interactive")) portfolio.classList.add("portfolio-interactive");
            } else {
                if (portfolio.classList.contains("portfolio-interactive")) portfolio.classList.remove("portfolio-interactive");
            }
        }

        // --- BOTÓN VER PORTFOLIO (Auto-Scroll Cinemático) ---
        const btnVerPortfolio = document.getElementById("btn-ver-portfolio");
        if (btnVerPortfolio) {
            btnVerPortfolio.addEventListener("click", (e) => {
                e.preventDefault();
                if (!wrapper) return;
                
                // CRÍTICO: Quitar el smooth scroll nativo de Tailwind para que no congele el JS
                document.documentElement.classList.remove('scroll-smooth');
                
                const wHeight = window.innerHeight;
                const heroEndOffset = 3 * wHeight;
                const pauseScrollArea = 0.5 * wHeight;
                const fadeScrollArea = 0.5 * wHeight;
                const transScrollArea = 2.5 * wHeight;
                
                const startVideoOffset = heroEndOffset + pauseScrollArea;
                const targetScrollY = wrapper.offsetTop + startVideoOffset + fadeScrollArea + transScrollArea; 
                
                const startY = window.scrollY;
                const distance = (targetScrollY + 50) - startY;
                const duration = 2500; // 2.5 segundos (balance perfecto)
                const startTime = performance.now();

                function scrollAnimation(currentTime) {
                    const timeElapsed = currentTime - startTime;
                    const progress = Math.min(timeElapsed / duration, 1);

                    // Easing Quad In/Out
                    const ease = progress < 0.5 
                        ? 2 * progress * progress 
                        : -1 + (4 - 2 * progress) * progress;

                    window.scrollTo(0, startY + distance * ease);

                    if (timeElapsed < duration) {
                        requestAnimationFrame(scrollAnimation);
                    } else {
                        document.documentElement.classList.add('scroll-smooth');
                    }
                }
                requestAnimationFrame(scrollAnimation);
            });
        }

        function globalMotor() {
            if (wrapper) {
                transCurrentScroll += (transTargetScroll - transCurrentScroll) * 0.08;
                applyTransTimeline(transCurrentScroll);
                
                if (isPortNearViewport || portCurrentProgress > 0.001) {
                    portCurrentProgress += (portTargetProgress - portCurrentProgress) * 0.1;
                    applyPortTimeline(portCurrentProgress);
                }
            }

            requestAnimationFrame(globalMotor);
        }

        setTimeout(() => {
            updateVectors();
            window.dispatchEvent(new Event("scroll"));
        }, 150);

        // Agregamos partículas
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

        // --- MODAL ENGINE ---
        const modal = document.getElementById("project-modal");
        const modalOverlay = document.getElementById("modal-overlay");
        const modalCloseBtn = document.getElementById("modal-close-btn");
        const modalContentBox = document.getElementById("modal-content-box");
        
        const modalImg = document.getElementById("modal-img");
        const modalTitle = document.getElementById("modal-title");
        const modalDesc = document.getElementById("modal-desc");
        const modalCategory = document.getElementById("modal-category");
        
        function openModal(card) {
            if (!modal) return;
            // Extraer datos de la tarjeta
            const title = card.querySelector("h3") ? card.querySelector("h3").innerText : "Proyecto VikingIA";
            const desc = card.querySelector("p") ? card.querySelector("p").innerText : "Detalles del proyecto...";
            const category = title.toLowerCase().includes("web") ? "Desarrollo Web" : title.toLowerCase().includes("video") ? "Producción Audiovisual" : "Inteligencia Artificial";
            
            // Buscar la imagen de fondo (hologram)
            const holo = card.querySelector(".card-hologram");
            if (holo) {
                const bgImage = getComputedStyle(holo).backgroundImage;
                const urlMatch = bgImage.match(/url\(['"]?(.*?)['"]?\)/i);
                if (urlMatch && urlMatch[1]) {
                    modalImg.src = urlMatch[1];
                }
            }
            
            modalTitle.innerText = title;
            modalDesc.innerText = desc + " Aquí se detallarán todas las especificaciones, tecnologías usadas y resultados para el cliente. Es 100% dinámico.";
            modalCategory.innerText = category;
            
            // Mostrar modal
            modal.classList.remove("opacity-0", "pointer-events-none");
            modalContentBox.classList.remove("scale-95");
            modalContentBox.classList.add("scale-100");
        }
        
        function closeModal() {
            if (!modal) return;
            modal.classList.add("opacity-0", "pointer-events-none");
            modalContentBox.classList.remove("scale-100");
            modalContentBox.classList.add("scale-95");
        }
        
        if (modalOverlay) modalOverlay.addEventListener("click", closeModal);
        if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
        
        cards.forEach(card => {
            card.addEventListener("click", () => {
                if (portfolio.classList.contains("portfolio-interactive")) {
                    openModal(card);
                }
            });
        });

        requestAnimationFrame(globalMotor);

    } catch (err) {
        console.error("Portfolio Engine Exception:", err);
    }
});
