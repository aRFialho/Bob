# start-all.ps1 - Inicia Bob Agent com Ollama

$Host.UI.RawUI.WindowTitle = "Bob Agent - Inicializador"

Write-Host "Iniciando Bob Agent com Ollama..." -ForegroundColor Cyan
Write-Host ""

# Verificar se Ollama esta rodando
Write-Host "Verificando status do Ollama..." -ForegroundColor Yellow
try {
    $ollamaResponse = Invoke-WebRequest -Uri "http://localhost:11435/api/tags" -UseBasicParsing -ErrorAction Stop
    
    if ($ollamaResponse.StatusCode -eq 200) {
        Write-Host "Ollama esta rodando na porta 11435." -ForegroundColor Green
    }
} catch {
    Write-Host "Ollama nao esta rodando na porta 11435." -ForegroundColor Red
    Write-Host "Por favor, inicie com: ollama serve" -ForegroundColor Red
    Write-Host "Pressione qualquer tecla para continuar..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}

Write-Host ""

# Iniciar Backend
Write-Host "Iniciando Backend (porta 3001)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm start"

Start-Sleep -Seconds 3

# Iniciar Frontend
Write-Host "Iniciando Frontend (porta 5001)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\frontend'; node server.js"

Write-Host ""
Write-Host "Bob Agent iniciado com sucesso!" -ForegroundColor Green
Write-Host ""
Write-Host "URLs de acesso:" -ForegroundColor Cyan
Write-Host "   Chat: http://localhost:5001" -ForegroundColor Green
Write-Host "   Admin: http://localhost:5001/admin" -ForegroundColor Green
Write-Host "   Backend: http://localhost:3001" -ForegroundColor Green
Write-Host "   Ollama: http://localhost:11435" -ForegroundColor Green
Write-Host ""
Write-Host "Verifique os terminais abertos para os logs." -ForegroundColor Yellow
Write-Host "Para parar, feche os terminais do Backend e Frontend." -ForegroundColor Yellow