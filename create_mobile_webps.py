import os
from PIL import Image

sources = {
    'real': r"C:\Users\mgece\.codex\viking-mobile-real-frame.png",
    'trans': r"C:\Users\mgece\.codex\viking-mobile-transition-frame.png",
    'digi': r"C:\Users\mgece\.codex\viking-mobile-digital-frame.png"
}

out_dir = r"C:\Users\mgece\Documents\VikingIALatam-Gemini-Site\assets"
W, H = 786, 1704

def process_frame(src_path, dest_name):
    print(f"Processing {src_path} -> {dest_name}")
    try:
        img = Image.open(src_path).convert("RGB")
        img_w, img_h = img.size # expected 1280x720
        
        # We want to keep aspect ratio. The original video frame has the subject centered.
        # Let's crop the center part that contains the subject.
        # Maybe crop 600x720 from the center?
        crop_w = 600
        crop_h = 720
        left = (img_w - crop_w) // 2
        right = left + crop_w
        top = 0
        bottom = img_h
        
        cropped = img.crop((left, top, right, bottom))
        
        # Scale proportionally to fit width (786)
        scale = W / float(crop_w)
        new_h = int(crop_h * scale)
        resized = cropped.resize((W, new_h), Image.Resampling.LANCZOS)
        
        # Place it on black canvas 786x1704
        canvas = Image.new("RGB", (W, H), (0, 0, 0))
        
        # Center with air below header. Let's place it at y=300 to give space for header.
        y_offset = 300
        canvas.paste(resized, (0, y_offset))
        
        canvas.save(os.path.join(out_dir, dest_name), "WEBP", quality=90)
        print("Done.")
    except Exception as e:
        print(f"Error: {e}")

process_frame(sources['real'], "mobile-hero-real.webp")
process_frame(sources['trans'], "mobile-hero-trans.webp")
process_frame(sources['digi'], "mobile-hero-digi.webp")
