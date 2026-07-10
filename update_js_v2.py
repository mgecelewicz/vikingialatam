import re

with open("portfolio-section.js", "r", encoding="utf-8") as f:
    js = f.read()

# Replace applyMobileTimeline entirely
new_timeline = """
        function applyMobileTimeline(p) {
            // Helpers
            const setOpacity = (el, val) => { if(el) el.style.opacity = val; };
            const setTransform = (el, val) => { if(el) el.style.transform = val; };
            const setClip = (el, val) => { if(el) el.style.clipPath = val; };

            const layerReal = document.getElementById("mobile-layer-real");
            const layerDigi = document.getElementById("mobile-layer-digi");
            const glitchWrapper = document.getElementById("mobile-glitch-wrapper");
            const scanline = document.getElementById("mobile-glitch-scanline");
            
            const particlesCore = document.getElementById("mobile-particles-container");
            const logoMain = document.getElementById("mobile-logo-main");
            const logoSub = document.getElementById("mobile-logo-sub");
            const connector = document.getElementById("mobile-connector-line");
            const indicator = document.getElementById("mobile-scrolldown-indicator");
            const textSeq = document.getElementById("mobile-text-sequence");

            // Resets generales rápidos
            if(indicator) setOpacity(indicator, 0);
            if(connector) setOpacity(connector, 0);

            // 1. Mariano Real (0% - 16%)
            if (p < 0.16) {
                setOpacity(layerReal, 1);
                setOpacity(layerDigi, 0);
                if(glitchWrapper) {
                    glitchWrapper.classList.remove("glitch-active");
                    setOpacity(glitchWrapper, 0);
                }
                if(indicator) {
                    setOpacity(indicator, 1 - (p * 5)); 
                }
                if(particlesCore) setOpacity(particlesCore, 0);
            } 
            // 2. Glitch (16% - 29%)
            else if (p >= 0.16 && p < 0.29) {
                const gp = (p - 0.16) / 0.13; // 0 to 1
                setOpacity(layerReal, Math.random() > 0.5 ? 0.8 : 1);
                setOpacity(layerDigi, 0);
                
                if(glitchWrapper) {
                    glitchWrapper.classList.add("glitch-active");
                    setOpacity(glitchWrapper, 1);
                }
                if(scanline) {
                    setTransform(scanline, 'translateY(' + (12 + gp * 65) + 'vh)');
                }
                if(particlesCore) setOpacity(particlesCore, 0);
            }
            // 3. Vikingo Digital (29% - 65%)
            else if (p >= 0.29 && p < 0.65) {
                setOpacity(layerReal, 0);
                if(glitchWrapper) {
                    glitchWrapper.classList.remove("glitch-active");
                    setOpacity(glitchWrapper, 0);
                }
                setOpacity(layerDigi, 1);
                setClip(layerDigi, 'none');
                if(particlesCore) setOpacity(particlesCore, 0);
            }
            // 4. Desintegración (65% - 84%)
            else if (p >= 0.65 && p < 0.84) {
                const dp = (p - 0.65) / 0.19; // 0 to 1
                setOpacity(layerReal, 0);
                
                // Efecto de desvanecimiento suave mientras se corta
                setOpacity(layerDigi, 1 - (dp * 0.4));
                
                // Corte de abajo hacia arriba (100% es completo, 0% es cortado)
                const cut = dp * 100;
                setClip(layerDigi, `polygon(0 0, 100% 0, 100% ${100 - cut}%, 0 ${100 - cut}%)`);
                
                // Partículas nacen y suben
                if(particlesCore) {
                    setOpacity(particlesCore, Math.min(1, dp * 2));
                    setTransform(particlesCore, `translateY(-${dp * 10}vh)`);
                }
            }
            // 5. Transición final a Logo (84% - 100%)
            else {
                setOpacity(layerReal, 0);
                setOpacity(layerDigi, 0);
                if(particlesCore) {
                    setOpacity(particlesCore, Math.max(0, 1 - ((p - 0.84)/0.16) * 1.5));
                }
            }
            
            // Lógica de Logo y Secuencia de Texto
            if (p < 0.84) {
                if(textSeq) setOpacity(textSeq, 0);
                if(textSeq) textSeq.classList.remove('logo-revealed');
            } else {
                if(textSeq) {
                    const lp = (p - 0.84) / 0.16;
                    setOpacity(textSeq, lp);
                    setTransform(textSeq, `translateY(${8 - lp*8}px)`);
                    
                    if (lp > 0.1 && !textSeq.classList.contains('logo-revealed')) {
                        textSeq.classList.add('logo-revealed');
                    }
                }
                
                // Conector
                if (connector) {
                    const cp = Math.max(0, Math.min(1, (p - 0.85) / 0.15));
                    setOpacity(connector, cp);
                    setTransform(connector, 'translateX(-50%) scaleY(' + cp + ')');
                    connector.style.transformOrigin = 'top center';
                }
            }
        }
"""
js = re.sub(r'function applyMobileTimeline\(p\) \{.*?\n        \}', new_timeline.strip(), js, flags=re.DOTALL)

with open("portfolio-section.js", "w", encoding="utf-8") as f:
    f.write(js)

print("JS Timeline updated.")
