import os
import json
import glob
import ugc_pipeline

STAGING_DIR = "assets/ugc-staging"
OPTIMIZED_DIR = "assets/ugc"
JSON_PATH = "assets/data/ugc-curation.json"
PORTFOLIO_PATH = "assets/data/portfolio-videos.json"

def scan_videos():
    os.makedirs(OPTIMIZED_DIR, exist_ok=True)
    
    existing_data = []
    if os.path.exists(JSON_PATH):
        try:
            with open(JSON_PATH, 'r', encoding='utf-8') as f:
                existing_data = json.load(f)
        except:
            pass
            
    portfolio_data = []
    if os.path.exists(PORTFOLIO_PATH):
        try:
            with open(PORTFOLIO_PATH, 'r', encoding='utf-8') as f:
                portfolio_data = json.load(f)
        except:
            pass
            
    video_files = glob.glob(os.path.join(STAGING_DIR, "*.mp4")) + \
                  glob.glob(os.path.join(STAGING_DIR, "*.mov")) + \
                  glob.glob(os.path.join(STAGING_DIR, "*.webm"))
    video_files.sort()

    new_data = []
    seen_hashes = set()
    processed_filenames = set()

    existing_by_filename = {item.get('filename'): item for item in existing_data if item.get('filename')}
    
    print("Escaneando videos en staging...")

    for file_path in video_files:
        filename = os.path.basename(file_path)
        print(f"[{filename}] Validando...")
        
        is_valid, msg = ugc_pipeline.validate_video(file_path)
        if not is_valid:
            print(f"[{filename}] Inválido: {msg}")
            continue
            
        size_mb = msg["size_mb"]
        duration_sec = msg["duration_sec"]
        
        content_hash = ugc_pipeline.get_file_hash(file_path)
        clean_id = f"ugc-{content_hash[:8]}"
        
        if content_hash in seen_hashes:
            print(f"[{filename}] Duplicado físico. Ignorando.")
            continue
            
        seen_hashes.add(content_hash)
        processed_filenames.add(filename)
        
        entry = existing_by_filename.get(filename)
        is_deleted = False
        status = "Listo"
        
        if entry and entry.get("deleted") == True:
            is_deleted = True
            
        if is_deleted:
            entry['id'] = clean_id
            entry['contentHash'] = content_hash
            new_data.append(entry)
            continue
            
        # Check against portfolio and curation history to avoid re-optimizing if already known
        in_portfolio = any(v.get('contentHash') == content_hash for v in portfolio_data)
        in_existing = any(v.get('contentHash') == content_hash for v in existing_data)
        
        opt_filename = f"{clean_id}.mp4"
        poster_filename = f"{clean_id}.webp"
        
        opt_path = os.path.join(OPTIMIZED_DIR, opt_filename)
        poster_path = os.path.join(OPTIMIZED_DIR, poster_filename)
        
        ext = os.path.splitext(filename)[1].lower()
        needs_optimization = (ext == '.mov') or (size_mb > 15.0) or (ext == '.webm')
        
        opt_success = True
        
        if not (in_portfolio or in_existing) or not os.path.exists(opt_path):
            if needs_optimization:
                if not os.path.exists(opt_path):
                    print(f"[{filename}] Optimizando...")
                    status = "Optimizando..."
                    opt_success, err = ugc_pipeline.optimize_video(file_path, opt_path)
                    if not opt_success:
                        status = "Error de conversión"
                        print(f"[{filename}] Error optimizando: {err}")
            else:
                if not os.path.exists(opt_path):
                    import shutil
                    shutil.copy2(file_path, opt_path)
        else:
            print(f"[{filename}] Ya existe un registro o archivo optimizado. Saltando FFmpeg.")
            
        source_for_poster = opt_path if (opt_success and os.path.exists(opt_path)) else file_path
        if not os.path.exists(poster_path):
            ugc_pipeline.generate_poster(source_for_poster, poster_path)
        
        opt_size = round(os.path.getsize(opt_path) / (1024*1024), 2) if os.path.exists(opt_path) else size_mb
        
        if opt_success and status != "Error de conversión":
            status = "Listo"
            
        name_lower = filename.lower()
        if "dummy" in name_lower or "test" in name_lower:
            status = "No usar"

        if entry:
            if entry.get('status') == "No usar":
                status = "No usar"
                
            entry['id'] = clean_id
            entry['contentHash'] = content_hash
            entry['duration_sec'] = duration_sec
            entry['size_mb'] = size_mb
            entry['opt_size_mb'] = opt_size
            entry['optimizedVideo'] = f"assets/ugc/{opt_filename}"
            entry['poster'] = f"assets/ugc/{poster_filename}"
            entry['status'] = status
            if status == "No usar":
                entry['selected'] = False
            new_data.append(entry)
        else:
            base_name = os.path.splitext(filename)[0].replace("_", " ").title()
            new_entry = {
                "id": clean_id,
                "contentHash": content_hash,
                "filename": filename,
                "title": base_name,
                "category": "Sin categorizar",
                "poster": f"assets/ugc/{poster_filename}",
                "video": f"assets/ugc-staging/{filename}",
                "optimizedVideo": f"assets/ugc/{opt_filename}",
                "source": "local",
                "duration_sec": duration_sec,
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
                new_entry["selected"] = False
            new_data.append(new_entry)

    # Preserve deleted files
    for item in existing_data:
        fname = item.get('filename')
        if fname and fname not in processed_filenames and item.get('deleted'):
            existing_ids = [n.get('id') for n in new_data]
            if item.get('id') not in existing_ids:
                new_data.append(item)

    # Note: Using .tmp safe writing here too
    tmp_path = JSON_PATH + ".tmp"
    with open(tmp_path, 'w', encoding='utf-8') as f:
        json.dump(new_data, f, indent=2, ensure_ascii=False)
    os.replace(tmp_path, JSON_PATH)
        
    print(f"Escaneo finalizado. {len(video_files)} videos revisados.")

if __name__ == "__main__":
    scan_videos()
