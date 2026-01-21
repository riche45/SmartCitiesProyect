#!/bin/bash

# Script para poblar la base de datos con datos de prueba
# Uso: ./scripts/seed-db.sh

set -e

echo "🚀 Poblando base de datos con datos de prueba..."

# Verificar que estamos en el directorio raíz del proyecto
if [ ! -d "backend" ]; then
    echo "❌ Error: Ejecutar desde el directorio raíz del proyecto"
    exit 1
fi

# Verificar que Docker está corriendo
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker no está corriendo"
    exit 1
fi

# Verificar que los contenedores están corriendo
cd backend
if ! docker-compose ps | grep -q "Up"; then
    echo "❌ Error: Los servicios de Docker no están corriendo"
    echo "   Ejecuta: cd backend && docker-compose up -d"
    cd ..
    exit 1
fi

# Ejecutar el script de seeders dentro del contenedor de la API
echo "📝 Ejecutando script de seeders..."
docker-compose exec -T api python scripts/seed_database.py
cd ..

echo "✅ Base de datos poblada exitosamente!"
echo ""
echo "🔑 Credenciales de prueba:"
echo "   Agentes:"
echo "     agent1@viennify.com / agent123 (María González - Madrid)"
echo "     agent2@viennify.com / agent123 (Carlos Rodríguez - Valencia)"
echo "     agent3@viennify.com / agent123 (Ana López - Barcelona)"
echo "   Usuarios:"
echo "     user1@viennify.com / user123 (Juan Pérez)"
echo "     user2@viennify.com / user123 (Laura Martínez)"
echo ""
echo "🏠 Propiedades creadas:"
echo "   - Apartamento moderno en Madrid (venta)"
echo "   - Chalet con jardín en Valencia (alquiler)"
echo "   - Estudio céntrico en Barcelona (venta)"
echo "   - Ático en Malasaña (venta)"
echo "   - Piso familiar en Ruzafa (alquiler)"
