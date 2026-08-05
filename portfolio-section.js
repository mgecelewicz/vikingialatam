// portfolio-section.js — Video Bridge & Portfolio Logic



window.openEmbedOverlay = function(src) {

    const overlay = document.createElement('div');

    overlay.className = 'fixed inset-0 z-[9999] bg-[#030303]/95 backdrop-blur-md flex flex-col p-4 md:p-8 transition-opacity duration-300 opacity-0';

    overlay.innerHTML = `

        <div class="flex justify-end mb-4 gap-6 flex-shrink-0 items-center">

            <button onclick="window.open('${src.replace('?embed=true', '')}', '_blank')" class="text-gray-400 hover:text-white flex items-center gap-2 text-xs uppercase tracking-[0.2em] transition-colors"><svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg> Abrir sitio completo</button>

            <button onclick="this.closest('.fixed').style.opacity=0; setTimeout(()=>this.closest('.fixed').remove(), 300)" class="text-viking-gold hover:text-white transition-colors" title="Cerrar overlay"><svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg></button>

        </div>

        <div class="flex-grow w-full border border-white/10 rounded-xl overflow-hidden relative shadow-2xl bg-black">

            <iframe src="${src}" class="absolute inset-0 w-full h-full border-none"></iframe>

        </div>

    `;

    document.body.appendChild(overlay);

    requestAnimationFrame(() => {

        overlay.style.opacity = '1';

    });

};



// --- SISTEMA DE AUDIO GLOBAL PARA VIDEOS DE PORTFOLIO ---

window._vikingVideoAudioActive = false;

window._vikingBgMusicWasPlaying = false;



window.toggleVideoAudio = function(btn, video) {

    if (video.muted) {

        // Silenciar cualquier otro video que estuviera sonando

        document.querySelectorAll('.portfolio-case-video').forEach(v => {

            if (v !== video && !v.muted) {

                v.muted = true;

                const b = v.parentElement.querySelector('.mute-toggle');

                if (b) {

                    b.querySelector('.icon-muted').classList.remove('hidden');

                    b.querySelector('.icon-unmuted').classList.add('hidden');

                }

            }

        });

        

        video.muted = false;

        btn.querySelector('.icon-muted').classList.add('hidden');

        btn.querySelector('.icon-unmuted').classList.remove('hidden');

        

        // Manejar música global

        window._vikingVideoAudioActive = true;

        if (window._vikingBgMusic && !window._vikingBgMusic.paused) {

            window._vikingBgMusicWasPlaying = true;

            window._vikingBgMusic.pause();

        } else {

            window._vikingBgMusicWasPlaying = false;

        }

    } else {

        video.muted = true;

        btn.querySelector('.icon-muted').classList.remove('hidden');

        btn.querySelector('.icon-unmuted').classList.add('hidden');

        

        window._vikingVideoAudioActive = false;

        if (window._vikingBgMusicWasPlaying && window._vikingBgMusic) {

            window._vikingBgMusic.play().catch(e => {});

        }

    }

};



window.muteAllPortfolioVideos = function() {

    let wasActive = window._vikingVideoAudioActive;

    document.querySelectorAll('.portfolio-case-video').forEach(v => {

        v.muted = true;

        const b = v.parentElement.querySelector('.mute-toggle');

        if (b) {

            b.querySelector('.icon-muted').classList.remove('hidden');

            b.querySelector('.icon-unmuted').classList.add('hidden');

        }

    });

    window._vikingVideoAudioActive = false;

    if (wasActive && window._vikingBgMusicWasPlaying && window._vikingBgMusic) {

        window._vikingBgMusic.play().catch(e => {});

    }

};



