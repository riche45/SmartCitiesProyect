@echo off
REM Script para poblar la base de datos con datos de prueba
REM Uso: scripts\seed-db.bat

echo 🚀 Poblando base de datos con datos de prueba...

REM Verificar que estamos en el directorio raíz del proyecto
if not exist "backend" (
    echo ❌ Error: Ejecutar desde el directorio raíz del proyecto
    pause
    exit /b 1
)

REM Verificar que Docker está corriendo
docker info >nul 2>&1
if errorlevel 1 (
    echo ❌ Error: Docker no está corriendo
    pause
    exit /b 1
)

REM Verificar que los contenedores están corriendo
cd backend
docker-compose ps | findstr "Up" >nul
if errorlevel 1 (
    echo ❌ Error: Los servicios de Docker no están corriendo
    echo    Ejecuta: cd backend && docker-compose up -d
    cd ..
    pause
    exit /b 1
)

REM Ejecutar el script de seeders dentro del contenedor de la API
echo 📝 Ejecutando script de seeders...
docker-compose exec -T api python scripts/seed_database.py
cd ..

if errorlevel 1 (
    echo ❌ Error al ejecutar el script de seeders
    pause
    exit /b 1
)

echo ✅ Base de datos poblada exitosamente!
echo.
echo 🔑 Credenciales de prueba:
echo    Agentes:
echo      agent1@viennify.com / agent123 (María González - Madrid)
echo      agent2@viennify.com / agent123 (Carlos Rodríguez - Valencia)
echo      agent3@viennify.com / agent123 (Ana López - Barcelona)
echo    Usuarios:
echo      user1@viennify.com / user123 (Juan Pérez)
echo      user2@viennify.com / user123 (Laura Martínez)
echo.
echo 🏠 Propiedades creadas:
echo    - Apartamento moderno en Madrid (venta)
echo    - Chalet con jardín en Valencia (alquiler)
echo    - Estudio céntrico en Barcelona (venta)
echo    - Ático en Malasaña (venta)
echo    - Piso familiar en Ruzafa (alquiler)
echo.
pause
