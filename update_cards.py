import re

css = """
/* --- Phase 1B: Rediseño Cards Mobile (<=767px) --- */
@media (max-width: 767px) {
    #portfolio-cards-wrapper {
        display: flex !important;
        flex-direction: column !important;
        gap: 40px !important;
        width: calc(100vw - 40px) !important;
        margin-left: auto !important;
        margin-right: auto !important;
        perspective: none !important;
        transform: none !important;
        opacity: 1 !important;
    }
    .portfolio-card {
        width: 100% !important;
        background-color: #0A0A0F !important;
        border: 1px solid #D4AF37 !important;
        border-radius: 6px !important;
        position: relative !important;
        overflow: visible !important;
        display: flex !important;
        flex-direction: column !important;
        box-shadow: 0 0 10px rgba(0,229,255,0.1) !important;
        
        /* Animación de entrada */
        opacity: 0;
        transform: translateY(18px);
        transition: opacity 0.6s ease-out, transform 0.6s ease-out;
    }
    .portfolio-card.is-in-view {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
    
    /* Borde / Marco animado */
    .portfolio-card::before {
        content: "";
        position: absolute;
        top: 0; left: 0; right: 0; height: 1px;
        background: linear-gradient(90deg, transparent, #00E5FF, transparent);
        z-index: 10;
        transform: translateX(-100%);
    }
    .portfolio-card.is-in-view::before {
        animation: cardBorderSweep 1.5s ease-in-out forwards;
    }
    @keyframes cardBorderSweep {
        to { transform: translateX(100%); }
    }
    
    .card-holographic-frame, .card-top-edge {
        display: none !important;
    }
    .card-image-box {
        width: 100% !important;
        aspect-ratio: 16 / 9 !important;
        position: relative !important;
        border-top-left-radius: 5px;
        border-top-right-radius: 5px;
        overflow: visible !important;
    }
    .card-image-box img {
        border-top-left-radius: 5px;
        border-top-right-radius: 5px;
    }
    .card-thumb-img {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
        transition: transform 0.3s ease !important;
    }
    .portfolio-card:active .card-thumb-img {
        transform: scale(1.025) !important;
    }
    
    /* Icono circular centrado en la unión */
    .card-thumb-glow {
        position: absolute !important;
        bottom: 0 !important;
        left: 50% !important;
        transform: translate(-50%, 50%) !important;
        width: 28px !important;
        height: 28px !important;
        background-color: #0A0A0F !important;
        border: 1px solid #00E5FF !important;
        border-radius: 50% !important;
        z-index: 20 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-shadow: 0 0 8px rgba(0,229,255,0.4) !important;
        opacity: 1 !important;
    }
    .card-thumb-glow::after {
        content: "";
        width: 8px;
        height: 8px;
        background-color: #D4AF37;
        border-radius: 50%;
    }
    .portfolio-card.is-in-view .card-thumb-glow {
        animation: pulseIcon 1.5s ease-out;
    }
    @keyframes pulseIcon {
        0%, 100% { box-shadow: 0 0 8px rgba(0,229,255,0.4); }
        50% { box-shadow: 0 0 16px rgba(0,229,255,0.8); }
    }

    .card-text-box {
        padding: 24px 20px 20px 20px !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 8px !important;
    }
    .card-title {
        color: #D4AF37 !important;
        font-size: 16px !important;
        font-weight: 700 !important;
        margin: 0 !important;
        text-shadow: none !important;
    }
    .card-subtitle {
        color: #A0A0A0 !important;
        font-size: 12px !important;
        margin: 0 !important;
        margin-bottom: 8px !important;
        font-weight: 400 !important;
    }
    .card-action {
        color: #00E5FF !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
        margin-top: auto !important;
        text-shadow: none !important;
    }
    .card-action svg {
        width: 14px !important;
        height: 14px !important;
    }
}
"""

with open("portfolio-section.css", "a", encoding="utf-8") as f:
    f.write(css)

# Update JS for IntersectionObserver
with open("portfolio-section.js", "r", encoding="utf-8") as f:
    js = f.read()

obs_js = """
        // --- MOBILE CARDS INTERSECTION OBSERVER ---
        if (isMobile && window.innerWidth <= 767) {
            const cardObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-in-view');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });
            
            document.querySelectorAll('.portfolio-card').forEach(card => {
                cardObserver.observe(card);
            });
        }
"""

js = js.replace('// --- SETUP DE MODAL DE VIDEO ---', obs_js + '\n        // --- SETUP DE MODAL DE VIDEO ---')

with open("portfolio-section.js", "w", encoding="utf-8") as f:
    f.write(js)

print("Cards Mobile CSS and JS updated.")
