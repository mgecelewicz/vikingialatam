import re
import os

# HTML Update
with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

# Remove exp1 wrapper
html = re.sub(r'<!-- Layer 3: Explosion 1 -->.*?</div>\s*', '', html, flags=re.DOTALL)
# Remove exp2 wrapper
html = re.sub(r'<!-- Layer 4: Explosion 2 -->.*?</div>\s*', '', html, flags=re.DOTALL)

with open("index.html", "w", encoding="utf-8") as f:
    f.write(html)

# JS Update
with open("portfolio-section.js", "r", encoding="utf-8") as f:
    js = f.read()

# Remove references
js = re.sub(r'const layerExp1 = document\.getElementById\("mobile-layer-exp1-wrapper"\);\s*', '', js)
js = re.sub(r'const layerExp2 = document\.getElementById\("mobile-layer-exp2-wrapper"\);\s*', '', js)
js = re.sub(r'setOpacity\(layerExp1, [^)]+\);\s*', '', js)
js = re.sub(r'setOpacity\(layerExp2, [^)]+\);\s*', '', js)

with open("portfolio-section.js", "w", encoding="utf-8") as f:
    f.write(js)

# Delete assets
try:
    os.remove("assets/mobile-hero-exp1.webp")
    os.remove("assets/mobile-hero-exp2.webp")
except OSError:
    pass

print("Eliminada explosión de HTML, JS y Assets.")
