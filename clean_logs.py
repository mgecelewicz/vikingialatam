import re

with open("portfolio-section.js", "r", encoding="utf-8") as f:
    js_content = f.read()

# 1. Eliminar console.log de diagnóstico de portfolio-section.js
js_content = re.sub(r'console\.log\("portfolio-section\.js loaded"\);?\n?', '', js_content)
js_content = re.sub(r'console\.log\("DOMContentLoaded started"\);?\n?', '', js_content)
js_content = re.sub(r'console\.log\("\[Trans\] Video cargado nativo\.\.\."\);?\n?', '', js_content)
js_content = re.sub(r'console\.log\("Cards loop finished"\);?\n?', '', js_content)
js_content = re.sub(r'console\.log\("Checking animation vars\.\.\."\);?\n?', '', js_content)
js_content = re.sub(r'console\.log\("isMobile evaluated to:", isMobile, "innerWidth:", window\.innerWidth\);?\n?', '', js_content)

# 2. Cambiar document.body.style.overflowX = 'visible' a 'hidden'
js_content = js_content.replace("document.body.style.overflowX = 'visible';", "document.body.style.overflowX = 'hidden';")

with open("portfolio-section.js", "w", encoding="utf-8") as f:
    f.write(js_content)

with open("index.html", "r", encoding="utf-8") as f:
    html_content = f.read()

# 3. Actualizar cache-busters
html_content = html_content.replace('portfolio-section.css?v=final60', 'portfolio-section.css?v=final61')
html_content = html_content.replace('portfolio-section.js?v=final76', 'portfolio-section.js?v=final77')

with open("index.html", "w", encoding="utf-8") as f:
    f.write(html_content)

print("Modificaciones realizadas con éxito.")
