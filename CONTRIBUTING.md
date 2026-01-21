# 🤝 Contribuir a Viennify Smart Cities

¡Gracias por tu interés en contribuir! Este documento proporciona guías y mejores prácticas para contribuir al proyecto.

---

## 📋 Tabla de Contenidos

- [Código de Conducta](#código-de-conducta)
- [¿Cómo Puedo Contribuir?](#cómo-puedo-contribuir)
- [Guías de Estilo](#guías-de-estilo)
- [Proceso de Pull Request](#proceso-de-pull-request)
- [Configuración del Entorno de Desarrollo](#configuración-del-entorno-de-desarrollo)

---

## 📜 Código de Conducta

Este proyecto sigue el [Contributor Covenant Code of Conduct](https://www.contributor-covenant.org/version/2/1/code_of_conduct/). Al participar, se espera que mantengas este código.

---

## 🚀 ¿Cómo Puedo Contribuir?

### 🐛 Reportar Bugs

Antes de crear un issue de bug:
- **Verifica** que no exista un issue similar ya abierto
- **Recopila** información sobre el bug (versión, sistema operativo, pasos para reproducir)
- **Crea** un issue usando la plantilla de bug

**Template de Bug Report:**
```markdown
**Descripción:**
Descripción clara y concisa del bug.

**Pasos para Reproducir:**
1. Ve a '...'
2. Haz click en '...'
3. Scroll hasta '...'
4. Ve el error

**Comportamiento Esperado:**
Qué esperabas que pasara.

**Screenshots:**
Si aplica, añade screenshots.

**Entorno:**
- OS: [ej. Windows 11, macOS 13, Ubuntu 22.04]
- Browser: [ej. Chrome 120, Firefox 121]
- Versión: [ej. 1.0.0]
```

### 💡 Sugerir Features

**Template de Feature Request:**
```markdown
**¿El feature está relacionado a un problema?**
Descripción clara del problema.

**Describe la Solución que te Gustaría:**
Descripción clara de lo que quieres que pase.

**Alternativas Consideradas:**
Otras soluciones o features que has considerado.

**Contexto Adicional:**
Cualquier otro contexto, screenshots, mockups.
```

### 📝 Mejorar Documentación

La documentación es crucial. Contribuciones incluyen:
- Corregir typos
- Clarificar explicaciones
- Añadir ejemplos
- Traducir documentación
- Crear tutoriales

### 🔧 Contribuir Código

1. **Fork** el repositorio
2. **Crea** tu feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** tus cambios (`git commit -m 'Add: Amazing feature'`)
4. **Push** al branch (`git push origin feature/AmazingFeature`)
5. **Abre** un Pull Request

---

## 🎨 Guías de Estilo

### Git Commit Messages

Seguimos **Conventional Commits**:

```
tipo(alcance): descripción corta

[cuerpo opcional]

[footer opcional]
```

**Tipos:**
- `feat`: Nueva funcionalidad
- `fix`: Corrección de bug
- `docs`: Cambios en documentación
- `style`: Cambios de formato (espacios, comas, etc.)
- `refactor`: Refactorización de código
- `perf`: Mejora de performance
- `test`: Añadir o corregir tests
- `chore`: Cambios en build, CI, dependencias

**Ejemplos:**
```bash
feat(marketplace): add property filters by price range
fix(auth): resolve token expiration issue
docs(readme): update installation instructions
refactor(api): simplify property endpoint logic
test(valuation): add unit tests for ML model
```

### Python (Backend)

```python
# Seguir PEP 8
# Usar type hints
# Docstrings en formato Google

def calculate_property_value(
    square_meters: float,
    bedrooms: int,
    location: str
) -> float:
    """
    Calcula el valor estimado de una propiedad.
    
    Args:
        square_meters: Superficie en metros cuadrados
        bedrooms: Número de habitaciones
        location: Ubicación de la propiedad
        
    Returns:
        Valor estimado en euros
        
    Raises:
        ValueError: Si los parámetros son inválidos
    """
    pass
```

**Linting:**
```bash
# Ejecutar antes de commit
cd backend
black app/
isort app/
flake8 app/
mypy app/
```

### TypeScript/React (Frontend)

```typescript
// Seguir convenciones React/Next.js
// Usar TypeScript estricto
// JSDoc para funciones complejas

interface PropertyCardProps {
  property: Property
  onFavoriteToggle?: (id: number) => void
  className?: string
}

/**
 * Tarjeta de propiedad para mostrar en listados
 * @param property - Datos de la propiedad
 * @param onFavoriteToggle - Callback cuando se marca/desmarca favorito
 * @param className - Clases CSS adicionales
 */
export function PropertyCard({
  property,
  onFavoriteToggle,
  className
}: PropertyCardProps) {
  // ...
}
```

**Linting:**
```bash
# Ejecutar antes de commit
cd frontend
npm run lint
npm run type-check
npm run format
```

### Naming Conventions

**Python:**
```python
# Variables y funciones: snake_case
user_name = "John"
def get_property_list(): pass

# Clases: PascalCase
class PropertyService: pass

# Constantes: UPPER_SNAKE_CASE
MAX_UPLOAD_SIZE = 10485760
```

**TypeScript:**
```typescript
// Variables y funciones: camelCase
const userName = "John"
function getPropertyList() {}

// Componentes y clases: PascalCase
class PropertyService {}
function PropertyCard() {}

// Constantes: UPPER_SNAKE_CASE
const MAX_UPLOAD_SIZE = 10485760
```

---

## 🔄 Proceso de Pull Request

### Checklist Antes de Enviar

- [ ] Mi código sigue el estilo del proyecto
- [ ] He realizado self-review de mi código
- [ ] He comentado mi código, especialmente partes complejas
- [ ] He actualizado la documentación según corresponda
- [ ] Mis cambios no generan nuevos warnings
- [ ] He añadido tests que prueban mi fix/feature
- [ ] Tests nuevos y existentes pasan localmente
- [ ] He actualizado CHANGELOG.md si aplica

### Descripción del PR

```markdown
## Descripción
Descripción clara de los cambios realizados.

## Tipo de Cambio
- [ ] Bug fix (non-breaking change que corrige un issue)
- [ ] Nueva feature (non-breaking change que añade funcionalidad)
- [ ] Breaking change (fix o feature que causaría que funcionalidad existente no funcione como antes)
- [ ] Documentación

## ¿Cómo se ha Probado?
Describe las pruebas realizadas.

## Screenshots (si aplica)
Añade screenshots para cambios visuales.

## Checklist
- [ ] He seguido las guías de estilo
- [ ] He realizado self-review
- [ ] He añadido tests
- [ ] Documentación actualizada
```

### Revisión de Código

Tu PR será revisado por al menos un maintainer. Pueden solicitar cambios antes de merge.

**Tiempo de respuesta esperado:** 48-72 horas laborables

---

## 🛠️ Configuración del Entorno de Desarrollo

### Requisitos
- Node.js 18+
- Python 3.11+
- PostgreSQL 14+
- Git

### Setup Inicial

```bash
# 1. Fork y clonar
git clone https://github.com/riche45/viennify-smart-cities.git
cd viennify-smart-cities

# 2. Configurar remote upstream
git remote add upstream https://github.com/riche45/viennify-smart-cities.git

# 3. Backend setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Editar .env con tus credenciales

# 4. Frontend setup
cd ../frontend
npm install
cp .env.example .env.local
# Editar .env.local

# 5. Inicializar BD
cd ../backend
alembic upgrade head
python scripts/seed_database.py

# 6. Correr ambos servicios
# Terminal 1 (Backend)
cd backend
uvicorn app.main:app --reload

# Terminal 2 (Frontend)
cd frontend
npm run dev
```

### Mantener Fork Actualizado

```bash
# Fetch cambios upstream
git fetch upstream

# Merge a tu main
git checkout main
git merge upstream/main

# Push a tu fork
git push origin main
```

---

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
pytest

# With coverage
pytest --cov=app

# Specific module
pytest tests/api/test_properties.py

# Verbose
pytest -v -s
```

### Frontend Tests

```bash
cd frontend

# Unit tests
npm test

# E2E tests
npm run test:e2e

# Coverage
npm run test:coverage
```

---

## 📚 Recursos Adicionales

### Documentación
- [README Principal](./README.md)
- [Guía de Setup](./docs/ENVIRONMENT_SETUP.md)
- [Guía de Screenshots](./docs/SCREENSHOTS_GUIDE.md)
- [API Documentation](http://localhost:8000/docs)

### Comunicación
- **GitHub Issues**: Para bugs y features
- **GitHub Discussions**: Para preguntas y discusiones
- **Email**: dev@viennify.com

### Stack Tecnológico
- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [Next.js Docs](https://nextjs.org/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [TypeScript Docs](https://www.typescriptlang.org/docs/)

---

## 🏆 Reconocimientos

Los contribuidores son reconocidos en:
- README principal
- [Contributors Page](https://github.com/riche45/viennify/graphs/contributors)
- Changelog releases

---

## ❓ Preguntas

Si tienes preguntas, puedes:
1. Revisar la [documentación](./docs)
2. Buscar en [Issues](https://github.com/yourusername/viennify/issues) existentes
3. Abrir una [Discussion](https://github.com/yourusername/viennify/discussions)
4. Contactar por email: dev@viennify.com

---

## 📝 Licencia

Al contribuir, aceptas que tus contribuciones estarán licenciadas bajo la [MIT License](./LICENSE).

---

¡Gracias por contribuir a Viennify Smart Cities! 🏙️

*Construyendo las Ciudades del Futuro, Hoy*

