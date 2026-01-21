# 🚀 Viennify Backend API

Backend API para Viennify - Marketplace de propiedades con valoración ML y suscripción por m².

## 🛠️ Stack Tecnológico

- **Framework**: FastAPI 0.109+
- **Base de Datos**: PostgreSQL 16
- **ORM**: SQLAlchemy 2.0
- **Migraciones**: Alembic
- **Cache**: Redis 7
- **Containerización**: Docker + Docker Compose

## 📋 Requisitos Previos

- Docker y Docker Compose instalados
- Python 3.11+ (para desarrollo local sin Docker)
- Git

## 🚀 Quick Start con Docker (Recomendado)

### 1. Clonar y configurar

```bash
# Navegar al directorio backend
cd backend

# Copiar variables de entorno
cp env.example .env

# Editar .env con tus valores
# IMPORTANTE: Cambiar SECRET_KEY en producción
nano .env
```

### 2. Iniciar servicios

```bash
# Iniciar todos los servicios (PostgreSQL + Redis + FastAPI)
docker-compose up -d

# Ver logs
docker-compose logs -f api
```

### 3. Verificar

```bash
# API corriendo
curl http://localhost:8000/health

# Abrir documentación
open http://localhost:8000/api/v1/docs
```

La API está corriendo en `http://localhost:8000`

---

## 💻 Desarrollo Local (Sin Docker)

### 1. Crear entorno virtual

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

### 2. Instalar dependencias

```bash
pip install -r requirements.txt
```

### 3. Configurar PostgreSQL y Redis localmente

```bash
# macOS (con Homebrew)
brew install postgresql@16 redis
brew services start postgresql@16
brew services start redis

# Ubuntu/Debian
sudo apt install postgresql-16 redis-server
sudo systemctl start postgresql redis-server

# Windows
# Descargar e instalar desde:
# PostgreSQL: https://www.postgresql.org/download/windows/
# Redis: https://github.com/microsoftarchive/redis/releases
```

### 4. Crear base de datos

```bash
psql postgres
CREATE DATABASE viennify;
CREATE USER viennify WITH PASSWORD 'viennify123';
GRANT ALL PRIVILEGES ON DATABASE viennify TO viennify;
\q
```

### 5. Configurar variables de entorno

```bash
cp env.example .env
# Editar DATABASE_URL si es necesario
```

### 6. Aplicar migraciones (cuando existan)

```bash
alembic upgrade head
```

### 7. Iniciar servidor

```bash
# Modo desarrollo (auto-reload)
uvicorn app.main:app --reload

# O con Python
python -m app.main
```

---

## 📚 Documentación API

Una vez iniciado el servidor, accede a:

- **Swagger UI (interactiva)**: http://localhost:8000/api/v1/docs
- **ReDoc (documentación)**: http://localhost:8000/api/v1/redoc
- **OpenAPI JSON**: http://localhost:8000/api/v1/openapi.json

---

