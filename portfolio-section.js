// portfolio-section.js

// MODO CALIBRACIÓN (Regla 3)
// Cambia esto a false cuando termines de afinar las coordenadas --eye-origin-x / --eye-origin-y
const DEBUG_PORTFOLIO = true;

document.addEventListener("DOMContentLoaded", () => {
    const portfolio = document.getElementById("portfolio");
    if (!portfolio) return;

    const vikingWrapper = document.querySelector(".portfolio-viking-wrapper");
    const vikingImg = document.querySelector(".portfolio-viking-img");
    const eyeOrigin = document.getElementById("portfolio-eye-origin");
    const cards = document.querySelectorAll(".portfolio-card");
    const svgRays = document.getElementById("portfolio-rays-svg");
    const particlesContainer = document.getElementById("portfolio-particles");
    const debugContainer = document.getElementById("portfolio-debug");

    if(DEBUG_PORTFOLIO && debugContainer) {
        debugContainer.classList.remove('hidden');
    }

    // 1. GENERAR PARTÍCULAS SUTILES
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

    // 2. CREAR RAYOS SVG (Líneas dinámicas)
    const rays = [];
    cards.forEach((card, i) => {
        // SVG namespaces
        const ns = "http://www.w3.org/2000/svg";
        const line = document.createElementNS(ns, "line");
        line.setAttribute("class", `portfolio-ray ray-${i}`);
        if(svgRays) svgRays.appendChild(line);
        rays.push(line);

        // Interaction Listeners para iluminar rayos en hover
        card.addEventListener("mouseenter", () => {
            if(portfolio.classList.contains("step-5-cards")) {
                portfolio.classList.add(`hover-card-${i}`);
            }
        });
        card.addEventListener("mouseleave", () => {
            portfolio.classList.remove(`hover-card-${i}`);
        });
    });

    // Función crucial que recalcula matemáticamente los vectores visuales
    function updateRayVectors() {
        if(!eyeOrigin || cards.length === 0 || !portfolio) return;
        
        const portRect = portfolio.getBoundingClientRect();
        const eyeRect = eyeOrigin.getBoundingClientRect();
        
        // El SVG ocupa todo el portfolio, así que las coordenadas son relativas al portfolio rect
        const x1 = eyeRect.left - portRect.left + (eyeRect.width / 2);
        const y1 = eyeRect.top - portRect.top + (eyeRect.height / 2);

        cards.forEach((card, i) => {
            const cardRect = card.getBoundingClientRect();
            // Apuntar al borde derecho de la tarjeta (centro vertical)
            const x2 = cardRect.right - portRect.left;
            const y2 = cardRect.top - portRect.top + (cardRect.height / 2);

            if(rays[i]) {
                rays[i].setAttribute("x1", x1);
                rays[i].setAttribute("y1", y1);
                rays[i].setAttribute("x2", x2);
                rays[i].setAttribute("y2", y2);
            }

            // MODO DEPURACIÓN VISUAL
            if(DEBUG_PORTFOLIO && debugContainer) {
                // Se limpia en cada pass y se dibuja abajo
            }
        });

        // Dibujo de Debug (Regla 3)
        if(DEBUG_PORTFOLIO && debugContainer) {
            debugContainer.innerHTML = ''; 
            
            // Bounding Box del Vikingo
            const vwRect = vikingImg.getBoundingClientRect();
            const vwBox = document.createElement('div');
            vwBox.style.left = (vwRect.left - portRect.left) + 'px';
            vwBox.style.top = (vwRect.top - portRect.top) + 'px';
            vwBox.style.width = vwRect.width + 'px';
            vwBox.style.height = vwRect.height + 'px';
            vwBox.style.border = '2px dashed red';
            vwBox.style.position = 'absolute';
            vwBox.style.pointerEvents = 'none';
            vwBox.innerHTML = '<span style="color:red; background:black; font-size:10px; position:absolute; top:0; left:0;">Viking Bounds</span>';
            debugContainer.appendChild(vwBox);

            // Origen del Ojo Exacto
            const eBox = document.createElement('div');
            eBox.style.left = x1 + 'px';
            eBox.style.top = y1 + 'px';
            eBox.style.width = '12px';
            eBox.style.height = '12px';
            eBox.style.background = 'cyan';
            eBox.style.borderRadius = '50%';
            eBox.style.position = 'absolute';
            eBox.style.transform = 'translate(-50%, -50%)';
            eBox.style.pointerEvents = 'none';
            eBox.style.boxShadow = '0 0 10px white';
            eBox.innerHTML = '<span style="color:cyan; background:black; font-size:10px; position:absolute; top:15px; left:-20px; white-space:nowrap;">Origin</span>';
            debugContainer.appendChild(eBox);

            // Destinos en las Cards
            cards.forEach(card => {
                const cRect = card.getBoundingClientRect();
                const x2 = cRect.right - portRect.left;
                const y2 = cRect.top - portRect.top + (cRect.height/2);
                const tgt = document.createElement('div');
                tgt.style.left = x2 + 'px';
                tgt.style.top = y2 + 'px';
                tgt.style.width = '8px';
                tgt.style.height = '8px';
                tgt.style.background = '#ffd700';
                tgt.style.position = 'absolute';
                tgt.style.transform = 'translate(-50%, -50%)';
                tgt.style.pointerEvents = 'none';
                debugContainer.appendChild(tgt);
            });
        }
    }

    // Escuchadores pasivos para mantener precisión si cambia el tamaño
    window.addEventListener("resize", updateRayVectors);
    
    // ResizeObserver ayuda si CSS flex cambia tamaños sutilmente
    const resizeObserver = new ResizeObserver(() => { updateRayVectors(); });
    resizeObserver.observe(portfolio);

    // 3. SECUENCIA CINEMÁTICA CON INTERSECTION OBSERVER
    const observerOptions = {
        root: null,
        rootMargin: "0px",
        threshold: 0.3 // Dispara cuando 30% está visible
    };

    const sequenceObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !portfolio.classList.contains("sequence-started")) {
                // Bloquea repeticiones
                portfolio.classList.add("sequence-started");
                
                // Recalcula vectores antes de animar rayos
                updateRayVectors();

                // Coreografía de Clases (Timing exacto según Regla de Animación)
                
                // Step 1: Vikingo aparece (Inmediato al intersectar)
                portfolio.classList.add("step-1-viking");

                // Step 2: Glow dorado ilumina el contorno
                setTimeout(() => { portfolio.classList.add("step-2-glow"); }, 600);

                // Step 3: Ojos encienden cyan
                setTimeout(() => { 
                    portfolio.classList.add("step-3-eyes"); 
                    updateRayVectors(); // Ajuste seguro
                }, 1200);

                // Step 4: Rayos salen disparados
                setTimeout(() => { portfolio.classList.add("step-4-rays"); }, 1600);

                // Step 5: Cards entran una por una
                setTimeout(() => { portfolio.classList.add("step-5-cards"); }, 2000);

                // Deja de observar para no consumir recursos
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Pequeño retardo inicial para asegurar que el DOM pintó dimensiones
    setTimeout(() => {
        updateRayVectors();
        sequenceObserver.observe(portfolio);
    }, 100);
});
