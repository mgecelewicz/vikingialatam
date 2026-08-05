param(
    [switch]$OpenCms,
    [int]$SitePort = 8000
)

$ErrorActionPreference = "Stop"
$project = Split-Path -Parent $MyInvocation.MyCommand.Path
$siteUrl = "http://127.0.0.1:$SitePort/index.html"
$cmsUrl = "http://127.0.0.1:8001/api/health"
$cmsPageUrl = "http://127.0.0.1:8001/site-cms.html"

function Test-HttpUrl {
    param([string]$Url)

    try {
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 2
        return $response.StatusCode -ge 200 -and $response.StatusCode -lt 400
    }
    catch {
        return $false
    }
}

function Test-Cms {
    try {
        $health = Invoke-RestMethod -Uri $cmsUrl -TimeoutSec 2
        return $health.backendActive -eq $true
    }
    catch {
        return $false
    }
}

function Wait-Until {
    param(
        [scriptblock]$Condition,
        [int]$Attempts = 20
    )

    for ($attempt = 0; $attempt -lt $Attempts; $attempt++) {
        if (& $Condition) {
            return $true
        }
        Start-Sleep -Milliseconds 500
    }
    return $false
}

function Show-LauncherError {
    param([string]$Message)

    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show(
        $Message,
        "VikingIALatam",
        [System.Windows.Forms.MessageBoxButtons]::OK,
        [System.Windows.Forms.MessageBoxIcon]::Error
    ) | Out-Null
}

try {
    $python = (Get-Command python -ErrorAction Stop).Source
    $publicServer = Join-Path $project "safe_public_server.py"
    if (-not (Test-Path -LiteralPath $publicServer)) {
        throw "No se encontro el servidor publico seguro: $publicServer"
    }

    if (-not (Test-HttpUrl $siteUrl)) {
        Start-Process `
            -FilePath $python `
            -ArgumentList @($publicServer, "--port", "$SitePort") `
            -WorkingDirectory $project `
            -WindowStyle Hidden
    }

    if (-not (Test-Cms)) {
        $portOwner = Get-NetTCPConnection -LocalPort 8001 -State Listen -ErrorAction SilentlyContinue |
            Select-Object -First 1

        if ($portOwner) {
            $process = Get-CimInstance Win32_Process -Filter "ProcessId = $($portOwner.OwningProcess)"
            if ($process.CommandLine -match "curation_server\.py") {
                Stop-Process -Id $portOwner.OwningProcess -Force
                Start-Sleep -Milliseconds 500
            }
            else {
                throw "El puerto 8001 esta siendo usado por otra aplicacion."
            }
        }

        Start-Process `
            -FilePath $python `
            -ArgumentList @("curation_server.py") `
            -WorkingDirectory $project `
            -WindowStyle Hidden
    }

    $siteReady = Wait-Until -Condition { Test-HttpUrl $siteUrl }
    $cmsReady = Wait-Until -Condition { Test-Cms }

    if (-not $siteReady) {
        throw "No se pudo iniciar el sitio local en el puerto $SitePort."
    }
    if (-not $cmsReady) {
        throw "El sitio inicio, pero el administrador CMS no pudo iniciarse en el puerto 8001."
    }

    Start-Process $(if ($OpenCms) { $cmsPageUrl } else { $siteUrl })
}
catch {
    Show-LauncherError "$($_.Exception.Message)`n`nProyecto: $project"
    exit 1
}
