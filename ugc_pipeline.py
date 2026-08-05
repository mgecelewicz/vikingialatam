import os
import hashlib
import subprocess
import json
import time
import datetime

try:
    import certifi
    os.environ['SSL_CERT_FILE'] = certifi.where()
    os.environ['SSL_CERT_DIR'] = certifi.where()
except ImportError:
    pass


MAX_SIZE_MB = 250
MAX_DURATION_SEC = 300
ALLOWED_EXTENSIONS = {'.mp4', '.mov', '.webm'}

def get_file_hash(filepath):
    sha256_hash = hashlib.sha256()
    with open(filepath, "rb") as f:
        for byte_block in iter(lambda: f.read(4096), b""):
            sha256_hash.update(byte_block)
    return sha256_hash.hexdigest()

def compute_sha256(filepath):
    return get_file_hash(filepath)

def get_video_duration(filepath):
    try:
        cmd = [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            filepath
        ]
        result = subprocess.run(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            shell=False
        )
        if result.returncode != 0:
            return 0.0
        return max(0.0, float(result.stdout.strip()))
    except (OSError, TypeError, ValueError):
        return 0.0

def extract_frame_ffmpeg(input_path, output_path, timestamp_sec=1.0):
    try:
        output_dir = os.path.dirname(output_path)
        if output_dir:
            os.makedirs(output_dir, exist_ok=True)

        timestamp = max(0.0, float(timestamp_sec))
        for seek_time in (timestamp, 0.0):
            cmd = [
                "ffmpeg", "-y", "-ss", f"{seek_time:.3f}",
                "-i", input_path,
                "-frames:v", "1", "-q:v", "4",
                output_path
            ]
            result = subprocess.run(
                cmd,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                shell=False
            )
            if (
                result.returncode == 0
                and os.path.exists(output_path)
                and os.path.getsize(output_path) > 0
            ):
                return True
        return False
    except (OSError, TypeError, ValueError):
        return False

def validate_video(filepath):
    ext = os.path.splitext(filepath)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return False, f"Extensión no permitida: {ext}"
    
    size_mb = os.path.getsize(filepath) / (1024 * 1024)
    if size_mb > MAX_SIZE_MB:
        return False, f"Tamaño excedido: {round(size_mb, 1)}MB > {MAX_SIZE_MB}MB"
        
    try:
        cmd = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", filepath]
        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, shell=False)
        duration = float(res.stdout.strip())
        if duration > MAX_DURATION_SEC:
            return False, f"Duración excedida: {round(duration, 1)}s > {MAX_DURATION_SEC}s"
    except Exception as e:
        return False, f"No se pudo leer la duración del video: {e}"
        
    return True, {"size_mb": round(size_mb, 2), "duration_sec": round(duration, 1)}

def extract_subtitles(filepath, output_srt):
    try:
        cmd = ["ffmpeg", "-y", "-i", filepath, "-map", "0:s:0", output_srt]
        res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, shell=False)
        if os.path.exists(output_srt) and os.path.getsize(output_srt) > 0:
            with open(output_srt, 'r', encoding='utf-8') as f:
                return f.read()
    except:
        pass
    return None

def optimize_video(input_path, output_path):
    try:
        cmd = [
            "ffmpeg", "-y", "-i", input_path,
            "-c:v", "libx264", "-crf", "28", "-preset", "fast",
            "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
            output_path
        ]
        res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, shell=False)
        if res.returncode != 0:
            return False, res.stderr
        return True, ""
    except Exception as e:
        return False, str(e)

def generate_poster(video_path, poster_path):
    try:
        cmd = ["ffmpeg", "-y", "-ss", "00:00:00.500", "-i", video_path, "-vframes", "1", "-q:v", "50", poster_path]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, shell=False)
        if not os.path.exists(poster_path) or os.path.getsize(poster_path) == 0:
            cmd[3] = "00:00:00.000"
            subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, shell=False)
        return os.path.exists(poster_path) and os.path.getsize(poster_path) > 0
    except:
        return False

# Backward compatibility alias
extract_poster = generate_poster

def process_video(input_path):
    """Prepare one local video for the CMS without invoking paid AI services."""
    try:
        is_valid, video_info = validate_video(input_path)
        if not is_valid:
            return {"status": "error", "message": video_info}

        content_hash = get_file_hash(input_path)
        clean_id = f"ugc-{content_hash[:8]}"
        output_dir = os.path.join("assets", "ugc")
        os.makedirs(output_dir, exist_ok=True)

        video_filename = f"{clean_id}.mp4"
        poster_filename = f"{clean_id}.jpg"
        output_path = os.path.join(output_dir, video_filename)
        poster_path = os.path.join(output_dir, poster_filename)
        extension = os.path.splitext(input_path)[1].lower()

        if extension != ".mp4" or video_info["size_mb"] > 15.0:
            converted, error = optimize_video(input_path, output_path)
            if not converted:
                return {"status": "error", "message": f"No se pudo optimizar el video: {error}"}
        elif os.path.abspath(input_path) != os.path.abspath(output_path):
            import shutil
            shutil.copy2(input_path, output_path)

        if not os.path.exists(output_path) or os.path.getsize(output_path) == 0:
            return {"status": "error", "message": "No se generó el video web"}
        if not generate_poster(output_path, poster_path):
            return {"status": "error", "message": "No se pudo generar la portada"}

        now = datetime.datetime.now().isoformat()
        title = os.path.splitext(os.path.basename(input_path))[0].replace("_", " ").strip()
        return {
            "status": "success",
            "data": {
                "id": clean_id,
                "contentHash": content_hash,
                "filename": os.path.basename(input_path),
                "title": title,
                "description": "",
                "category": "Otro / Sin clasificar",
                "primaryUgcType": "Otro / Sin clasificar",
                "ugcTypes": ["Otro / Sin clasificar"],
                "contentNature": "Otro",
                "poster": f"assets/ugc/{poster_filename}",
                "video": f"assets/ugc/{video_filename}",
                "optimizedVideo": f"assets/ugc/{video_filename}",
                "duration_sec": video_info["duration_sec"],
                "size_mb": video_info["size_mb"],
                "opt_size_mb": round(os.path.getsize(output_path) / (1024 * 1024), 2),
                "fileSize": os.path.getsize(input_path),
                "deleted": False,
                "createdAt": now,
                "updatedAt": now
            }
        }
    except Exception as error:
        return {"status": "error", "message": str(error)}

