import re

new_func = """        function applyMobileTimeline() {
            const scrollContainer = document.getElementById("mobile-scroll-container");
            if (!scrollContainer) return;
            
            const rect = scrollContainer.getBoundingClientRect();
            const startScroll = window.scrollY - scrollContainer.offsetTop;
            const scrollableHeight = scrollContainer.offsetHeight - window.innerHeight;
            
            let progress = 0;
            if (scrollableHeight > 0) {
                progress = Math.max(0, Math.min(1, startScroll / scrollableHeight));
            }
            
            const layerReal = document.getElementById("mobile-layer-real");
            const layerTrans = document.getElementById("mobile-layer-trans-wrapper");
            const layerDigi = document.getElementById("mobile-layer-digi-wrapper");
            
            // Slices para glitch
            const slice1 = document.getElementById("mobile-layer-trans-slice1");
            const slice2 = document.getElementById("mobile-layer-trans-slice2");
            const slice3 = document.getElementById("mobile-layer-trans-slice3");
            const scanline = document.getElementById("mobile-glitch-scanline");
            
            const particles = document.getElementById("mobile-disintegration-particles");
            const particlesCore = document.getElementById("mobile-particles-container");
            const energyField = document.getElementById("mobile-energy-field");
            
            const textSeq = document.getElementById("mobile-text-sequence");
            const logoMain = document.getElementById("mobile-logo-main");
            const logoSub = document.getElementById("mobile-logo-sub");
            const indicator = document.getElementById("mobile-scrolldown-indicator");
            
            const setOpacity = (el, val) => { if (el) el.style.opacity = val; };
            const setFilter = (el, val) => { if (el) el.style.filter = val; };
            const setTransform = (el, val) => { if (el) el.style.transform = val; };
            const setClip = (el, val) => { if (el) el.style.clipPath = val; };

            // Reset
            setFilter(layerReal, 'none');
            setTransform(layerReal, 'none');
            setFilter(layerTrans, 'none');
            setTransform(layerTrans, 'none');
            setClip(layerTrans, 'none');
            setFilter(layerDigi, 'none');
            setTransform(layerDigi, 'none');
            setClip(layerDigi, 'none');
            
            if(slice1) { setOpacity(slice1, 0); setClip(slice1, 'none'); setTransform(slice1, 'none'); setFilter(slice1, 'none'); }
            if(slice2) { setOpacity(slice2, 0); setClip(slice2, 'none'); setTransform(slice2, 'none'); setFilter(slice2, 'none'); }
            if(slice3) { setOpacity(slice3, 0); setClip(slice3, 'none'); setTransform(slice3, 'none'); setFilter(slice3, 'none'); }
            if(scanline) { setOpacity(scanline, 0); setTransform(scanline, 'none'); }

            if(textSeq) textSeq.style.pointerEvents = "none";

            // 0-16%: Mariano estable
            if (progress < 0.16) {
                setOpacity(layerReal, 1);
                setOpacity(layerTrans, 0);
                setOpacity(layerDigi, 0);
                setOpacity(particles, 0);
                setOpacity(energyField, 0);
                setOpacity(textSeq, 0);
                setOpacity(indicator, 1 - (progress/0.16));
            }
            // 16-29%: Glitch / Interferencia
            else if (progress < 0.29) {
                const p = (progress - 0.16) / 0.13;
                setOpacity(layerReal, 1 - p*0.5); // mantiene fondo real parcialmente
                setOpacity(layerTrans, p);
                
                // Deterministic function based on p for glitch
                const glitchIntensity = Math.sin(p * Math.PI * 8); // oscillates
                
                if (Math.abs(glitchIntensity) > 0.4) {
                    // Activar slices
                    setOpacity(slice1, 1);
                    setOpacity(slice2, 1);
                    setOpacity(slice3, 1);
                    
                    // Slice 1: top band
                    const y1 = 30 + Math.sin(p * 50) * 10;
                    setClip(slice1, `polygon(0 ${y1}%, 100% ${y1}%, 100% ${y1+4}%, 0 ${y1+4}%)`);
                    setTransform(slice1, `translateX(${Math.sin(p*20)*5}px)`);
                    setFilter(slice1, 'drop-shadow(3px 0 0 rgba(0,229,255,0.8))');
                    
                    // Slice 2: middle band
                    const y2 = 50 + Math.cos(p * 40) * 15;
                    setClip(slice2, `polygon(0 ${y2}%, 100% ${y2}%, 100% ${y2+2}%, 0 ${y2+2}%)`);
                    setTransform(slice2, `translateX(${Math.cos(p*25)*-6}px)`);
                    setFilter(slice2, 'drop-shadow(-3px 0 0 rgba(212,175,55,0.8))');
                    
                    // Slice 3: small microcut
                    const y3 = 60 + Math.sin(p * 80) * 20;
                    setClip(slice3, `polygon(0 ${y3}%, 100% ${y3}%, 100% ${y3+1}%, 0 ${y3+1}%)`);
                    setTransform(slice3, `translateX(${Math.sin(p*30)*7}px)`);
                    
                    // Scanline
                    setOpacity(scanline, 0.5);
                    setTransform(scanline, `translateY(${(p*100) * 8}vh)`);
                } else {
                    setOpacity(slice1, 0);
                    setOpacity(slice2, 0);
                    setOpacity(slice3, 0);
                    setOpacity(scanline, 0);
                }
                
                setOpacity(layerDigi, 0);
                setOpacity(particles, 0);
                setOpacity(energyField, 0);
                setOpacity(textSeq, 0);
                setOpacity(indicator, 0);
            }
            // 29-48%: Transformación al digital
            else if (progress < 0.48) {
                const p = (progress - 0.29) / 0.19;
                setOpacity(layerReal, 0);
                setOpacity(layerTrans, 1 - p);
                setOpacity(layerDigi, p);
                
                if (p < 0.5) {
                    setOpacity(slice1, 1 - p*2);
                    setClip(slice1, `polygon(0 40%, 100% 40%, 100% 45%, 0 45%)`);
                    setTransform(slice1, `translateX(${Math.sin(p*10)*3}px)`);
                    setFilter(slice1, 'drop-shadow(2px 0 0 rgba(0,229,255,0.5))');
                }
                
                setOpacity(particles, 0);
                setOpacity(energyField, 0);
                setOpacity(textSeq, 0);
                setOpacity(indicator, 0);
            }
            // 48-65%: Vikingo legible
            else if (progress < 0.65) {
                setOpacity(layerReal, 0);
                setOpacity(layerTrans, 0);
                setOpacity(layerDigi, 1);
                
                setOpacity(particles, 0);
                setOpacity(energyField, 0);
                setOpacity(textSeq, 0);
                setOpacity(indicator, 0);
            }
            // 65-84%: Desintegración
            else if (progress < 0.84) {
                const p = (progress - 0.65) / 0.19;
                setOpacity(layerReal, 0);
                setOpacity(layerTrans, 0);
                
                setOpacity(layerDigi, 1 - p*0.5);
                setTransform(layerDigi, `translateY(-${p*3}%) scale(${1 + p*0.02})`);
                // Cortar al vikingo progresivamente desde arriba para simular que desaparece
                setClip(layerDigi, `polygon(0 ${p*30}%, 100% ${p*40}%, 100% 100%, 0 100%)`);
                setFilter(layerDigi, `brightness(${1 + p*0.3})`);
                
                setOpacity(particles, p);
                setTransform(particlesCore, `translateY(-${p*10}%) scale(${0.8 + p * 0.4})`);
                
                setOpacity(energyField, 0);
                setOpacity(textSeq, 0);
                setOpacity(indicator, 0);
            }
            // 84-100%: Logo y conector
            else {
                const p = (progress - 0.84) / 0.16;
                setOpacity(layerReal, 0);
                setOpacity(layerTrans, 0);
                setOpacity(layerDigi, 0);
                
                setOpacity(particles, Math.max(0, 1 - p*2));
                setTransform(particlesCore, `translateY(-10%) scale(1.2)`);
                
                setOpacity(energyField, Math.min(1, p * 1.5));
                setTransform(energyField, `scale(${0.9 + p * 0.1}) translateY(${p*5}%)`);
                
                setOpacity(textSeq, Math.min(1, p * 2));
                if(textSeq) textSeq.style.pointerEvents = "auto";
                setTransform(textSeq, `translateY(${20 * (1 - p)}px)`);
                setOpacity(logoSub, Math.min(1, Math.max(0, p*2 - 0.5)));
                setOpacity(indicator, 0);
                
                // Activar animación glow
                if (!logoMain.classList.contains('glow-active') && p > 0.1) {
                    logoMain.classList.add('glow-active');
                }
            }
            
            // Pausar animacion glow si no estamos en la ultima seccion
            if (progress < 0.84 && logoMain && logoMain.classList.contains('glow-active')) {
                logoMain.classList.remove('glow-active');
            }
        }"""

with open("portfolio-section.js", "r", encoding="utf-8") as f:
    js_content = f.read()

import re
js_content = re.sub(r'function applyMobileTimeline\(\) \{.*?(?=\s+// --- MOBILE INDEPENDENT CONTROLLER ---)', new_func, js_content, flags=re.DOTALL)

with open("portfolio-section.js", "w", encoding="utf-8") as f:
    f.write(js_content)

print("Timeline updated successfully")
