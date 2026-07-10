import codecs

with codecs.open('index.html', 'r', 'utf-8') as f:
    lines = f.readlines()

new_lines = []
skip = False
for line in lines:
    if '<div id="mobile-layer-trans-wrapper"' in line:
        skip = True
    if skip and '</div>' in line and 'mobile-layer-trans-wrapper' not in line:
        # Wait, simple counting of divs is needed if it's nested. 
        pass