def analyze_with_gemini(video_path, subtitles_text, api_key, model_name="gemini-2.0-flash"):
    from google import genai
    from google.genai import types
    import httpx
    
    # Patch httpx to bypass SSL verification for local dev / antivirus proxy issues
    original_init = httpx.Client.__init__
    def patched_init(self, *args, **kwargs):
        kwargs['verify'] = False
        original_init(self, *args, **kwargs)
    httpx.Client.__init__ = patched_init
    
    client = genai.Client(api_key=api_key)
    uploaded_file = None
    
    try:
        uploaded_file = client.files.upload(file=video_path)
        
        while uploaded_file.state.name == "PROCESSING":
            time.sleep(2)
            uploaded_file = client.files.get(name=uploaded_file.name)
            
        if uploaded_file.state.name == "FAILED":
            raise Exception("Gemini falló al procesar el video. Posible formato no admitido.")
            
        if subtitles_text:
            subs_context = f"Se detectó una pista de subtítulos integrada:\n{subtitles_text}\nUsa esto como base principal para comprender lo hablado."
        else:
            subs_context = "No se encontraron subtítulos integrados. Debes transcribir TODO el audio del video para comprenderlo correctamente."
        
        prompt = f"""
Eres un experto analista de video.
Analiza este video con suma precisión, prestando atención al audio (voz), la secuencia visual, la música y los textos impresos en la imagen (on-screen text).
NO inventes marcas, productos ni resultados que no se muestren o digan explícitamente.

{subs_context}

Opciones estrictas para 'contentNature':
- UGC comercial
- Marca personal
- Contenido editorial
- No clasificable

Opciones estrictas para 'primaryContentType' (y secondaryContentTypes):
- Unboxing
- Problema / Solución
- Reseña / Testimonio
- Tutorial / How-To
- Vlog / Rutina
- Antes y Después
- Demo de producto
- Educativo / Explicativo
- Marca personal
- IA / Inteligencia artificial
- Otro / Sin clasificar

Devuelve ÚNICAMENTE un objeto JSON con las siguientes claves:
{{
  "fullTranscript": "La transcripción completa de la voz o subtítulos. Si el audio es incomprensible, indícalo.",
  "transcriptSummary": "Resumen conciso del contenido hablado.",
  "detectedOnScreenText": "Transcripción de textos mostrados visualmente en el video, como títulos o stickers (separado de la voz).",
  "detectedSubtitles": "Igual al anterior si estaban pegados visualmente (o 'No detectados').",
  "detectedBrand": "Marca mencionada o mostrada (o 'Desconocida')",
  "detectedProductOrService": "Producto o servicio (o 'Desconocido')",
  "contentNature": "Uno de los 4 tipos permitidos",
  "primaryContentType": "Uno de los tipos permitidos arriba",
  "secondaryContentTypes": ["tipo1", "tipo2"], 
  "commercialIntent": "Orgánico | Paid Ad | Híbrido",
  "classificationConfidence": 95, 
  "portfolioSuitability": "Excelente | Buena | Regular | Mala",
  "portfolioSuitabilityReason": "Por qué sirve o no sirve para mostrarlo en el portfolio",
  "hookSummary": "Resumen del gancho visual/auditivo (primeros 3 segundos)",
  "problemSummary": "Problema expuesto (si aplica)",
  "solutionSummary": "Solución expuesta (si aplica)",
  "benefits": "Beneficios expuestos",
  "callToAction": "Llamada a la acción (si hay)",
  "contentLanguage": "Idioma principal (ej. Español)",
  "targetAudience": "Público objetivo",
  "seoTitle": "Título SEO que describa el tema real (max 60 chars)",
  "seoDescription": "Descripción SEO detallada de qué trata el video y su tipo de contenido (max 160 chars, sin inventar cosas, sin frases genéricas)",
  "seoKeywords": "palabras, clave, reales",
  "posterAltText": "Texto alternativo para la miniatura del video"
}}
"""
        response = client.models.generate_content(
            model=model_name,
            contents=[uploaded_file, prompt],
            config=types.GenerateContentConfig(response_mime_type="application/json")
        )
        
        try:
            raw_json = json.loads(response.text)
        except json.JSONDecodeError:
            raise Exception("Gemini no devolvió un JSON válido.")
        
        return True, raw_json
        
    except Exception as e:
        return False, str(e)
    finally:
        if uploaded_file:
            try:
                client.files.delete(name=uploaded_file.name)
            except:
                pass
