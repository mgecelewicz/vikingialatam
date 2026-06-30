// portfolio-section.js — Video Bridge & Portfolio Logic

document.addEventListener("DOMContentLoaded", () => {
    try {
        const portfolio = document.getElementById("portfolio");

        const eyeOrigin = document.getElementById("portfolio-eye-origin");
        const cards = document.querySelectorAll(".portfolio-card");
        const cardsWrapper = document.getElementById("portfolio-cards-wrapper");
        const svgRays = document.getElementById("portfolio-rays-svg");
        const particlesContainer = document.getElementById("portfolio-particles");
        const sceneNav = document.getElementById("portfolio-scene-nav");

        const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
        const mapRange = (v, a, b, c, d) => c + (d - c) * clamp((v - a) / (b - a), 0, 1);
        const smooth = (v) => {
            const x = clamp(v, 0, 1);
            return x * x * (3 - 2 * x);
        };
        const rootStyle = document.documentElement.style;


        const portfolioDetails = [
            {
                category: "Marca & Estrategia",
                title: "Rebranding empresarial",
                image: "assets/hero-final-frame-fixed.jpg",
                desc: "Sistema visual para marcas que necesitan verse más sólidas, reconocibles y listas para comunicar en digital.",
                points: ["Identidad visual y tono", "Dirección de arte con IA", "Piezas base para redes y presentación"]
            },
            {
                category: "Desarrollo Web",
                title: "Plataformas a medida",
                image: "assets/tech_laptop_ui_1781971293842.png",
                desc: "Sitios, portfolios y micrositios con estética premium, estructura clara y recorrido pensado para convertir visitas en consultas.",
                points: ["Landing o sitio institucional", "Interacción y motion controlado", "Diseño responsive para desktop y mobile"]
            },
            {
                category: "Experiencias Interactivas",
                title: "Experiencias inmersivas",
                image: "assets/glowing_3d_portal_1781971313014.png",
                desc: "Prototipos visuales e interfaces narrativas donde el scroll, el movimiento y la interacción forman parte del mensaje.",
                points: ["Scroll storytelling", "Dirección visual 3D/IA", "Prototipos para campañas o lanzamientos"]
            },
            {
                category: "Motion & Animación",
                title: "Narrativas en movimiento",
                image: "assets/golden_horse_constellation_1781971323702.png",
                desc: "Piezas animadas para explicar, presentar o potenciar una marca con ritmo, atmósfera y consistencia visual.",
                points: ["Loops y videos cortos", "Motion graphics", "Storyboards y assets para edición"]
            },
            {
                category: "Tecnología & Innovación",
                title: "Soluciones inteligentes",
                image: "assets/holographic_data_globe_1781971334406.png",
                desc: "Integración de IA y automatizaciones simples para acelerar producción, ordenar procesos y sostener calidad.",
                points: ["Flujos de contenido", "Sistemas de prompts", "Automatizaciones livianas"]
            },
            {
                category: "Content & Campaigns",
                title: "Campañas que impactan",
                image: "assets/video_frame_last.png",
                desc: "Contenido visual para campañas digitales: piezas con concepto, estética y adaptación para distintas plataformas.",
                points: ["Creatividades para redes", "Dirección de campaña", "Adaptaciones por formato"]
            }
        ];

        const isMobile = window.isMobileDevice || window.innerWidth < 768 || window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

        if (!isMobile) {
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

        // --- PARTÍCULAS DORADAS FLOTANTES (EFECTO CHISPAS/EMBERS) ---
        if (particlesContainer) {
            const numParticles = 60; // Más chispas pero más efímeras
            for (let i = 0; i < numParticles; i++) {
                const p = document.createElement("div");
                p.classList.add("portfolio-gold-particle");
                
                const size = Math.random() * 2 + 1; // 1px a 3px (más pequeñas)
                const x = Math.random() * 100;
                const y = Math.random() * 100;
                
                // Tiempos aleatorios para movimiento y desintegración
                const durY = Math.random() * 5 + 3; // 3s a 8s subiendo
                const durX = Math.random() * 3 + 2; // 2s a 5s oscilando
                const durFade = Math.random() * 2 + 2; // 2s a 4s apareciendo/desapareciendo
                const delay = Math.random() * 5;
                const maxOp = Math.random() * 0.6 + 0.4; // Opacidad máxima entre 40% y 100%
                
                p.style.width = size + "px";
                p.style.height = size + "px";
                p.style.left = x + "%";
                p.style.top = y + "%";
                
                // Pasamos las variables a CSS
                p.style.setProperty("--dur-y", durY + "s");
                p.style.setProperty("--dur-x", durX + "s");
                p.style.setProperty("--dur-f", durFade + "s");
                p.style.setProperty("--delay", delay + "s");
                p.style.setProperty("--max-op", maxOp);
                
                particlesContainer.appendChild(p);
            }
        }

        function updateVectors() {
            if (!eyeOrigin || cards.length === 0 || !portfolio) return;
            const stickyContainer = document.querySelector("#scroll-wrapper .sticky");
            if (!stickyContainer) return;
            const stickyRect = stickyContainer.getBoundingClientRect();
            const eyeRect = eyeOrigin.getBoundingClientRect();
            const centerX = eyeRect.left - stickyRect.left + eyeRect.width / 2;
            const centerY = eyeRect.top - stickyRect.top + eyeRect.height / 2;

            // Leer variables CSS ajustables
            const styles = getComputedStyle(portfolio);
            const spreadTop = parseFloat(styles.getPropertyValue('--cone-spread-top')) || 900;
            const spreadBottom = parseFloat(styles.getPropertyValue('--cone-spread-bottom')) || 3500;
            const intensity = parseFloat(styles.getPropertyValue('--cone-intensity')) || 0.43;
            const eyeSep = parseFloat(styles.getPropertyValue('--eye-separation')) || 25;
            const angleOffset = parseFloat(styles.getPropertyValue('--cone-angle-offset')) || 0;

            // Dos orígenes: ojo izquierdo y ojo derecho
            const eyeLeftX = centerX - eyeSep / 2;
            const eyeRightX = centerX + eyeSep / 2;

            // Límites extremos de las tarjetas
            let minT = Infinity, maxB = -Infinity;
            cards.forEach(c => {
                const rect = c.getBoundingClientRect();
                minT = Math.min(minT, rect.top - stickyRect.top);
                maxB = Math.max(maxB, rect.bottom - stickyRect.top);
            });
            const rightX = centerX + 2500;
            const coneTop = minT - spreadTop + angleOffset;
            const coneBottom = maxB + spreadBottom + angleOffset;

            // Cono del ojo izquierdo (más cercano al borde)
            if (rays[0]) {
                rays[0].setAttribute("points", `${eyeLeftX},${centerY} ${rightX},${coneTop} ${rightX},${coneBottom}`);
                rays[0].style.opacity = String(intensity);
                rays[0].style.display = "block";
            }
            // Cono del ojo derecho
            if (rays[1]) {
                rays[1].setAttribute("points", `${eyeRightX},${centerY} ${rightX},${coneTop} ${rightX},${coneBottom}`);
                rays[1].style.opacity = String(intensity);
                rays[1].style.display = "block";
            }
            // Ocultamos el resto
            for (let i = 2; i < rays.length; i++) {
                if (rays[i]) rays[i].style.display = "none";
            }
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
                    document.body.classList.remove("portfolio-active");
                    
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
                    document.body.classList.remove("portfolio-active");
                    
                    
                    const crossfadeProgress = Math.min(1, totalProgress * 5);
                    if (bridgeContainer) bridgeContainer.style.opacity = crossfadeProgress;
                    const bridgeImg = document.getElementById("bridge-image");
                    if (bridgeImg) bridgeImg.style.opacity = 1 - crossfadeProgress;
                    
                    let endFadeProgress = 0;
                    if (totalProgress > 0.9) endFadeProgress = (totalProgress - 0.9) * 10;
                    document.documentElement.style.setProperty('--crossfade-opacity', endFadeProgress);
                    if (nav) nav.classList.remove("crossfade-active");
                    if (postHeroUI) postHeroUI.classList.toggle("crossfade-active", endFadeProgress === 0);
                    const energyLayer = document.getElementById("energy-subject-layer");
                    if (energyLayer) energyLayer.style.opacity = 1 - endFadeProgress;
                } 
                // 3. Fase Portfolio (Video pausado al final, pantallas 3D entran)
                else if (scrollIntoWrapper >= endVideoOffset) {
                    transTargetScroll = 1; // Video anclado al final
                    isPortNearViewport = true; // Activa animaciones de portfolio
                    document.body.classList.add("portfolio-active");
                    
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
                    document.body.classList.remove("portfolio-active");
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

        // [DEV HACK] Actualizar vectores cada 500ms para que puedas cambiar las variables CSS en vivo
        setInterval(() => {
            if (isPortNearViewport) updateVectors();
        }, 500);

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
                const portOp = clamp(p * 5, 0, 1);
                portfolio.style.opacity = portOp;
                const openEyesStatic = document.getElementById("viking-open-eyes-static");
                if (openEyesStatic) openEyesStatic.style.opacity = portOp;
            }

            // Fade out the hero UI (VikingIA LATAM text)
            const uiOp = mapRange(p, 0.0, 0.20, 1, 0);
            document.documentElement.style.setProperty("--port-ui-opacity", uiOp);

            const eyeOp = mapRange(p, 0.0, 0.20, 0, 1);
            const eyeScale = mapRange(p, 0.0, 0.20, 0, 1.5);
            const vikingGlow = mapRange(p, 0.0, 0.20, 0, 1);
            portfolio.style.setProperty("--eye-opacity", eyeOp);
            portfolio.style.setProperty("--eye-scale", eyeScale);
            portfolio.style.setProperty("--viking-glow", vikingGlow);

            // 1. El rayo de luz se revela progresivamente de izquierda a derecha
            // Expandimos la máscara del SVG: al inicio solo muestra hasta el ojo, al final muestra toda la pantalla
            const rayReveal = mapRange(p, 0.15, 0.60, 0, 100);
            // La máscara se abre desde el ojo hacia la derecha
            const maskEnd = 24 + (76 * rayReveal / 100); // 24% (ojo) -> 100% (pantalla completa)
            if (svgRays) {
                const maskVal = `linear-gradient(to right, transparent 0%, transparent 22%, black 25%, black ${maskEnd}%, transparent ${maskEnd + 2}%)`;
                svgRays.style.webkitMaskImage = maskVal;
                svgRays.style.maskImage = maskVal;
            }
            
            // 2. Las tarjetas aparecen apenas la luz llega a la primera columna
            const cardsOp = mapRange(p, 0.20, 0.55, 0, 1);
            const cardsY = mapRange(p, 0.20, 0.55, 100, 0);

            if (cardsWrapper) {
                cardsWrapper.style.opacity = clamp(cardsOp, 0, 1);
                const isMobile = window.innerWidth < 768;
                const tilt = isMobile ? " rotateY(-2deg) rotateX(2deg)" : " rotateY(-38deg) rotateX(12deg)";
                const scale = isMobile ? " scale(0.92)" : "";
                cardsWrapper.style.transform = "translateY(" + cardsY + "px)" + tilt + scale;
                cardsWrapper.style.pointerEvents = cardsOp > 0.5 ? "auto" : "none";
            }

            if (p >= 0.45) {
                if (!portfolio.classList.contains("portfolio-interactive")) portfolio.classList.add("portfolio-interactive");
            } else {
                if (portfolio.classList.contains("portfolio-interactive")) portfolio.classList.remove("portfolio-interactive");
            }
        }

        // --- BOTÓN VER PORTFOLIO (Auto-Scroll Cinemático) ---
        const portfolioTriggers = document.querySelectorAll('a[href="#portfolio"]');
        if (portfolioTriggers.length) {
            portfolioTriggers.forEach((trigger) => trigger.addEventListener("click", (e) => {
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
            }));
        }

        function globalMotor() {
            // Si es móvil, no correr cálculos costosos de scroll/3D
            const isMobile = window.innerWidth < 768 || window.isMobileDevice;
            if (isMobile) {
                requestAnimationFrame(globalMotor);
                return;
            }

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

        // --- LOGICA DE HOVER SOBRE EL OJO CERRADO (Distancia real a las pupilas) ---
        const closedEyesImg = document.getElementById("viking-closed-eyes");
        const logoReveal = document.getElementById("portfolio-logo-reveal");

        function syncPortfolioEyePositions() {
            // Percentages of the eyes in the 1920x1080 frame of assets/viking_eyes_open.jpg
            // Left eye (on screen): X = 12.27%, Y = 41.43%
            // Right eye (on screen): X = 25.78%, Y = 39.26%
            const baseL = { x: 0.1227, y: 0.4143 };
            const baseR = { x: 0.2578, y: 0.3926 };

            const scale = Math.max(window.innerWidth / 1920, window.innerHeight / 1080);
            const vWidth = 1920 * scale;
            const vHeight = 1080 * scale;

            const offsetX = -(vWidth - window.innerWidth) / 2;
            const excessHeight = Math.max(0, vHeight - window.innerHeight);
            const offsetY = -(excessHeight * 0.10); // object-position: 50% 10%

            const screenLx = (baseL.x * vWidth) + offsetX;
            const screenLy = (baseL.y * vHeight) + offsetY;
            const screenRx = (baseR.x * vWidth) + offsetX;
            const screenRy = (baseR.y * vHeight) + offsetY;

            document.documentElement.style.setProperty('--portfolio-hover-eye-lx', `${(screenLx / window.innerWidth) * 100}%`);
            document.documentElement.style.setProperty('--portfolio-hover-eye-ly', `${(screenLy / window.innerHeight) * 100}%`);
            document.documentElement.style.setProperty('--portfolio-hover-eye-rx', `${(screenRx / window.innerWidth) * 100}%`);
            document.documentElement.style.setProperty('--portfolio-hover-eye-ry', `${(screenRy / window.innerHeight) * 100}%`);
        }

        // Distance from point p (x,y) to segment v (lx,ly) - w (rx,ry)
        function distToSegment(x, y, lx, ly, rx, ry) {
            const l2 = Math.pow(lx - rx, 2) + Math.pow(ly - ry, 2);
            if (l2 === 0) return Math.hypot(x - lx, y - ly);
            let t = ((x - lx) * (rx - lx) + (y - ly) * (ry - ly)) / l2;
            t = Math.max(0, Math.min(1, t));
            return Math.hypot(x - (lx + t * (rx - lx)), y - (ly + t * (ry - ly)));
        }

        // --- MULTI-CANVAS VISUAL ENGINE (FLAME & LOGO CODE RAIN) ---
        const vikingCanvas = document.getElementById("portfolio-viking-canvas");
        const logoCanvas = document.getElementById("portfolio-logo-code-rain-canvas");
        
        let vikingCtx = null;
        let logoCtx = null;
        
        let flameAnimationId = null;
        let logoRainAnimationId = null;
        
        let flameParticles = [];
        let logoStreams = [];
        
        let canvasWidth = window.innerWidth;
        let canvasHeight = window.innerHeight;
        
        let cachedLetterBounds = [];
        let letterPositionsCached = false;

        // Resize handler for both canvases
        function resizeCanvases() {
            canvasWidth = window.innerWidth;
            canvasHeight = window.innerHeight;
            
            if (vikingCanvas) {
                vikingCanvas.width = canvasWidth;
                vikingCanvas.height = canvasHeight;
                if (portfolio.classList.contains("body-flame-mode")) {
                    initFlameParticles();
                }
            }
            
            if (logoCanvas) {
                logoCanvas.width = canvasWidth;
                logoCanvas.height = canvasHeight;
                letterPositionsCached = false; // Force re-caching on next activation/draw
                if (portfolio.classList.contains("eyes-closed-mode")) {
                    initLogoStreams();
                }
            }
        }
        window.addEventListener("resize", resizeCanvases);

        // --- ZONA B: DETALLE DE EFECTO FLAMA (VIKING BODY) ---
        class FlameParticle {
            constructor(startX, startY) {
                this.startX = startX;
                this.startY = startY;
                this.reset();
                this.y = Math.random() * (canvasHeight - 200) + 200; // Start dispersed
            }
            
            reset() {
                // Generar sobre la silueta del Vikingo
                this.x = this.startX + (Math.random() - 0.5) * 160;
                this.y = canvasHeight - Math.random() * 220; // Nacer desde la cintura/pecho
                this.speedY = Math.random() * 0.9 + 0.4; // Movimiento vertical sutil y lento
                this.speedX = (Math.random() - 0.5) * 0.3; // Deriva lateral suave
                this.size = Math.random() * 1.5 + 0.8; // Partículas súper delgadas y sutiles (cenizas/specs)
                this.alpha = 0.01;
                this.alphaPhase = 0; // 0 = apareciendo (fade-in), 1 = decay
                this.decay = Math.random() * 0.003 + 0.001; // Desintegración lenta
                this.wobble = Math.random() * 100;
                this.wobbleSpeed = Math.random() * 0.01 + 0.005;
                
                // Color choices: 80% dorado/champagne tenue, 20% cian tenue
                const colors = [
                    "rgba(226, 199, 153,",  // Champagne
                    "rgba(212, 175, 55,",   // Dorado
                    "rgba(0, 229, 255,"     // Cyan de marca
                ];
                const rand = Math.random();
                if (rand < 0.50) {
                    this.colorBase = colors[0];
                } else if (rand < 0.80) {
                    this.colorBase = colors[1];
                } else {
                    this.colorBase = colors[2];
                }
            }
            
            update() {
                this.y -= this.speedY;
                this.x += this.speedX + Math.sin(this.wobble) * 0.15;
                this.wobble += this.wobbleSpeed;
                
                // Fade-in inicial sutil y luego decay lento
                if (this.alphaPhase === 0) {
                    this.alpha += 0.01;
                    if (this.alpha >= 0.15) { // Opacidad máxima reducida (0.15) para evitar exceso de brillo
                        this.alpha = 0.15;
                        this.alphaPhase = 1;
                    }
                } else {
                    this.alpha -= this.decay;
                }
                
                if (this.alpha <= 0 || this.y < 0) {
                    this.reset();
                }
            }
            
            draw(ctx) {
                ctx.save();
                ctx.globalCompositeOperation = "screen";
                
                // Aplicar difuminado nativo muy leve para efecto atmosférico
                ctx.filter = "blur(0.5px)";
                
                ctx.fillStyle = `${this.colorBase}${this.alpha})`;
                ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
                
                ctx.restore();
            }
        }

        function initFlameParticles() {
            flameParticles = [];
            const startX = canvasWidth * 0.20; // Centrado en la silueta del Vikingo
            const numParticles = 15; // Cantidad baja para evitar acumulación excesiva (sensación burbujeante)
            for (let i = 0; i < numParticles; i++) {
                flameParticles.push(new FlameParticle(startX, canvasHeight));
            }
        }

        function drawFlameAura(ctx) {
            // Deshabilitado por completo para eliminar cualquier rastro visual de flama/brillo caliente
        }

        function stopFlame() {
            if (flameAnimationId) {
                cancelAnimationFrame(flameAnimationId);
                flameAnimationId = null;
            }
            if (vikingCtx) {
                vikingCtx.clearRect(0, 0, canvasWidth, canvasHeight);
            }
        }

        function animateFlame() {
            if (!portfolio.classList.contains("body-flame-mode")) {
                stopFlame();
                return;
            }
            
            vikingCtx.clearRect(0, 0, canvasWidth, canvasHeight);
            
            // Draw aura and update particles
            drawFlameAura(vikingCtx);
            for (let p of flameParticles) {
                p.update();
                p.draw(vikingCtx);
            }
            
            flameAnimationId = requestAnimationFrame(animateFlame);
        }

        // --- ZONA A: DETALLE DE LLUVIA DE CÓDIGO SOBRE EL LOGO ---
        const logoChars = "010101010101010101010101ABCDEFHIJKLMNOPQRSTUVWXYZΩΨΦΞΛΓΔ";
        
        class LogoCodeStream {
            constructor(x) {
                this.x = x;
                this.reset();
                // Distribución inicial aleatoria vertical
                this.y = Math.random() * canvasHeight * (Math.random() > 0.5 ? 1 : -1);
            }
            
            reset() {
                // Dirección: 60% bajan (1), 40% suben (-1)
                this.direction = Math.random() > 0.4 ? 1 : -1;
                this.speed = Math.random() * 2.2 + 1.2; // Velocidad aleatoria y suave
                this.fontSize = Math.random() * 12 + 22; // Letras grandes y atmosféricas: de 22px a 34px
                this.maxOpacity = Math.random() * 0.10 + 0.05; // Opacidad muy baja (0.05 a 0.15) para que no distraiga
                
                if (this.direction === 1) {
                    this.y = Math.random() * -300 - 80;
                } else {
                    this.y = canvasHeight + Math.random() * 300 + 80;
                }
                
                const themes = ["cyan", "cyan", "gold", "gold", "green"]; // Más cyan y dorado de marca
                this.theme = themes[Math.floor(Math.random() * themes.length)];
                this.charsList = [];
                this.length = Math.floor(Math.random() * 11) + 8; // Cola de caracteres compacta
            }
            
            update() {
                this.y += this.speed * this.direction;
                
                if (Math.random() > 0.45 || this.charsList.length === 0) {
                    const newChar = logoChars[Math.floor(Math.random() * logoChars.length)];
                    this.charsList.unshift(newChar);
                    if (this.charsList.length > this.length) {
                        this.charsList.pop();
                    }
                }
                
                // Chequeo de colisión con las letras del logo
                if (letterPositionsCached && cachedLetterBounds.length > 0) {
                    for (let letter of cachedLetterBounds) {
                        if (this.x >= letter.left && this.x <= letter.right) {
                            if (this.y >= letter.top && this.y <= letter.bottom) {
                                triggerLetterHit(letter);
                            }
                        }
                    }
                }
                
                // Reseteo al salir de los límites según su dirección
                if (this.direction === 1) {
                    if (this.y > canvasHeight) {
                        this.reset();
                    }
                } else {
                    if (this.y < -this.length * this.fontSize) {
                        this.reset();
                    }
                }
            }
            
            draw(ctx) {
                ctx.save();
                ctx.font = `bold ${this.fontSize}px monospace`;
                
                // Efecto desenfocado y atmosférico de fondo
                ctx.filter = "blur(2px)";
                
                for (let i = 0; i < this.charsList.length; i++) {
                    const char = this.charsList[i];
                    // La cola se dibuja hacia arriba si la columna baja, y hacia abajo si sube
                    const charY = this.y - this.direction * i * (this.fontSize * 0.85);
                    
                    if (charY < 0 || charY > canvasHeight) continue;
                    
                    const opacity = (1 - (i / this.length)) * this.maxOpacity;
                    
                    if (i === 0) {
                        // Cabecera brillante
                        ctx.fillStyle = `rgba(255, 255, 255, ${opacity * 1.8})`;
                    } else {
                        if (this.theme === "cyan") {
                            ctx.fillStyle = `rgba(0, 229, 255, ${opacity})`; // Cyan de marca
                        } else if (this.theme === "green") {
                            ctx.fillStyle = `rgba(16, 185, 129, ${opacity * 0.4})`; // Verde muy tenue
                        } else {
                            ctx.fillStyle = `rgba(212, 175, 55, ${opacity})`; // Dorado de marca
                        }
                    }
                    
                    ctx.fillText(char, this.x, charY);
                }
                
                ctx.restore();
            }
        }

        function cacheLetterPositions() {
            if (!logoCanvas) return;
            cachedLetterBounds = [];
            const letters = document.querySelectorAll(".logo-letter");
            const canvasRect = logoCanvas.getBoundingClientRect();
            
            letters.forEach((el) => {
                const rect = el.getBoundingClientRect();
                cachedLetterBounds.push({
                    element: el,
                    left: rect.left - canvasRect.left,
                    right: rect.right - canvasRect.left,
                    top: rect.top - canvasRect.top,
                    bottom: rect.bottom - canvasRect.top,
                    hitTimeout: null
                });
            });
            letterPositionsCached = true;
        }

        function triggerLetterHit(letter) {
            if (letter.element.classList.contains("logo-letter-hit")) return;
            
            letter.element.classList.add("logo-letter-hit");
            if (letter.hitTimeout) clearTimeout(letter.hitTimeout);
            
            letter.hitTimeout = setTimeout(() => {
                letter.element.classList.remove("logo-letter-hit");
            }, 150); // Rápido y elegante
        }

        function initLogoStreams() {
            logoStreams = [];
            if (!letterPositionsCached) {
                cacheLetterPositions();
            }
            
            if (cachedLetterBounds.length === 0) return;
            
            const minX = Math.min(...cachedLetterBounds.map(l => l.left)) - 60;
            const maxX = Math.max(...cachedLetterBounds.map(l => l.right)) + 60;
            const logoWidth = maxX - minX;
            
            // Densidad moderada y premium para letras grandes: columnWidth = 28px
            const columnWidth = 28;
            const numColumns = Math.floor(logoWidth / columnWidth);
            
            for (let i = 0; i < numColumns; i++) {
                logoStreams.push(new LogoCodeStream(minX + i * columnWidth));
            }
        }

        function stopLogoRain() {
            if (logoRainAnimationId) {
                cancelAnimationFrame(logoRainAnimationId);
                logoRainAnimationId = null;
            }
            if (logoCtx) {
                logoCtx.clearRect(0, 0, canvasWidth, canvasHeight);
            }
            resetAllLetters();
        }

        function animateLogoRain() {
            if (!portfolio.classList.contains("eyes-closed-mode")) {
                stopLogoRain();
                return;
            }
            
            logoCtx.clearRect(0, 0, canvasWidth, canvasHeight);
            
            for (let s of logoStreams) {
                s.update();
                s.draw(logoCtx);
            }
            
            logoRainAnimationId = requestAnimationFrame(animateLogoRain);
        }

        function resetAllLetters() {
            const letters = document.querySelectorAll(".logo-letter");
            letters.forEach(el => {
                el.classList.remove("logo-letter-hit");
            });
        }

        // --- CONTEXT INITIALIZATION ---
        if (vikingCanvas) vikingCtx = vikingCanvas.getContext("2d");
        if (logoCanvas) logoCtx = logoCanvas.getContext("2d");
        resizeCanvases();

        if (closedEyesImg && logoReveal && svgRays && cardsWrapper) {
            // Inicialización de las posiciones de los ojos
            syncPortfolioEyePositions();
            window.addEventListener("resize", syncPortfolioEyePositions);

            window.addEventListener("mousemove", (e) => {
                if (!document.body.classList.contains("portfolio-active")) {
                    // Limpiar estados al salir de la sección
                    if (portfolio.classList.contains("eyes-closed-mode")) {
                        portfolio.classList.remove("eyes-closed-mode");
                        closedEyesImg.style.opacity = "0";
                        stopLogoRain();
                    }
                    if (portfolio.classList.contains("body-flame-mode")) {
                        portfolio.classList.remove("body-flame-mode");
                        stopFlame();
                    }
                    logoReveal.style.opacity = "0";
                    return;
                }

                const isMobile = window.innerWidth < 768;
                if (isMobile) {
                    // Desactivar efectos interactivos de hover en móvil
                    if (portfolio.classList.contains("eyes-closed-mode")) {
                        portfolio.classList.remove("eyes-closed-mode");
                        closedEyesImg.style.opacity = "0";
                        stopLogoRain();
                    }
                    if (portfolio.classList.contains("body-flame-mode")) {
                        portfolio.classList.remove("body-flame-mode");
                        stopFlame();
                    }
                    logoReveal.style.opacity = "0";
                    return;
                }

                // El hover solo funciona a partir de que la escena del portfolio es visible (p >= 0.45)
                if (portCurrentProgress < 0.45) {
                    if (portfolio.classList.contains("eyes-closed-mode")) {
                        portfolio.classList.remove("eyes-closed-mode");
                        closedEyesImg.style.opacity = "0";
                        stopLogoRain();
                    }
                    if (portfolio.classList.contains("body-flame-mode")) {
                        portfolio.classList.remove("body-flame-mode");
                        stopFlame();
                    }
                    logoReveal.style.opacity = "0";
                    return;
                }

                const rootStyles = getComputedStyle(document.documentElement);
                const parsePct = (val) => parseFloat(val) / 100;

                const lxPercent = parsePct(rootStyles.getPropertyValue('--portfolio-hover-eye-lx'));
                const lyPercent = parsePct(rootStyles.getPropertyValue('--portfolio-hover-eye-ly'));
                const rxPercent = parsePct(rootStyles.getPropertyValue('--portfolio-hover-eye-rx'));
                const ryPercent = parsePct(rootStyles.getPropertyValue('--portfolio-hover-eye-ry'));

                if (isNaN(lxPercent) || isNaN(rxPercent)) return;

                // Coordenadas de los ojos en píxeles reales
                const lx = window.innerWidth * lxPercent;
                const ly = window.innerHeight * lyPercent;
                const rx = window.innerWidth * rxPercent;
                const ry = window.innerHeight * ryPercent;

                const x = e.clientX;
                const y = e.clientY;

                // 1) Distancia al segmento entre los ojos (Zona A - ojos): activar con un radio estricto de 32px
                const distSegment = distToSegment(x, y, lx, ly, rx, ry);

                // 2) Coordenadas estimadas del puente de la nariz
                const nx = (lx + rx) / 2;
                const ny = ly + (rx - lx) * 0.32; // Puente de la nariz
                // Distancia a la nariz: activar con un radio estricto de 25px
                const distNose = Math.hypot(x - nx, y - ny);

                const isOverEyesNose = (distSegment < 32) || (distNose < 25);

                // Límites dinámicos de la silueta del vikingo en base a la escala del rostro
                const eyeDist = rx - lx;
                const bodyMinX = Math.max(0, lx - 1.2 * eyeDist); // Límite izquierdo (hombro del vikingo)
                const bodyMaxX = rx + 0.8 * eyeDist;            // Límite derecho (fin del brazo/cuerpo del vikingo)
                const bodyMinY = ly - 0.8 * eyeDist;            // Límite superior (parte alta del casco/cabeza)
                const bodyMaxY = ry + 1.8 * eyeDist;            // Límite inferior (pecho, antes del texto editorial de abajo)

                // Rectángulo dinámico del bloque de pantallas/cards para asegurarnos de no invadirlo
                const cardsRect = cardsWrapper.getBoundingClientRect();
                const cardsLeft = cardsRect.left;
                
                const isOverVikingBody = (x >= bodyMinX && x <= bodyMaxX && y >= bodyMinY && y <= bodyMaxY && x < cardsLeft - 20);

                if (isOverVikingBody) {
                    if (isOverEyesNose) {
                        // ZONA A: Ojos (Cerrar ojos + Lluvia de código en Logo)
                        if (portfolio.classList.contains("body-flame-mode")) {
                            portfolio.classList.remove("body-flame-mode");
                            stopFlame();
                        }
                        if (!portfolio.classList.contains("eyes-closed-mode")) {
                            portfolio.classList.add("eyes-closed-mode");
                            svgRays.style.transition = "opacity 0.4s ease-in-out, mask-image 0.4s ease-in-out";
                            cardsWrapper.style.transition = "opacity 0.4s ease-in-out, transform 0.1s";
                            
                            // Start logo code rain loop
                            letterPositionsCached = false; // Force re-caching coordinates inside the loop
                            if (logoCanvas && !logoRainAnimationId) {
                                initLogoStreams();
                                animateLogoRain();
                            }
                        }
                        closedEyesImg.style.opacity = "1";
                        logoReveal.style.opacity = "1";
                    } else {
                        // ZONA B: Cuerpo (Efecto Flama, ojos abiertos, NO logo)
                        if (portfolio.classList.contains("eyes-closed-mode")) {
                            portfolio.classList.remove("eyes-closed-mode");
                            closedEyesImg.style.opacity = "0";
                            setTimeout(() => {
                                svgRays.style.transition = "";
                                cardsWrapper.style.transition = "";
                            }, 400);
                            stopLogoRain();
                        }
                        if (!portfolio.classList.contains("body-flame-mode")) {
                            portfolio.classList.add("body-flame-mode");
                            if (vikingCanvas && !flameAnimationId) {
                                initFlameParticles();
                                animateFlame();
                            }
                        }
                        logoReveal.style.opacity = "0";
                    }
                } else {
                    // ZONA C: Cards / Fondo vacío (Apagar efectos)
                    if (portfolio.classList.contains("eyes-closed-mode")) {
                        portfolio.classList.remove("eyes-closed-mode");
                        closedEyesImg.style.opacity = "0";
                        setTimeout(() => {
                            svgRays.style.transition = "";
                            cardsWrapper.style.transition = "";
                        }, 400);
                        stopLogoRain();
                    }
                    if (portfolio.classList.contains("body-flame-mode")) {
                        portfolio.classList.remove("body-flame-mode");
                        stopFlame();
                    }
                    logoReveal.style.opacity = "0";
                }
            });

            // Limpieza al salir de la pantalla
            document.addEventListener("mouseleave", () => {
                if (portfolio.classList.contains("eyes-closed-mode")) {
                    portfolio.classList.remove("eyes-closed-mode");
                    closedEyesImg.style.opacity = "0";
                    stopLogoRain();
                }
                if (portfolio.classList.contains("body-flame-mode")) {
                    portfolio.classList.remove("body-flame-mode");
                    stopFlame();
                }
                logoReveal.style.opacity = "0";
            });
            
            // Iniciar el loop de animación global en desktop
            requestAnimationFrame(globalMotor);
        }

        // --- LOOP PRINCIPAL DE ANIMACIÓN ---
        const modal = document.getElementById("project-modal");
        const modalOverlay = document.getElementById("modal-overlay");
        const modalCloseBtn = document.getElementById("modal-close-btn");
        const modalContentBox = document.getElementById("modal-content-box");
        
        const modalImg = document.getElementById("modal-img");
        const modalTitle = document.getElementById("modal-title");
        const modalDesc = document.getElementById("modal-desc");
        const modalCategory = document.getElementById("modal-category");
        const modalPoints = document.getElementById("modal-points");
        const modalLink = document.getElementById("modal-link");
        
        function openModal(card) {
            if (!modal) return;
            const indexStr = card.getAttribute("data-index");
            const index = indexStr ? parseInt(indexStr, 10) : 0;
            const data = portfolioDetails[index] || portfolioDetails[0];

            // Buscar la imagen (card-thumb-img)
            const imgEl = card.querySelector(".card-thumb-img");
            if (imgEl && modalImg) {
                modalImg.src = imgEl.src;
            } else if (modalImg) {
                modalImg.src = data.image; // fallback
            }
            
            if (modalTitle) modalTitle.innerText = data.title;
            if (modalDesc) modalDesc.innerText = data.desc;
            if (modalCategory) modalCategory.innerText = data.category;
            
            const modalBullets = document.getElementById("modal-bullets");
            if (modalBullets) {
                modalBullets.innerHTML = "";
                data.points.forEach(p => {
                    const li = document.createElement("li");
                    li.className = "flex items-start gap-3 text-sm text-gray-400";
                    li.innerHTML = `<svg class="w-5 h-5 text-viking-cyan shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> <span>${p}</span>`;
                    modalBullets.appendChild(li);
                });
            }
            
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
        if (modalLink) modalLink.addEventListener("click", closeModal);
        
        cards.forEach(card => {
            card.addEventListener("click", () => {
                if (portfolio.classList.contains("portfolio-interactive") || isMobile) {
                    openModal(card);
                }
            });
        });

    } catch (err) {
        console.error("Portfolio Engine Exception:", err);
    }
});
