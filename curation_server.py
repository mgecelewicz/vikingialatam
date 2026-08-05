import os
import json
import base64
import datetime
import threading
import sys
import uuid
import time
import shutil
import http.server
import socketserver
import traceback
import urllib.parse
import subprocess
import ugc_pipeline

# Load .env file automatically
if os.path.exists(".env"):
    with open(".env", "r", encoding="utf-8") as f:
        for line in f:
            if "=" in line and not line.startswith("#"):
                k, v = line.strip().split("=", 1)
                os.environ[k.strip()] = v.strip()

PORT = int(os.environ.get("CMS_PORT", "8001"))
DIRECTORY = "."
json_lock = threading.Lock()
SITE_CONTENT_PATH = os.path.join("assets", "data", "site-content.json")

# Security & Preload Sessions
SERVER_LOCAL_TOKEN = uuid.uuid4().hex
active_preload_sessions = {}
preload_lock = threading.Lock()

# Cleanup cache dir on server startup
cache_base_dir = os.path.join("assets", ".cache", "ugc-preload")
if os.path.exists(cache_base_dir):
    try:
        shutil.rmtree(cache_base_dir)
    except Exception as e:
        print(f"[CACHE CLEANUP] Startup cleanup error: {e}")
os.makedirs(cache_base_dir, exist_ok=True)
print(f"[SECURITY] Server local token generated: {SERVER_LOCAL_TOKEN[:8]}...")

