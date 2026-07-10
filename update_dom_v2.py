import codecs

with codecs.open('index.html', 'r', 'utf-8') as f:
    html = f.read()

# 1. Update layer-digi to use mobile-hero-viking-hq.webp
html = html.replace('assets/mobile-hero-digi.webp', 'assets/mobile-hero-viking-hq.webp')

# 2. Remove mobile-layer-trans and slices
import re
# The glitch container we need to build
glitch_dom = """                <!-- Layer 2: Transition / Glitch Procedural -->
                <div id="mobile-glitch-wrapper" class="absolute inset-0 w-full h-full z-[2] opacity-0 overflow-hidden pointer-events-none">
                    <!-- Clones of Real Mariano for RGB split -->
                    <img id="mobile-glitch-cyan" src="assets/mobile-hero-real.webp" class="absolute inset-0 w-full h-full object-cover object-[50%_15%] mix-blend-screen opacity-0" alt="" />
                    <img id="mobile-glitch-gold" src="assets/mobile-hero-real.webp" class="absolute inset-0 w-full h-full object-cover object-[50%_15%] mix-blend-screen opacity-0" alt="" />
                    <div id="mobile-glitch-scanline" class="absolute top-0 left-0 w-full h-[1px] bg-white opacity-0 shadow-[0_0_8px_2px_#00E5FF]"></div>
                </div>"""

html = re.sub(
    r'<!-- Layer 2: Transition / Glitch -->.*?</div>',
    glitch_dom,
    html,
    flags=re.DOTALL
)

# 3. Remove #mobile-energy-field completely
html = re.sub(
    r'<div id="mobile-energy-field".*?<!-- Puntos conectores -->.*?</div>',
    '',
    html,
    flags=re.DOTALL
)

with codecs.open('index.html', 'w', 'utf-8') as f:
    f.write(html)