document.addEventListener("DOMContentLoaded", () => {

    try {

                const portfolio = document.getElementById("portfolio");



        const eyeOrigin = document.getElementById("portfolio-eye-origin");

        const cards = document.querySelectorAll(".portfolio-card");

        const cardsWrapper = document.getElementById("portfolio-cards-wrapper");

        const svgRays = document.getElementById("portfolio-rays-svg");

        const particlesContainer = document.getElementById("portfolio-particles");

        const sceneNav = document.getElementById("portfolio-scene-nav");

        

        // Wrap editorial text letters for wave animation

        const editorialText = document.getElementById('portfolio-editorial-text');

        if (editorialText) {

            const wrapLetters = (node) => {

                if (node.nodeType === 3) {

                    const text = node.nodeValue;

                    const frag = document.createDocumentFragment();

                    for (let i = 0; i < text.length; i++) {

                        if (text[i].trim() === "") {

                            frag.appendChild(document.createTextNode(text[i]));

                        } else {

                            const span = document.createElement('span');

                            span.className = 'char';

                            span.textContent = text[i];

                            frag.appendChild(span);

                        }

                    }

                    node.parentNode.replaceChild(frag, node);

                } else if (node.nodeType === 1) {

                    Array.from(node.childNodes).forEach(wrapLetters);

                }

            };

            Array.from(editorialText.childNodes).forEach(wrapLetters);

            

            // Assign stagger delays

            const chars = editorialText.querySelectorAll('.char');

            chars.forEach((c, idx) => {

                c.style.animationDelay = `${idx * 0.08}s`; // 80ms stagger per letter (slower)

            });

        }



        const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

        const mapRange = (v, a, b, c, d) => c + (d - c) * clamp((v - a) / (b - a), 0, 1);

        const smooth = (v) => {

            const x = clamp(v, 0, 1);

            return x * x * (3 - 2 * x);

        };

        const rootStyle = document.documentElement.style;





        const portfolioDetails = [

            {

                type: "ugc",

                category: "UGC & Video Content",

                title: "Videos UGC para marcas",

                image: "assets/video1_frame_0_from_capcut.png",

                desc: "Producción de contenido en video para redes, demostraciones de producto, piezas orgánicas y formatos UGC con criterio de marketing.",

                points: ["Guiones, hooks y estructura del mensaje.", "Grabación y edición de piezas para redes.", "Adaptación a Reels, Shorts, TikTok y anuncios."],

                ctaText: "Ver portfolio UGC completo",

                ctaLink: "ugc-portfolio.html"

            },

            {

                type: "case",

                category: "CONTENT OPERATIONS",

                title: "Gestión de contenidos y redes",

                image: "assets/holographic_data_globe_1781971334406.png", // Will be hidden by slider

                desc: "Gestión multiplataforma, criterio editorial y soporte creativo",

                points: ["Septiembre de 2025 a marzo/abril de 2026.", "Trabajo como proveedor para Alan Daitch."],

                ctaText: "Consultar gestión de contenidos",

                ctaLink: "#contacto"

            },

            {

                type: "service",

                category: "Contenido con IA",

                title: "Producción asistida con IA",

                image: "assets/glowing_3d_portal_1781971313014.png",

                desc: "Uso de herramientas de IA para acelerar ideas, guiones, referencias visuales, copies y producción de contenido sin perder criterio humano.",

                points: ["Generación de ideas, guiones y bajadas.", "Prompts para imágenes, videos y piezas sociales.", "Variantes de contenido para múltiples plataformas."],

                ctaText: "Consultar por este servicio"

            },

            {

                type: "service",

                category: "Video & Edición",

                title: "Edición para redes y YouTube",

                image: "assets/video_frame_last.png",

                desc: "Edición de videos cortos y largos con foco en ritmo, retención, claridad del mensaje y adaptación a plataformas.",

                points: ["Reels, TikToks y Shorts.", "Edición de videos para YouTube.", "Subtítulos, ritmo visual y optimización de piezas."],

                ctaText: "Consultar por este servicio"

            },

            {

                type: "case",

                category: "Marketing Digital",

                title: "Campañas institucionales y educativas",

                image: "assets/tech_laptop_ui_1781971293842.png", // Will be hidden by slider

                desc: "Coordinación, seguimiento, producción multiformato y criterio creativo dentro de agencia para campañas del ámbito educativo.",

                points: ["Piezas gráficas y vía pública.", "Contenido digital y social media.", "Trabajo conjunto con equipo de diseño."],

                ctaText: "Consultar por este servicio",

                ctaLink: "#contacto"

            },

            {

                type: "case",

                category: "Caso Propio",

                title: "VikingIALatam",

                image: "assets/hero-final-frame-fixed.jpg",

                desc: "Este sitio funciona como caso insignia de VikingIALatam: una experiencia web interactiva integrando AI agents, desarrollo frontend fluido y un administrador UGC conectado con bases de datos en tiempo real.",

                points: ["Desarrollo frontend dinámico.", "Integración con API backend en Python.", "Visuales interactivas y 3D en WebGL."],

                ctaText: "Consultar por desarrollo web",

                ctaLink: "#contacto"

            }

        ];



        



        const isMobile = window.innerWidth < 1025 || (window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 1025);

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

        

        // --- PARTÍCULAS DORADAS FLOTANTES (DESACTIVADAS POR PERFORMANCE) ---

        // if (particlesContainer) { ... 60 gold particles disabled ... }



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

                const portScrollArea = 3.0 * wHeight;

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



        // [DEV HACK] Eliminado setInterval de 500ms para updateVectors por performance



        function applyTransTimeline(p) {

            if (!transLoaded || !transVideoElement) return;

            if (transVideoElement.readyState < 1) return;

            

            let targetTime = p * transVideoDuration;

            targetTime = Math.max(0, Math.min(transVideoDuration - 0.05, targetTime));

            

            transCurrentScroll += (p - transCurrentScroll) * 0.18;

            let smoothedTargetTime = transCurrentScroll * transVideoDuration;

            smoothedTargetTime = Math.max(0, Math.min(transVideoDuration - 0.05, smoothedTargetTime));

            

            const seekTime = Math.round(smoothedTargetTime * 24) / 24;

            

            if (seekTime !== lastTransSeekTime) {

                try {

                    transVideoElement.currentTime = seekTime;

                    lastTransSeekTime = seekTime;

                } catch (error) {

                    // Silently ignore scrub failure if not ready

                }

            }

        }





        let serviceEditTimeline = null;
        let serviceTimelineCandidates = [];
        let serviceTimelineGeometry = [];
        let serviceTimelineGeometryKey = "";
        let serviceDualTimelineLayer = null;
        let serviceDualTimelineLanes = [];
        let serviceDualTimelineCandidates = [];

        function ensureServiceDualTimeline() {
            if (!portfolio || serviceDualTimelineLayer || !cards.length) return;

            serviceDualTimelineLayer = document.createElement("div");
            serviceDualTimelineLayer.id = "service-dual-timeline-layer";
            serviceDualTimelineLayer.className = "service-dual-timeline-layer";
            serviceDualTimelineLayer.setAttribute("aria-hidden", "true");

            const sources = Array.from(cards).map((card) => {
                const image = card.querySelector(".card-thumb-img, .card-ugc-posters img, img");
                return image ? (image.currentSrc || image.src) : "";
            });

            const lanePlans = [
                { name: "top", clips: [
                    { source: 4 }, { source: 0, target: 0 }, { source: 5 },
                    { source: 3 }, { source: 1, target: 1 }, { source: 4 },
                    { source: 2, target: 2 }, { source: 5 }, { source: 0 }
                ] },
                { name: "bottom", clips: [
                    { source: 1 }, { source: 3, target: 3 }, { source: 0 },
                    { source: 2 }, { source: 4, target: 4 }, { source: 1 },
                    { source: 5, target: 5 }, { source: 2 }, { source: 3 }
                ] }
            ];

            lanePlans.forEach((laneData) => {
                const lane = document.createElement("div");
                lane.className = `service-dual-timeline service-dual-timeline--${laneData.name}`;
                lane.innerHTML = [
                    '<div class="service-dual-timeline__viewport">',
                    '  <div class="service-dual-timeline__surface">',
                    '    <div class="service-dual-timeline__ruler"></div>',
                    '    <div class="service-dual-timeline__clips"></div>',
                    '    <div class="service-dual-timeline__aux service-dual-timeline__aux--motion"></div>',
                    '    <div class="service-dual-timeline__aux service-dual-timeline__aux--captions"></div>',
                    '    <div class="service-dual-timeline__aux service-dual-timeline__aux--audio"></div>',
                    '  </div>',
                    '  <div class="service-dual-timeline__playhead"><span></span></div>',
                    '</div>'
                ].join("");

                const ruler = lane.querySelector(".service-dual-timeline__ruler");
                const clips = lane.querySelector(".service-dual-timeline__clips");
                const motion = lane.querySelector(".service-dual-timeline__aux--motion");
                const captions = lane.querySelector(".service-dual-timeline__aux--captions");
                const audio = lane.querySelector(".service-dual-timeline__aux--audio");

                for (let tick = 0; tick < 34; tick += 1) {
                    const mark = document.createElement("i");
                    if (tick % 4 === 0) mark.className = "is-major";
                    ruler.appendChild(mark);
                }

                laneData.clips.forEach((clipData, sequenceIndex) => {
                    const sourceIndex = clipData.source % sources.length;
                    const isTarget = Number.isInteger(clipData.target);
                    const clip = document.createElement("div");
                    clip.className = `service-dual-timeline__clip service-dual-timeline__clip--variant-${sequenceIndex % 4}`;
                    if (isTarget) clip.dataset.serviceIndex = String(clipData.target);
                    clip.style.backgroundImage = `url("${sources[sourceIndex]}")`;
                    clip.style.backgroundPosition = sequenceIndex % 3 === 0 ? "35% center" : (sequenceIndex % 3 === 1 ? "center" : "68% center");
                    clip.innerHTML = `<span>V${String(sequenceIndex + 1).padStart(2, "0")}</span><b>${isTarget ? "SELECT" : "B-ROLL"}</b>`;
                    clips.appendChild(clip);
                    if (isTarget) serviceDualTimelineCandidates.push(clip);

                    const motionBlock = document.createElement("i");
                    if (isTarget) motionBlock.dataset.serviceIndex = String(clipData.target);
                    motionBlock.style.setProperty("--segment-width", sequenceIndex % 2 ? "186px" : "146px");
                    motionBlock.innerHTML = `<span>${sequenceIndex % 2 ? "Transform" : "Adjustment"}</span>`;
                    motion.appendChild(motionBlock);

                    const captionBlock = document.createElement("i");
                    if (isTarget) captionBlock.dataset.serviceIndex = String(clipData.target);
                    captionBlock.style.setProperty("--segment-width", sequenceIndex % 3 === 0 ? "116px" : "154px");
                    captionBlock.innerHTML = `<span>${sequenceIndex % 2 ? "Texto / CTA" : "Subtitulo"}</span>`;
                    captions.appendChild(captionBlock);

                    const audioBlock = document.createElement("i");
                    if (isTarget) audioBlock.dataset.serviceIndex = String(clipData.target);
                    audioBlock.style.setProperty("--segment-width", sequenceIndex % 3 ? "160px" : "208px");
                    audio.appendChild(audioBlock);
                });

                serviceDualTimelineLayer.appendChild(lane);
                serviceDualTimelineLanes.push(lane);
            });

            // Keep the timelines inside the portfolio scene: below the cards, above
            // the dark scene layers. CSS masks their left edge behind the Viking.
            portfolio.insertBefore(serviceDualTimelineLayer, portfolio.firstChild);
        }

        function clearServiceDualTimeline() {
            if (cardsWrapper) cardsWrapper.classList.remove("is-dual-timeline-sequencing");
            if (serviceDualTimelineLayer) {
                serviceDualTimelineLayer.style.setProperty("--dual-timeline-opacity", "0");
                serviceDualTimelineLayer.classList.remove("is-holding");
            }
            serviceDualTimelineCandidates.forEach((clip) => clip.classList.remove("is-selected"));
            if (serviceDualTimelineLayer) {
                serviceDualTimelineLayer.querySelectorAll("[data-service-index]").forEach((segment) => {
                    segment.style.removeProperty("--segment-opacity");
                });
            }
            cards.forEach((card) => {
                [
                    "--sequence-y", "--sequence-z", "--sequence-scale",
                    "--sequence-opacity", "--sequence-blur"
                ].forEach((property) => card.style.removeProperty(property));
                card.classList.remove("is-sequence-selected");
            });
        }

        function applyServiceDualTimeline(p) {
            if (!cardsWrapper || !cards.length || isMobile) return false;

            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (reduceMotion) {
                clearServiceDualTimeline();
                return false;
            }

            ensureServiceDualTimeline();
            if (!serviceDualTimelineLayer) return false;

            const smoothStep = (value) => value * value * (3 - (2 * value));
            const selectionMoments = [0.39, 0.47, 0.55, 0.42, 0.50, 0.58];
            const sequenceStarts = selectionMoments.map((moment) => moment + 0.026);
            // Logo first, then eye/ray ignition, then the timelines enter the same card lanes.
            const timelineIn = smoothStep(clamp((p - 0.235) / 0.04, 0, 1));
            const timelineOut = smoothStep(clamp((p - 0.61) / 0.11, 0, 1));
            const timelineOpacity = 0.54 * timelineIn * (1 - timelineOut);
            const travelKeyframes = [
                [0.235, 0.00], [0.370, 0.20], [0.405, 0.20],
                [0.412, 0.28], [0.435, 0.28], [0.462, 0.40],
                [0.485, 0.40], [0.492, 0.52], [0.515, 0.52],
                [0.542, 0.65], [0.565, 0.65], [0.572, 0.78],
                [0.600, 0.78], [0.685, 1.00]
            ];
            const timelineTravelAt = (progress) => {
                if (progress <= travelKeyframes[0][0]) return 0;
                for (let i = 1; i < travelKeyframes.length; i += 1) {
                    const previous = travelKeyframes[i - 1];
                    const current = travelKeyframes[i];
                    if (progress <= current[0]) {
                        const range = current[0] - previous[0];
                        const local = range > 0 ? clamp((progress - previous[0]) / range, 0, 1) : 1;
                        const easedLocal = smoothStep(local);
                        return previous[1] + ((current[1] - previous[1]) * easedLocal);
                    }
                }
                return 1;
            };
            const travel = timelineTravelAt(p);
            const isHolding = selectionMoments.some((moment) => Math.abs(p - moment) <= 0.016);

            serviceDualTimelineLayer.style.setProperty("--dual-timeline-opacity", timelineOpacity.toFixed(3));
            serviceDualTimelineLayer.classList.toggle("is-holding", isHolding);
            if (serviceDualTimelineLanes[0]) {
                serviceDualTimelineLanes[0].style.setProperty("--lane-shift", (170 - (travel * 610)).toFixed(2) + "px");
            }
            if (serviceDualTimelineLanes[1]) {
                serviceDualTimelineLanes[1].style.setProperty("--lane-shift", (-470 + (travel * 610)).toFixed(2) + "px");
            }

            serviceDualTimelineCandidates.forEach((clip) => {
                const index = Number(clip.dataset.serviceIndex);
                const local = (p - selectionMoments[index]) / 0.07;
                clip.classList.toggle("is-selected", local >= -0.34 && local <= 0.52);
            });

            // Each part of the timeline disappears immediately after delivering its card.
            serviceDualTimelineLayer.querySelectorAll("[data-service-index]").forEach((segment) => {
                const index = Number(segment.dataset.serviceIndex);
                const local = (p - sequenceStarts[index]) / 0.105;
                const segmentFade = smoothStep(clamp((local - 0.10) / 0.78, 0, 1));
                segment.style.setProperty("--segment-opacity", (1 - segmentFade).toFixed(3));
            });

            cardsWrapper.classList.add("is-dual-timeline-sequencing");
            cardsWrapper.style.opacity = "1";
            cardsWrapper.style.pointerEvents = "none";

            cards.forEach((card, index) => {
                const rawLocal = (p - sequenceStarts[index]) / 0.105;
                const local = clamp(rawLocal, 0, 1);
                const eased = 1 - Math.pow(1 - local, 3);
                const pulse = Math.sin(Math.PI * local);
                const opacity = rawLocal <= 0 ? 0 : 0.08 + (0.92 * smoothStep(clamp(local / 0.42, 0, 1)));

                card.style.setProperty("--sequence-y", "0px");
                card.style.setProperty("--sequence-z", (((1 - eased) * -8) + (pulse * 172)).toFixed(2) + "px");
                card.style.setProperty("--sequence-scale", (0.78 + (eased * 0.22) + (pulse * 0.055)).toFixed(4));
                card.style.setProperty("--sequence-opacity", opacity.toFixed(3));
                card.style.setProperty("--sequence-blur", ((1 - eased) * 1.1).toFixed(2) + "px");
                card.classList.toggle("is-sequence-selected", local > 0.08 && local < 0.72);
            });

            if (p >= 0.73) {
                clearServiceDualTimeline();
                cardsWrapper.style.opacity = "1";
                return false;
            }

            return true;
        }

        function ensureServiceEditTimeline() {
            if (!cardsWrapper || serviceEditTimeline) return;

            serviceEditTimeline = document.createElement("div");
            serviceEditTimeline.id = "service-edit-timeline";
            serviceEditTimeline.className = "service-edit-timeline";
            serviceEditTimeline.setAttribute("aria-hidden", "true");
            serviceEditTimeline.innerHTML = [
                '<div class="service-edit-timeline__viewport">',
                '  <div class="service-edit-timeline__surface">',
                '    <div class="service-edit-timeline__ruler"></div>',
                '    <div class="service-edit-timeline__track service-edit-timeline__track--video"></div>',
                '    <div class="service-edit-timeline__track service-edit-timeline__track--motion"></div>',
                '    <div class="service-edit-timeline__track service-edit-timeline__track--audio"></div>',
                '    <div class="service-edit-timeline__track service-edit-timeline__track--data"></div>',
                '  </div>',
                '  <div class="service-edit-timeline__playhead"><span></span></div>',
                '</div>'
            ].join("");

            const sources = Array.from(cards).map((card) => {
                const image = card.querySelector(".card-thumb-img, .card-ugc-posters img, img");
                return image ? (image.currentSrc || image.src) : "";
            });
            const videoTrack = serviceEditTimeline.querySelector(".service-edit-timeline__track--video");
            const motionTrack = serviceEditTimeline.querySelector(".service-edit-timeline__track--motion");
            const audioTrack = serviceEditTimeline.querySelector(".service-edit-timeline__track--audio");
            const dataTrack = serviceEditTimeline.querySelector(".service-edit-timeline__track--data");
            const ruler = serviceEditTimeline.querySelector(".service-edit-timeline__ruler");

            for (let tick = 0; tick < 52; tick += 1) {
                const mark = document.createElement("i");
                if (tick % 4 === 0) mark.className = "is-major";
                ruler.appendChild(mark);
            }

            for (let index = 0; index < cards.length; index += 1) {
                const spacer = document.createElement("div");
                spacer.className = "service-edit-timeline__clip service-edit-timeline__clip--spacer";
                spacer.style.backgroundImage = `url("${sources[(index + cards.length - 1) % cards.length]}")`;
                videoTrack.appendChild(spacer);

                const candidate = document.createElement("div");
                candidate.className = "service-edit-timeline__clip service-edit-timeline__clip--candidate";
                candidate.dataset.serviceIndex = String(index);
                candidate.style.backgroundImage = `url("${sources[index]}")`;
                candidate.innerHTML = `<span>${String(index + 1).padStart(2, "0")}</span>`;
                videoTrack.appendChild(candidate);
                serviceTimelineCandidates.push(candidate);

                const motionClip = document.createElement("i");
                motionClip.style.setProperty("--clip-span", index % 2 === 0 ? "190px" : "245px");
                motionTrack.appendChild(motionClip);

                const audioClip = document.createElement("i");
                audioClip.style.setProperty("--clip-span", index % 3 === 0 ? "260px" : "210px");
                audioTrack.appendChild(audioClip);

                const dataClip = document.createElement("i");
                dataClip.style.setProperty("--clip-span", index % 2 === 0 ? "230px" : "175px");
                dataTrack.appendChild(dataClip);
            }

            const tail = document.createElement("div");
            tail.className = "service-edit-timeline__clip service-edit-timeline__clip--spacer";
            tail.style.backgroundImage = `url("${sources[0]}")`;
            videoTrack.appendChild(tail);

            cardsWrapper.appendChild(serviceEditTimeline);
        }

        function refreshServiceTimelineGeometry() {
            if (!cardsWrapper || !cards.length) return [];

            const key = cardsWrapper.clientWidth + "x" + cardsWrapper.clientHeight;
            if (serviceTimelineGeometryKey === key && serviceTimelineGeometry.length === cards.length) {
                return serviceTimelineGeometry;
            }

            serviceTimelineGeometryKey = key;
            serviceTimelineGeometry = Array.from(cards).map((card) => {
                const styles = window.getComputedStyle(card);
                return {
                    centerX: card.offsetLeft + (card.offsetWidth / 2),
                    centerY: card.offsetTop + (card.offsetHeight / 2),
                    finalX: parseFloat(styles.getPropertyValue("--card-shift-x")) || 0,
                    finalY: parseFloat(styles.getPropertyValue("--card-shift-y")) || 0,
                    finalScale: parseFloat(styles.getPropertyValue("--card-scale")) || 1
                };
            });
            return serviceTimelineGeometry;
        }

        function setServiceFloorCard(card, state) {
            card.style.setProperty("--floor-card-x", state.x.toFixed(2) + "px");
            card.style.setProperty("--floor-card-y", state.y.toFixed(2) + "px");
            card.style.setProperty("--floor-card-z", state.z.toFixed(2) + "px");
            card.style.setProperty("--floor-card-scale", state.scale.toFixed(4));
            card.style.setProperty("--floor-card-rotate-x", state.rotateX.toFixed(2) + "deg");
            card.style.setProperty("--floor-card-rotate-y", state.rotateY.toFixed(2) + "deg");
            card.style.setProperty("--floor-card-rotate-z", state.rotateZ.toFixed(2) + "deg");
            card.style.setProperty("--floor-card-blur", state.blur.toFixed(2) + "px");
            card.style.setProperty("--floor-card-opacity", state.opacity.toFixed(3));
            card.style.setProperty("--floor-card-layer", String(state.layer));
            card.classList.toggle("is-timeline-selected", Boolean(state.selected));
        }

        function clearServiceTimelineStyles() {
            if (!cardsWrapper) return;

            cardsWrapper.classList.remove("is-timeline-sequencing");
            ["--service-timeline-opacity", "--service-timeline-shift-x", "--service-timeline-playhead"]
                .forEach((property) => cardsWrapper.style.removeProperty(property));

            serviceTimelineCandidates.forEach((clip) => {
                clip.classList.remove("is-timeline-candidate");
            });

            cards.forEach((card) => {
                card.classList.remove("is-timeline-selected");
                [
                    "--floor-card-x", "--floor-card-y", "--floor-card-z", "--floor-card-scale",
                    "--floor-card-rotate-x", "--floor-card-rotate-y", "--floor-card-rotate-z",
                    "--floor-card-blur", "--floor-card-opacity", "--floor-card-layer"
                ].forEach((property) => card.style.removeProperty(property));
            });
        }

        function applyServiceTimelineSequence(p) {
            if (!cardsWrapper || !cards.length) return;

            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const sequenceStart = 0.14;
            const sequenceEnd = 0.88;

            if (reduceMotion || p >= sequenceEnd) {
                clearServiceTimelineStyles();
                cardsWrapper.style.opacity = "1";
                cardsWrapper.style.pointerEvents = p >= sequenceEnd ? "auto" : "none";
                return;
            }

            ensureServiceEditTimeline();
            const geometry = refreshServiceTimelineGeometry();
            if (!geometry.length) return;

            cardsWrapper.classList.add("is-timeline-sequencing");
            cardsWrapper.style.pointerEvents = "none";

            if (p < sequenceStart) {
                cardsWrapper.style.opacity = "0";
                cardsWrapper.style.setProperty("--service-timeline-opacity", "0");
                cards.forEach((card) => setServiceFloorCard(card, {
                    x: 0, y: 120, z: -280, scale: 0.26,
                    rotateX: 62, rotateY: -8, rotateZ: 0,
                    blur: 3, opacity: 0, layer: 5, selected: false
                }));
                return;
            }

            const sequenceProgress = clamp((p - sequenceStart) / (sequenceEnd - sequenceStart), 0, 1);
            const wrapperWidth = cardsWrapper.clientWidth;
            const wrapperHeight = cardsWrapper.clientHeight;
            const smoothStep = (value) => value * value * (3 - (2 * value));
            const timeline = Math.min((sequenceProgress * cards.length), cards.length - 0.001);
            const activeIndex = Math.min(cards.length - 1, Math.floor(timeline));
            const activePhase = timeline - activeIndex;
            const timelineFadeOut = smoothStep(clamp((sequenceProgress - 0.82) / 0.18, 0, 1));
            const approach = smoothStep(clamp(activePhase / 0.28, 0, 1));
            const departure = smoothStep(clamp((activePhase - 0.76) / 0.24, 0, 1));
            const timelinePosition = activeIndex - 0.34 + (approach * 0.34) + (departure * 0.66);
            const clipSpacing = 384;
            const firstCandidateCenter = 392;
            const playheadX = Math.max(360, cardsWrapper.clientWidth * 0.49);
            const timelineShiftX = playheadX - (firstCandidateCenter + (timelinePosition * clipSpacing));
            const selectedPulse = smoothStep(clamp((activePhase - 0.24) / 0.12, 0, 1))
                * (1 - smoothStep(clamp((activePhase - 0.68) / 0.16, 0, 1)));

            cardsWrapper.style.opacity = "1";
            cardsWrapper.style.setProperty("--service-timeline-opacity", (0.88 * (1 - timelineFadeOut)).toFixed(3));
            cardsWrapper.style.setProperty("--service-timeline-shift-x", timelineShiftX.toFixed(2) + "px");
            cardsWrapper.style.setProperty("--service-timeline-playhead", selectedPulse.toFixed(3));

            serviceTimelineCandidates.forEach((clip) => {
                clip.classList.remove("is-timeline-candidate");
            });

            const candidateClip = serviceTimelineCandidates[activeIndex];
            if (candidateClip && activePhase > 0.20 && activePhase < 0.72) {
                candidateClip.classList.add("is-timeline-candidate");
            }

            cards.forEach((card, index) => {
                const item = geometry[index];

                if (index < activeIndex) {
                    setServiceFloorCard(card, {
                        x: item.finalX, y: item.finalY, z: 0, scale: item.finalScale,
                        rotateX: 0, rotateY: 0, rotateZ: 0,
                        blur: 0, opacity: 1, layer: 35 + index, selected: false
                    });
                    return;
                }

                if (index > activeIndex) {
                    setServiceFloorCard(card, {
                        x: 0, y: 120, z: -280, scale: 0.26,
                        rotateX: 67, rotateY: 0, rotateZ: -2,
                        blur: 2.4, opacity: 0, layer: 4,
                        selected: false
                    });
                    return;
                }

                const lift = smoothStep(clamp((activePhase - 0.32) / 0.30, 0, 1));
                const settle = smoothStep(clamp((activePhase - 0.64) / 0.36, 0, 1));
                const floorX = wrapperWidth * 0.49;
                const floorY = wrapperHeight * 0.59;
                const focusX = wrapperWidth * 0.51;
                const focusY = wrapperHeight * 0.34;
                const stagedX = floorX + ((focusX - floorX) * lift);
                const stagedY = floorY + (((focusY - 54) - floorY) * lift);
                const finalCenterX = item.centerX + item.finalX;
                const finalCenterY = item.centerY + item.finalY;
                const currentX = stagedX + ((finalCenterX - stagedX) * settle);
                const currentY = stagedY + ((finalCenterY - stagedY) * settle);
                const liftedZ = -235 + (lift * 560);
                const liftedScale = 0.29 + (lift * 0.83);

                setServiceFloorCard(card, {
                    x: currentX - item.centerX,
                    y: currentY - item.centerY,
                    z: liftedZ + ((0 - liftedZ) * settle),
                    scale: liftedScale + ((item.finalScale - liftedScale) * settle),
                    rotateX: (61 * (1 - lift)) * (1 - settle),
                    rotateY: 0,
                    rotateZ: (-1 * (1 - lift)) * (1 - settle),
                    blur: 0.8 * (1 - lift),
                    opacity: 0.60 + (lift * 0.40),
                    layer: 80,
                    selected: activePhase > 0.24 && activePhase < 0.76
                });
            });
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



            // Fade out the hero UI (VikingIALatam text)

            const uiOp = mapRange(p, 0.0, 0.20, 1, 0);

            document.documentElement.style.setProperty("--port-ui-opacity", uiOp);



            const eyeOp = mapRange(p, 0.20, 0.28, 0, 1);

            const eyeScale = mapRange(p, 0.20, 0.28, 0, 1.5);

            const vikingGlow = mapRange(p, 0.20, 0.28, 0, 1);

            portfolio.style.setProperty("--eye-opacity", eyeOp);

            portfolio.style.setProperty("--eye-scale", eyeScale);

            portfolio.style.setProperty("--viking-glow", vikingGlow);



            // 1. El rayo de luz se revela progresivamente de izquierda a derecha

            // Expandimos la máscara del SVG: al inicio solo muestra hasta el ojo, al final muestra toda la pantalla

            const rayReveal = mapRange(p, 0.20, 0.46, 0, 100);

            // La máscara se abre desde el ojo hacia la derecha

            const maskEnd = 24 + (76 * rayReveal / 100); // 24% (ojo) -> 100% (pantalla completa)

            if (svgRays) {

                const maskVal = `linear-gradient(to right, transparent 0%, transparent 22%, black 25%, black ${maskEnd}%, transparent ${maskEnd + 2}%)`;

                svgRays.style.webkitMaskImage = maskVal;

                svgRays.style.maskImage = maskVal;

            }

            

            // 2. Two editing timelines assemble both rows while preserving final geometry.
            const dualTimelineActive = applyServiceDualTimeline(p);
            const cardsOp = mapRange(p, 0.12, 0.40, 0, 1);
            const cardsY = dualTimelineActive ? 0 : mapRange(p, 0.12, 0.40, 100, 0);

            if (cardsWrapper) {
                if (!dualTimelineActive) cardsWrapper.style.opacity = clamp(cardsOp, 0, 1);

                // Preserve the approved depth and final card geometry.
                const horizontalOffset = isMobile ? "" : " translateX(clamp(88px, 6vw, 112px))";
                const tilt = isMobile ? " rotateY(-2deg) rotateX(2deg)" : " rotateY(-22deg)";
                const scale = isMobile ? " scale(0.92)" : " scale(0.96)";

                cardsWrapper.style.transform = "translateY(" + cardsY + "px)" + horizontalOffset + tilt + scale;
                cardsWrapper.style.pointerEvents = !dualTimelineActive && cardsOp > 0.5 ? "auto" : "none";
                clearServiceTimelineStyles();
            }



            if (p >= 0.74) {

                if (!portfolio.classList.contains("portfolio-interactive")) {

                    portfolio.classList.add("portfolio-interactive");

                }

            } else {

                if (portfolio.classList.contains("portfolio-interactive")) portfolio.classList.remove("portfolio-interactive");

            }

        }



        // --- BOTÓN VER PORTFOLIO (Auto-Scroll Cinemático) ---

        // (Lógica eliminada, ahora index.html maneja todos los anclajes de forma unificada)





        function globalMotor() {

            if (isMobile) return; // Desktop motor ignores mobile



            if (wrapper) {

                transCurrentScroll += (transTargetScroll - transCurrentScroll) * 0.08;

                applyTransTimeline(transCurrentScroll);

                

                if (isPortNearViewport || portCurrentProgress > 0.001) {

                    portCurrentProgress += (portTargetProgress - portCurrentProgress) * 0.15;

                    applyPortTimeline(portCurrentProgress);

                }

            }



            requestAnimationFrame(() => globalMotor());

        }



        setTimeout(() => {

            updateVectors();

            window.dispatchEvent(new Event("scroll"));

        }, 150);



        // --- PARTÍCULAS PORTFOLIO (DESACTIVADAS POR PERFORMANCE) ---

        // if (particlesContainer) { ... 40 portfolio particles disabled ... }



        // --- LOGICA DE HOVER SOBRE EL OJO CERRADO (Distancia real a las pupilas) ---

        const closedEyesImg = document.getElementById("viking-closed-eyes");

        const logoReveal = document.getElementById("portfolio-logo-reveal");



        // Base coordinates for eyes

        let baseL = { x: 0.2316, y: 0.3081 };

        let baseR = { x: 0.2867, y: 0.3179 };



        function syncPortfolioEyePositions() {

            // Percentages of the eyes in the 1920x1080 frame of assets/viking_eyes_open.jpg

            // Left eye (on screen): X = 12.27%, Y = 41.43%

            // Right eye (on screen): X = 25.78%, Y = 39.26%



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



            // Cache pixel coordinates globally for the mousemove event to avoid getComputedStyle

            window.cachedHoverCoords = { lx: screenLx, ly: screenLy, rx: screenRx, ry: screenRy };



            document.documentElement.style.setProperty('--portfolio-hover-eye-lx', `${(screenLx / window.innerWidth) * 100}%`);

            document.documentElement.style.setProperty('--portfolio-hover-eye-ly', `${(screenLy / window.innerHeight) * 100}%`);

            document.documentElement.style.setProperty('--portfolio-hover-eye-rx', `${(screenRx / window.innerWidth) * 100}%`);

            document.documentElement.style.setProperty('--portfolio-hover-eye-ry', `${(screenRy / window.innerHeight) * 100}%`);

        }



        function initDebugHotspots() {

            if (!window.location.search.includes('debugHotspots=1')) return;

            

            const debugContainer = document.createElement('div');

            debugContainer.id = 'debug-hotspots-container';

            debugContainer.style.position = 'fixed';

            debugContainer.style.inset = '0';

            debugContainer.style.pointerEvents = 'none';

            debugContainer.style.zIndex = '99999';

            document.body.appendChild(debugContainer);



            const lEye = document.createElement('div');

            const rEye = document.createElement('div');

            const nose = document.createElement('div');

            

            lEye.title = "Ojo Izquierdo (Drag)";

            rEye.title = "Ojo Derecho (Drag)";



            [lEye, rEye, nose].forEach(el => {

                el.style.position = 'absolute';

                el.style.width = '32px';

                el.style.height = '32px';

                el.style.borderRadius = '50%';

                el.style.backgroundColor = 'rgba(255, 0, 255, 0.4)';

                el.style.border = '2px solid magenta';

                el.style.transform = 'translate(-50%, -50%)';

                el.style.pointerEvents = 'auto';

                el.style.cursor = 'grab';

                debugContainer.appendChild(el);

            });

            nose.style.width = '25px';

            nose.style.height = '40px';

            nose.style.backgroundColor = 'rgba(0, 255, 255, 0.4)';

            nose.style.border = '2px solid cyan';

            nose.style.pointerEvents = 'none'; // Nose auto-updates

            

            const info = document.createElement('div');

            info.style.position = 'fixed';

            info.style.bottom = '20px';

            info.style.left = '20px';

            info.style.backgroundColor = 'rgba(0,0,0,0.8)';

            info.style.color = 'white';

            info.style.padding = '15px';

            info.style.fontFamily = 'monospace';

            info.style.fontSize = '14px';

            info.style.zIndex = '100000';

            info.style.pointerEvents = 'auto';

            info.style.borderRadius = '8px';

            info.style.border = '1px solid #333';

            

            const copyBtn = document.createElement('button');

            copyBtn.innerText = "Copiar Valores";

            copyBtn.style.marginTop = '10px';

            copyBtn.style.padding = '5px 10px';

            copyBtn.style.cursor = 'pointer';

            copyBtn.style.backgroundColor = '#4CAF50';

            copyBtn.style.color = 'white';

            copyBtn.style.border = 'none';

            copyBtn.style.borderRadius = '4px';



            info.innerHTML = `

                <div style="margin-bottom:10px;color:magenta;font-weight:bold;">Debug Hotspots (Arrastra los círculos)</div>

                <div id="debug-hotspots-text"></div>

            `;

            info.appendChild(copyBtn);

            document.body.appendChild(info);



            const textContainer = info.querySelector('#debug-hotspots-text');



            function updateFromPixels() {

                const scale = Math.max(window.innerWidth / 1920, window.innerHeight / 1080);

                const vWidth = 1920 * scale;

                const vHeight = 1080 * scale;

                const offsetX = -(vWidth - window.innerWidth) / 2;

                const excessHeight = Math.max(0, vHeight - window.innerHeight);

                const offsetY = -(excessHeight * 0.10);



                const pxLx = parseFloat(lEye.style.left) || 0;

                const pxLy = parseFloat(lEye.style.top) || 0;

                const pxRx = parseFloat(rEye.style.left) || 0;

                const pxRy = parseFloat(rEye.style.top) || 0;



                baseL.x = (pxLx - offsetX) / vWidth;

                baseL.y = (pxLy - offsetY) / vHeight;

                baseR.x = (pxRx - offsetX) / vWidth;

                baseR.y = (pxRy - offsetY) / vHeight;



                syncPortfolioEyePositions(); 

                updateDisplay();

            }



            function updateDisplay() {

                const str = `baseL = { x: ${baseL.x.toFixed(4)}, y: ${baseL.y.toFixed(4)} };<br>baseR = { x: ${baseR.x.toFixed(4)}, y: ${baseR.y.toFixed(4)} };`;

                textContainer.innerHTML = str;

                

                const rootStyles = getComputedStyle(document.documentElement);

                const parsePct = (val) => parseFloat(val) / 100;

                const lx = window.innerWidth * parsePct(rootStyles.getPropertyValue('--portfolio-hover-eye-lx'));

                const ly = window.innerHeight * parsePct(rootStyles.getPropertyValue('--portfolio-hover-eye-ly'));

                const rx = window.innerWidth * parsePct(rootStyles.getPropertyValue('--portfolio-hover-eye-rx'));

                const ry = window.innerHeight * parsePct(rootStyles.getPropertyValue('--portfolio-hover-eye-ry'));



                lEye.style.left = lx + 'px';

                lEye.style.top = ly + 'px';

                rEye.style.left = rx + 'px';

                rEye.style.top = ry + 'px';



                const nx = (lx + rx) / 2;

                const ny = ly + (rx - lx) * 0.32;

                nose.style.left = nx + 'px';

                nose.style.top = ny + 'px';

            }



            copyBtn.onclick = () => {

                const str = `baseL = { x: ${baseL.x.toFixed(4)}, y: ${baseL.y.toFixed(4)} };\nbaseR = { x: ${baseR.x.toFixed(4)}, y: ${baseR.y.toFixed(4)} };`;

                navigator.clipboard.writeText(str).then(() => {

                    copyBtn.innerText = "¡Copiado!";

                    setTimeout(() => copyBtn.innerText = "Copiar Valores", 2000);

                });

            };



            let dragTarget = null;

            let startX, startY, initialLeft, initialTop;



            const onMove = (e) => {

                if (!dragTarget) return;

                const dx = e.clientX - startX;

                const dy = e.clientY - startY;

                dragTarget.style.left = (initialLeft + dx) + 'px';

                dragTarget.style.top = (initialTop + dy) + 'px';

                updateFromPixels();

            };



            const onUp = () => {

                if (dragTarget) {

                    dragTarget.style.cursor = 'grab';

                    dragTarget = null;

                    document.removeEventListener('mousemove', onMove);

                    document.removeEventListener('mouseup', onUp);

                }

            };



            [lEye, rEye].forEach(el => {

                el.addEventListener('mousedown', (e) => {

                    dragTarget = el;

                    startX = e.clientX;

                    startY = e.clientY;

                    initialLeft = parseFloat(el.style.left) || 0;

                    initialTop = parseFloat(el.style.top) || 0;

                    el.style.cursor = 'grabbing';

                    document.addEventListener('mousemove', onMove);

                    document.addEventListener('mouseup', onUp);

                });

            });



            setTimeout(updateDisplay, 100);

            window.addEventListener('resize', updateDisplay);

        }



        // Distance from point p (x,y) to segment v (lx,ly) - w (rx,ry)

        function distToSegment(x, y, lx, ly, rx, ry) {

            const l2 = Math.pow(lx - rx, 2) + Math.pow(ly - ry, 2);

            if (l2 === 0) return Math.hypot(x - lx, y - ly);

            let t = ((x - lx) * (rx - lx) + (y - ly) * (ry - ly)) / l2;

            t = Math.max(0, Math.min(1, t));

            return Math.hypot(x - (lx + t * (rx - lx)), y - (ly + t * (ry - ly)));

        }



        // --- MULTI-CANVAS VISUAL ENGINE (FLAME DESACTIVADO, MATRIX ELIMINADO) ---

        const vikingCanvas = document.getElementById("portfolio-viking-canvas");

        let vikingCtx = null;

        let flameAnimationId = null;

        let flameParticles = [];

        

        let canvasWidth = window.innerWidth;

        let canvasHeight = window.innerHeight;



        // Resize handler for both canvases

        function resizeCanvases() {

            canvasWidth = window.innerWidth;

            canvasHeight = window.innerHeight;

            

            if (vikingCanvas) {

                vikingCanvas.width = canvasWidth;

                vikingCanvas.height = canvasHeight;

            }

        }

        window.addEventListener("resize", resizeCanvases);



        // --- ZONA B: DETALLE DE EFECTO FLAMA (VIKING BODY) DESACTIVADO ---



        // --- ZONA A: DETALLE DE OVERLAY ESTRATÉGICO LIGERO (MATRIX ELIMINADO) ---



        if (vikingCanvas) vikingCtx = vikingCanvas.getContext("2d");

        resizeCanvases();







        if (closedEyesImg && logoReveal && svgRays && cardsWrapper) {

            // Inicialización de las posiciones de los ojos

            syncPortfolioEyePositions();

            initDebugHotspots();

            window.addEventListener("resize", syncPortfolioEyePositions);



            let latestPointer = null;

            let hoverRaf = null;



            window.addEventListener("pointermove", (e) => {

                latestPointer = { x: e.clientX, y: e.clientY };



                if (hoverRaf) return;



                hoverRaf = requestAnimationFrame(() => {

                    hoverRaf = null;

                    if (!latestPointer) return;

                    handlePortfolioHover(latestPointer.x, latestPointer.y);

                });

            }, { passive: true });



            function handlePortfolioHover(x, y) {

                // Gate: portfolio must be visible and interactive (set at timeline p >= 0.45)

                if (!portfolio.classList.contains("portfolio-interactive")) {

                    // Limpiar estados si salimos de la sección

                    if (document.body.classList.contains("eyes-closed-mode")) {

                        document.body.classList.remove("eyes-closed-mode");

                        const logoText = document.getElementById('portfolio-logo-text');

                        if (logoText) {

                            logoText.classList.remove('logo-scan-active');

                        }

                        const editorialText = document.getElementById('portfolio-editorial-text');

                        if (editorialText) editorialText.classList.remove('editorial-scan-active');

                    }

                    return;

                }



                

                if (isMobile) {

                    // Desactivar efectos interactivos de hover en móvil

                    if (document.body.classList.contains("eyes-closed-mode")) {

                        document.body.classList.remove("eyes-closed-mode");

                        const logoText = document.getElementById('portfolio-logo-text');

                        if (logoText) {

                            logoText.classList.remove('logo-scan-active');

                        }

                        const editorialText = document.getElementById('portfolio-editorial-text');

                        if (editorialText) editorialText.classList.remove('editorial-scan-active');

                    }

                    return;

                }



                // Fallback robusto para coordenadas

                let coords = window.cachedHoverCoords;

                if (!coords) {

                    syncPortfolioEyePositions();

                    coords = window.cachedHoverCoords;

                }

                

                if (!coords) {

                    // Fallback CSS vars

                    const lxPct = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--portfolio-hover-eye-lx'));

                    const lyPct = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--portfolio-hover-eye-ly'));

                    const rxPct = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--portfolio-hover-eye-rx'));

                    const ryPct = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--portfolio-hover-eye-ry'));

                    if (!isNaN(lxPct) && !isNaN(lyPct)) {

                        coords = {

                            lx: (lxPct / 100) * window.innerWidth,

                            ly: (lyPct / 100) * window.innerHeight,

                            rx: (rxPct / 100) * window.innerWidth,

                            ry: (ryPct / 100) * window.innerHeight

                        };

                    }

                }

                

                if (!coords) return;

                const { lx, ly, rx, ry } = coords;



                // 1) Distancia al segmento entre los ojos (Zona A - ojos)

                const distSegment = distToSegment(x, y, lx, ly, rx, ry);



                // 2) Coordenadas estimadas del puente de la nariz

                const nx = (lx + rx) / 2;

                const ny = ly + (rx - lx) * 0.32; // Puente de la nariz

                const distNose = Math.hypot(x - nx, y - ny);



                // Radios proporcionales expandidos para mayor facilidad de uso

                const eyeDist = Math.hypot(rx - lx, ry - ly);

                const eyeRadius = Math.max(58, Math.min(78, eyeDist * 0.65));

                const noseRadius = Math.max(44, Math.min(60, eyeDist * 0.50));



                const isOverEyesNose = (distSegment < eyeRadius) || (distNose < noseRadius);



                if (isOverEyesNose) {

                    // ZONA A: Ojos (Cerrar ojos + Mostrar overlay estratégico)

                    if (!document.body.classList.contains("eyes-closed-mode")) {

                        document.body.classList.add("eyes-closed-mode");

                        

                        const logoText = document.getElementById('portfolio-logo-text');

                        if (logoText) {

                            logoText.classList.add('logo-scan-active');

                        }

                        

                        const editorialText = document.getElementById('portfolio-editorial-text');

                        if (editorialText) {

                            editorialText.classList.remove('editorial-scan-active'); // restart trick

                            void editorialText.offsetWidth; // trigger reflow

                            editorialText.classList.add('editorial-scan-active');

                            setTimeout(() => {

                                if (editorialText) editorialText.classList.remove('editorial-scan-active');

                            }, 4500);

                        }

                        

                        svgRays.style.transition = "opacity 0.18s ease-out, mask-image 0.18s ease-out";

                        cardsWrapper.style.transition = "opacity 0.18s ease-out, transform 0.1s";

                    }

                } else {

                    // FUERA DE LA ZONA: Restaurar opacidades a la normalidad

                    if (document.body.classList.contains("eyes-closed-mode")) {

                        document.body.classList.remove("eyes-closed-mode");

                        const logoText = document.getElementById('portfolio-logo-text');

                        if (logoText) {

                            logoText.classList.remove('logo-scan-active');

                        }

                        const editorialText = document.getElementById('portfolio-editorial-text');

                        if (editorialText) editorialText.classList.remove('editorial-scan-active');

                        setTimeout(() => {

                            svgRays.style.transition = "";

                            cardsWrapper.style.transition = "";

                        }, 220);

                    }

                }

                }

            }



            // Limpieza al salir de la pantalla

            document.addEventListener("mouseleave", () => {

                if (document.body.classList.contains("eyes-closed-mode")) {

                    document.body.classList.remove("eyes-closed-mode");

                    const logoText = document.getElementById('portfolio-logo-text');

                    if (logoText) {

                        logoText.classList.remove('logo-scan-active');

                    }

                    const editorialText = document.getElementById('portfolio-editorial-text');

                    if (editorialText) editorialText.classList.remove('editorial-scan-active');

                }

            });

            

            // Iniciar el loop de animación global en desktop (mobile lo ignora internamente)

            requestAnimationFrame(() => globalMotor());

        }



        // --- MOBILE STATE VARIABLES ---

        let _eyeFlashPlayed = false;

        let _logoSweepPlayed = false;

        let _logoSweepComplete = false;

        let _flowArmed = false;

        let _lastSweepScrollY = 0;

        let _lastGestureScrollY = 0;



        let _gl = null;

        let _glCanvas = null;

        let _glProgram = null;

        let _glProgressLoc = null;

        let _glReady = false;

        let _glLastProgress = -1;

        let _glAnimFrame = null;



        function initMobileWebGL() {

            if (_glCanvas) return;

            const frame = document.getElementById('mobile-hero-frame');

            if (!frame) return;



            _glCanvas = document.createElement('canvas');

            _glCanvas.id = 'mobile-webgl-canvas';

            _glCanvas.style.position = 'absolute';

            _glCanvas.style.top = '0';

            _glCanvas.style.left = '0';

            _glCanvas.style.width = '100%';

            _glCanvas.style.height = '100%';

            _glCanvas.style.pointerEvents = 'none';

            _glCanvas.style.zIndex = '5';

            _glCanvas.style.opacity = '0';

            frame.appendChild(_glCanvas);



            const gl = _glCanvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });

            if (!gl) return;

            _gl = gl;



            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

            _glCanvas.width = frame.clientWidth * dpr;

            _glCanvas.height = frame.clientHeight * dpr;

            gl.viewport(0, 0, _glCanvas.width, _glCanvas.height);



            const vsSource = `

                attribute vec2 position;

                varying vec2 vUv;

                void main() {

                    vUv = position * 0.5 + 0.5;

                    vUv.y = 1.0 - vUv.y;

                    gl_Position = vec4(position, 0.0, 1.0);

                }

            `;

            const fsSource = `

                precision highp float;

                varying vec2 vUv;

                uniform sampler2D uTex;

                uniform float uProgress;

                

                float rand(vec2 n) { 

                    return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);

                }

                float noise(vec2 p){

                    vec2 ip = floor(p);

                    vec2 u = fract(p);

                    u = u*u*(3.0-2.0*u);

                    float res = mix(

                        mix(rand(ip),rand(ip+vec2(1.0,0.0)),u.x),

                        mix(rand(ip+vec2(0.0,1.0)),rand(ip+vec2(1.0,1.0)),u.x),u.y);

                    return res*res;

                }



                void main() {

                    vec4 color = texture2D(uTex, vUv);

                    if (color.a < 0.05) discard;

                    

                    float n = noise(vUv * 150.0);

                    float threshold = uProgress * 1.5; 

                    

                    if (n < threshold) {

                        discard;

                    } else if (n < threshold + 0.06) {

                        gl_FragColor = vec4(0.0, 0.9, 1.0, color.a);

                    } else {

                        gl_FragColor = color;

                    }

                }

            `;



            function createShader(type, source) {

                const s = gl.createShader(type);

                gl.shaderSource(s, source);

                gl.compileShader(s);

                return s;

            }

            const prog = gl.createProgram();

            gl.attachShader(prog, createShader(gl.VERTEX_SHADER, vsSource));

            gl.attachShader(prog, createShader(gl.FRAGMENT_SHADER, fsSource));

            gl.linkProgram(prog);

            gl.useProgram(prog);

            _glProgram = prog;



            const buffer = gl.createBuffer();

            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([

                -1, -1,  1, -1,  -1,  1,

                -1,  1,  1, -1,   1,  1

            ]), gl.STATIC_DRAW);



            const posLoc = gl.getAttribLocation(prog, 'position');

            gl.enableVertexAttribArray(posLoc);

            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);



            _glProgressLoc = gl.getUniformLocation(prog, 'uProgress');



            const tex = gl.createTexture();

            const img = new Image();

            img.src = 'assets/mobile-hero-viking-hq.webp';

            img.onload = () => {

                gl.bindTexture(gl.TEXTURE_2D, tex);

                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);

                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);

                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

                _glReady = true;

            };

        }



        function renderMobileWebGL(progress) {

            if (!_gl || !_glReady) return;

            if (Math.abs(progress - _glLastProgress) < 0.001) return;

            _glLastProgress = progress;

            

            _gl.clearColor(0,0,0,0);

            _gl.clear(_gl.COLOR_BUFFER_BIT);

            _gl.uniform1f(_glProgressLoc, progress);

            _gl.drawArrays(_gl.TRIANGLES, 0, 6);

        }

        

        window.addEventListener('touchstart', function() { _lastGestureScrollY = window.scrollY; }, {passive: true});

        window.addEventListener('wheel', function() { _lastGestureScrollY = window.scrollY; }, {passive: true});



        function applyMobileTimeline() {

            const scrollContainer = document.getElementById("mobile-scroll-container");

            if (!scrollContainer) return;

            

            const rect = scrollContainer.getBoundingClientRect();

            const startScroll = window.scrollY - scrollContainer.offsetTop;

            const scrollableHeight = scrollContainer.offsetHeight - window.innerHeight;

            

            let progress = 0;

            let overScroll = 0;

            if (scrollableHeight > 0) {

                progress = Math.max(0, Math.min(1, startScroll / scrollableHeight));

                overScroll = Math.max(0, startScroll - scrollableHeight);

            }

            window.mobileTimelineProgress = progress;

            

            const layerReal = document.getElementById("mobile-layer-real");

            const layerDigi = document.getElementById("mobile-layer-digi-wrapper");

            const glitchWrapper = document.getElementById('mobile-glitch-wrapper');

            const glitchCyan = document.getElementById('mobile-glitch-cyan');

            const glitchGold = document.getElementById('mobile-glitch-gold');

            const scanline = document.getElementById('mobile-glitch-scanline');

            

            const particlesCore = document.getElementById("mobile-particles-container");

            if(particlesCore) particlesCore.classList.remove("opacity-0");

            

            const textSeq = document.getElementById("mobile-text-sequence");

            const logoMain = document.getElementById("mobile-logo-main");

            const logoSub = document.getElementById("mobile-logo-sub");

            const indicator = document.getElementById("mobile-scrolldown-indicator");

            const connector = document.getElementById("mobile-connector-line");

            

            const setOpacity = (el, val) => { if (el) el.style.opacity = val; };

            const setTransform = (el, val) => { if (el) el.style.transform = val; };

            

            // 0-3%: Mariano estable

            if (progress < 0.03) {

                setOpacity(layerReal, 1);

                if(glitchWrapper) {

                    glitchWrapper.classList.remove('is-glitching');

                    setOpacity(glitchWrapper, 0);

                }

                setOpacity(layerDigi, 0);

                if(layerDigi) {

                    layerDigi.style.webkitMaskImage = 'none';

                    layerDigi.style.maskImage = 'none';

                }

                setOpacity(particlesCore, 0);

                setOpacity(textSeq, 0);

                if(textSeq) textSeq.classList.remove('logo-revealed');

                setOpacity(indicator, 1 - (progress/0.03));

                setOpacity(connector, 0);

            }

            // 3-16%: Glitch / Interferencia

            else if (progress >= 0.03 && progress < 0.16) {

                const p = (progress - 0.03) / 0.13;

                setOpacity(layerReal, Math.random() > 0.5 ? 0.8 : 1);

                if(glitchWrapper) {

                    glitchWrapper.classList.add('is-glitching');

                    setOpacity(glitchWrapper, 1);

                }

                if(scanline) {

                    setOpacity(scanline, 0.8);

                    setTransform(scanline, 'translateY(' + (12 + p*65) + 'vh)');

                }

                setOpacity(layerDigi, 0);

                if(layerDigi) {

                    layerDigi.style.webkitMaskImage = 'none';

                    layerDigi.style.maskImage = 'none';

                }

                setOpacity(particlesCore, 0);

                setOpacity(textSeq, 0);

                if(textSeq) textSeq.classList.remove('logo-revealed');

                setOpacity(indicator, 0);

                setOpacity(connector, 0);

            }

            // 16-30%: Destello Ojos (Viking digital aparece)

            else if (progress >= 0.16 && progress < 0.30) {

                const p = (progress - 0.16) / 0.14;

                setOpacity(layerReal, 0);

                if(glitchWrapper) {

                    glitchWrapper.classList.remove('is-glitching');

                    setOpacity(glitchWrapper, 0);

                }

                setOpacity(layerDigi, 1);

                if (layerDigi) layerDigi.style.filter = 'none';

                

                if (_glCanvas) _glCanvas.style.opacity = '0';

                

                // Play Eye Flash once

                if (!_eyeFlashPlayed) {

                    _eyeFlashPlayed = true;

                    

                    let frame = document.getElementById('mobile-hero-frame');

                    let flashL = document.getElementById('mobile-eye-mask-l');

                    let flashR = document.getElementById('mobile-eye-mask-r');

                    if (!flashL && frame) {

                        flashL = document.createElement('div');

                        flashL.id = 'mobile-eye-mask-l';

                        flashL.className = 'mobile-eye-mask';

                        frame.appendChild(flashL);

                        

                        flashR = document.createElement('div');

                        flashR.id = 'mobile-eye-mask-r';

                        flashR.className = 'mobile-eye-mask';

                        frame.appendChild(flashR);

                    }

                    

                    // Animate them independently of scroll

                    if (flashL && flashR) {

                        flashL.style.transition = 'none';

                        flashR.style.transition = 'none';

                        flashL.style.opacity = '1';

                        flashR.style.opacity = '1';

                        

                        // Force reflow

                        void flashL.offsetWidth;

                        

                        flashL.style.transition = 'opacity 220ms ease-out';

                        flashR.style.transition = 'opacity 220ms ease-out';

                        

                        setTimeout(() => {

                            if(flashL) flashL.style.opacity = '0';

                            if(flashR) flashR.style.opacity = '0';

                        }, 50);

                    }

                }

                

                setOpacity(particlesCore, 0);

                setOpacity(textSeq, 0);

                if(textSeq) textSeq.classList.remove('logo-revealed');

                setOpacity(indicator, 0);

                setOpacity(connector, 0);

            }

            // 30-52%: Desintegración Granular

            else if (progress >= 0.30 && progress < 0.52) {

                const p = (progress - 0.30) / 0.22;

                setOpacity(layerReal, 0);

                if(glitchWrapper) {

                    glitchWrapper.classList.remove('is-glitching');

                    setOpacity(glitchWrapper, 0);

                }

                

                // Initialize WebGL if needed

                initMobileWebGL();

                

                if (_glReady) {

                    setOpacity(layerDigi, 0);

                    if (_glCanvas) {

                        _glCanvas.style.opacity = '1';

                        renderMobileWebGL(p);

                    }

                } else {

                    // Fallback CSS Fade

                    setOpacity(layerDigi, 1 - p);

                    if (_glCanvas) _glCanvas.style.opacity = '0';

                }

                

                if(particlesCore) {

                    setOpacity(particlesCore, p);

                    setTransform(particlesCore, `translateY(-${p*40}vh)`);

                }

                

                setOpacity(textSeq, 0);

                if(textSeq) textSeq.classList.remove('logo-revealed');

                setOpacity(indicator, 0);

                setOpacity(connector, 0);

            }

            // 52-100%: Logo y Linea

            else {

                const p = (progress - 0.52) / 0.48;

                setOpacity(layerReal, 0);

                if(glitchWrapper) {

                    glitchWrapper.classList.remove('is-glitching');

                    setOpacity(glitchWrapper, 0);

                }

                

                setOpacity(layerDigi, 0);

                if (_glCanvas) _glCanvas.style.opacity = '0';

                

                if(particlesCore) {

                    setOpacity(particlesCore, Math.max(0, 1 - p*3));

                    setTransform(particlesCore, `translateY(-30vh)`);

                }

                

                if(textSeq) {

                    let logoOp = p > 0.05 ? 1 : (p / 0.05);

                    if (overScroll > 0) {

                        logoOp = Math.max(0, logoOp - (overScroll / 150));

                    }

                    setOpacity(textSeq, logoOp);

                    

                    // Solo activar la clase si hay suficiente opacidad, sin trasladar

                    setTransform(textSeq, `translateY(0px)`);

                    

                    if (p > 0.05) {

                        textSeq.classList.add('logo-revealed');

                        

                        if (!_logoSweepPlayed) {

                            _logoSweepPlayed = true;

                            // Reset animation

                            textSeq.classList.remove('logo-scan-active');

                            void textSeq.offsetWidth; // trigger reflow

                            textSeq.classList.add('logo-scan-active');

                            

                            // Attach listener once

                            if (!textSeq.dataset.sweepListener) {

                                textSeq.dataset.sweepListener = "true";

                                textSeq.addEventListener('animationend', function(e) {

                                    if (e.animationName === 'logo-sweep') {

                                        _logoSweepComplete = true;

                                        _lastSweepScrollY = window.scrollY; // anchor point

                                    }

                                });

                            }

                        }

                    } else {

                        textSeq.classList.remove('logo-revealed');

                        textSeq.classList.remove('logo-scan-active');

                        _logoSweepPlayed = false;

                        _logoSweepComplete = false;

                        _flowArmed = false;

                    }

                }

                

                setOpacity(indicator, 0);

                

                if (connector) {

                    const cp = Math.max(0, p);

                    setOpacity(connector, cp);

                    setTransform(connector, 'translateX(-50%) scaleY(' + cp + ')');

                    connector.style.transformOrigin = 'top center';

                }

            }

        }



        // --- MOBILE FLOW LINE ENGINE ---

        var _flowSvg = document.getElementById('mobile-flow-svg');

        var _flowLine = document.getElementById('mobile-flow-line');

        var _flowGlow = document.getElementById('mobile-flow-line-glow');

        var _flowNodes = [];   // {cx, cy, el, activated}

        var _flowPath = '';    // full SVG path d string

        var _flowLen = 0;      // total path length

        var _flowCardEls = []; // card DOM refs

        var _flowCardTops = []; // y of each card relative to page

        var _flowOriginY = 0;  // y origin (below logo)

        var _flowBuilt = false;



        var _flowSegments = [];



        function buildFlowGeometry() {

            if (!window.matchMedia('(max-width: 767px)').matches) return;

            var cardsWrapper = document.getElementById('portfolio-cards-wrapper');

            var textSeqEl = document.getElementById('mobile-text-sequence');

            if (!cardsWrapper || !textSeqEl || !_flowSvg) return;



            var wW = window.innerWidth;

            var cardEls = cardsWrapper.querySelectorAll('.portfolio-card');

            if (cardEls.length === 0) return;



            _flowCardEls = Array.from(cardEls);



            var scrollContainer = document.getElementById("mobile-scroll-container");

            var endStickyY = scrollContainer ? (scrollContainer.offsetTop + scrollContainer.offsetHeight - window.innerHeight) : window.scrollY;



            // Origin: center bottom of the text-sequence container in absolute document coords when sticky ends

            var logoSubEl = document.getElementById('mobile-logo-sub');

            var originX = wW / 2;

            if (logoSubEl) {

                var subRect = logoSubEl.getBoundingClientRect();

                var hasTransform = !textSeqEl.classList.contains('logo-revealed');

                var viewportBottom = subRect.bottom;

                if (hasTransform && viewportBottom > 0) viewportBottom -= 32;

                _flowOriginY = endStickyY + viewportBottom + 16;

            } else {

                var textRect = textSeqEl.getBoundingClientRect();

                _flowOriginY = endStickyY + textRect.bottom + 16;

            }



            // Collect card positions

            _flowCardTops = [];

            var nodePositions = [];

            _flowCardEls.forEach(function(card, i) {

                var r = card.getBoundingClientRect();

                var cardTop = r.top + window.scrollY;

                _flowCardTops.push(cardTop);

                

                var nodeX = originX;

                var nodeY = cardTop; // exact top edge

                nodePositions.push({ x: nodeX, y: nodeY, cardIdx: i });

            });



            // Make SVG cover full document height

            var docH = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);

            _flowSvg.setAttribute('viewBox', '0 0 ' + wW + ' ' + docH);

            _flowSvg.style.width = wW + 'px';

            _flowSvg.style.height = docH + 'px';

            _flowSvg.style.position = 'absolute';

            _flowSvg.style.top = '0';



            // Hide old monolithic path

            if (_flowLine) _flowLine.style.display = 'none';

            if (_flowGlow) _flowGlow.style.display = 'none';



            // Clean up old segments and nodes

            _flowSegments.forEach(function(s) { 

                if (s.line && s.line.parentNode) s.line.parentNode.removeChild(s.line);

                if (s.glow && s.glow.parentNode) s.glow.parentNode.removeChild(s.glow);

            });

            _flowSegments = [];

            _flowNodes.forEach(function(n) { if (n.el && n.el.parentNode) n.el.parentNode.removeChild(n.el); });

            _flowNodes = [];



            // Build Segments

            let currentY = _flowOriginY;

            for (var i = 0; i < nodePositions.length; i++) {

                let targetY = nodePositions[i].y;

                let len = targetY - currentY;

                

                let glow = document.createElementNS('http://www.w3.org/2000/svg', 'line');

                glow.setAttribute('x1', originX);

                glow.setAttribute('y1', currentY);

                glow.setAttribute('x2', originX);

                glow.setAttribute('y2', targetY);

                glow.setAttribute('stroke', 'rgba(0, 229, 255, 0.15)');

                glow.setAttribute('stroke-width', '4');

                glow.style.strokeDasharray = len;

                glow.style.strokeDashoffset = len;

                _flowSvg.appendChild(glow);



                let line = document.createElementNS('http://www.w3.org/2000/svg', 'line');

                line.setAttribute('x1', originX);

                line.setAttribute('y1', currentY);

                line.setAttribute('x2', originX);

                line.setAttribute('y2', targetY);

                line.setAttribute('stroke', '#00E5FF');

                line.setAttribute('stroke-width', '1');

                line.style.strokeDasharray = len;

                line.style.strokeDashoffset = len;

                _flowSvg.appendChild(line);



                _flowSegments.push({

                    line: line,

                    glow: glow,

                    startY: currentY,

                    endY: targetY,

                    len: len

                });



                var circ = document.createElementNS('http://www.w3.org/2000/svg', 'circle');

                circ.setAttribute('cx', nodePositions[i].x);

                circ.setAttribute('cy', nodePositions[i].y);

                circ.setAttribute('r', '4');

                circ.setAttribute('fill', '#D4AF37');

                circ.setAttribute('stroke', '#00E5FF');

                circ.setAttribute('stroke-width', '1.5');

                circ.setAttribute('class', 'flow-node');

                circ.style.opacity = '0';

                _flowSvg.appendChild(circ);

                _flowNodes.push({ cx: nodePositions[i].x, cy: nodePositions[i].y, el: circ, activated: false, cardIdx: nodePositions[i].cardIdx });

                

                currentY = targetY;

            }

            

            _flowLen = currentY - _flowOriginY;

            _flowBuilt = true;

        }



        function updateFlowLine() {

            if (!_flowBuilt || !_flowSvg || _flowLen === 0) return;



            var scrollY = window.scrollY;

            var currentProgress = window.mobileTimelineProgress || 0;

            

            // Re-arm flash state if we scroll back up

            if (currentProgress < 0.16) {

                _eyeFlashPlayed = false;

            }



            // Arm Flow Line ONLY if sweep is complete AND a new gesture happened

            if (_logoSweepComplete && _lastGestureScrollY >= _lastSweepScrollY) {

                _flowArmed = true;

            }



            if (currentProgress < 0.75 || !_flowArmed) {

                _flowSvg.style.opacity = '0';

                for (var i = 0; i < _flowNodes.length; i++) {

                    _flowNodes[i].el.style.opacity = '0';

                    _flowNodes[i].activated = false;

                    if (_flowCardEls[_flowNodes[i].cardIdx]) {

                        _flowCardEls[_flowNodes[i].cardIdx].classList.remove('is-in-view');

                    }

                }

                return;

            }



            var scrollContainer = document.getElementById("mobile-scroll-container");

            var endStickyY = scrollContainer ? (scrollContainer.offsetTop + scrollContainer.offsetHeight - window.innerHeight) : 0;

            var svgOffset = 0;

            if (scrollY < endStickyY) {

                svgOffset = scrollY - endStickyY;

            }

            _flowSvg.style.transform = 'translateY(' + svgOffset + 'px)';



            _flowSvg.style.opacity = '1';



            // Draw line strictly according to distance

            var startDrawY = endStickyY + 100; // when scrolling past logo

            var drawDist = Math.max(0, scrollY - startDrawY);

            

            var drawnAbsoluteY = _flowOriginY + drawDist;



            // Iterate through segments

            for (var i = 0; i < _flowSegments.length; i++) {

                let seg = _flowSegments[i];

                

                if (drawnAbsoluteY < seg.startY) {

                    // Not reached yet

                    seg.line.style.strokeDashoffset = seg.len;

                    seg.glow.style.strokeDashoffset = seg.len;

                    seg.line.style.opacity = '1';

                    seg.glow.style.opacity = '1';

                } else if (drawnAbsoluteY >= seg.endY) {

                    // Fully drawn

                    seg.line.style.strokeDashoffset = 0;

                    seg.glow.style.strokeDashoffset = 0;

                    

                    // If the node at the end of this segment is activated, dim this segment

                    if (_flowNodes[i].activated) {

                        seg.line.style.opacity = '0.25';

                        seg.glow.style.opacity = '0.25';

                    } else {

                        seg.line.style.opacity = '1';

                        seg.glow.style.opacity = '1';

                    }

                } else {

                    // Currently drawing

                    let progress = (drawnAbsoluteY - seg.startY) / seg.len;

                    let offset = seg.len * (1 - progress);

                    seg.line.style.strokeDashoffset = offset;

                    seg.glow.style.strokeDashoffset = offset;

                    seg.line.style.opacity = '1';

                    seg.glow.style.opacity = '1';

                }

            }



            // Activate nodes and cards when line reaches them

            for (var i = 0; i < _flowNodes.length; i++) {

                var node = _flowNodes[i];



                if (drawnAbsoluteY >= node.cy) {

                    // Activate

                    node.el.style.opacity = '1';

                    if (!node.activated) {

                        node.activated = true;

                        node.el.classList.add('pulse-once');

                        setTimeout(function(el) { el.classList.remove('pulse-once'); }, 700, node.el);

                    }

                    // Activate card

                    if (_flowCardEls[node.cardIdx]) {

                        _flowCardEls[node.cardIdx].classList.add('is-in-view');

                    }

                } else {

                    // Deactivate (scroll up)

                    node.el.style.opacity = '0';

                    node.activated = false;

                    if (_flowCardEls[node.cardIdx]) {

                        _flowCardEls[node.cardIdx].classList.remove('is-in-view');

                    }

                }

            }

        }



        // --- MOBILE INDEPENDENT CONTROLLER ---

        var mobileTicking = false;

        function onMobileScroll() {

            if (!mobileTicking) {

                window.requestAnimationFrame(function() {

                    applyMobileTimeline();

                    updateFlowLine();

                    mobileTicking = false;

                });

                mobileTicking = true;

            }

        }



        if (isMobile) {

            document.body.style.overflowX = 'hidden';

            // Build flow geometry after layout settles

            setTimeout(function() {

                buildFlowGeometry();

                onMobileScroll();

            }, 300);

            window.addEventListener('scroll', onMobileScroll, { passive: true });

            window.addEventListener('resize', function() {

                buildFlowGeometry();

                updateFlowLine();

            });

            window.addEventListener('orientationchange', function() {

                setTimeout(function() {

                    buildFlowGeometry();

                    updateFlowLine();

                }, 500);

            });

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

            

            // Configurar CTA Primario

            if (modalLink) {

                if (data.ctaText) {

                    modalLink.innerHTML = `${data.ctaText} <svg class="group-hover:translate-x-1 transition-transform" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path fill-rule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z"/></svg>`;

                }

                if (data.ctaLink) {

                    modalLink.href = data.ctaLink;

                    modalLink.target = "_blank";

                    modalLink.rel = "noopener noreferrer";

                    modalLink.removeAttribute('data-section');

                } else {

                    modalLink.href = "#contacto";

                    modalLink.removeAttribute("target");

                    modalLink.removeAttribute("rel");

                    modalLink.setAttribute('data-section', 'contacto');

                }

            }

            

            // Lógica UGC 3D Carousel vs Imagen normal vs Caso Alan Daitch

            const ugcContainer = document.getElementById("ugc-carousel-container");

            const secondaryCta = document.getElementById("modal-ugc-secondary-cta");

            const holoOverlay = document.getElementById("modal-holo-overlay");

            const caseSliderContainer = document.getElementById("case-slider-container");

            const modalCaseSection = document.getElementById("modal-case-section");

            const modalBulletsContainer = document.getElementById("modal-bullets");



            if (data.type === "ugc") {

                if (modalImg) modalImg.classList.add("opacity-0");

                if (holoOverlay) holoOverlay.classList.add("opacity-0");

                if (caseSliderContainer) caseSliderContainer.classList.add("opacity-0", "pointer-events-none");

                if (modalCaseSection) modalCaseSection.classList.add("hidden");

                if (modalBulletsContainer) modalBulletsContainer.classList.remove("hidden");

                if (ugcContainer) {

                    ugcContainer.classList.remove("opacity-0", "pointer-events-none");

                    if (typeof window.initUGC3DCarousel === 'function') window.initUGC3DCarousel();

                }

                if (secondaryCta) {

                    secondaryCta.classList.remove("hidden");

                    secondaryCta.onclick = () => {

                        closeModal();

                        if (typeof openUgcModal === 'function') openUgcModal();

                    };

                }

            } else if (index === 1 || index === 3 || index === 4 || index === 5) {

                if (modalImg) modalImg.classList.add("opacity-0");

                if (holoOverlay) holoOverlay.classList.add("opacity-0");

                if (ugcContainer) ugcContainer.classList.add("opacity-0", "pointer-events-none");

                if (secondaryCta) secondaryCta.classList.add("hidden");

                if (modalBulletsContainer) modalBulletsContainer.classList.add("hidden");

                

                let slidesHtml = '';

                let caseSectionHtml = '';

                

                if (index === 1) {

                    slidesHtml = `

                            <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-100 flex flex-col p-4 text-left">

                                <div class="w-full aspect-[16/9] rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group">

                                    <img src="assets/alan-daitch-case.webp" class="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity" alt="Gestión Alan Daitch" />

                                </div>

                                <div class="flex-grow flex flex-col justify-start px-2">

                                    <h4 class="text-white font-bold text-xl mb-2">Gestión editorial y distribución multiplataforma</h4>

                                    <p class="text-gray-300 text-sm leading-relaxed mb-3">Planificación en Trello, programación y seguimiento con Metricool y Meta Business Suite, adaptación de copies/SEO y distribución en Instagram, TikTok, LinkedIn, Threads, X y YouTube Shorts.</p>

                                </div>

                            </div>

                    `;

                    caseSectionHtml = `

                        <h4 class="text-viking-cyan font-bold text-sm uppercase mb-2 tracking-wide">Caso: Alan Daitch</h4>

                        <p class="text-xs text-gray-400 mb-3 italic">Proveedor independiente (Sept 2025 - Mar 2026).</p>

                        <p class="text-sm text-gray-300 leading-relaxed mb-4">Acompañé la operación editorial organizando la publicación, adaptación y distribución de contenidos multiplataforma.</p>

                    `;

                } else if (index === 3) {

                    slidesHtml = `

                            <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-100 flex flex-col p-4 text-left">

                                 <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group cursor-pointer" onclick="toggleAlanVideo(this.querySelector('video'), this.querySelector('.play-btn-overlay'))">

                                     <video src="assets/portfolio/alan-daitch/Alan-Youtube1-v2026.mp4?v=20260722_final_v2" poster="assets/portfolio/alan-daitch/Alan-Youtube1-v2026_poster.webp?v=20260722_final_v2" class="portfolio-case-video w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity" preload="metadata" playsinline muted></video>

                                     <div class="play-btn-overlay absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity duration-300 pointer-events-none">

                                         <div class="w-16 h-16 rounded-full bg-viking-gold/80 backdrop-blur border border-white/20 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">

                                             <svg class="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>

                                         </div>

                                     </div>

                                 </div>

                                 <div class="flex-grow flex flex-col justify-start px-2">

                                     <h4 class="text-white font-bold text-xl mb-2">Edición de video de formato largo</h4>

                                     <p class="text-gray-300 text-sm leading-relaxed mb-3">Trabajo de ritmo, cortes precisos y retención de audiencia para YouTube.</p>

                                 </div>

                             </div>

                             <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-0 pointer-events-none flex flex-col p-4 text-left">

                                 <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group cursor-pointer" onclick="toggleAlanVideo(this.querySelector('video'), this.querySelector('.play-btn-overlay'))">

                                     <video src="assets/portfolio/alan-daitch/Alan-Youtube2-v2026.mp4?v=20260722_final_v2" poster="assets/portfolio/alan-daitch/Alan-Youtube2-v2026_poster.webp?v=20260722_final_v2" class="portfolio-case-video w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity" preload="metadata" playsinline muted></video>

                                     <div class="play-btn-overlay absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity duration-300 pointer-events-none">

                                         <div class="w-16 h-16 rounded-full bg-viking-gold/80 backdrop-blur border border-white/20 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">

                                             <svg class="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>

                                         </div>

                                     </div>

                                 </div>

                                 <div class="flex-grow flex flex-col justify-start px-2">

                                     <h4 class="text-white font-bold text-xl mb-2">Short comparativo</h4>

                                     <p class="text-gray-300 text-sm leading-relaxed mb-3">Edición dinámica comparativa para formato vertical.</p>
                                  </div>

                             <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-0 pointer-events-none flex flex-col p-4 text-left">

                                 <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group cursor-pointer" onclick="toggleAlanVideo(this.querySelector('video'), this.querySelector('.play-btn-overlay'))">

                                     <video src="assets/portfolio/alan-daitch/Alan-Youtube3-web.mp4?v=20260724_16x9_bgblur" poster="assets/portfolio/alan-daitch/Alan-Youtube3-web_poster.webp?v=20260724_16x9_bgblur" class="portfolio-case-video w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" preload="metadata" playsinline muted></video>

                                     <div class="play-btn-overlay absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity duration-300 pointer-events-none">

                                         <div class="w-16 h-16 rounded-full bg-viking-gold/80 backdrop-blur border border-white/20 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">

                                             <svg class="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>

                                         </div>

                                     </div>

                                 </div>

                                 <div class="flex-grow flex flex-col justify-start px-2">

                                     <h4 class="text-white font-bold text-lg mb-1">Caso: Tutorial Google Veo 3.1 en Flow: la IA para hacer videos que REVOLUCIONA TODO</h4>

                                     <a href="https://www.youtube.com/watch?v=k0r4vqjXwyU" target="_blank" rel="noopener noreferrer" class="text-xs text-viking-cyan hover:underline inline-flex items-center gap-1">Ver video original ↗</a>

                                 </div>

                             </div>

                             <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-0 pointer-events-none flex flex-col p-4 text-left">

                                <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group">

                                    <iframe class="w-full h-full yt-player-iframe" data-src="https://www.youtube.com/embed/FoOhKZIj-Tc?enablejsapi=1&rel=0&playsinline=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

                                </div>

                                <div class="flex-grow flex flex-col justify-start px-2">

                                    <h4 class="text-white font-bold text-lg mb-1">Caso: Crea Videos Épicos con IA</h4>

                                    <a href="https://www.youtube.com/shorts/FoOhKZIj-Tc" target="_blank" rel="noopener noreferrer" class="text-xs text-viking-cyan hover:underline inline-flex items-center gap-1">Ver video original ↗</a>

                                </div>

                            </div>

                            <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-0 pointer-events-none flex flex-col p-4 text-left">

                                <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group">

                                    <iframe class="w-full h-full yt-player-iframe" data-src="https://www.youtube.com/embed/AK9hFc8krdM?enablejsapi=1&rel=0&playsinline=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

                                </div>

                                <div class="flex-grow flex flex-col justify-start px-2">

                                    <h4 class="text-white font-bold text-lg mb-1">Caso: Cómo generar un vídeo de Halloween con IA</h4>

                                    <a href="https://www.youtube.com/shorts/AK9hFc8krdM" target="_blank" rel="noopener noreferrer" class="text-xs text-viking-cyan hover:underline inline-flex items-center gap-1">Ver video original ↗</a>

                                </div>

                            </div>

                            <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-0 pointer-events-none flex flex-col p-4 text-left">

                                <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group">

                                    <iframe class="w-full h-full yt-player-iframe" data-src="https://www.youtube.com/embed/m2vjUZW2jdM?enablejsapi=1&rel=0&playsinline=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

                                </div>

                                <div class="flex-grow flex flex-col justify-start px-2">

                                    <h4 class="text-white font-bold text-lg mb-1">Caso: Google Veo 3 vs Sora 2 ¿Cuál es la Mejor IA para hacer videos?</h4>

                                    <a href="https://www.youtube.com/shorts/m2vjUZW2jdM" target="_blank" rel="noopener noreferrer" class="text-xs text-viking-cyan hover:underline inline-flex items-center gap-1">Ver video original ↗</a>

                                </div>

                            </div>

                            <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-0 pointer-events-none flex flex-col p-4 text-left">

                                <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group">

                                    <iframe class="w-full h-full yt-player-iframe" data-src="https://www.youtube.com/embed/NAp8V01z-0Y?enablejsapi=1&rel=0&playsinline=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

                                </div>

                                <div class="flex-grow flex flex-col justify-start px-2">

                                    <h4 class="text-white font-bold text-lg mb-1">Caso: 7 Formas INCREÍBLES de usar Nano Banana</h4>

                                    <a href="https://www.youtube.com/shorts/NAp8V01z-0Y" target="_blank" rel="noopener noreferrer" class="text-xs text-viking-cyan hover:underline inline-flex items-center gap-1">Ver video original ↗</a>

                                </div>

                            </div>

                    `;

                    caseSectionHtml = `

                        <h4 class="text-viking-cyan font-bold text-sm uppercase mb-2 tracking-wide">Caso: Alan Daitch</h4>

                        <p class="text-xs text-gray-400 mb-3 italic">Proveedor independiente (Sept 2025 - Mar 2026).</p>

                        <p class="text-sm text-gray-300 leading-relaxed mb-4">Edición de videos cortos y largos en CapCut, trabajando cortes, ritmo, transiciones, música y recursos visuales para ordenar la explicación y mantener la atención.</p>

                    `;

                } else if (index === 4) {

                    slidesHtml = `

                            <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-100 flex flex-col p-4 text-left">

                                <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group">

                                    <img src="assets/portfolio/uces-mctree/uces-farolas-tigre-vista-03.jpg" class="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity" />

                                </div>

                                <div class="flex-grow flex flex-col justify-start px-2">

                                    <h4 class="text-white font-bold text-xl mb-2">Campaña Vía Pública</h4>

                                    <p class="text-gray-300 text-sm leading-relaxed">Producción, seguimiento y adaptación de creatividades para circuitos de vía pública y gráfica.</p>

                                </div>

                            </div>

                            <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-0 pointer-events-none flex flex-col p-4 text-left">

                                <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group">

                                    <img src="assets/portfolio/uces-mctree/uces-coaching-redes.jpg" class="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity" />

                                </div>

                                <div class="flex-grow flex flex-col justify-start px-2">

                                    <h4 class="text-white font-bold text-xl mb-2">Contenido Digital</h4>

                                    <p class="text-gray-300 text-sm leading-relaxed">Gestión de material para redes sociales. Coordinación con diseñadores para mantener la línea institucional.</p>

                                </div>

                            </div>

                            <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-0 pointer-events-none flex flex-col p-4 text-left">

                                <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group">

                                    <img src="assets/portfolio/uces-mctree/uces-direccion-negocios-redes.jpg" class="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity" />

                                </div>

                                <div class="flex-grow flex flex-col justify-start px-2">

                                    <h4 class="text-white font-bold text-xl mb-2">Publicidad en Redes</h4>

                                    <p class="text-gray-300 text-sm leading-relaxed">Adaptación de múltiples carreras y programas para campañas en Facebook e Instagram Ads.</p>

                                </div>

                            </div>

                            <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-0 pointer-events-none flex flex-col p-4 text-left">

                                <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group flex flex-col gap-4 p-4 items-center justify-center">

                                    <img src="assets/portfolio/uces-mctree/uces-banner-posgrados-700x90.jpg" class="w-full max-w-lg object-contain opacity-90 group-hover:opacity-100 transition-opacity" />

                                    <img src="assets/portfolio/uces-mctree/uces-banner-universidades-700x90.jpg" class="w-full max-w-lg object-contain opacity-90 group-hover:opacity-100 transition-opacity" />

                                </div>

                                <div class="flex-grow flex flex-col justify-start px-2">

                                    <h4 class="text-white font-bold text-xl mb-2">Banners Display</h4>

                                    <p class="text-gray-300 text-sm leading-relaxed">Diseño y exportación masiva de banners HTML5 y estáticos para Google Ads.</p>

                                </div>

                            </div>

                            <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-0 pointer-events-none flex flex-col p-4 text-left">

                                <div class="w-full aspect-video rounded-xl border border-white/10 shadow-lg overflow-hidden mb-4 relative bg-black flex-shrink-0 group">

                                    <img src="assets/portfolio/uces-mctree/grafica/uces-folleto-adulto-mayor-frente.jpg" class="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity" />

                                </div>

                                <div class="flex-grow flex flex-col justify-start px-2">

                                    <h4 class="text-white font-bold text-xl mb-2">Piezas Editoriales</h4>

                                    <p class="text-gray-300 text-sm leading-relaxed">Revisión de textos, diagramación básica y control de calidad antes de impresión.</p>

                                </div>

                            </div>

                    `;

                    caseSectionHtml = `

                        <h4 class="text-viking-cyan font-bold text-sm uppercase mb-2 tracking-wide">Caso: Agencia McTree / UCES</h4>

                        <p class="text-xs text-gray-400 mb-3 italic">Coordinación y Producción (2016–2022).</p>

                        <p class="text-sm text-gray-300 leading-relaxed mb-4">Trabajo de agencia donde coordiné la producción de piezas gráficas, digitales y vía pública para UCES.</p>

                        <p class="text-[10px] text-gray-500 leading-relaxed border-t border-white/5 pt-3">Mi rol no fue de diseñador primario, sino coordinación de cuentas, redacción de copies, validación visual y seguimiento con el equipo de diseño gráfico.</p>

                        <div class="mt-4 border-t border-white/5 pt-3">

                            <a href="https://www.uces.edu.ar/" target="_blank" rel="noopener noreferrer" class="text-[10px] text-viking-cyan hover:text-white transition-colors uppercase tracking-wider inline-flex items-center gap-1 relative z-20 pointer-events-auto">Visitar sitio de UCES ↗</a>

                        </div>

                    `;

                } else if (index === 5) {

                    slidesHtml = `

                            <div class="case-slide absolute inset-0 transition-opacity duration-500 opacity-100 flex flex-col items-center justify-center p-4 text-center">

                                <div class="relative w-full max-w-2xl aspect-[1536/1024] mx-auto mb-3 flex items-center justify-center pointer-events-auto">

                                    <div class="absolute" style="top: 13.6%; left: 6.0%; width: 88.0%; height: 53.0%; overflow: hidden; border-radius: 3px;">

                                        <img src="assets/home-capture-v2026.jpg?v=20260722_final" class="w-full h-full object-cover object-top" alt="Captura Home VikingIALatam" />

                                    </div>

                                    <img src="assets/portfolio/vikingialatam-monitor-frame.png" class="absolute inset-0 w-full h-full object-contain pointer-events-none z-10 drop-shadow-2xl" alt="Monitor frame" />

                                </div>

                                <h4 class="text-white font-bold text-lg mb-1">Desarrollo Propio</h4>

                                <p class="text-gray-300 text-xs leading-relaxed mb-3">Integración de diseño, interactividad 3D y sistemas de agentes IA.</p>

                                <a href="index.html" target="_blank" rel="noopener noreferrer" class="relative z-50 inline-block px-5 py-2 bg-viking-cyan text-black font-bold rounded-lg shadow-[0_0_15px_rgba(34,211,238,0.4)] hover:shadow-[0_0_25px_rgba(34,211,238,0.6)] hover:bg-white transition-all uppercase tracking-wide text-xs cursor-pointer">Abrir sitio completo</a>

                            </div>

                    `;

                    caseSectionHtml = `

                        <h4 class="text-viking-cyan font-bold text-sm uppercase mb-2 tracking-wide">Caso: VikingIALatam</h4>

                        <p class="text-xs text-gray-400 mb-3 italic">Proyecto Personal (Julio 2026).</p>

                        <p class="text-sm text-gray-300 leading-relaxed mb-4">Diseño y desarrollo de una experiencia web inmersiva para presentar mi propio portfolio. Uso intensivo de IA para código, assets visuales y optimización.</p>

                    `;

                }



                document.getElementById('case-slides-wrapper').innerHTML = slidesHtml;

                

                if (modalCaseSection) {

                    modalCaseSection.innerHTML = caseSectionHtml;

                    modalCaseSection.classList.remove("hidden");

                    modalCaseSection.scrollTop = 0;

                }

                

                if (caseSliderContainer) {

                    caseSliderContainer.classList.remove("opacity-0", "pointer-events-none");

                    // Refresh dot UI based on number of slides

                    const dotsContainer = document.getElementById('case-slider-dots');

                    if (dotsContainer) {

                        const numSlides = (slidesHtml.match(/case-slide/g) || []).length;

                        let dotsHtml = '';

                        for(let i = 0; i < numSlides; i++) {

                            dotsHtml += `<span class="case-dot w-2 h-2 rounded-full ${i===0 ? 'bg-viking-cyan' : 'bg-white/20'} transition-colors duration-300 cursor-pointer"></span>`;

                        }

                        dotsContainer.innerHTML = dotsHtml;

                    }

                    

                    if (typeof window.initCaseSlider === 'function') {

                        // Force re-init to grab new slides and dots

                        window.destroyCaseSlider(); 

                        // reset flag so it re-adds listeners

                        caseSliderInitialized = false; 

                        window.initCaseSlider();

                    }

                }

            } else {

                if (modalImg) modalImg.classList.remove("opacity-0");

                if (holoOverlay) holoOverlay.classList.remove("opacity-0");

                if (ugcContainer) ugcContainer.classList.add("opacity-0", "pointer-events-none");

                if (secondaryCta) secondaryCta.classList.add("hidden");

                

                if (caseSliderContainer) caseSliderContainer.classList.add("opacity-0", "pointer-events-none");

                if (modalCaseSection) modalCaseSection.classList.add("hidden");

                if (modalBulletsContainer) modalBulletsContainer.classList.remove("hidden");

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

            

            if (typeof window.stopUGC3DCarousel === 'function') window.stopUGC3DCarousel();

            if (typeof window.destroyCaseSlider === 'function') window.destroyCaseSlider();

        }



        // --- Lógica del Slider de Caso Alan Daitch ---

        let caseSlideIndex = 0;

        let caseSliderInitialized = false;

        let caseTouchStartX = 0;

        let caseTouchEndX = 0;



        window.initCaseSlider = function() {

            const prevBtn = document.getElementById("case-slider-prev");

            const nextBtn = document.getElementById("case-slider-next");

            const dots = document.querySelectorAll(".case-dot");

            const wrapper = document.getElementById("case-slides-wrapper");

            

            caseSlideIndex = 0;

            

            if (prevBtn) prevBtn.onclick = () => { caseSlideIndex--; updateCaseSlider(); };

            if (nextBtn) nextBtn.onclick = () => { caseSlideIndex++; updateCaseSlider(); };

            

            dots.forEach((dot, idx) => {

                dot.onclick = () => {

                    caseSlideIndex = idx;

                    updateCaseSlider();

                };

            });



            if (wrapper) {

                wrapper.ontouchstart = e => {

                    caseTouchStartX = e.changedTouches[0].screenX;

                };

                wrapper.ontouchend = e => {

                    caseTouchEndX = e.changedTouches[0].screenX;

                    handleCaseSwipe();

                };

            }

            

            document.removeEventListener('keydown', handleCaseKeydown);

            document.addEventListener('keydown', handleCaseKeydown);



            caseSliderInitialized = true;

            updateCaseSlider();

        };



        window.destroyCaseSlider = function() {

            document.removeEventListener('keydown', handleCaseKeydown);

            caseSliderInitialized = false;

            

            const prevBtn = document.getElementById("case-slider-prev");

            const nextBtn = document.getElementById("case-slider-next");

            const wrapper = document.getElementById("case-slides-wrapper");

            

            if (prevBtn) prevBtn.onclick = null;

            if (nextBtn) nextBtn.onclick = null;

            if (wrapper) {

                wrapper.ontouchstart = null;

                wrapper.ontouchend = null;

            }

            

            // Pause all local videos

            document.querySelectorAll('#case-slides-wrapper video').forEach(v => {

                v.pause();

                const overlay = v.parentElement.querySelector('.play-btn-overlay');

                if (overlay) overlay.classList.remove('opacity-0');

            });

            // Pause all YT players

            for (let id in window.ytPlayers) {

                if (window.ytPlayers[id] && typeof window.ytPlayers[id].pauseVideo === 'function') {

                    window.ytPlayers[id].pauseVideo();

                }

            }

            

            // Cleanup audio state before closing

            handleVideoAudioEnd();

        };



        function handleCaseSwipe() {

            if (caseTouchEndX < caseTouchStartX - 30) {

                caseSlideIndex++;

                updateCaseSlider();

            }

            if (caseTouchEndX > caseTouchStartX + 30) {

                caseSlideIndex--;

                updateCaseSlider();

            }

        }



        function handleCaseKeydown(e) {

            const container = document.getElementById("case-slider-container");

            if (!container || container.classList.contains("opacity-0")) return;

            

            if (e.key === 'ArrowLeft') {

                caseSlideIndex--;

                updateCaseSlider();

            } else if (e.key === 'ArrowRight') {

                caseSlideIndex++;

                updateCaseSlider();

            }

        }



        function updateCaseSlider() {

            const slides = document.querySelectorAll(".case-slide");

            const dots = document.querySelectorAll(".case-dot");

            

            if (!slides.length) return;

            

            if (caseSlideIndex < 0) caseSlideIndex = slides.length - 1;

            if (caseSlideIndex >= slides.length) caseSlideIndex = 0;

            

            slides.forEach((slide, i) => {

                if (i === caseSlideIndex) {

                    slide.classList.remove("opacity-0", "pointer-events-none");

                    slide.classList.add("opacity-100");

                    

                    // Lazy load iframe if present

                    const iframe = slide.querySelector('.yt-player-iframe');

                    if (iframe && iframe.getAttribute('data-src') && !iframe.getAttribute('src')) {

                        iframe.setAttribute('src', iframe.getAttribute('data-src'));

                        

                        if (typeof window.YT === 'undefined' || !window.YT.Player) {

                            if (typeof loadYouTubeAPI === 'function') loadYouTubeAPI();

                        }

                        

                        if (typeof initActiveSlidePlayer === 'function') {

                            // Slight delay to allow iframe to load before registering YT Player

                            setTimeout(() => initActiveSlidePlayer(iframe), 500);

                        }

                    }

                } else {

                    slide.classList.remove("opacity-100");

                    slide.classList.add("opacity-0", "pointer-events-none");

                    

                    // Pause local videos in inactive slides

                    slide.querySelectorAll('video').forEach(v => {

                        if (!v.paused) {

                            v.pause();

                            const overlay = v.parentElement.querySelector('.play-btn-overlay');

                            if (overlay) overlay.classList.remove('opacity-0');

                        }

                    });

                    

                    // Pause YT players in inactive slides

                    const iframe = slide.querySelector('.yt-player-iframe');

                    if (iframe && iframe.id && window.ytPlayers[iframe.id] && typeof window.ytPlayers[iframe.id].pauseVideo === 'function') {

                        window.ytPlayers[iframe.id].pauseVideo();

                    }

                }

            });

            

            // Inform audio coordinator of current active state

            handleVideoAudioEnd();

            

            dots.forEach((dot, i) => {

                if (i === caseSlideIndex) {

                    dot.classList.remove("bg-white/20");

                    dot.classList.add("bg-viking-cyan");

                } else {

                    dot.classList.remove("bg-viking-cyan");

                    dot.classList.add("bg-white/20");

                }

            });

        }

        

        if (modalOverlay) modalOverlay.onclick = closeModal;

        if (modalCloseBtn) modalCloseBtn.onclick = closeModal;

        if (modalLink) modalLink.onclick = closeModal;

        

        cards.forEach(card => {

            card.addEventListener("click", () => {

                if (portfolio.classList.contains("portfolio-interactive") || isMobile) {

                    openModal(card);

                }

            });

        });





        // Card activation now handled by flow line in mobile

        if (window.matchMedia('(max-width: 767px)').matches) {

            // Flow line handles activation via updateFlowLine()

            // Fallback for non-flow: if SVG not supported, show all cards

            if (!_flowSvg) {

                var mobileCards = document.querySelectorAll('#portfolio-cards-wrapper .portfolio-card');

                mobileCards.forEach(function(card) { card.classList.add('is-in-view'); });

            }

        }



    } catch (err) {

        console.error("Portfolio Engine Exception:", err);

    }

});





