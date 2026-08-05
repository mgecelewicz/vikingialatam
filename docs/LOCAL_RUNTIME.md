# Ejecución local segura

## Sitio público

El archivo `safe_public_server.py` sirve el sitio público con una lista controlada de rutas. Se vincula exclusivamente a `127.0.0.1` y usa el puerto `8000` por defecto.

Inicio manual:

```powershell
python safe_public_server.py --port 8000
```

Inicio mediante acceso directo:

```powershell
.\INICIAR-VIKINGIALATAM.ps1
```

Para utilizar otro puerto:

```powershell
.\INICIAR-VIKINGIALATAM.ps1 -SitePort 8020
```

Para detenerlo, cerrá la consola que lo ejecuta o finalizá el proceso de Python que contiene `safe_public_server.py` en su línea de comandos.

## Rutas públicas

- `index.html`, hojas de estilo y JavaScript usados por el sitio.
- `ugc-portfolio.html`.
- `assets/data/site-content.json`.
- `assets/data/portfolio-videos.json`.
- Imágenes y videos del portfolio público.
- Imágenes administradas de las cards.
- Solamente los videos y pósters UGC publicados en `portfolio-videos.json`.

## Rutas bloqueadas

- `.env` y variantes.
- `.git`, `.agents` y `.github`.
- el archivo privado local de auditoría y fuentes históricas.
- `docs`, incluida `docs/cleanup`.
- `assets/data/ugc-curation.json` y otros datos privados del CMS.
- `assets/ugc-staging`, backups y fuentes locales.
- Listados de directorios.

Las rutas no autorizadas responden `404` para no revelar la estructura local.

## CMS local

El CMS continúa separado en `127.0.0.1:8001` y se inicia con:

```powershell
.\INICIAR-CMS.bat
```

Ese acceso inicia ambos procesos y abre `site-cms.html`. La clave opcional de Gemini se conserva únicamente en `.env`, que no se versiona ni se sirve públicamente.
