# Script para iniciar el servidor de desarrollo limpiamente

Write-Host "🧹 Limpiando cache de Next.js..." -ForegroundColor Yellow

# Limpiar cache
if (Test-Path .next) {
    Remove-Item -Recurse -Force .next
    Write-Host "✓ Cache .next eliminado" -ForegroundColor Green
}

if (Test-Path node_modules\.cache) {
    Remove-Item -Recurse -Force node_modules\.cache
    Write-Host "✓ Cache node_modules eliminado" -ForegroundColor Green
}

# Verificar si el puerto 3000 está ocupado
$port3000 = netstat -ano | findstr :3000 | findstr LISTENING
if ($port3000) {
    Write-Host "⚠️  Puerto 3000 está ocupado. Deteniendo proceso..." -ForegroundColor Yellow
    $processId = ($port3000 -split '\s+')[-1]
    Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    Write-Host "✓ Proceso detenido" -ForegroundColor Green
}

Write-Host "`n🚀 Iniciando servidor de desarrollo en puerto 3000..." -ForegroundColor Cyan
npm run dev

