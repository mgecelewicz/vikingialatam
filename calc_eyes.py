from PIL import Image
import os

src = "assets/hero-final-frame2.png"
if os.path.exists(src):
    img = Image.open(src)
    w, h = img.size
    print(f"hero-final-frame2.png size: {w}x{h}")
else:
    print("hero-final-frame2.png does not exist")

# Let's check other possible assets
for f in ["assets/viking_eyes_open.jpg", "assets/viking_eyes_closed.jpg", "assets/true-hero-final.jpg"]:
    if os.path.exists(f):
        img = Image.open(f)
        print(f"{f} size: {img.size[0]}x{img.size[1]}")
