import re

with open("portfolio-section.js", "r", encoding="utf-8") as f:
    content = f.read()

new_func = """        function applyMobileTimeline() {
            const scrollContainer = document.getElementById("mobile-scroll-container");
            if (!scrollContainer) return;
            
            const rect = scrollContainer.getBoundingClientRect();
            // scrollY relative to the top of the container
            const startScroll = window.scrollY - scrollContainer.offsetTop;
            const scrollableHeight = scrollContainer.offsetHeight - window.innerHeight;
            
            let progress = 0;
            if (scrollableHeight > 0) {
                progress = Math.max(0, Math.min(1, startScroll / scrollableHeight));
            }
            
            const layerReal = document.getElementById("mobile-layer-real");
            const layerTrans = document.getElementById("mobile-layer-trans-wrapper");
            const layerExp1 = document.getElementById("mobile-layer-exp1-wrapper");
            const layerExp2 = document.getElementById("mobile-layer-exp2-wrapper");
            const layerDigi = document.getElementById("mobile-layer-digi-wrapper");
            
            const particles = document.getElementById("mobile-disintegration-particles");
            const particlesCore = document.getElementById("mobile-particles-container");
            const energyField = document.getElementById("mobile-energy-field");
            
            const textSeq = document.getElementById("mobile-text-sequence");
            const logoMain = document.getElementById("mobile-logo-main");
            const logoSub = document.getElementById("mobile-logo-sub");
            const indicator = document.getElementById("mobile-scrolldown-indicator");
            
            // Helper function to reset layers safely
            const setOpacity = (el, val) => { if (el) el.style.opacity = val; };
            const setFilter = (el, val) => { if (el) el.style.filter = val; };
            const setTransform = (el, val) => { if (el) el.style.transform = val; };
            const setClip = (el, val) => { if (el) el.style.clipPath = val; };

            // Reset default states to avoid carry-over
            setFilter(layerReal, 'none');
            setFilter(layerTrans, 'none');
            setClip(layerTrans, 'none');
            setTransform(layerTrans, 'none');
            setFilter(layerDigi, 'none');
            setTransform(layerDigi, 'none');
            if(textSeq) textSeq.style.pointerEvents = "none";

            // 0-12%: Mariano completo y estable
            if (progress < 0.12) {
                setOpacity(layerReal, 1);
                setOpacity(layerTrans, 0);
                setOpacity(layerExp1, 0);
                setOpacity(layerExp2, 0);
                setOpacity(layerDigi, 0);
                setOpacity(particles, 0);
                setOpacity(energyField, 0);
                setOpacity(textSeq, 0);
                setOpacity(indicator, 1);
            }
            // 12-20%: Glitch corto, fino, cian/dorado
            else if (progress < 0.20) {
                const p = (progress - 0.12) / 0.08;
                setOpacity(layerReal, 1);
                setOpacity(layerTrans, p);
                
                const y = 30 + Math.random() * 40;
                const h = 0.5 + Math.random() * 1.5;
                const tx = Math.random() * 12 - 6;
                setFilter(layerTrans, 'drop-shadow(3px 0 0 #00E5FF) drop-shadow(-3px 0 0 #D4AF37)');
                setClip(layerTrans, `polygon(0 ${y}%, 100% ${y}%, 100% ${y + h}%, 0 ${y + h}%)`);
                setTransform(layerTrans, `translateX(${tx}px)`);
                
                setOpacity(layerExp1, 0);
                setOpacity(layerExp2, 0);
                setOpacity(layerDigi, 0);
                setOpacity(particles, 0);
                setOpacity(energyField, 0);
                setOpacity(textSeq, 0);
                setOpacity(indicator, 1 - p);
            }
            // 20-34%: Explosión radial controlada
            else if (progress < 0.34) {
                const p = (progress - 0.20) / 0.14;
                setOpacity(layerReal, 1 - p*2); // Fades out fast
                setOpacity(layerTrans, 0);
                
                if (p < 0.5) {
                    setOpacity(layerExp1, p * 2);
                    setOpacity(layerExp2, 0);
                } else {
                    setOpacity(layerExp1, 1 - (p-0.5)*2);
                    setOpacity(layerExp2, (p-0.5)*2);
                }
                
                setOpacity(layerDigi, 0);
                setOpacity(particles, 0);
                setOpacity(energyField, 0);
                setOpacity(textSeq, 0);
                setOpacity(indicator, 0);
            }
            // 34-52%: Fragmentos convergen y forman al vikingo digital
            else if (progress < 0.52) {
                const p = (progress - 0.34) / 0.18;
                setOpacity(layerReal, 0);
                setOpacity(layerTrans, 0);
                setOpacity(layerExp1, 0);
                setOpacity(layerExp2, 1 - p);
                setOpacity(layerDigi, p);
                
                setOpacity(particles, 0);
                setOpacity(energyField, 0);
                setOpacity(textSeq, 0);
                setOpacity(indicator, 0);
            }
            // 52-64%: Vikingo digital legible
            else if (progress < 0.64) {
                setOpacity(layerReal, 0);
                setOpacity(layerTrans, 0);
                setOpacity(layerExp1, 0);
                setOpacity(layerExp2, 0);
                setOpacity(layerDigi, 1);
                
                setOpacity(particles, 0);
                setOpacity(energyField, 0);
                setOpacity(textSeq, 0);
                setOpacity(indicator, 0);
            }
            // 64-82%: Desintegración ascendente
            else if (progress < 0.82) {
                const p = (progress - 0.64) / 0.18;
                setOpacity(layerReal, 0);
                setOpacity(layerTrans, 0);
                setOpacity(layerExp1, 0);
                setOpacity(layerExp2, 0);
                
                setOpacity(layerDigi, 1 - p);
                setTransform(layerDigi, `scale(${1 + p * 0.05}) translateY(-${p*2}%)`);
                setFilter(layerDigi, `blur(${p * 4}px) brightness(${1 + p*0.5})`);
                
                setOpacity(particles, p);
                setTransform(particlesCore, `scale(${0.8 + p * 0.4}) translateY(-${p*5}%)`);
                
                setOpacity(energyField, 0);
                setOpacity(textSeq, 0);
                setOpacity(indicator, 0);
            }
            // 82-94%: Partículas revelan VIKING IA LATAM
            else if (progress < 0.94) {
                const p = (progress - 0.82) / 0.12;
                setOpacity(layerReal, 0);
                setOpacity(layerTrans, 0);
                setOpacity(layerExp1, 0);
                setOpacity(layerExp2, 0);
                setOpacity(layerDigi, 0);
                
                setOpacity(particles, 1 - p);
                setTransform(particlesCore, `scale(${1.2 + p * 0.5}) translateY(-5%)`);
                
                setOpacity(energyField, p * 0.8);
                setTransform(energyField, `scale(${0.9 + p * 0.1})`);
                
                setOpacity(textSeq, p);
                if(textSeq) textSeq.style.pointerEvents = "auto";
                setTransform(textSeq, `translateY(${32 * (1 - p)}px)`);
                setOpacity(logoSub, 0);
                setOpacity(indicator, 0);
            }
            // 94-100%: Aparece subtitulo
            else {
                const p = (progress - 0.94) / 0.06;
                setOpacity(layerReal, 0);
                setOpacity(layerTrans, 0);
                setOpacity(layerExp1, 0);
                setOpacity(layerExp2, 0);
                setOpacity(layerDigi, 0);
                setOpacity(particles, 0);
                
                setOpacity(energyField, 0.8);
                setTransform(energyField, `scale(1) translateY(${p*10}%)`);
                
                setOpacity(textSeq, 1);
                if(textSeq) textSeq.style.pointerEvents = "auto";
                setTransform(textSeq, `translateY(0px)`);
                setOpacity(logoSub, p);
                setOpacity(indicator, 0);
            }
        }"""

pattern = r"function applyMobileTimeline\(\) \{.*?(?=\s+// --- MOBILE INDEPENDENT CONTROLLER ---)"

new_content = re.sub(pattern, new_func, content, flags=re.DOTALL)

# Also remove console.logs from onMobileScroll
new_content = re.sub(r'console\.log\("onMobileScroll triggered"\);\s+', '', new_content)
new_content = re.sub(r'console\.log\("rAF executing applyMobileTimeline"\);\s+', '', new_content)

with open("portfolio-section.js", "w", encoding="utf-8") as f:
    f.write(new_content)
print("Updated portfolio-section.js")
