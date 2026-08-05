/**
 * UGC 3D Carousel Logic
 * Handles the 3D coverflow carousel inside the project modal for UGC items.
 */

document.addEventListener("DOMContentLoaded", () => {
    const track = document.getElementById("ugc-3d-track");
    const prevBtn = document.getElementById("ugc-carousel-prev");
    const nextBtn = document.getElementById("ugc-carousel-next");
    const filtersContainer = document.getElementById("ugc-carousel-filters");
    
    if (!track) return; // Si no existe el contenedor, salir

    let allVideos = [];
    let currentVideos = [];
    let currentIndex = 0;
    
    // Filtros fijos requeridos por el usuario
    const REQUIRED_FILTERS = [
        "Todos",
        "UGC para marcas",
        "Videos para redes",
        "Ads orgánicos",
        "Producto / servicio",
        "Edición y hooks",
        "IA aplicada a contenido"
    ];

    // Cargar JSON
    async function loadUGCVideos() {
        try {
            const response = await fetch(`assets/data/portfolio-videos.json?v=${Date.now()}`, { cache: "no-store" });
            const data = await response.json();
            allVideos = data.filter(v => v.show_in_carousel);
            currentVideos = [...allVideos];
            
            // Clean up existing track if reloading
            const track = document.getElementById('ugc-3d-track');
            if (track) {
                document.querySelectorAll('#ugc-3d-track video').forEach(v => v.pause());
                track.innerHTML = '';
            }
            
            renderFilters();
            renderTrack();
        } catch (err) {
            console.error("Error loading UGC videos for carousel", err);
        }
    }

    // Renderizar Filtros
    function renderFilters() {
        filtersContainer.innerHTML = '';
        REQUIRED_FILTERS.forEach((filterName, index) => {
            const btn = document.createElement("button");
            btn.className = `whitespace-nowrap px-4 py-1.5 rounded-full text-[10px] md:text-xs tracking-widest uppercase transition-all duration-300 border ${index === 0 ? 'bg-viking-cyan/20 text-viking-cyan border-viking-cyan' : 'bg-white/5 text-gray-400 border-white/10 hover:border-viking-cyan/50 hover:text-white'}`;
            btn.textContent = filterName;
            
            btn.addEventListener("click", () => {
                // Actualizar UI de botones
                Array.from(filtersContainer.children).forEach(c => {
                    c.className = "whitespace-nowrap px-4 py-1.5 rounded-full text-[10px] md:text-xs tracking-widest uppercase transition-all duration-300 border bg-white/5 text-gray-400 border-white/10 hover:border-viking-cyan/50 hover:text-white";
                });
                btn.className = "whitespace-nowrap px-4 py-1.5 rounded-full text-[10px] md:text-xs tracking-widest uppercase transition-all duration-300 border bg-viking-cyan/20 text-viking-cyan border-viking-cyan";
                
                // Filtrar array
                if (filterName === "Todos") {
                    currentVideos = [...allVideos];
                } else {
                    currentVideos = allVideos.filter(v => v.category === filterName);
                }
                
                currentIndex = 0;
                renderTrack();
            });
            
            filtersContainer.appendChild(btn);
        });
    }

    // Renderizar pista
    function renderTrack() {
        track.innerHTML = '';
        
        if (currentVideos.length === 0) {
            track.innerHTML = `
                <div class="flex flex-col items-center justify-center text-center opacity-60">
                    <svg width="48" height="48" fill="none" stroke="currentColor" class="mb-4 text-viking-cyan mx-auto"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-.553.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                    <p class="text-xs uppercase tracking-[0.2em] text-white">Todavía no hay videos<br>cargados en esta categoría.</p>
                </div>
            `;
            return;
        }

        // Fill with placeholders if less than 3
        while (currentVideos.length > 0 && currentVideos.length < 3) {
            currentVideos.push({
                isPlaceholder: true,
                title: "Próximo video",
                poster: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='700'><rect width='400' height='700' fill='%23111'/><text x='50%' y='50%' fill='%23555' font-family='sans-serif' font-size='20' text-anchor='middle'>PRÓXIMO VIDEO</text></svg>",
                video: ""
            });
        }

        currentVideos.forEach((vidData, i) => {
            const el = document.createElement("div");
            el.className = "carousel-item absolute w-[65%] max-w-[260px] aspect-[9/16] rounded-xl overflow-hidden transition-all duration-500 ease-out cursor-pointer shadow-[0_0_30px_rgba(0,0,0,0.8)] border border-white/10";
            
            if (vidData.isPlaceholder) {
                el.innerHTML = `
                    <img src="${vidData.poster}" class="absolute inset-0 w-full h-full object-cover">
                    <div class="absolute inset-0 border-2 border-dashed border-white/20 rounded-xl pointer-events-none"></div>
                `;
            } else {
                // Añadir video y poster
                el.innerHTML = `
                    <video src="${vidData.video}" poster="${vidData.poster}" preload="none" loop playsinline class="absolute inset-0 w-full h-full object-cover"></video>
                    <div class="absolute inset-0 bg-black/40 transition-opacity duration-300" id="overlay-${i}"></div>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 pointer-events-none"></div>
                    <div class="absolute bottom-4 left-4 right-4 pointer-events-none">
                        <h4 class="text-white font-bold text-sm drop-shadow-lg truncate">${vidData.title || ''}</h4>
                    </div>
                `;
            }

            el.addEventListener("click", () => {
                if (vidData.isPlaceholder) {
                    if (currentIndex !== i) {
                        currentIndex = i;
                        updateCarouselState();
                    }
                    return;
                }
                
                if (currentIndex === i) {
                    const video = el.querySelector('video');
                    const overlay = el.querySelector(`#overlay-${i}`);
                    if (video.paused) {
                        // Pause todos los demas
                        document.querySelectorAll('#ugc-3d-track video').forEach(v => v.pause());
                        video.play().catch(e=>console.log(e));
                        overlay.style.opacity = '0';
                    } else {
                        video.pause();
                        overlay.style.opacity = '1';
                    }
                } else {
                    currentIndex = i;
                    updateCarouselState();
                }
            });

            track.appendChild(el);
        });

        updateCarouselState();
    }

    function updateCarouselState() {
        const items = track.querySelectorAll('.carousel-item');
        if (!items.length) return;

        items.forEach((item, i) => {
            const video = item.querySelector('video');
            const overlay = item.querySelector(`#overlay-${i}`);
            
            // Pausar siempre al cambiar slide
            if (video && !video.paused) {
                video.pause();
                overlay.style.opacity = '1';
            }

            if (i === currentIndex) {
                // ACTIVE CENTER
                item.style.transform = `translateX(0) translateZ(0) rotateY(0)`;
                item.style.opacity = `1`;
                item.style.zIndex = `10`;
                item.style.filter = `none`;
            } else if (i === currentIndex - 1) {
                // LEFT
                item.style.transform = `translateX(-45%) translateZ(-150px) rotateY(25deg)`;
                item.style.opacity = `0.5`;
                item.style.zIndex = `5`;
                item.style.filter = `blur(2px)`;
            } else if (i === currentIndex + 1) {
                // RIGHT
                item.style.transform = `translateX(45%) translateZ(-150px) rotateY(-25deg)`;
                item.style.opacity = `0.5`;
                item.style.zIndex = `5`;
                item.style.filter = `blur(2px)`;
            } else {
                // HIDDEN
                item.style.transform = `translateX(${i < currentIndex ? '-80%' : '80%'}) translateZ(-300px) rotateY(${i < currentIndex ? '45deg' : '-45deg'})`;
                item.style.opacity = `0`;
                item.style.zIndex = `1`;
                item.style.filter = `blur(4px)`;
                item.style.pointerEvents = `none`;
            }
        });
    }

    prevBtn.addEventListener("click", () => {
        if (currentIndex > 0) {
            currentIndex--;
            updateCarouselState();
        }
    });

    nextBtn.addEventListener("click", () => {
        if (currentIndex < currentVideos.length - 1) {
            currentIndex++;
            updateCarouselState();
        }
    });

    // DRAG / SWIPE LOGIC
    let isDragging = false;
    let startX = 0;
    let endX = 0;

    track.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
    });
    
    document.addEventListener('mouseup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        endX = e.clientX;
        handleSwipe();
    });

    track.addEventListener('touchstart', (e) => {
        isDragging = true;
        startX = e.touches[0].clientX;
    }, {passive: true});

    document.addEventListener('touchend', (e) => {
        if (!isDragging) return;
        isDragging = false;
        endX = e.changedTouches[0].clientX;
        handleSwipe();
    });

    function handleSwipe() {
        const diff = startX - endX;
        if (Math.abs(diff) > 50) { // Umbral de 50px
            if (diff > 0 && currentIndex < currentVideos.length - 1) {
                // Swipe a la izquierda -> Next
                currentIndex++;
                updateCarouselState();
            } else if (diff < 0 && currentIndex > 0) {
                // Swipe a la derecha -> Prev
                currentIndex--;
                updateCarouselState();
            }
        }
    }

    // Expuesto globalmente para ser invocado desde portfolio-section.js
    window.initUGC3DCarousel = function() {
        // Reset state and pause any playing video before reloading
        document.querySelectorAll('#ugc-3d-track video').forEach(v => v.pause());
        currentIndex = 0;
        
        // Siempre recargar para obtener los ǧltimos videos publicados
        loadUGCVideos();
    };
    
    window.stopUGC3DCarousel = function() {
        document.querySelectorAll('#ugc-3d-track video').forEach(v => {
            v.pause();
        });
        const overlays = document.querySelectorAll('[id^="overlay-"]');
        overlays.forEach(o => o.style.opacity = '1');
    };
});
