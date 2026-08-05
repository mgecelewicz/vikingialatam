document.addEventListener("DOMContentLoaded", () => {
    const ugcModal = document.getElementById("ugc-modal");
    const ugcCloseBtn = document.getElementById("ugc-modal-close");
    const ugcGalleryGrid = document.getElementById("ugc-gallery-grid");
    const linkUgc = document.getElementById("link-ugc"); // Link de la sección contacto

    // Export function so portfolio-section.js can call it
    window.openUgcModal = function() {
        if (!ugcModal) return;
        ugcModal.classList.remove("opacity-0", "pointer-events-none");
        document.body.style.overflow = "hidden"; // Prevent background scrolling
        // Siempre recargar data
        loadUgcData();
    };

    function closeUgcModal() {
        if (!ugcModal) return;
        ugcModal.classList.add("opacity-0", "pointer-events-none");
        document.body.style.overflow = ""; // Restore scrolling
        pauseAllUgcVideos();
    }

    if (ugcCloseBtn) {
        ugcCloseBtn.addEventListener("click", closeUgcModal);
    }

    // Intercept contact link
    if (linkUgc) {
        linkUgc.addEventListener("click", (e) => {
            e.preventDefault();
            openUgcModal();
        });
    }

    // Close on escape
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && ugcModal && !ugcModal.classList.contains("opacity-0")) {
            closeUgcModal();
        }
    });

    async function loadUgcData() {
        try {
            // Check if JSON exists, otherwise use fallback data to prevent breaking
            const response = await fetch(`assets/data/portfolio-videos.json?v=${Date.now()}`, { cache: "no-store" });
            const data = await response.json();
            const portfolioVideos = data.filter(video => video.show_in_portfolio === true);
            renderGallery(portfolioVideos);
            generateJsonLD(portfolioVideos);
        } catch (err) {
            console.error("Error loading UGC data:", err);
            ugcGalleryGrid.innerHTML = `<p class="text-white">Error cargando galería UGC. Por favor, revisa más tarde.</p>`;
        }
    }

    function renderGallery(videos) {
        ugcGalleryGrid.innerHTML = "";
        videos.forEach((vid, index) => {
            const card = document.createElement("div");
            card.className = "ugc-card relative flex flex-col bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-viking-cyan/30 transition-all duration-300 group";
            
            card.innerHTML = `
                <div class="relative w-full aspect-[9/16] bg-black overflow-hidden flex items-center justify-center cursor-pointer" onclick="toggleUgcVideo(${index})">
                    <!-- Poster -->
                    <img id="ugc-poster-${index}" src="${vid.poster}" alt="${vid.title}" class="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 z-10" loading="lazy" onerror="this.src='assets/video1_frame_0_from_capcut.png'">
                    
                    <!-- Video -->
                    <video id="ugc-video-${index}" src="${vid.video}" class="absolute inset-0 w-full h-full object-cover z-0 opacity-0" preload="none" muted loop playsinline></video>
                    
                    <!-- Play Overlay -->
                    <div id="ugc-play-overlay-${index}" class="absolute inset-0 bg-black/40 z-20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div class="bg-viking-cyan/20 p-4 rounded-full backdrop-blur-sm border border-viking-cyan/50 text-white">
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16"><path d="M11.596 8.697l-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393z"/></svg>
                        </div>
                    </div>

                    <!-- Platform Badge -->
                    <div class="absolute top-4 left-4 z-30 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-[10px] tracking-widest uppercase text-viking-cyan">
                        ${vid.category}
                    </div>
                </div>
                
                <div class="p-6 flex flex-col flex-grow">
                    <h3 class="text-xl font-bold tracking-wider text-white mb-2 uppercase">${vid.title}</h3>
                    <p class="text-sm text-gray-400 mb-4 flex-grow">${vid.description}</p>
                    
                    <div class="flex items-center justify-between mt-auto">
                        <span class="text-xs text-viking-gold tracking-widest uppercase">${vid.platform || 'UGC'}</span>
                        <a href="${VIKING_LINKS.whatsapp}" target="_blank" rel="noopener noreferrer" class="text-xs tracking-wider uppercase text-white hover:text-viking-cyan transition-colors border-b border-viking-cyan/30 pb-1">
                            ${vid.ctaLabel || 'Consultar'}
                        </a>
                    </div>
                </div>
            `;

            // Hover to play for desktop
            const videoContainer = card.querySelector(".aspect-\\[9\\/16\\]");
            const videoEl = card.querySelector("video");
            
            if (window.matchMedia("(hover: hover)").matches) {
                videoContainer.addEventListener("mouseenter", () => {
                    playUgcVideo(index);
                });
                videoContainer.addEventListener("mouseleave", () => {
                    pauseUgcVideo(index);
                });
            }

            ugcGalleryGrid.appendChild(card);
        });
    }

    window.toggleUgcVideo = function(index) {
        const video = document.getElementById(`ugc-video-${index}`);
        if (!video) return;
        
        if (video.paused) {
            playUgcVideo(index);
        } else {
            pauseUgcVideo(index);
        }
    };

    function playUgcVideo(index) {
        const video = document.getElementById(`ugc-video-${index}`);
        const poster = document.getElementById(`ugc-poster-${index}`);
        const overlay = document.getElementById(`ugc-play-overlay-${index}`);
        
        if (!video) return;

        // Pause others if playing
        pauseAllUgcVideos(index);

        video.style.opacity = "1";
        video.play().then(() => {
            if (poster) poster.style.opacity = "0";
            if (overlay) overlay.style.display = "none";
        }).catch(err => {
            console.warn("Autoplay prevented or video not found:", err);
            video.style.opacity = "0";
        });
    }

    function pauseUgcVideo(index) {
        const video = document.getElementById(`ugc-video-${index}`);
        const poster = document.getElementById(`ugc-poster-${index}`);
        const overlay = document.getElementById(`ugc-play-overlay-${index}`);
        
        if (!video) return;
        video.pause();
        video.style.opacity = "0";
        if (poster) poster.style.opacity = "1";
        if (overlay) overlay.style.display = "flex";
    }

    function pauseAllUgcVideos(exceptIndex = -1) {
        const videos = ugcGalleryGrid.querySelectorAll("video");
        videos.forEach((vid, idx) => {
            if (idx !== exceptIndex) {
                pauseUgcVideo(idx);
            }
        });
    }

    function generateJsonLD(videos) {
        // Remove existing schema if any
        let existingSchema = document.getElementById('ugc-video-schema');
        if (existingSchema) {
            existingSchema.remove();
        }
        
        const videoObjects = videos.map(v => {
            const obj = {
                "@type": "VideoObject",
                "name": v.seoTitle || v.title,
                "thumbnailUrl": new URL(v.poster, window.location.href).href,
                "uploadDate": new Date().toISOString().split('T')[0],
                "contentUrl": new URL(v.optimizedVideo || v.video, window.location.href).href,
                "duration": `PT${Math.round(v.duration_sec || 0)}S`
            };
            
            const desc = v.seoDescription || v.description;
            if (desc) obj.description = desc;
            
            if (v.seoKeywords) obj.keywords = v.seoKeywords;
            if (v.primaryUgcType || v.category) obj.genre = v.primaryUgcType || v.category;
            if (v.transcriptSummary) obj.transcript = v.transcriptSummary;
            if (v.detectedProductOrService) obj.about = { "@type": "Thing", "name": v.detectedProductOrService };
            if (v.detectedBrand) obj.producer = { "@type": "Organization", "name": v.detectedBrand };
            
            return obj;
        });
        
        if (videoObjects.length > 0) {
            const script = document.createElement('script');
            script.id = 'ugc-video-schema';
            script.type = 'application/ld+json';
            script.textContent = JSON.stringify({
                "@context": "https://schema.org",
                "@graph": videoObjects
            }, null, 2);
            document.head.appendChild(script);
        }
    }
});