// --- UNIFIED AUDIO COORDINATOR & MEDIA LOGIC ---

window.ytPlayers = window.ytPlayers || {};

let ytApiLoaded = false;

window._vikingVideoAudioActive = false;



function handleVideoAudioStart() {

    window._vikingVideoAudioActive = true;

    if (sessionStorage.getItem("viking_music_enabled") === "true") {

        window._vikingBgMusicWasPlaying = true;

        if (window.VikingAudioController && window.VikingAudioController.pauseTemporarily) {

            window.VikingAudioController.pauseTemporarily();

        } else if (window._vikingBgMusic) {

            window._vikingBgMusic.pause();

        }

    }

}



function handleVideoAudioEnd() {

    window._vikingVideoAudioActive = false;

    let anyPlaying = false;

    document.querySelectorAll('#case-slides-wrapper video').forEach(v => {

        if (!v.paused && !v.muted) anyPlaying = true;

    });

    Object.values(window.ytPlayers).forEach(p => {

        if (p && p.getPlayerState && p.getPlayerState() === 1) anyPlaying = true;

    });

    

    if (!anyPlaying && window._vikingBgMusicWasPlaying && sessionStorage.getItem("viking_music_enabled") === "true") {

        if (window.VikingAudioController && window.VikingAudioController.resumeTemporarily) {

            window.VikingAudioController.resumeTemporarily();

        } else if (window._vikingBgMusic) {

            window._vikingBgMusic.play().catch(e => {});

        }

        window._vikingBgMusicWasPlaying = false;

    }

}



