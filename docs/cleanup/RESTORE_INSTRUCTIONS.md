# Restauración pública

## Variables

- `<REPOSITORY_URL>`: URL HTTPS del repositorio.
- `<BRANCH>`: rama canónica publicada.
- `<PROJECT_ROOT>`: carpeta local elegida para el clon.
- `<LOCAL_ENV_FILE>`: archivo local `.env`, nunca versionado.
- `<PUBLIC_PORT>`: puerto del sitio público; valor habitual `8000`.
- `<CMS_PORT>`: puerto del CMS; valor habitual `8001`.
- `<SOURCE_ARCHIVE_LOCATION>`: almacenamiento privado, fuera de Git.

## 1. Clonar

```powershell
git clone --branch <BRANCH> <REPOSITORY_URL> <PROJECT_ROOT>
Set-Location <PROJECT_ROOT>
```

## 2. Configuración local opcional

El sitio y la edición manual funcionan sin una API de IA. Para activar análisis opcional:

```powershell
Copy-Item .env.example <LOCAL_ENV_FILE>
```

Completá la clave solamente en `<LOCAL_ENV_FILE>` y no la agregues a Git.

## 3. Sitio público

```powershell
python safe_public_server.py --port <PUBLIC_PORT>
```

También puede utilizarse `INICIAR-VIKINGIALATAM.bat` con los puertos habituales.

## 4. CMS

```powershell
$env:CMS_PORT = "<CMS_PORT>"
python curation_server.py
```

También puede utilizarse `INICIAR-CMS.bat` con el puerto habitual.

## 5. Comprobaciones

1. Abrir la entrada pública y verificar las cinco secciones y seis cards.
2. Probar videos, fondo vivo y audio.
3. Abrir el CMS y comprobar su endpoint de salud.
4. Guardar un cambio de prueba y verificar el backup automático.
5. Comprobar que `/.env`, `/.git/` y los listados de directorios no sean accesibles.

## 6. Exclusiones

GitHub no contiene secretos, backups, fuentes maestras ni la videoteca privada no publicada. Esos elementos deben restaurarse desde `<SOURCE_ARCHIVE_LOCATION>` o desde otro almacenamiento privado verificado.