## 🗂️ Estructura del Proyecto

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # Entry point de FastAPI
│   ├── database.py          # Configuración de PostgreSQL
│   │
│   ├── core/                # Core functionality
│   │   ├── __init__.py
│   │   ├── config.py        # Settings con Pydantic
│   │   └── security.py      # JWT, passwords (próximamente)
│   │
│   ├── models/              # SQLAlchemy models (DB)
│   │   ├── __init__.py
│   │   ├── user.py          # (próximamente)
│   │   └── property.py      # (próximamente)
│   │
│   ├── schemas/             # Pydantic schemas (validation)
│   │   ├── __init__.py
│   │   ├── user.py          # (próximamente)
│   │   └── property.py      # (próximamente)
│   │
│   ├── crud/                # Database operations
│   │   ├── __init__.py
│   │   ├── base.py          # (próximamente)
│   │   └── property.py      # (próximamente)
│   │
│   ├── api/                 # API endpoints
│   │   ├── __init__.py
│   │   ├── deps.py          # Dependencias compartidas
│   │   └── v1/
│   │       ├── __init__.py
│   │       ├── router.py    # Router principal v1
│   │       └── endpoints/
│   │           ├── auth.py      # (próximamente)
│   │           ├── properties.py # (próximamente)
│   │           └── users.py     # (próximamente)
│   │
│   └── utils/               # Utilidades
│       ├── __init__.py
│       └── email.py         # (próximamente)
│
├── alembic/                 # Migraciones de DB
│   ├── versions/
│   └── env.py
│
├── database/
│   └── init.sql             # Script de inicialización
│
├── tests/                   # Tests con pytest
│   └── __init__.py
│
├── uploads/                 # Imágenes subidas (gitignored)
│
├── requirements.txt         # Dependencias Python
├── Dockerfile               # Imagen Docker para producción
├── Dockerfile.dev           # Imagen Docker para desarrollo
├── docker-compose.yml       # Orquestación de servicios
├── .dockerignore
├── env.example              # Template de variables de entorno
├── alembic.ini              # Configuración de Alembic
└── README.md
```

---

## 🐳 Comandos Docker Útiles

```bash
# Iniciar servicios
docker-compose up -d

# Ver logs
docker-compose logs -f api
docker-compose logs -f db

# Detener servicios
docker-compose down

# Rebuild después de cambios
docker-compose up -d --build api

# Ejecutar comandos dentro del contenedor
docker-compose exec api bash
docker-compose exec api alembic upgrade head

# Acceder a PostgreSQL
docker-compose exec db psql -U viennify -d viennify

# Ver PgAdmin (GUI para PostgreSQL)
docker-compose --profile dev up -d pgadmin
# Abrir: http://localhost:5050

# Limpiar todo (⚠️ elimina datos)
docker-compose down -v
```

---

## 🗄️ Base de Datos

### Aplicar migraciones

```bash
# Con Docker
docker-compose exec api alembic upgrade head

# Local
alembic upgrade head
```

### Crear nueva migración

```bash
# Con Docker
docker-compose exec api alembic revision --autogenerate -m "add users table"

# Local
alembic revision --autogenerate -m "add users table"
```

### Rollback

```bash
alembic downgrade -1  # Rollback 1 migración
alembic downgrade base  # Rollback todo
```

---

## 🧪 Testing

```bash
# Instalar dependencias de testing
pip install pytest pytest-asyncio httpx

# Correr tests
pytest

# Con coverage
pytest --cov=app tests/
```

---

## 📝 Variables de Entorno

Ver `env.example` para todas las variables disponibles.

### Principales:

| Variable | Descripción | Default |
|----------|-------------|---------|
| `DATABASE_URL` | URL de PostgreSQL | `postgresql://...` |
| `REDIS_URL` | URL de Redis | `redis://localhost:6379/0` |
| `SECRET_KEY` | Clave secreta para JWT | ⚠️ Cambiar en producción |
| `DEBUG` | Modo debug | `False` |
| `ALLOWED_ORIGINS` | CORS origins | `http://localhost:3000` |

---

## 🔐 Seguridad

### Generar SECRET_KEY seguro

```bash
# Linux/macOS
openssl rand -hex 32

# Python
python -c "import secrets; print(secrets.token_hex(32))"
```

---

## 📊 Monitoring

### Health Checks

- **Basic**: `GET /health`
- **API + DB**: `GET /api/health`

---

## 📚 Recursos

- **FastAPI Docs**: https://fastapi.tiangolo.com
- **SQLAlchemy Docs**: https://docs.sqlalchemy.org
- **Alembic Docs**: https://alembic.sqlalchemy.org
- **PostgreSQL Docs**: https://www.postgresql.org/docs/

---

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto es propiedad de Viennify. Todos los derechos reservados.

---

---

**Última actualización**: Diciembre 2024

