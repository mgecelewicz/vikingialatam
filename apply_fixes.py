import re
import codecs

with codecs.open("portfolio-section.js", "r", "utf-8") as f:
    js = f.read()

# 1. Intersection Observer for cards
obs_js = """
        // --- MOBILE CARDS INTERSECTION OBSERVER ---
        if (window.matchMedia('(max-width: 767px)').matches) {
            if ('IntersectionObserver' in window) {
                const cardObserver = new IntersectionObserver((entries, observer) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-in-view');
                            observer.unobserve(entry.target);
                        }
                    });
                }, { threshold: 0.15, rootMargin: '0px 0px -40px' });
                
                const cards = document.querySelectorAll('#portfolio-cards-wrapper .portfolio-card');
                cards.forEach(card => cardObserver.observe(card));
            } else {
                // Fallback
                document.querySelectorAll('#portfolio-cards-wrapper .portfolio-card').forEach(card => {
                    card.classList.add('is-in-view');
                });
            }
        }
"""
# Insert near the end of DOMContentLoaded (before the last `});`)
js = re.sub(r'(isMobile = window\.innerWidth <= 1024;\s+resizeCanvases\(\);\s+initCards\(\);)', r'\1\n' + obs_js, js)

# Fix connector duplication (if any) and set opacity
js = js.replace('setOpacity(connector, Math.min(1, p * 2));', '')
js = js.replace('setOpacity(connector, 0);', '') # We'll re-insert it properly in the reset section

# Inside applyMobileTimeline, add the missing assignments:
js = js.replace('setOpacity(indicator, 0);', 'setOpacity(indicator, 0);\n                setOpacity(connector, 0);')
# We have a global reset at the top of applyMobileTimeline for connector
js = js.replace('if(scanline) { setOpacity(scanline, 0); setTransform(scanline, \'none\'); }', 'if(scanline) { setOpacity(scanline, 0); setTransform(scanline, \'none\'); }\n            if(connector) { setOpacity(connector, 0); }')

# 2. Partículas Invisibles
js = js.replace('const particlesCore = document.getElementById("mobile-particles-container");', 'const particlesCore = document.getElementById("mobile-particles-container");\n            if(particlesCore) particlesCore.classList.remove("opacity-0");')
# In states < 65%
js = re.sub(r'(setOpacity\(particles, 0\);)', r'\1\n                setOpacity(particlesCore, 0);', js)
# In 65-84%
js = js.replace('setOpacity(particles, p);', 'setOpacity(particles, p);\n                setOpacity(particlesCore, Math.min(1, p*1.5));')
# In 84-100%
js = js.replace('setOpacity(particles, Math.max(0, 1 - p*2));', 'setOpacity(particles, Math.max(0, 1 - p*2));\n                setOpacity(particlesCore, Math.max(0, 1 - p*2));')

# 3. Cuña negra en el vikingo
js = js.replace('setClip(layerDigi, `polygon(0 ${p*30}%, 100% ${p*40}%, 100% 100%, 0 100%)`);', 'setClip(layerDigi, \'none\');')

# 4. Conector in 84-100%
connector_code = """
                if (connector) {
                    const cp = Math.max(0, Math.min(1, (p - 0.45) / 0.35));
                    setOpacity(connector, cp);
                    setTransform(connector, 'translateX(-50%) scaleY(' + cp + ')');
                    connector.style.transformOrigin = 'top center';
                }
"""
js = js.replace('// Activar animación glow', connector_code + '\n                // Activar animación glow')

# Remove duplicate connector opacity=0 that might have been added by my regex
js = js.replace('setOpacity(connector, 0);\n                setOpacity(connector, 0);', 'setOpacity(connector, 0);')

# 5. Scanline del glitch
js = js.replace('setTransform(scanline, `translateY(${(p*100) * 8}vh)`);', 'setTransform(scanline, \'translateY(\' + (12 + p*65) + \'vh)\');')
# Desplazamientos mínimos perceptibles a 3-6px
js = js.replace('Math.sin(p*20)*5', 'Math.sin(p*20)*6')
js = js.replace('Math.cos(p*25)*-6', 'Math.cos(p*25)*-5')
js = js.replace('Math.sin(p*30)*7', 'Math.sin(p*30)*4')

with codecs.open("portfolio-section.js", "w", "utf-8") as f:
    f.write(js)

# HTML for Badges
with codecs.open("index.html", "r", "utf-8") as f:
    html = f.read()

badges = ['UGC', 'CM', 'IA', 'ED', 'MKT', 'V']
for i, badge in enumerate(badges):
    # Encontrar <div class="card-thumb-glow"></div> en cada card
    html = re.sub(
        r'<div class="card-thumb-glow"></div>',
        f'<div class="card-thumb-glow"><span class="mobile-card-badge">{badge}</span></div>',
        html,
        count=1
    )

with codecs.open("index.html", "w", "utf-8") as f:
    f.write(html)

# CSS for Badges
with codecs.open("portfolio-section.css", "r", "utf-8") as f:
    css = f.read()

css = css.replace('.card-thumb-glow::after {\n        content: "";', '.card-thumb-glow::after {\n        content: none; /* Removed dot */')
css += """
.mobile-card-badge {
    font-size: 9px;
    font-weight: 700;
    color: #00E5FF;
    letter-spacing: 0.05em;
    text-align: center;
}
"""

with codecs.open("portfolio-section.css", "w", "utf-8") as f:
    f.write(css)

print("Fixes applied.")
