import re

def fix():
    with open("portfolio-section.js", "r", encoding="utf-8") as f:
        content = f.read()
    
    match = re.search(r'const isMobile = window\.innerWidth < 1025.*?;', content)
    if match:
        decl = match.group(0)
        content = content.replace(decl, "")
        
        target = "if (!isMobile) {"
        content = content.replace(target, decl + "\n        " + target)
        
        with open("portfolio-section.js", "w", encoding="utf-8") as f:
            f.write(content)
        print("Fixed isMobile")
    else:
        print("isMobile decl not found")

fix()
