# 🚀 Quick Start - Viennify Backend

## ⚡ Inicio Rápido en 3 Pasos

### 1️⃣ Configurar variables de entorno

```bash
cd backend
cp env.example .env
```

**⚠️ IMPORTANTE**: Edita `.env` y cambia `SECRET_KEY`:

```bash
# Generar SECRET_KEY seguro
python -c "import secrets; print(secrets.token_hex(32))"
```

### 2️⃣ Iniciar servicios con Docker

```bash
docker-compose up -d
```

Esto iniciará:
- ✅ PostgreSQL en puerto 5432
- ✅ Redis en puerto 6379
- ✅ FastAPI en puerto 8000

### 3️⃣ Verificar

```bash
# Verificar que todo está corriendo
curl http://localhost:8000/health

# Debería retornar:
# {"status":"healthy","version":"1.0.0"}
```

### 4️⃣ Poblar base de datos con datos de prueba (opcional)

**Opción A: Script automático (recomendado)**

```bash
# Desde el directorio raíz del proyecto
./scripts/seed-db.sh    # Linux/Mac
scripts\seed-db.bat     # Windows
```

**Opción B: Manual**

```bash
# Ejecutar script de seeders dentro del contenedor
docker-compose exec api python scripts/seed_database.py
```

**Credenciales de prueba creadas:**
- **Agentes:**
  - `agent1@viennify.com` / `agent123` (María González - Madrid)
  - `agent2@viennify.com` / `agent123` (Carlos Rodríguez - Valencia)
  - `agent3@viennify.com` / `agent123` (Ana López - Barcelona)
- **Usuarios:**
  - `user1@viennify.com` / `user123` (Juan Pérez)
  - `user2@viennify.com` / `user123` (Laura Martínez)

**Propiedades de prueba creadas:**
- Apartamento moderno en Madrid (venta - 350k€)
- Chalet con jardín en Valencia (alquiler - 2.5k€/mes)
- Estudio céntrico en Barcelona (venta - 180k€)
- Ático en Malasaña (venta - 450k€)
- Piso familiar en Ruzafa (alquiler - 1.9k€/mes)

---

## 📚 Abrir Documentación API

Abre tu navegador en:

**Swagger UI (Interactiva)**: http://localhost:8000/api/v1/docs

Aquí podrás:
- Ver todos los endpoints
- Probar las APIs directamente
- Ver los schemas de request/response

---

## 🔍 Ver Logs

```bash
# Ver logs de la API
docker-compose logs -f api

# Ver logs de PostgreSQL
docker-compose logs -f db

# Ver todos los logs
docker-compose logs -f
```

---

## 🗄️ Acceder a la Base de Datos

### Opción 1: CLI (psql)

```bash
docker-compose exec db psql -U viennify -d viennify
```

```sql
-- Ver tablas (cuando existan)
\dt

-- Ver una tabla específica
SELECT * FROM properties LIMIT 10;

-- Salir
\q
```

### Opción 2: PgAdmin (GUI)

```bash
# Iniciar PgAdmin
docker-compose --profile dev up -d pgadmin

# Abrir: http://localhost:5050
# Email: admin@viennify.com
# Password: admin123 (o el que configuraste en .env)
```

**Conectar a PostgreSQL desde PgAdmin:**
1. Add New Server
2. Name: Viennify
3. Connection:
   - Host: `db` (nombre del servicio en Docker)
   - Port: `5432`
   - Database: `viennify`
   - Username: `viennify`
   - Password: `viennify123` (o el que configuraste)

---

## 🛑 Detener Servicios

```bash
# Detener (mantiene datos)
docker-compose down

# Detener y eliminar datos (⚠️ cuidado)
docker-compose down -v
```

---

## 🔄 Rebuild después de Cambios

```bash
# Rebuild y reiniciar API
docker-compose up -d --build api

# Rebuild todo
docker-compose up -d --build
```

---

## 🧪 Endpoints Disponibles Actualmente

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/` | GET | Root - Info de la API |
| `/health` | GET | Health check básico |
| `/api/health` | GET | Health check + DB |
| `/api/v1/docs` | GET | Documentación Swagger |
| `/api/v1/redoc` | GET | Documentación ReDoc |

---

## ❓ Troubleshooting

### Puerto 8000 ya en uso

```bash
# Ver qué proceso usa el puerto 8000
# Windows
netstat -ano | findstr :8000

# macOS/Linux
lsof -i :8000

# Matar el proceso o cambiar el puerto en docker-compose.yml:
ports:
  - "8001:8000"  # Usa 8001 en vez de 8000
```

### Puerto 5432 (PostgreSQL) ya en uso

Si tienes PostgreSQL instalado localmente:

```bash
# Cambiar puerto en docker-compose.yml:
ports:
  - "5433:5432"  # Usa 5433 en vez de 5432

# Y actualiza DATABASE_URL en .env:
DATABASE_URL=postgresql://viennify:viennify123@localhost:5433/viennify
```

### Contenedores no inician

```bash
# Ver logs detallados
docker-compose logs

# Verificar estado
docker-compose ps

# Limpiar y reiniciar
docker-compose down -v
docker-compose up -d
```

### Error "Cannot connect to Docker daemon"

```bash
# Asegúrate de que Docker Desktop está corriendo

# Windows: Abrir Docker Desktop
# macOS: Abrir Docker Desktop
# Linux: sudo systemctl start docker
```

---

## 🎯 Próximos Pasos

Una vez que todo esté corriendo:

1. ✅ Explorar la documentación en `/api/v1/docs`
2. ⏳ Crear modelos de base de datos (User, Property, etc.)
3. ⏳ Configurar Alembic para migraciones
4. ⏳ Implementar autenticación JWT
5. ⏳ Crear endpoints CRUD
6. ⏳ Conectar con el frontend Next.js

---

## 📖 Más Información

- **README completo**: [README.md](./README.md)
- **Guía de FastAPI**: [docs/backend/FASTAPI_GUIA_COMPLETA.md](../docs/backend/FASTAPI_GUIA_COMPLETA.md)
- **Guía de PostgreSQL**: [docs/backend/POSTGRESQL_GUIA.md](../docs/backend/POSTGRESQL_GUIA.md)
- **Guía de Docker**: [docs/backend/DOCKER_GUIA.md](../docs/backend/DOCKER_GUIA.md)

---

¡Listo! 🎉 Ya tienes el backend corriendo con FastAPI, PostgreSQL y Redis.

