import http.server
import socketserver
import json
import os
import datetime
import subprocess
import threading
import sys

PORT = 8000
DIRECTORY = "."

# Global state for background scan
scan_state = {
    "status": "finished", # "running", "finished", "error"
    "output": "",
    "error": ""
}
scan_lock = threading.Lock()

class CurationServer(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_POST(self):
        if self.path == '/api/save':
            self.handle_save(target_file="assets/data/ugc-curation.json")
        elif self.path == '/api/publish':
            self.handle_publish()
        elif self.path == '/api/scan':
            self.handle_scan()
        elif self.path == '/api/upload':
            self.handle_upload()
        else:
            self.send_error(404, "Endpoint not found")

    def handle_upload(self):
        filename = self.headers.get('X-File-Name')
        if not filename:
            self.send_error(400, "Missing X-File-Name header")
            return
            
        content_length = int(self.headers['Content-Length'])
        file_data = self.rfile.read(content_length)
        
        safe_filename = "".join([c for c in filename if c.isalpha() or c.isdigit() or c in (' ', '.', '-', '_')]).rstrip()
        os.makedirs("assets/ugc-staging", exist_ok=True)
        save_path = os.path.join("assets/ugc-staging", safe_filename)
        
        with open(save_path, "wb") as f:
            f.write(file_data)
            
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps({
            "status": "success", 
            "filename": safe_filename, 
            "savedPath": save_path,
            "message": "Archivo subido correctamente."
        }).encode('utf-8'))

    def do_GET(self):
        if self.path == '/api/scan-status':
            self.handle_scan_status()
        else:
            super().do_GET()

    def handle_save(self, target_file):
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        
        try:
            data = json.loads(post_data.decode('utf-8'))
            
            # Create backup if file exists
            if os.path.exists(target_file):
                timestamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
                backup_name = f"assets/data/backups/ugc-curation-{timestamp}.json"
                with open(target_file, 'r', encoding='utf-8') as src:
                    with open(backup_name, 'w', encoding='utf-8') as dst:
                        dst.write(src.read())

            # Save new file
            with open(target_file, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2, ensure_ascii=False)
                
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"status": "success", "message": f"Saved {target_file}"}).encode('utf-8'))
        except Exception as e:
            print(f"[SERVER ERROR] Error saving JSON: {str(e)}")
            self.send_error(500, f"Error saving JSON: {str(e)}")

    def handle_publish(self):
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        
        try:
            data = json.loads(post_data.decode('utf-8'))
            
            # Filter selected videos
            published_data = []
            for item in data:
                if item.get("selected") and item.get("status") == "Listo" and not item.get("deleted"):
                    published_data.append({
                        "title": item.get("title", ""),
                        "category": item.get("category", ""),
                        "poster": item.get("poster", ""),
                        "video": item.get("optimizedVideo", ""),
                        "description": item.get("description", item.get("notes", "")),
                        "platform": item.get("platform", ""),
                        "ctaLabel": "Consultar un video similar"
                    })
            
            target_file = "assets/data/portfolio-videos.json"
            
            # Backup
            if os.path.exists(target_file):
                timestamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
                backup_name = f"assets/data/backups/portfolio-videos-{timestamp}.json"
                with open(target_file, 'r', encoding='utf-8') as src:
                    with open(backup_name, 'w', encoding='utf-8') as dst:
                        dst.write(src.read())

            # Save
            with open(target_file, 'w', encoding='utf-8') as f:
                json.dump(published_data, f, indent=2, ensure_ascii=False)
                
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({
                "status": "success", 
                "message": f"Se han publicado {len(published_data)} videos en el portfolio."
            }).encode('utf-8'))
        except Exception as e:
            print(f"[SERVER ERROR] Error publishing JSON: {str(e)}")
            self.send_error(500, f"Error publishing JSON: {str(e)}")

    def handle_scan(self):
        with scan_lock:
            if scan_state["status"] == "running":
                self.send_response(400)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"status": "error", "message": "Scan already running"}).encode('utf-8'))
                return
            
            scan_state["status"] = "running"
            scan_state["output"] = ""
            scan_state["error"] = ""

        # Start thread
        thread = threading.Thread(target=self.run_background_scan)
        thread.daemon = True
        thread.start()

        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps({"status": "started", "message": "Escaneo iniciado en background"}).encode('utf-8'))

    def run_background_scan(self):
        print("[SERVER INFO] Escaneo iniciado en background...")
        try:
            # Added timeout of 10 minutes just in case
            result = subprocess.run(["python", "scan_ugc.py"], capture_output=True, text=True, timeout=600)
            with scan_lock:
                if result.returncode == 0:
                    scan_state["status"] = "finished"
                    scan_state["output"] = result.stdout
                    print("[SERVER INFO] Escaneo terminado con éxito.")
                else:
                    scan_state["status"] = "error"
                    scan_state["error"] = result.stderr
                    print(f"[SERVER ERROR] Error en escaneo: {result.stderr}")
        except subprocess.TimeoutExpired:
            with scan_lock:
                scan_state["status"] = "error"
                scan_state["error"] = "Timeout: El proceso tomó más de 10 minutos y fue cancelado."
            print("[SERVER ERROR] Escaneo cancelado por timeout.")
        except Exception as e:
            with scan_lock:
                scan_state["status"] = "error"
                scan_state["error"] = str(e)
            print(f"[SERVER ERROR] Excepción crítica en escaneo: {e}")

    def handle_scan_status(self):
        with scan_lock:
            payload = {
                "status": scan_state["status"],
                "output": scan_state["output"],
                "error": scan_state["error"]
            }
            
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode('utf-8'))


# Ensure custom mimetype for module JS just in case
http.server.SimpleHTTPRequestHandler.extensions_map['.js'] = 'application/javascript'
http.server.SimpleHTTPRequestHandler.extensions_map['.mjs'] = 'application/javascript'

# Use ThreadingTCPServer to avoid blocking on concurrent requests
class ThreadedHTTPServer(socketserver.ThreadingTCPServer):
    daemon_threads = True
    allow_reuse_address = True

def start_server():
    global PORT
    while True:
        try:
            with ThreadedHTTPServer(("", PORT), CurationServer) as httpd:
                print("="*50)
                print(f"Servidor UGC multihilo iniciado correctamente!")
                print(f"Sitio principal: http://localhost:{PORT}/index.html")
                print(f"Curador UGC:     http://localhost:{PORT}/ugc-curator.html")
                print("Presiona Ctrl+C para detener el servidor.")
                print("="*50)
                httpd.serve_forever()
        except OSError as e:
            if e.errno == 10048: # Address already in use on Windows
                print(f"[SERVER WARNING] Puerto {PORT} ocupado. Intentando {PORT + 1}...")
                PORT += 1
            else:
                raise

if __name__ == '__main__':
    start_server()
