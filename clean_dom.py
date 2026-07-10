import codecs
import re

with codecs.open('index.html', 'r', 'utf-8') as f:
    html = f.read()

# 1. Update layer-digi to use mobile-hero-viking-hq.webp
html = html.replace('assets/mobile-hero-digi.webp', 'assets/mobile-hero-viking-hq.webp')

# 2. Remove mobile-layer-trans completely
html = re.sub(r'<div id="mobile-layer-trans-wrapper" class="absolute inset-0 z-\[25\]".*?</div>\s*</div>\s*</div>', '', html, flags=re.DOTALL)

# 3. Remove #mobile-energy-field completely
html = re.sub(r'<div id="mobile-energy-field" class="absolute inset-0 z-\[15\]".*?</div>\s*</div>', '', html, flags=re.DOTALL)

# 4. Remove all elements with ID or class relating to energy field lines if any are left
# (We used to have energy lines, the above regex might miss some nested elements if they don't close exactly at the expected spot)
html = re.sub(r'<div id="mobile-energy-field".*?<!-- Fin mobile-energy-field -->', '', html, flags=re.DOTALL)
# Wait, let's use a safer regex for removing specific blocks or just use python to parse and remove.
