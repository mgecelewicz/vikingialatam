import os
from PIL import Image

input_files = {
    "real": r"C:\Users\mgece\.codex\viking-mobile-real-frame.png",
    "trans": r"C:\Users\mgece\.codex\viking-mobile-transition-frame.png",
    "digi": r"C:\Users\mgece\.codex\viking-mobile-digital-frame.png"
}
output_files = {
    "real": r"C:\Users\mgece\Documents\VikingIALatam-Gemini-Site\assets\mobile-hero-real.webp",
    "trans": r"C:\Users\mgece\Documents\VikingIALatam-Gemini-Site\assets\mobile-hero-trans.webp",
    "digi": r"C:\Users\mgece\Documents\VikingIALatam-Gemini-Site\assets\mobile-hero-digi.webp"
}

total_size = 0

for key, in_path in input_files.items():
    if not os.path.exists(in_path):
        print(f"File not found: {in_path}")
        continue
    
    with Image.open(in_path) as img:
        out_path = output_files[key]
        img.save(out_path, format="webp", quality=85)
        size = os.path.getsize(out_path)
        total_size += size
        print(f"Saved {out_path} ({size/1024:.2f} KB)")

print(f"Total budget: {total_size/1024:.2f} KB (must be <= 750 KB)")
