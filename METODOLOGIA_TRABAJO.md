# 📋 METODOLOGÍA DE TRABAJO - VIENNIFY MARKETPLACE

## 🎯 FORMA DE TRABAJO ACORDADA

### Principios Fundamentales:

1. **Didáctico y Explicativo:**
   - Cada paso será explicado antes de implementarse
   - Se explicará el "por qué" de cada decisión técnica
   - Documentación clara de funcionalidades implementadas

2. **Control de Versiones:**
   - Repositorio Git desde el inicio
   - Commits descriptivos y organizados
   - Branches para features importantes

3. **Autorización para Cambios:**
   - **Fase inicial (setup):** Cambios automáticos con explicación
   - **Fase avanzada:** Solicitar autorización antes de cambios que puedan:
     - Romper funcionalidades existentes
     - Modificar arquitectura establecida
     - Cambiar patrones de código preferidos
     - Afectar características ya implementadas

4. **Comunicación:**
   - Explicar funcionalidades antes de implementar
   - Mostrar estructura de archivos antes de crear
   - Preguntar preferencias cuando haya múltiples opciones

---

## 🏗️ ESTRUCTURA DEL PROYECTO

```
viennify-marketplace/
├── frontend/                 # Next.js 14 + TypeScript + Tailwind
│   ├── app/                  # App Router (Next.js 14)
│   ├── components/           # Componentes React reutilizables
│   ├── lib/                  # Utilidades y helpers
│   ├── types/                # TypeScript types/interfaces
│   └── public/               # Assets estáticos
│
├── backend/                  # FastAPI (Python)
│   ├── app/
│   │   ├── api/              # Endpoints API
│   │   ├── models/           # Modelos SQLAlchemy
│   │   ├── schemas/           # Pydantic schemas
│   │   └── services/          # Lógica de negocio
│   ├── alembic/               # Migraciones DB
│   └── requirements.txt       # Dependencias Python
│
├── database/                 # Scripts y configs de DB
│   └── migrations/            # Migraciones manuales (si necesario)
│
├── docs/                     # Documentación
│   ├── api/                  # Documentación API
│   └── features/              # Documentación de funcionalidades
│
├── .gitignore
├── README.md
└── docker-compose.yml         # Para desarrollo local
```

---

## 📚 STACK TECNOLÓGICO DEFINIDO

### Frontend:
- **Next.js 14** (App Router) - Framework React con SSR
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utility-first
- **Shadcn/ui** - Componentes UI (opcional, podemos usar otros)
- **Framer Motion** - Animaciones (opcional inicialmente)

### Backend:
- **FastAPI** - Framework Python moderno y rápido
- **SQLAlchemy** - ORM para PostgreSQL
- **Alembic** - Migraciones de base de datos
- **Pydantic** - Validación de datos
- **JWT** - Autenticación

### Base de Datos:
- **PostgreSQL 14+** - Base de datos relacional
- **PostGIS** - Extensión para datos geoespaciales
- **Redis** - Cache y sesiones (opcional inicialmente)

### Herramientas:
- **Git** - Control de versiones
- **Docker** - Contenedores (opcional para desarrollo local)
- **ESLint/Prettier** - Linting y formato código

---

## 🚀 PLAN DE DESARROLLO (FASES)

### FASE 1: Setup Inicial ✅ (EN PROGRESO)
- [x] Crear estructura de carpetas
- [ ] Configurar Git y repositorio
- [ ] Setup Next.js con TypeScript
- [ ] Setup FastAPI básico
- [ ] Configurar PostgreSQL local
- [ ] Crear schema inicial de DB

### FASE 2: Autenticación y Base
- [ ] Sistema de autenticación (JWT)
- [ ] Modelos de datos básicos (Users, Properties)
- [ ] Endpoints básicos de API
- [ ] Conexión frontend-backend

### FASE 3: Frontend Core
- [ ] Homepage con hero section
- [ ] Componente de búsqueda
- [ ] Página de resultados (lista)
- [ ] Página de detalle de propiedad
- [ ] Sistema de navegación

### FASE 4: Mapas y Búsqueda Avanzada
- [ ] Integración Mapbox
- [ ] Vista de mapa interactiva
- [ ] Filtros avanzados
- [ ] Búsqueda geoespacial

### FASE 5: Features Avanzadas
- [ ] Dashboard propietarios
- [ ] Upload de imágenes
- [ ] Sistema de favoritos
- [ ] Notificaciones

---

## 📝 CONVENCIONES DE CÓDIGO

### Frontend (TypeScript/React):
- Componentes en PascalCase: `PropertyCard.tsx`
- Hooks personalizados con `use`: `useProperties.ts`
- Types/interfaces en `types/` folder
- Componentes en `components/` con subcarpetas por feature

### Backend (Python/FastAPI):
- Archivos en snake_case: `property_service.py`
- Clases en PascalCase: `PropertyService`
- Endpoints en `app/api/v1/`
- Schemas en `app/schemas/`

### Git:
- Commits descriptivos: `feat: add property search component`
- Branches: `feature/nombre-feature`, `fix/nombre-bug`
- PRs antes de merge a main (cuando trabajemos en equipo)

---

## ✅ CHECKLIST ANTES DE CAMBIOS IMPORTANTES

Antes de hacer cambios que puedan afectar código existente, preguntaré:

- [ ] ¿Este cambio afecta funcionalidades ya implementadas?
- [ ] ¿Modifica la arquitectura establecida?
- [ ] ¿Cambia patrones de código que prefieres mantener?
- [ ] ¿Requiere cambios en múltiples archivos?

Si alguna respuesta es SÍ → **Solicitar autorización explícita**

---

## 🎓 EXPLICACIONES DIDÁCTICAS

Cada funcionalidad nueva incluirá:

1. **¿Qué es?** - Descripción de la funcionalidad
2. **¿Por qué?** - Razón técnica o de negocio
3. **¿Cómo?** - Implementación paso a paso
4. **¿Dónde?** - Ubicación en el código
5. **Ejemplo** - Código de ejemplo si aplica

---

**Última actualización:** Noviembre 2025  
**Versión:** 1.0

