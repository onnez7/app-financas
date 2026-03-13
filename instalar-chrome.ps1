# Script para Instalar Google Chrome
# Este script baixa e instala o Google Chrome automaticamente

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Instalador do Google Chrome" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se Chrome ja esta instalado
$chromePaths = @(
    "C:\Program Files\Google\Chrome\Application\chrome.exe",
    "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
)

$chromeInstalled = $false
foreach ($path in $chromePaths) {
    if (Test-Path $path) {
        Write-Host "Chrome ja esta instalado em: $path" -ForegroundColor Green
        $chromeInstalled = $true
        break
    }
}

if ($chromeInstalled) {
    Write-Host ""
    Write-Host "Nenhuma acao necessaria!" -ForegroundColor Green
    Write-Host ""
    exit 0
}

Write-Host "Chrome nao encontrado. Iniciando instalacao..." -ForegroundColor Yellow
Write-Host ""

# URL do instalador do Chrome
$chromeInstallerUrl = "https://dl.google.com/chrome/install/latest/chrome_installer.exe"
$installerPath = "$env:TEMP\chrome_installer.exe"

try {
    # Baixar o instalador
    Write-Host "Baixando Google Chrome..." -ForegroundColor Cyan
    Invoke-WebRequest -Uri $chromeInstallerUrl -OutFile $installerPath -UseBasicParsing
    Write-Host "Download concluido!" -ForegroundColor Green
    Write-Host ""

    # Executar o instalador
    Write-Host "Instalando Google Chrome..." -ForegroundColor Cyan
    Write-Host "Aguarde, isso pode levar alguns minutos..." -ForegroundColor Yellow
    Write-Host ""
    
    Start-Process -FilePath $installerPath -Args "/silent /install" -Wait
    
    Write-Host "Instalacao concluida!" -ForegroundColor Green
    Write-Host ""

    # Limpar arquivo temporario
    Remove-Item $installerPath -Force -ErrorAction SilentlyContinue

    # Verificar instalacao
    Write-Host "Verificando instalacao..." -ForegroundColor Cyan
    Start-Sleep -Seconds 2
    
    $installed = $false
    foreach ($path in $chromePaths) {
        if (Test-Path $path) {
            Write-Host "Chrome instalado com sucesso em: $path" -ForegroundColor Green
            $installed = $true
            break
        }
    }

    if (-not $installed) {
        Write-Host "AVISO: Chrome pode ter sido instalado, mas nao foi detectado nos caminhos padrao." -ForegroundColor Yellow
        Write-Host "Tente reiniciar o computador e verificar novamente." -ForegroundColor Yellow
    }

}
catch {
    Write-Host "Erro durante a instalacao: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Por favor, instale o Chrome manualmente em:" -ForegroundColor Yellow
    Write-Host "https://www.google.com/chrome/" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Proximos Passos" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Feche e reabra o terminal/IDE" -ForegroundColor White
Write-Host "2. Teste o acesso ao navegador novamente" -ForegroundColor White
Write-Host ""
