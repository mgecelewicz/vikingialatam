import os
import json
import subprocess
import glob
from pathlib import Path

STAGING_DIR = "assets/ugc-staging"
OPTIMIZED_DIR = "assets/ugc"
JSON_PATH = "assets/data/ugc-curation.json"

def get_video_info(filepath):
    try:
        cmd = [
            "ffprobe", 
            "-v", "error", 
            "-show_entries", "format=duration", 
            "-of", "default=noprint_wrappers=1:nokey=1", 
            filepath
        ]
        result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        duration = float(result.stdout.strip()) if result.stdout.strip() else 0.0
    except:
        duration = 0.0

    size_bytes = os.path.getsize(filepath)
    size_mb = round(size_bytes / (1024 * 1024), 2)
    return duration, size_mb

def optimize_video(input_path, output_path, is_mov):
    print(f"Optimizando {input_path} -> {output_path}...")
    try:
        # H.264, AAC, preserve aspect ratio, fast web optimization
        cmd = [
            "ffmpeg",
            "-y",
            "-i", input_path,
            "-c:v", "libx264",
            "-crf", "28",
            "-preset", "fast",
            "-c:a", "aac",
            "-b:a", "128k",
            "-movflags", "+faststart",
            output_path
        ]
        result = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
        if result.returncode != 0:
            print(f"Error optimizando {input_path}: {result.stderr}")
            return False
        return True
    except Exception as e:
        print(f"Exception optimizando {input_path}: {e}")
        return False

def generate_poster(video_path, poster_path):
    if not os.path.exists(poster_path):
        try:
            cmd = [
                "ffmpeg", "-y", "-ss", "00:00:00.500", "-i", video_path,
                "-vframes", "1", "-q:v", "50", poster_path
            ]
            subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            if not os.path.exists(poster_path):
                cmd[2] = "00:00:00.000"
                subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except Exception as e:
            print(f"Error poster: {e}")

def scan_videos():
    os.makedirs(OPTIMIZED_DIR, exist_ok=True)
    
    existing_data = []
    if os.path.exists(JSON_PATH):
        try:
            with open(JSON_PATH, 'r', encoding='utf-8') as f:
                raw_data = json.load(f)
                
                # Deduplicate existing data by filename
                seen_filenames = set()
                for item in raw_data:
                    fname = item.get('filename')
                    if not fname:
                        continue
                    if fname in seen_filenames:
                        # Duplicate found, mark as deleted
                        item['deleted'] = True
                        item['selected'] = False
                        item['status'] = "Eliminado"
                    else:
                        if not item.get('deleted'):
                            seen_filenames.add(fname)
                    existing_data.append(item)
        except:
            pass
    
    # existing_map ONLY needs to track the authoritative (first seen or already deleted) entry per filename
    existing_map = {item.get('filename'): item for item in existing_data if item.get('filename')}
    
    video_files = glob.glob(os.path.join(STAGING_DIR, "*.mp4")) + \
                  glob.glob(os.path.join(STAGING_DIR, "*.mov")) + \
                  glob.glob(os.path.join(STAGING_DIR, "*.webm"))
    
    new_data = []
    processed_filenames = set()
    
    # Sort files to ensure stable IDs if new files are added
    video_files.sort()

    import hashlib
    
    for i, file_path in enumerate(video_files):
        filename = os.path.basename(file_path)
        ext = os.path.splitext(filename)[1].lower()
        
        processed_filenames.add(filename)
        
        # Calculate consistent ID using hash
        file_hash = hashlib.md5(filename.encode('utf-8')).hexdigest()[:6]
        clean_id = f"ugc-{file_hash}"
        
        # Reuse existing ID and check for deleted status
        is_deleted = False
        if filename in existing_map:
            entry = existing_map[filename]
            clean_id = entry.get("id", clean_id)
            if entry.get("deleted") == True:
                is_deleted = True
                
        # If it was deleted, just append the old deleted record and SKIP processing
        if is_deleted:
            new_data.append(existing_map[filename])
            continue
            
        opt_filename = f"{clean_id}.mp4"
        poster_filename = f"{clean_id}.webp"
        
        opt_path = os.path.join(OPTIMIZED_DIR, opt_filename)
        poster_path = os.path.join(OPTIMIZED_DIR, poster_filename)
        
        duration, size_mb = get_video_info(file_path)
        
        needs_optimization = (ext == '.mov') or (size_mb > 15.0) or (ext == '.webm')
        
        opt_success = True
        status = "Listo"
        
        if needs_optimization:
            if not os.path.exists(opt_path):
                status = "Optimizando..."
                opt_success = optimize_video(file_path, opt_path, ext == '.mov')
                if not opt_success:
                    status = "Error de conversión"
        else:
            # If it's already good, just copy it to optimized dir for consistency, or we can just point to staging.
            # But the requirement says point ALWAYS to assets/ugc/. So we copy it if it's small mp4.
            if not os.path.exists(opt_path):
                import shutil
                shutil.copy2(file_path, opt_path)
        
        # We always extract poster from the optimized version if successful, or original if not
        source_for_poster = opt_path if (opt_success and os.path.exists(opt_path)) else file_path
        generate_poster(source_for_poster, poster_path)
        
        opt_duration, opt_size = get_video_info(opt_path) if (opt_success and os.path.exists(opt_path)) else (duration, size_mb)
        if opt_success and status != "Error de conversión":
            status = "Listo"
            
        # Detect dummy / test files automatically
        name_lower = filename.lower()
        if "dummy" in name_lower or "test" in name_lower:
            status = "No usar"

        if filename in existing_map:
            entry = existing_map[filename]
            
            # Respect "No usar" if it was already set
            if entry.get('status') == "No usar":
                status = "No usar"
                
            # Update only technical data
            entry['duration_sec'] = round(duration, 1)
            entry['size_mb'] = size_mb
            entry['opt_size_mb'] = opt_size
            entry['optimizedVideo'] = f"assets/ugc/{opt_filename}"
            entry['poster'] = f"assets/ugc/{poster_filename}"
            entry['status'] = status
            
            # If dummy/test logic caught it, ensure it's deselected
            if status == "No usar":
                entry['selected'] = False
                
            new_data.append(entry)
        else:
            # Create new
            base_name = os.path.splitext(filename)[0]
            entry = {
                "id": clean_id,
                "filename": filename,
                "title": base_name.replace("_", " ").title(),
                "category": "Sin categorizar",
                "poster": f"assets/ugc/{poster_filename}",
                "video": f"assets/ugc-staging/{filename}",
                "optimizedVideo": f"assets/ugc/{opt_filename}",
                "source": "local",
                "duration_sec": round(duration, 1),
                "size_mb": size_mb,
                "opt_size_mb": opt_size,
                "status": status,
                "selected": False,
                "notes": "",
                "description": "",
                "platform": "Instagram / TikTok",
                "deleted": False
            }
            if status == "No usar":
                entry["selected"] = False
            new_data.append(entry)

    # Append any deleted items from existing_data that might not be physically present anymore
    # to maintain their deleted state in the JSON, preventing future scans from re-adding them if they are uploaded again
    for item in existing_data:
        fname = item.get('filename')
        if fname and fname not in processed_filenames:
            if item.get('deleted'):
                new_data.append(item)

    with open(JSON_PATH, 'w', encoding='utf-8') as f:
        json.dump(new_data, f, indent=2, ensure_ascii=False)
        
    print(f"Scanned {len(video_files)} videos. Data saved.")

if __name__ == "__main__":
    scan_videos()
