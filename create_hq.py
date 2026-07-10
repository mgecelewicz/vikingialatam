from PIL import Image
import os

src = "assets/hero-final-frame2.png"
dst = "assets/mobile-hero-viking-hq.webp"

img = Image.open(src)
w, h = img.size

# Target aspect ratio: 390 / 844
target_ratio = 390 / 844

# Crop maximum possible height
crop_h = h
crop_w = int(h * target_ratio)

left = (w - crop_w) // 2
top = 0
right = left + crop_w
bottom = top + crop_h

cropped = img.crop((left, top, right, bottom))

# Resize to min 520, let's say 800 for high quality
final_w = 800
final_h = int(final_w / target_ratio)

resized = cropped.resize((final_w, final_h), Image.Resampling.LANCZOS)
resized.save(dst, format="WEBP", quality=85)

size_kb = os.path.getsize(dst) / 1024
print(f"Created {dst}: {resized.size[0]}x{resized.size[1]}, {size_kb:.1f} KB")
