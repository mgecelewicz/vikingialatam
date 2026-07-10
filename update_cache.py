import re

with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

html = html.replace('portfolio-section.css?v=final61', 'portfolio-section.css?v=final62')
html = html.replace('portfolio-section.js?v=final77', 'portfolio-section.js?v=final78')

with open("index.html", "w", encoding="utf-8") as f:
    f.write(html)

print("Cache busters updated.")
