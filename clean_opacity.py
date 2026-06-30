import re

with open('portfolio-section.js', 'r', encoding='utf-8') as f:
    code = f.read()

code = re.sub(r'^[ \t]*closedEyesImg\.style\.opacity\s*=\s*["\'](0|1)["\'];\r?\n?', '', code, flags=re.MULTILINE)
code = re.sub(r'^[ \t]*logoReveal\.style\.opacity\s*=\s*["\'](0|1)["\'];\r?\n?', '', code, flags=re.MULTILINE)

with open('portfolio-section.js', 'w', encoding='utf-8') as f:
    f.write(code)