class AtomicJSON:
    @staticmethod
    def read(filepath, default=[]):
        if not os.path.exists(filepath):
            return default
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"Error reading {filepath}: {e}")
            return default

    @staticmethod
    def write(filepath, data):
        tmp_path = filepath + ".tmp"
        with open(tmp_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        os.replace(tmp_path, filepath)

def run_migration():
    meta_path = "assets/data/ugc-curation-meta.json"
    curation_path = "assets/data/ugc-curation.json"
    portfolio_path = "assets/data/portfolio-videos.json"
    
    meta = AtomicJSON.read(meta_path, default={})
    schema_version = meta.get("schemaVersion", 1)
    
    if schema_version >= 2:
        return
        
    print("[MIGRATION] Starting migration to schema v2...")
    
    with json_lock:
        backup_path = "assets/data/backups/ugc-curation-pre-v2-20260719-100658.json"
        if os.path.exists(backup_path):
            curation_data = AtomicJSON.read(backup_path, [])
        else:
            curation_data = AtomicJSON.read(curation_path, [])
        
        portfolio_data = AtomicJSON.read(portfolio_path, [])
        
        timestamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
        os.makedirs("assets/data/backups", exist_ok=True)
        
        if os.path.exists(curation_path):
            shutil.copy2(curation_path, f"assets/data/backups/ugc-curation-pre-v3-{timestamp}.json")
        if os.path.exists(portfolio_path):
            shutil.copy2(portfolio_path, f"assets/data/backups/portfolio-videos-pre-v3-{timestamp}.json")
            
        public_ids = {item.get("id") for item in portfolio_data}
        
        for item in curation_data:
            is_public = item.get("id") in public_ids
            is_deleted = item.get("deleted") is True
            is_deleted_lab = item.get("deleted_from_lab") is True
            
            if is_public or item.get("status") == "published" or item.get("status") == "Publicado":
                item["deleted"] = False
                item["status"] = "published"
            elif is_deleted or is_deleted_lab:
                item["deleted"] = True
                item["status"] = "Eliminado"
                item["destination"] = "none"
                item["selected"] = False

        AtomicJSON.write(curation_path, curation_data)
        
        meta = {
            "schemaVersion": 2,
            "migratedAt": datetime.datetime.now().isoformat(),
            "recordCount": len(curation_data)
        }
        AtomicJSON.write(meta_path, meta)
        print(f"[MIGRATION] Migration successful. Saved schemaVersion=2.")

run_migration()

class CurationServer(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def check_local_security(self):
        host = self.headers.get("Host", "").lower().split(":")[0]
        if host not in ["localhost", "127.0.0.1"]:
            self.send_json({"status": "error", "message": "Acceso denegado. Servidor disponible únicamente en 127.0.0.1"}, 403)
            return False
            
        token = self.headers.get("X-Local-Token", "")
        if token != SERVER_LOCAL_TOKEN:
            self.send_json({"status": "error", "message": "Acceso denegado. Token local inválido o ausente."}, 403)
            return False
            
        return True

    @staticmethod
    def is_safe_static_path(clean_path):
        relative = urllib.parse.unquote(clean_path).lstrip("/").replace("\\", "/")
        parts = [part for part in relative.split("/") if part]
        if not parts or any(part in (".", "..") or part.startswith(".") for part in parts):
            return False

        allowed_files = {
            "js/site-cms.js",
            "js/ugc-curator.js",
            "assets/data/portfolio-videos.json",
            "assets/data/ugc-curation.json",
        }
        if relative in allowed_files:
            return True

        allowed_media_prefixes = (
            "assets/portfolio/",
            "assets/site-cms/",
            "assets/ugc/",
        )
        allowed_extensions = {
            ".avif", ".gif", ".jpeg", ".jpg", ".m4a", ".mp3", ".mp4",
            ".ogg", ".png", ".svg", ".webm", ".webp", ".woff", ".woff2",
        }
        extension = os.path.splitext(relative)[1].lower()
        return relative.startswith(allowed_media_prefixes) and extension in allowed_extensions

    def do_POST(self):
        if self.path == '/api/upload':
            self.handle_upload()
        elif self.path == '/api/update':
            self.handle_update()
        elif self.path == '/api/delete':
            self.handle_delete()
        elif self.path == '/api/restore':
            self.handle_restore()
        elif self.path == '/api/analyze':
            self.handle_analyze()
        elif self.path == '/api/native_select':
            self.handle_native_select()
        elif self.path == '/api/cancel_preload':
            self.handle_cancel_preload()
        elif self.path == '/api/import_item':
            self.handle_import_item()
        elif self.path == '/api/finalize_preload':
            self.handle_finalize_preload()
        elif self.path == '/api/site-content/update':
            self.handle_site_content_update()
        elif self.path == '/api/site-media/upload':
            self.handle_site_media_upload()
        else:
            self.send_error(404, "Endpoint no encontrado")

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        clean_path = parsed.path
        
        if clean_path == '/api/health':
            self.handle_health()
        elif clean_path == '/api/preload_status':
            self.handle_preload_status(parsed)
        elif clean_path == '/api/site-content':
            self.handle_site_content_get()
        elif clean_path in ['/ugc-curator.html']:
            self.serve_admin_with_token("ugc-curator.html")
        elif clean_path in ['/site-cms.html', '/site-cms']:
            self.serve_admin_with_token("site-cms.html")
        else:
            if not self.is_safe_static_path(clean_path):
                self.send_error(404, "File not found")
                return
            super().do_GET()

    def send_json(self, payload, status=200):
        try:
            self.send_response(status)
            self.send_header('Content-type', 'application/json; charset=utf-8')
            self.end_headers()
            self.wfile.write(json.dumps(payload, ensure_ascii=False).encode('utf-8'))
        except (ConnectionResetError, ConnectionAbortedError, BrokenPipeError, OSError):
            pass

    def serve_admin_with_token(self, filename):
        file_path = os.path.join(DIRECTORY, filename)
        if not os.path.exists(file_path):
            self.send_error(404, "File not found")
            return
        with open(file_path, "r", encoding="utf-8") as f:
            html_content = f.read()
        
        token_script = f'<script>window.CMS_LOCAL_TOKEN = "{SERVER_LOCAL_TOKEN}";</script>'
        if "</head>" in html_content:
            html_content = html_content.replace("</head>", f"{token_script}\n</head>", 1)
        else:
            html_content = token_script + html_content

        encoded = html_content.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)

    def handle_health(self):
        meta = AtomicJSON.read("assets/data/ugc-curation-meta.json", {})
        payload = {
            "backendActive": True,
            "serverVersion": "3.2.0",
            "schemaVersion": meta.get("schemaVersion", 1),
            "recordCount": meta.get("recordCount", 0),
            "migrationStatus": "Migrated" if meta.get("schemaVersion", 1) >= 2 else "Pending"
        }
        self.send_json(payload)

    def validate_site_content(self, content):
        if not isinstance(content, dict):
            return "El contenido debe ser un objeto."

        allowed_keys = {
            "schemaVersion", "updatedAt", "services",
            "portfolioCollections", "about", "contact"
        }
        if set(content.keys()) - allowed_keys:
            return "El contenido incluye campos no permitidos."

        services = content.get("services")
        collections = content.get("portfolioCollections")
        about = content.get("about")
        contact = content.get("contact")
        if not isinstance(services, list) or len(services) != 6:
            return "Servicios debe contener exactamente seis elementos."
        if not isinstance(collections, list) or len(collections) != 6:
            return "Portfolio debe contener exactamente seis colecciones."
        if not isinstance(about, dict) or not isinstance(contact, dict):
            return "Sobre mi y Contacto deben ser objetos validos."

        allowed_item_fields = {
            "id", "title", "subtitle", "kicker",
            "description", "cover", "visible", "ugcPosters"
        }
        for item in services + collections:
            if not isinstance(item, dict):
                return "Cada servicio y coleccion debe ser un objeto."
            if set(item.keys()) - allowed_item_fields:
                return f"El elemento {item.get('id', 'sin ID')} contiene campos no permitidos."
            if not isinstance(item.get("id"), str) or not item.get("id").strip():
                return "Cada elemento debe conservar un ID."
            if not isinstance(item.get("title"), str) or not item.get("title").strip():
                return f"Falta el titulo de {item.get('id')}."
            if "ugcPosters" in item:
                posters = item.get("ugcPosters")
                if not isinstance(posters, list) or len(posters) > 3:
                    return "UGC admite hasta tres portadas seleccionadas."
                if any(not isinstance(path, str) or not path.startswith("assets/") for path in posters):
                    return "Las portadas UGC tienen un formato invalido."

        if not isinstance(about.get("paragraphs"), list):
            return "Los textos de Sobre mi tienen un formato invalido."
        return None

    def handle_site_content_get(self):
        if not self.check_local_security():
            return
        content = AtomicJSON.read(SITE_CONTENT_PATH, {})
        if not content:
            self.send_json({"status": "error", "message": "No existe site-content.json"}, 404)
            return
        self.send_json({"status": "success", "data": content})

    def handle_site_content_update(self):
        if not self.check_local_security():
            return
        try:
            content_len = int(self.headers.get("Content-Length", 0))
            payload = json.loads(self.rfile.read(content_len).decode("utf-8"))
            content = payload.get("content") if isinstance(payload, dict) else None
            validation_error = self.validate_site_content(content)
            if validation_error:
                self.send_json({"status": "error", "message": validation_error}, 400)
                return

            with json_lock:
                current = AtomicJSON.read(SITE_CONTENT_PATH, {})
                current_service_ids = [item.get("id") for item in current.get("services", [])]
                current_collection_ids = [item.get("id") for item in current.get("portfolioCollections", [])]
                incoming_service_ids = [item.get("id") for item in content.get("services", [])]
                incoming_collection_ids = [item.get("id") for item in content.get("portfolioCollections", [])]

                if current_service_ids and current_service_ids != incoming_service_ids:
                    self.send_json({"status": "error", "message": "No se pueden cambiar los IDs de Servicios."}, 400)
                    return
                if current_collection_ids and current_collection_ids != incoming_collection_ids:
                    self.send_json({"status": "error", "message": "No se pueden cambiar los IDs de Portfolio."}, 400)
                    return

                os.makedirs(os.path.dirname(SITE_CONTENT_PATH), exist_ok=True)
                backup_dir = os.path.join("assets", "data", "backups")
                os.makedirs(backup_dir, exist_ok=True)
                if os.path.exists(SITE_CONTENT_PATH):
                    timestamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S-%f")
                    shutil.copy2(
                        SITE_CONTENT_PATH,
                        os.path.join(backup_dir, f"site-content-{timestamp}.json")
                    )

                content["schemaVersion"] = 1
                content["updatedAt"] = datetime.datetime.now().isoformat()
                AtomicJSON.write(SITE_CONTENT_PATH, content)

            self.send_json({"status": "success", "data": content})
        except json.JSONDecodeError:
            self.send_json({"status": "error", "message": "El contenido recibido no es JSON valido."}, 400)
        except Exception as e:
            traceback.print_exc()
            self.send_json({"status": "error", "message": str(e)}, 500)

    def handle_site_media_upload(self):
        if not self.check_local_security():
            return
        try:
            content_len = int(self.headers.get("Content-Length", 0))
            if content_len <= 0 or content_len > 14 * 1024 * 1024:
                self.send_json({"status": "error", "message": "La imagen supera el limite de 10 MB."}, 413)
                return

            payload = json.loads(self.rfile.read(content_len).decode("utf-8"))
            data_url = payload.get("dataUrl", "")
            if not isinstance(data_url, str) or "," not in data_url:
                self.send_json({"status": "error", "message": "Imagen invalida."}, 400)
                return

            header, encoded = data_url.split(",", 1)
            mime_to_ext = {
                "data:image/jpeg;base64": ".jpg",
                "data:image/png;base64": ".png",
                "data:image/webp;base64": ".webp",
                "data:image/avif;base64": ".avif"
            }
            extension = mime_to_ext.get(header.lower())
            if not extension:
                self.send_json({"status": "error", "message": "Usa JPG, PNG, WEBP o AVIF."}, 400)
                return

            binary = base64.b64decode(encoded, validate=True)
            if not binary or len(binary) > 10 * 1024 * 1024:
                self.send_json({"status": "error", "message": "La imagen supera el limite de 10 MB."}, 413)
                return

            signatures = {
                ".jpg": binary.startswith(b"\xff\xd8\xff"),
                ".png": binary.startswith(b"\x89PNG\r\n\x1a\n"),
                ".webp": len(binary) > 12 and binary[:4] == b"RIFF" and binary[8:12] == b"WEBP",
                ".avif": len(binary) > 12 and binary[4:12] in (b"ftypavif", b"ftypavis")
            }
            if not signatures.get(extension, False):
                self.send_json({"status": "error", "message": "El contenido no coincide con una imagen valida."}, 400)
                return

            media_dir = os.path.join("assets", "site-cms")
            os.makedirs(media_dir, exist_ok=True)
            filename = f"card-{datetime.datetime.now().strftime('%Y%m%d-%H%M%S')}-{uuid.uuid4().hex[:8]}{extension}"
            absolute_path = os.path.join(media_dir, filename)
            with open(absolute_path, "wb") as image_file:
                image_file.write(binary)

            public_path = f"assets/site-cms/{filename}"
            self.send_json({"status": "success", "path": public_path})
        except (ValueError, json.JSONDecodeError):
            self.send_json({"status": "error", "message": "No se pudo leer la imagen."}, 400)
        except Exception as e:
            traceback.print_exc()
            self.send_json({"status": "error", "message": str(e)}, 500)

    def sync_to_portfolio_atomic(self, curation_data):
        portfolio_data = []
        for item in curation_data:
            if item.get("deleted", False):
                continue
            dest = item.get("destination", "none")
            status = item.get("status", "draft")
            if status == "published" and dest in ["carousel", "portfolio", "both"]:
                pub_item = {
                    "id": item.get("id"),
                    "contentHash": item.get("contentHash", ""),
                    "title": item.get("title", ""),
                    "description": item.get("description", ""),
                    "primaryUgcType": item.get("primaryUgcType", ""),
                    "ugcTypes": item.get("ugcTypes", []),
                    "category": item.get("category", ""),
                    "poster": item.get("poster", ""),
                    "video": item.get("optimizedVideo") or item.get("video", ""),
                    "platform": item.get("platform", "UGC"),
                    "ctaLabel": item.get("ctaLabel", "Consultar"),
                    "show_in_carousel": dest in ["carousel", "both"],
                    "show_in_portfolio": dest in ["portfolio", "both"]
                }
                portfolio_data.append(pub_item)
        return portfolio_data

    def handle_native_select(self):
        if not self.check_local_security():
            return
            
        content_len = int(self.headers.get('Content-Length', 0))
        body_data = json.loads(self.rfile.read(content_len).decode('utf-8')) if content_len > 0 else {}
        
        mode = body_data.get("mode", "files")
        session_id = body_data.get("sessionId")
        
        # Execute COM native picker script
        cmd = [
            "powershell",
            "-ExecutionPolicy", "Bypass",
            "-File", "scripts/native_picker.ps1",
            mode,
            "Seleccionar videos" if mode == "files" else "Seleccionar carpetas"
        ]
        
        proc = None
        try:
            proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            try:
                stdout_raw, stderr_raw = proc.communicate(timeout=120)
            except subprocess.TimeoutExpired:
                try:
                    proc.kill()
                    proc.communicate()
                except Exception:
                    pass
                self.send_json({"status": "error", "message": "El selector superó el tiempo de espera"}, 500)
                return

            stdout = stdout_raw.strip()
            stderr = stderr_raw.strip()

            if proc.returncode != 0 and not stdout:
                err_detail = stderr if stderr else f"returncode={proc.returncode}"
                self.send_json({"status": "error", "message": f"Error en selector nativo: {err_detail}"}, 500)
                return

            if not stdout:
                self.send_json({"status": "cancelled", "message": "Selección cancelada"})
                return

            if stdout.startswith("ERROR:"):
                self.send_json({"status": "error", "message": f"Error en selector nativo: {stdout.replace('ERROR:', '').strip()}"}, 500)
                return

            try:
                selected_paths = json.loads(stdout)
            except json.JSONDecodeError:
                self.send_json({"status": "error", "message": f"Respuesta no válida del selector nativo: {stdout}"}, 500)
                return

            if isinstance(selected_paths, str):
                selected_paths = [selected_paths]

            if not selected_paths:
                self.send_json({"status": "cancelled", "message": "Selección cancelada"})
                return

            # Verificar si native_picker devolvió un mensaje de error en el primer elemento
            first_path = str(selected_paths[0])
            if first_path.startswith("ERROR:"):
                err_msg = first_path.replace("ERROR:", "").strip()
                self.send_json({"status": "error", "message": f"Error en selector nativo: {err_msg}"}, 500)
                return

        except Exception as e:
            if proc:
                try:
                    proc.kill()
                except Exception:
                    pass
            self.send_json({"status": "error", "message": f"Error al abrir selector nativo: {str(e)}"}, 500)
            return

        with preload_lock:
            if not session_id or session_id not in active_preload_sessions:
                session_id = f"s_{uuid.uuid4().hex[:12]}"
                session_cache_dir = os.path.join("assets", ".cache", "ugc-preload", session_id)
                os.makedirs(session_cache_dir, exist_ok=True)
                
                active_preload_sessions[session_id] = {
                    "created_at": time.time(),
                    "cancel_event": threading.Event(),
                    "status": "scanning",
                    "total_found": 0,
                    "processed_count": 0,
                    "items": {},
                    "cache_dir": session_cache_dir
                }
            
            session = active_preload_sessions[session_id]
            session["status"] = "scanning"

        # Start background worker thread for non-blocking preload scan
        t = threading.Thread(
            target=self._background_preload_worker,
            args=(session_id, selected_paths),
            daemon=True
        )
        t.start()

        self.send_json({
            "status": "success",
            "sessionId": session_id,
            "message": "Selector nativo completado. Iniciando precarga asíncrona."
        })

    def _background_preload_worker(self, session_id, paths):
        with preload_lock:
            session = active_preload_sessions.get(session_id)
            if not session:
                return
            cancel_event = session["cancel_event"]
            cache_dir = session["cache_dir"]

        allowed_exts = {".mp4", ".mov", ".webm"}
        candidate_files = []

        for p in paths:
            if cancel_event.is_set():
                return
            if os.path.isfile(p):
                ext = os.path.splitext(p)[1].lower()
                if ext in allowed_exts:
                    candidate_files.append(p)
            elif os.path.isdir(p):
                for root, _, files in os.walk(p):
                    if cancel_event.is_set():
                        return
                    for f in files:
                        ext = os.path.splitext(f)[1].lower()
                        if ext in allowed_exts:
                            candidate_files.append(os.path.join(root, f))

        with preload_lock:
            session["total_found"] += len(candidate_files)

        curation_data = AtomicJSON.read("assets/data/ugc-curation.json", [])
        
        for full_path in candidate_files:
            if cancel_event.is_set():
                return
                
            filename = os.path.basename(full_path)
            size_bytes = os.path.getsize(full_path)
            size_mb = round(size_bytes / (1024 * 1024), 2)
            ext = os.path.splitext(filename)[1].lower()
            
            parent_dir = os.path.basename(os.path.dirname(full_path))
            rel_folder = parent_dir if parent_dir else "Raíz"
            
            duration_sec = ugc_pipeline.get_video_duration(full_path) or 0
            duration_str = f"{int(duration_sec // 60)}:{int(duration_sec % 60):02d}"
            
            # Level 1 duplicate check: Name + Size
            is_possible_dup = False
            for existing in curation_data:
                ex_file = os.path.basename(existing.get("video", ""))
                ex_size = existing.get("fileSize", 0)
                if filename.lower() == ex_file.lower() and abs(size_bytes - ex_size) < 2048:
                    is_possible_dup = True
                    break
                    
            # Level 2 duplicate check: SHA-256
            file_hash = ugc_pipeline.compute_sha256(full_path)
            is_confirmed_dup = False
            dup_info = ""
            for existing in curation_data:
                if existing.get("contentHash") == file_hash:
                    is_confirmed_dup = True
                    dup_info = f"Duplicado confirmado SHA-256 ({existing.get('title', filename)})"
                    break

            if not dup_info and is_possible_dup:
                dup_info = "Posible duplicado (Coincidencia de nombre y tamaño)"

            item_id = f"item_{uuid.uuid4().hex[:10]}"
            thumb_filename = f"{item_id}.jpg"
            thumb_path = os.path.join(cache_dir, thumb_filename)
            ugc_pipeline.extract_frame_ffmpeg(full_path, thumb_path, timestamp_sec=1.0)
            
            poster_url = f"assets/.cache/ugc-preload/{session_id}/{thumb_filename}"

            status_label = "Duplicado confirmado" if is_confirmed_dup else ("Posible duplicado" if is_possible_dup else "Nuevo")
            checked_default = not (is_confirmed_dup or is_possible_dup)

            with preload_lock:
                if cancel_event.is_set():
                    return
                session["items"][item_id] = {
                    "itemId": item_id,
                    "abs_path": full_path,
                    "filename": filename,
                    "relativeFolder": rel_folder,
                    "sizeMb": size_mb,
                    "duration": duration_str,
                    "format": ext,
                    "status": status_label,
                    "dupInfo": dup_info,
                    "posterUrl": poster_url,
                    "checked": checked_default,
                    "contentHash": file_hash
                }
                session["processed_count"] += 1

        with preload_lock:
            if not cancel_event.is_set():
                session["status"] = "completed"

    def handle_preload_status(self, parsed_url):
        if not self.check_local_security():
            return
        qs = urllib.parse.parse_qs(parsed_url.query)
        session_id = qs.get("sessionId", [None])[0]
        
        if not session_id:
            self.send_json({"status": "error", "message": "sessionId requerido"}, 400)
            return
            
        with preload_lock:
            session = active_preload_sessions.get(session_id)
            if not session:
                self.send_json({"status": "error", "message": "Sesión no encontrada"}, 404)
                return

            items_clean = []
            for item_id, item in session["items"].items():
                items_clean.append({
                    "itemId": item["itemId"],
                    "filename": item["filename"],
                    "relativeFolder": item["relativeFolder"],
                    "sizeMb": item["sizeMb"],
                    "duration": item["duration"],
                    "format": item["format"],
                    "status": item["status"],
                    "dupInfo": item["dupInfo"],
                    "posterUrl": item["posterUrl"],
                    "checked": item["checked"]
                })

            payload = {
                "status": session["status"],
                "totalFound": session["total_found"],
                "processedCount": session["processed_count"],
                "items": items_clean,
                "error": session.get("error", "")
            }
            
        self.send_json(payload)

    def handle_cancel_preload(self):
        if not self.check_local_security():
            return
        content_len = int(self.headers.get('Content-Length', 0))
        data = json.loads(self.rfile.read(content_len).decode('utf-8'))
        session_id = data.get("sessionId")
        
        if not session_id:
            self.send_json({"status": "error", "message": "sessionId requerido"}, 400)
            return

        with preload_lock:
            session = active_preload_sessions.get(session_id)
            cache_dir = None
            if session:
                session["cancel_event"].set()
                session["status"] = "cancelled"
                cache_dir = session.get("cache_dir")
                del active_preload_sessions[session_id]
            else:
                cache_dir = os.path.join("assets", ".cache", "ugc-preload", session_id)

        if cache_dir and os.path.exists(cache_dir):
            try:
                shutil.rmtree(cache_dir)
            except Exception as e:
                print(f"[CACHE CLEANUP] Error deleting cache: {e}")

        self.send_json({"status": "success", "message": "Sesión cancelada"})

    def handle_import_item(self):
        if not self.check_local_security():
            return
        content_len = int(self.headers.get('Content-Length', 0))
        data = json.loads(self.rfile.read(content_len).decode('utf-8'))
        
        session_id = data.get("sessionId")
        item_id = data.get("itemId")

        if not session_id or not item_id:
            self.send_json({"status": "error", "message": "sessionId e itemId requeridos"}, 400)
            return

        with preload_lock:
            session = active_preload_sessions.get(session_id)
            if not session:
                self.send_json({"status": "error", "message": "Sesión no encontrada"}, 404)
                return
            item_data = session["items"].get(item_id)

        if not item_data:
            self.send_json({"status": "error", "message": "Ítem no encontrado"}, 404)
            return

        abs_path = item_data["abs_path"]
        file_hash = item_data.get("contentHash") or ugc_pipeline.compute_sha256(abs_path)

        try:
            with json_lock:
                curation_data = AtomicJSON.read("assets/data/ugc-curation.json", [])
                for existing in curation_data:
                    if existing.get("contentHash") == file_hash:
                        is_deleted = existing.get("deleted") is True or existing.get("status") == "Eliminado"
                        self.send_json({
                            "status": "deleted_duplicate" if is_deleted else "duplicate",
                            "message": "Este video ya existe en el sistema",
                            "existing_id": existing.get("id")
                        })
                        return

            res = ugc_pipeline.process_video(abs_path)
            
            if res.get("status") == "success":
                new_item = res["data"]
                new_item["status"] = "draft"
                new_item["contentNature"] = "Otro"
                new_item["destination"] = "none"
                new_item["ugcTypes"] = ["Otro / Sin clasificar"]
                new_item["aiStatus"] = "unanalyzed"

                with json_lock:
                    curation_data = AtomicJSON.read("assets/data/ugc-curation.json", [])
                    curation_data.insert(0, new_item)
                    portfolio_data = self.sync_to_portfolio_atomic(curation_data)
                    AtomicJSON.write("assets/data/ugc-curation.json", curation_data)
                    AtomicJSON.write("assets/data/portfolio-videos.json", portfolio_data)

                self.send_json({"status": "success", "data": new_item})
            else:
                self.send_json({"status": "error", "message": res.get("message", "Error al procesar video")}, 500)
                
        except Exception as e:
            traceback.print_exc()
            self.send_json({"status": "error", "message": str(e)}, 500)

    def handle_finalize_preload(self):
        if not self.check_local_security():
            return
        content_len = int(self.headers.get('Content-Length', 0))
        data = json.loads(self.rfile.read(content_len).decode('utf-8'))
        session_id = data.get("sessionId")
        
        if not session_id:
            self.send_json({"status": "error", "message": "sessionId requerido"}, 400)
            return

        with preload_lock:
            session = active_preload_sessions.get(session_id)
            cache_dir = None
            if session:
                session["cancel_event"].set()
                cache_dir = session.get("cache_dir")
                del active_preload_sessions[session_id]
            else:
                cache_dir = os.path.join("assets", ".cache", "ugc-preload", session_id)

        if cache_dir and os.path.exists(cache_dir):
            try:
                shutil.rmtree(cache_dir)
            except Exception as e:
                print(f"[CACHE CLEANUP] Error in finalize_preload for {session_id}: {e}")

        self.send_json({"status": "success", "message": "Sesión finalizada y caché eliminada"})

    def handle_upload(self):
        if not self.check_local_security():
            return
        self.send_json({"status": "error", "message": "Usar la precarga e importación desde el panel CMS"}, 400)

    def handle_update(self):
        if not self.check_local_security():
            return
        content_len = int(self.headers.get('Content-Length', 0))
        data = json.loads(self.rfile.read(content_len).decode('utf-8'))
        updates = data if isinstance(data, list) else [data]
        protected_fields = {"id", "contentHash", "filename", "video", "createdAt"}
        
        try:
            with json_lock:
                curation_data = AtomicJSON.read("assets/data/ugc-curation.json")
                existing_ids = {item["id"]: item for item in curation_data}
                for update in updates:
                    vid = update.get("id")
                    if not vid or vid not in existing_ids:
                        self.send_json({"status": "error", "message": f"ID inválido: {vid}"}, 400)
                        return
                        
                for update in updates:
                    vid = update.get("id")
                    target = existing_ids[vid]
                    for k, v in update.items():
                        if k not in protected_fields:
                            target[k] = v
                    target["updatedAt"] = datetime.datetime.now().isoformat()
                
                portfolio_data = self.sync_to_portfolio_atomic(curation_data)
                AtomicJSON.write("assets/data/ugc-curation.json", curation_data)
                AtomicJSON.write("assets/data/portfolio-videos.json", portfolio_data)
                
                meta = AtomicJSON.read("assets/data/ugc-curation-meta.json", {})
                meta["recordCount"] = len(curation_data)
                AtomicJSON.write("assets/data/ugc-curation-meta.json", meta)
                
            self.send_json({"status": "success"})
        except Exception as e:
            traceback.print_exc()
            self.send_json({"status": "error", "message": str(e)}, 500)

    def handle_delete(self):
        if not self.check_local_security():
            return
        content_len = int(self.headers.get('Content-Length', 0))
        data = json.loads(self.rfile.read(content_len).decode('utf-8'))
        ids_to_delete = data.get("ids", [])
        if not ids_to_delete and data.get("id"):
            ids_to_delete = [data.get("id")]
            
        if not ids_to_delete:
            self.send_json({"status": "error", "message": "No IDs provided"}, 400)
            return
            
        try:
            with json_lock:
                curation_data = AtomicJSON.read("assets/data/ugc-curation.json")
                existing_ids = {item["id"]: item for item in curation_data}
                for vid in ids_to_delete:
                    if vid not in existing_ids:
                        self.send_json({"status": "error", "message": f"ID inválido: {vid}"}, 400)
                        return
                        
                count = 0
                for vid in ids_to_delete:
                    target = existing_ids[vid]
                    target["deleted"] = True
                    target["status"] = "Eliminado"
                    target["destination"] = "none"
                    target["selected"] = False
                    target["updatedAt"] = datetime.datetime.now().isoformat()
                    count += 1
                
                portfolio_data = self.sync_to_portfolio_atomic(curation_data)
                AtomicJSON.write("assets/data/ugc-curation.json", curation_data)
                AtomicJSON.write("assets/data/portfolio-videos.json", portfolio_data)
                
            self.send_json({"status": "success", "count": count})
        except Exception as e:
            traceback.print_exc()
            self.send_json({"status": "error", "message": str(e)}, 500)

    def handle_restore(self):
        if not self.check_local_security():
            return
        content_len = int(self.headers.get('Content-Length', 0))
        data = json.loads(self.rfile.read(content_len).decode('utf-8'))
        ids_to_restore = data.get("ids", [])
        if not ids_to_restore and data.get("id"):
            ids_to_restore = [data.get("id")]
            
        if not ids_to_restore:
            self.send_json({"status": "error", "message": "No IDs provided"}, 400)
            return

        try:
            with json_lock:
                curation_data = AtomicJSON.read("assets/data/ugc-curation.json")
                existing_ids = {item["id"]: item for item in curation_data}
                for vid in ids_to_restore:
                    if vid not in existing_ids:
                        self.send_json({"status": "error", "message": f"ID inválido: {vid}"}, 400)
                        return

                count = 0
                for vid in ids_to_restore:
                    target = existing_ids[vid]
                    target["deleted"] = False
                    target["deleted_from_lab"] = False
                    target["status"] = "draft"
                    target["updatedAt"] = datetime.datetime.now().isoformat()
                    count += 1

                portfolio_data = self.sync_to_portfolio_atomic(curation_data)
                AtomicJSON.write("assets/data/ugc-curation.json", curation_data)
                AtomicJSON.write("assets/data/portfolio-videos.json", portfolio_data)

            self.send_json({"status": "success", "count": count})
        except Exception as e:
            traceback.print_exc()
            self.send_json({"status": "error", "message": str(e)}, 500)

    def handle_analyze(self):
        if not self.check_local_security():
            return
        content_len = int(self.headers.get('Content-Length', 0))
        data = json.loads(self.rfile.read(content_len).decode('utf-8'))
        vid_id = data.get("id")
        force_overwrite = data.get("force_overwrite", False)

        if not vid_id:
            self.send_json({"status": "error", "message": "ID de video requerido"}, 400)
            return

        with json_lock:
            curation_data = AtomicJSON.read("assets/data/ugc-curation.json", [])
            item = next((x for x in curation_data if x.get("id") == vid_id), None)

        if not item:
            self.send_json({"status": "error", "message": "Video no encontrado"}, 404)
            return

        video_path = item.get("video")
        if not video_path or not os.path.exists(video_path):
            self.send_json({"status": "error", "message": f"Archivo de video no encontrado: {video_path}"}, 404)
            return

        model = os.environ.get("GEMINI_MODEL", "gemini-1.5-flash")
        api_key = os.environ.get("GEMINI_API_KEY", "")

        if not api_key:
            self.send_json({
                "status": "error",
                "message": "Falta GEMINI_API_KEY en la configuración del entorno (.env)."
            }, 400)
            return

        try:
            ai_result = ugc_pipeline.analyze_video_gemini(video_path, model_name=model)
            
            if isinstance(ai_result, dict) and ai_result.get("status") != "error":
                current_title = item.get("title", "")
                new_title = ai_result.get("title")
                is_numeric_or_generic = (not current_title or current_title.replace(" ", "").isdigit() or 
                                         any(current_title.lower().startswith(p) for p in ["vid_", "video_", "trim_", "ugc-"]))

                if new_title and (is_numeric_or_generic or force_overwrite):
                    item["title"] = new_title

                current_desc = item.get("description", "")
                new_desc = ai_result.get("seoDescription") or ai_result.get("transcriptSummary")
                if new_desc and (not current_desc or force_overwrite):
                    item["description"] = new_desc

                primary_cat = ai_result.get("primaryContentType", "Otro / Sin clasificar")
                item["category"] = primary_cat
                item["primaryUgcType"] = primary_cat

                secondary_cats = ai_result.get("secondaryContentTypes", [])
                if not isinstance(secondary_cats, list):
                    secondary_cats = [secondary_cats] if secondary_cats else []
                
                existing_types = item.get("ugcTypes", [])
                merged_types = list(dict.fromkeys([primary_cat] + secondary_cats + existing_types))
                item["ugcTypes"] = merged_types

                if "contentNature" in ai_result and ai_result["contentNature"]:
                    item["contentNature"] = ai_result["contentNature"]

                item["aiStatus"] = "analyzed"
                item["aiError"] = ""
                item["aiResult"] = ai_result
                item["aiConfidence"] = ai_result.get("classificationConfidence", 90)
                item["updatedAt"] = datetime.datetime.now().isoformat()

                with json_lock:
                    AtomicJSON.write("assets/data/ugc-curation.json", curation_data)
                    portfolio_data = self.sync_to_portfolio_atomic(curation_data)
                    AtomicJSON.write("assets/data/portfolio-videos.json", portfolio_data)

                self.send_json({"status": "success", "data": item})
            else:
                err_msg = str(ai_result)
                user_msg = f"Error en Gemini: {err_msg}"
                if "API_KEY" in err_msg or "unauthenticated" in err_msg.lower():
                    user_msg = "Falta API key o es inválida"
                elif "RESOURCE_EXHAUSTED" in err_msg or "quota" in err_msg.lower():
                    user_msg = "Cuota agotada en la API de Gemini"

                item["aiStatus"] = "error"
                item["aiError"] = user_msg
                with json_lock:
                    AtomicJSON.write("assets/data/ugc-curation.json", curation_data)

                self.send_json({"status": "error", "message": user_msg, "error": err_msg}, 500)
        except Exception as e:
            traceback.print_exc()
            self.send_json({"status": "error", "message": str(e)}, 500)

http.server.SimpleHTTPRequestHandler.extensions_map['.js'] = 'application/javascript; charset=utf-8'

class ThreadedCurationServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    """Servidor multihilo: cada petición se procesa en su propio hilo,
    evitando que /api/native_select bloquee el resto de endpoints."""
    allow_reuse_address = True
    daemon_threads = True

if __name__ == '__main__':
    with ThreadedCurationServer(("127.0.0.1", PORT), CurationServer) as httpd:
        print(f"Servidor backend multihilo en puerto {PORT} (127.0.0.1) - v3.2.0")
        httpd.serve_forever()
