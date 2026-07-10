import re

def fix_timeline():
    with open("portfolio-section.js", "r", encoding="utf-8") as f:
        content = f.read()

    new_logic = """
            const layerReal = document.getElementById("mobile-layer-real");
            
            // 0–12%: Mariano real visible
            if (progress < 0.12) {
                if (layerReal) {
                    layerReal.style.opacity = 1;
                    layerReal.style.filter = "none";
                }
                if (layerTrans) {
                    layerTrans.style.opacity = 0;
                    layerTrans.style.filter = 'none';
                    layerTrans.style.clipPath = 'none';
                }
                if (layerDigi) layerDigi.style.opacity = 0;
                if (indicator) indicator.style.opacity = 1;
            } 
            // 12–30%: Transición y Glitch
            else if (progress < 0.30) {
                const p = (progress - 0.12) / 0.18;
                if (layerReal) {
                    layerReal.style.opacity = 1 - p;
                    layerReal.style.filter = `blur(${p * 5}px)`;
                }
                if (layerTrans) {
                    layerTrans.style.opacity = p;
                    if (p > 0.4 && p < 0.8) {
                        layerTrans.style.filter = 'url(#glitch-filter)';
                        layerTrans.style.clipPath = `polygon(0 ${40 + Math.random()*2}%, 100% ${40 + Math.random()*2}%, 100% ${42 + Math.random()*2}%, 0 ${42 + Math.random()*2}%)`;
                    } else {
                        layerTrans.style.filter = 'none';
                        layerTrans.style.clipPath = 'none';
                    }
                }
                if (layerDigi) layerDigi.style.opacity = 0;
                if (indicator) indicator.style.opacity = 1 - p;
            }
            // 30–44%: trans=1, digi=0
            else if (progress < 0.44) {
                if (layerReal) layerReal.style.opacity = 0;
                if (layerTrans) {
                    layerTrans.style.opacity = 1;
                    layerTrans.style.filter = 'none';
                    layerTrans.style.clipPath = 'none';
                }
                if (layerDigi) layerDigi.style.opacity = 0;
                if (indicator) indicator.style.opacity = 0;
            }
            // 44–56%: trans=1-p y digi=p
            else if (progress < 0.56) {
                const p = (progress - 0.44) / 0.12;
                if (layerReal) layerReal.style.opacity = 0;
                if (layerTrans) layerTrans.style.opacity = 1 - p;
                if (layerDigi) {
                    layerDigi.style.opacity = p;
                    layerDigi.style.transform = 'scale(1)';
                    layerDigi.style.filter = 'none';
                }
                if (particles) particles.style.opacity = 0;
            }
            // 56–72%: Desde 56% en adelante: trans=0 explícitamente. Partículas comienzan.
            else if (progress < 0.72) {
                const p = (progress - 0.56) / 0.16;
                if (layerReal) layerReal.style.opacity = 0;
                if (layerTrans) layerTrans.style.opacity = 0;
                if (layerDigi) {
                    layerDigi.style.opacity = 1;
                    layerDigi.style.transform = 'scale(1)';
                    layerDigi.style.filter = 'none';
                }
                if (particles) particles.style.opacity = p * 0.5;
                if (particlesCore) {
                    particlesCore.style.opacity = p;
                    particlesCore.style.transform = `scale(${0.8 + p * 0.2})`;
                }
                if (textSeq) {
                    textSeq.style.opacity = 0;
                    textSeq.style.pointerEvents = "none";
                }
            }
            // 72–84%: digi se desvanece a 0
            else if (progress < 0.84) {
                const p = (progress - 0.72) / 0.12;
                if (layerReal) layerReal.style.opacity = 0;
                if (layerTrans) layerTrans.style.opacity = 0;
                if (layerDigi) {
                    layerDigi.style.opacity = 1 - p;
                    layerDigi.style.transform = `scale(${1 + p * 0.05})`;
                    layerDigi.style.filter = `blur(${p * 4}px)`;
                }
                if (particles) particles.style.opacity = 0.5 + p * 0.5;
                if (particlesCore) {
                    particlesCore.style.opacity = 1;
                    particlesCore.style.transform = `scale(${1 + p * 0.5})`;
                }
                if (textSeq) {
                    textSeq.style.opacity = 0;
                    textSeq.style.pointerEvents = "none";
                }
            }
            // 84–93%: 84% en adelante: real=0, trans=0, digi=0. Solo partículas/logo.
            else if (progress < 0.93) {
                const p = (progress - 0.84) / 0.09;
                if (layerReal) layerReal.style.opacity = 0;
                if (layerTrans) layerTrans.style.opacity = 0;
                if (layerDigi) layerDigi.style.opacity = 0;
                
                if (particles) particles.style.opacity = 1 - p;
                if (particlesCore) particlesCore.style.transform = `scale(${1.5 + p})`;
                
                if (textSeq) {
                    textSeq.style.opacity = p;
                    textSeq.style.transform = `translateY(${32 * (1 - p)}px)`;
                    textSeq.style.pointerEvents = "auto";
                }
                if (logoMain) {
                    logoMain.style.transform = 'scale(1)';
                }
            }
            // 93–100%: Logo reduce suavemente
            else {
                const p = (progress - 0.93) / 0.07;
                if (layerReal) layerReal.style.opacity = 0;
                if (layerTrans) layerTrans.style.opacity = 0;
                if (layerDigi) layerDigi.style.opacity = 0;
                if (particles) particles.style.opacity = 0;
                
                if (textSeq) {
                    textSeq.style.opacity = 1;
                    textSeq.style.transform = `translateY(-${p * 15}px)`;
                }
                if (logoMain) {
                    logoMain.style.transform = `scale(${1 - p * 0.05})`;
                }
            }"""

    # We need to replace everything from "// 0–18%: Mariano real centrado" up to the end of the if-else block
    start_str = "// 0–18%: Mariano real centrado"
    end_str = "            // --- ANIMACIÓN DE ENTRADA PORTFOLIO ---"
    
    start_idx = content.find(start_str)
    end_idx = content.find(end_str)
    
    if start_idx != -1 and end_idx != -1:
        new_content = content[:start_idx] + new_logic + "\n" + content[end_idx:]
        with open("portfolio-section.js", "w", encoding="utf-8") as f:
            f.write(new_content)
        print("Replaced logic successfully")
    else:
        print("Could not find start or end index")

fix_timeline()
