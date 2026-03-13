# Script para Configurar Variavel de Ambiente HOME
# Este script configura a variavel HOME necessaria para o Playwright funcionar

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Configuracao de Ambiente para Navegador" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se esta rodando como Administrador
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "AVISO: Este script nao esta rodando como Administrador." -ForegroundColor Yellow
    Write-Host "   Para configuracao permanente do sistema, execute como Administrador." -ForegroundColor Yellow
    Write-Host ""
}

# Obter o caminho do perfil do usuario
$userProfile = $env:USERPROFILE
Write-Host "Perfil do usuario detectado: $userProfile" -ForegroundColor Green
Write-Host ""

# Configurar HOME para a sessao atual
$env:HOME = $userProfile
Write-Host "Variavel HOME configurada para a sessao atual" -ForegroundColor Green
Write-Host ""

# Configurar HOME permanentemente para o usuario
Write-Host "Configurando variavel HOME permanentemente..." -ForegroundColor Cyan
try {
    [System.Environment]::SetEnvironmentVariable("HOME", $userProfile, [System.EnvironmentVariableTarget]::User)
    Write-Host "Variavel HOME configurada permanentemente para o usuario" -ForegroundColor Green
} catch {
    Write-Host "Erro ao configurar variavel HOME: $_" -ForegroundColor Red
}

Write-Host ""

# Verificar a configuracao
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Verificacao da Configuracao" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

$currentHome = $env:HOME
if ($currentHome) {
    Write-Host "HOME esta configurado: $currentHome" -ForegroundColor Green
} else {
    Write-Host "HOME nao esta configurado" -ForegroundColor Red
}

Write-Host ""

# Verificar navegadores instalados
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Navegadores Detectados" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

$browsers = @(
    @{Name="Google Chrome"; Path="C:\Program Files\Google\Chrome\Application\chrome.exe"},
    @{Name="Google Chrome (x86)"; Path="C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"},
    @{Name="Microsoft Edge"; Path="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"},
    @{Name="Microsoft Edge"; Path="C:\Program Files\Microsoft\Edge\Application\msedge.exe"}
)

$foundBrowsers = @()
foreach ($browser in $browsers) {
    if (Test-Path $browser.Path) {
        Write-Host "Navegador $($browser.Name) encontrado em:" -ForegroundColor Green
        Write-Host "  $($browser.Path)" -ForegroundColor Gray
        $foundBrowsers += $browser
    }
}

if ($foundBrowsers.Count -eq 0) {
    Write-Host "Nenhum navegador encontrado nos caminhos padrao" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Proximos Passos" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Feche e reabra o terminal/IDE para aplicar as mudancas" -ForegroundColor White
Write-Host "2. Teste o acesso ao navegador novamente" -ForegroundColor White
Write-Host ""
Write-Host "Configuracao concluida!" -ForegroundColor Green
Write-Host ""
