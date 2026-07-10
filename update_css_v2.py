import codecs
import re

with codecs.open('portfolio-section.css', 'r', 'utf-8') as f:
    css = f.read()

# Remove old mobile-layer-trans styles
css = re.sub(r'/\* Phase 1 Mobile Anim Slices \*/.*?/\* --- Logo Mobile Anim ---\*/', '/* --- Logo Mobile Anim ---*/', css, flags=re.DOTALL)

glitch_css = """
/* Glitch Procedural V2 */
@keyframes glitch-anim-cyan {
    0% { clip-path: inset(10% 0 85% 0); transform: translate(-4px, 2px); }
    20% { clip-path: inset(40% 0 43% 0); transform: translate(4px, -2px); }
    40% { clip-path: inset(80% 0 5% 0); transform: translate(-4px, 1px); }
    60% { clip-path: inset(20% 0 60% 0); transform: translate(3px, -3px); }
    80% { clip-path: inset(60% 0 20% 0); transform: translate(-2px, 4px); }
    100% { clip-path: inset(30% 0 50% 0); transform: translate(3px, -1px); }
}
@keyframes glitch-anim-gold {
    0% { clip-path: inset(30% 0 50% 0); transform: translate(3px, -1px); }
    20% { clip-path: inset(60% 0 20% 0); transform: translate(-2px, 4px); }
    40% { clip-path: inset(20% 0 60% 0); transform: translate(3px, -3px); }
    60% { clip-path: inset(80% 0 5% 0); transform: translate(-4px, 1px); }
    80% { clip-path: inset(40% 0 43% 0); transform: translate(4px, -2px); }
    100% { clip-path: inset(10% 0 85% 0); transform: translate(-3px, 2px); }
}
.glitch-active #mobile-glitch-cyan {
    opacity: 0.8 !important;
    animation: glitch-anim-cyan 0.3s infinite linear alternate-reverse;
    filter: drop-shadow(0 0 5px #00E5FF) sepia(1) hue-rotate(150deg) saturate(3);
}
.glitch-active #mobile-glitch-gold {
    opacity: 0.8 !important;
    animation: glitch-anim-gold 0.3s infinite linear alternate-reverse;
    filter: drop-shadow(0 0 5px #D4AF37) sepia(1) hue-rotate(5deg) saturate(3);
}

/* Partículas V2 */
@keyframes particle-ascend {
    0% { transform: translateY(0) scale(1); opacity: 0; }
    20% { opacity: 0.8; }
    100% { transform: translateY(-40vh) scale(0.3); opacity: 0; }
}
.mobile-particle {
    position: absolute;
    width: 3px;
    height: 3px;
    border-radius: 50%;
    animation: particle-ascend 3s infinite ease-in;
}
.mobile-particle.gold { background: #D4AF37; box-shadow: 0 0 4px #D4AF37; }
.mobile-particle.cyan { background: #00E5FF; box-shadow: 0 0 4px #00E5FF; }
"""

css = css.replace('/* --- Logo Mobile Anim ---*/', glitch_css + '\n/* --- Logo Mobile Anim ---*/')

# Update logo animation
new_logo_css = """
/* --- Logo Mobile Anim ---*/
@keyframes logo-reveal-blur {
    0% { opacity: 0; filter: blur(10px); transform: scale(1.05); }
    100% { opacity: 1; filter: blur(0); transform: scale(1); }
}
@keyframes logo-sweep {
    to { left: 200%; }
}
@keyframes logo-pulse {
    0%, 100% { filter: drop-shadow(0 0 2px rgba(212,175,55,0.2)); }
    50% { filter: drop-shadow(0 0 10px rgba(212,175,55,0.6)); }
}

#mobile-logo-main {
    position: relative;
    opacity: 0;
}
#mobile-logo-main::after {
    content: "";
    position: absolute;
    top: 0; left: -100%;
    width: 50%; height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
    transform: skewX(-20deg);
    z-index: 10;
}
.logo-revealed #mobile-logo-main {
    animation: logo-reveal-blur 0.8s ease-out forwards, logo-pulse 3s infinite ease-in-out 1.5s;
}
.logo-revealed #mobile-logo-main::after {
    animation: logo-sweep 1.5s ease-out forwards;
    animation-delay: 0.5s;
}

.letter {
    display: inline-block;
}
"""

css = re.sub(r'/\* --- Logo Mobile Anim ---\*/.*?(?=/\* --- Phase 1B: Rediseño Cards Mobile \(<=767px\) ---\*/)', new_logo_css + '\n', css, flags=re.DOTALL)


with codecs.open('portfolio-section.css', 'w', 'utf-8') as f:
    f.write(css)

print("CSS updated.")
