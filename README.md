# 🏠 Viennify Marketplace

Plataforma PropTech de vivienda asequible inspirada en Zillow, adaptada al mercado español.

## 🎯 Descripción

Viennify Marketplace es una plataforma completa para buscar, listar y gestionar propiedades de vivienda asequible. Incluye funcionalidades avanzadas como:

- 🔍 Búsqueda avanzada con filtros
- 🗺️ Mapas interactivos con Mapbox
- 📊 Valoración ML de propiedades
- 💰 Sistema de suscripción por m²
- 🏢 Dashboard para propietarios
- 📱 Diseño mobile-first

## 🏗️ Arquitectura

```
Frontend:  Next.js 14 + TypeScript + Tailwind CSS
Backend:   FastAPI (Python) + SQLAlchemy
Database:  PostgreSQL 14+ con PostGIS
```

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+ y npm
- Python 3.11+
- PostgreSQL 14+ con PostGIS
- Git

### Instalación

```bash
# Clonar repositorio
git clone <repo-url>
cd viennify-marketplace

# Frontend
cd frontend
npm install
npm run dev

# Backend (en otra terminal)
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## 📁 Estructura del Proyecto

```
viennify-marketplace/
├── frontend/          # Next.js app
├── backend/           # FastAPI app
├── database/          # Scripts y migraciones
└── docs/             # Documentación
```

## 🛠️ Desarrollo

Ver [METODOLOGIA_TRABAJO.md](./METODOLOGIA_TRABAJO.md) para la metodología de trabajo y convenciones.

## 📚 Documentación

- [Roadmap Técnico](./ROADMAP_TECNICO_VIENNIFY.md)
- [Contexto para Agentes IA](./CONTEXTO_AGENTES_IA.md)
- [Plan de Negocio](./PLAN_NEGOCIO_VIENNIFY.md)

## 📝 Licencia

Propietario - Viennify Smart Cities

---

**Versión:** 0.1.0 (Setup inicial)  
**Última actualización:** Noviembre 2025

