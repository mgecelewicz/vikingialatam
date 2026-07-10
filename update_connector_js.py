import re

with open("portfolio-section.js", "r", encoding="utf-8") as f:
    js = f.read()

# Add const for connector
js = js.replace(
    'const indicator = document.getElementById("mobile-scrolldown-indicator");',
    'const indicator = document.getElementById("mobile-scrolldown-indicator");\n            const connector = document.getElementById("mobile-connector-line");'
)

# 0-84% connector is 0
js = re.sub(
    r'(setOpacity\(indicator, 0\);)',
    r'\1\n                setOpacity(connector, 0);',
    js
)

# 84-100% connector fades in
js = js.replace(
    'setOpacity(indicator, 0);',
    'setOpacity(indicator, 0);\n                setOpacity(connector, Math.min(1, p * 2));',
    1
)

with open("portfolio-section.js", "w", encoding="utf-8") as f:
    f.write(js)
