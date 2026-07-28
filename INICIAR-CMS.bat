@echo off
setlocal enabledelayedexpansion

:: 1. Trabajar siempre desde la carpeta del proyecto
cd /d "%~dp0"

echo ===================================================
echo   VikingIALatam - Verificando servidor CMS (v3.1.0)
echo ===================================================
echo.

:: 2. Comprobar salud y versión exacta 3.1.0 en 127.0.0.1:8001
set HEALTH_RESP=
for /f "delims=" %%i in ('curl.exe -s http://127.0.0.1:8001/api/health 2^>nul') do set HEALTH_RESP=%%i

echo !HEALTH_RESP! | findstr /C:"\"serverVersion\": \"3.1.0\"" >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] El CMS v3.1.0 ya esta activo en http://127.0.0.1:8001.
    echo Abriendo el panel de curacion...
    start "" "http://127.0.0.1:8001/ugc-curator.html"
    exit /b 0
)

if not "!HEALTH_RESP!"=="" (
    echo [AVISO] Backend desactualizado (Responde version anterior).
    echo Deteniendo instancia previa y reiniciando servidor...
    powershell -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*curation_server.py*' } | Stop-Process -Force -ErrorAction SilentlyContinue" >nul 2>&1
    ping -n 2 127.0.0.1 >nul
)

:: 3. Verificar Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo ERROR CRITICO: Python no esta instalado o no se encuentra en el PATH.
    echo Por favor instale Python 3 e intente nuevamente.
    echo.
    pause
    exit /b 1
)

:: 4. Iniciar backend curation_server.py en 127.0.0.1:8001
echo Iniciando curation_server.py (v3.1.0) en 127.0.0.1:8001...
start "VikingIA CMS Server v3.1.0" python curation_server.py

:: 5. Bucle de espera hasta confirmar versión 3.1.0
set ATTEMPTS=0
set MAX_ATTEMPTS=20

:WAIT_LOOP
set /a ATTEMPTS+=1
ping -n 2 127.0.0.1 >nul

set HEALTH_RESP=
for /f "delims=" %%i in ('curl.exe -s http://127.0.0.1:8001/api/health 2^>nul') do set HEALTH_RESP=%%i

echo !HEALTH_RESP! | findstr /C:"\"serverVersion\": \"3.1.0\"" >nul 2>&1
if %errorlevel% equ 0 (
    echo.
    echo [EXITO] Servidor v3.1.0 verificado exitosamente.
    echo Abriendo UGC Curator en el navegador...
    start "" "http://127.0.0.1:8001/ugc-curator.html"
    exit /b 0
)

if !ATTEMPTS! lss %MAX_ATTEMPTS% (
    goto WAIT_LOOP
)

echo.
echo ERROR: El servidor CMS v3.1.0 no logro responder tras %MAX_ATTEMPTS% segundos.
pause
exit /b 1