function loadYouTubeAPI() {

    if (ytApiLoaded) return;

    const tag = document.createElement('script');

    tag.src = 'https://www.youtube.com/iframe_api';

    const firstScriptTag = document.getElementsByTagName('script')[0];

    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

    ytApiLoaded = true;

}



window.onYouTubeIframeAPIReady = function() {

    // API is ready, init active iframe if needed

    const slides = document.querySelectorAll('.case-slide.opacity-100');

    if (slides.length > 0) {

        const iframe = slides[0].querySelector('.yt-player-iframe');

        if (iframe && iframe.getAttribute('src')) {

            initActiveSlidePlayer(iframe);

        }

    }

};



function initActiveSlidePlayer(iframe) {

    if (typeof YT === 'undefined' || !YT.Player) {

        loadYouTubeAPI();

        return;

    }



    // Extract video ID from src

    const src = iframe.getAttribute('src');

    if (!src) return;

    const match = src.match(/embed\/([^?]+)/);

    if (!match) return;

    const ytId = match[1];

    

    // Set a unique ID on the iframe if it doesn't have one

    if (!iframe.id) {

        iframe.id = 'yt-player-' + ytId + '-' + Math.random().toString(36).substring(7);

    }

    

    if (!window.ytPlayers[iframe.id]) {

        window.ytPlayers[iframe.id] = new YT.Player(iframe.id, {

            events: {

                'onStateChange': function(event) {

                    if (event.data === YT.PlayerState.PLAYING) {

                        handleVideoAudioStart();

                    } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {

                        handleVideoAudioEnd();

                    }

                }

            }

        });

    }

}



window.toggleAlanVideo = function(videoEl, overlayBtn) {

    if (!videoEl) return;

    if (videoEl.paused) {

        handleVideoAudioStart();

        videoEl.muted = false;

        videoEl.play().catch(e => console.error("Error al reproducir video de Alan:", e));

        if (overlayBtn) overlayBtn.classList.add('opacity-0');

        

        videoEl.onended = function() {

            if (overlayBtn) overlayBtn.classList.remove('opacity-0');

            handleVideoAudioEnd();

        };

    } else {

        videoEl.pause();

        if (overlayBtn) overlayBtn.classList.remove('opacity-0');

        handleVideoAudioEnd();

    }

};





