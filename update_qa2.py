import re

with open("qa_phase1b.py", "r", encoding="utf-8") as f:
    c = f.read()

size_check = """
        # Asset size check
        import os
        size_kb = os.path.getsize('assets/mobile-hero-viking-hq.webp') / 1024
        print(f"Asset size: {size_kb:.1f} KB")
        width = await page_mobile.evaluate("document.getElementById('mobile-layer-digi').naturalWidth")
        print(f"Asset width: {width}px")
"""

if "Asset size check" not in c:
    c = c.replace("Capturing Mobile Cards", size_check + "\n        Capturing Mobile Cards")

with open("qa_phase1b.py", "w", encoding="utf-8") as f:
    f.write(c)

