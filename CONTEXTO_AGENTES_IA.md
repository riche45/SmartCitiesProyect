# 🤖 CONTEXTO PARA AGENTES IA - VIENNIFY SMART CITIES
## Documento de Referencia para Desarrollo de Software

---

## 📜 SOBRE ESTE DOCUMENTO

Este archivo sirve como **contexto central** para todos los agentes de IA (ChatGPT, Claude, Cursor, GitHub Copilot, etc.) que participarán en el desarrollo de software de Viennify Smart Cities.

**Propósito:**
- Mantener consistencia en decisiones técnicas
- Acelerar desarrollo con contexto compartido
- Evitar re-explicar arquitectura en cada sesión
- Documentar decisiones de diseño y razones

**Cómo usar:**
- Pegar en el inicio de conversaciones con IAs
- Actualizar cuando se tomen decisiones arquitectónicas importantes
- Referenciar cuando haya dudas de implementación

---

## 🏢 SOBRE VIENNIFY SMART CITIES

### Misión
Democratizar el acceso a vivienda asequible, sostenible e inteligente mediante la integración de tecnología PropTech, construcción industrializada y gestión energética avanzada.

### Visión
Convertirnos en la empresa líder en Europa de construcción inteligente industrializada, transformando edificios en agentes activos de optimización energética y construyendo los barrios sostenibles del futuro.

### Problema que Resolvemos
1. **Crisis vivienda asequible**: Escasez de vivienda a precios accesibles en grandes ciudades
2. **Construcción lenta y cara**: Métodos tradicionales con plazos de 18-24 meses
3. **Edificios ineficientes**: Alto consumo energético y huella carbono
4. **Oficinas vacías**: Stock de espacios comerciales obsoletos post-pandemia
5. **Fragmentación tecnológica**: Múltiples sistemas sin interconexión

### Solución
- **PropTech**: Marketplace + valoración ML + herramientas digitales
- **ConTech**: Construcción industrializada steel frame (6-8 meses)
- **Smart Buildings**: Domótica + BEMS + gemelo digital
- **Sostenibilidad**: Edificios NZEB (Nearly Zero Energy Buildings)

---

## 🎯 MODELO DE NEGOCIO

### Fase 1 (Año 1): PropTech Pura
**Revenue Streams:**
1. **Marketplace vivienda**: Comisiones 3-5% transacciones
2. **Valoración ML**: 49€/valoración o suscripción 199€/mes
3. **Domótica SaaS**: 15-50€/mes/usuario
4. **Visor BIM**: Freemium 49€/mes análisis ilimitados

**Target ingresos Año 1:** 300-500K€

### Fase 2-3 (Años 2-5): PropTech + ConTech
**Revenue Streams adicionales:**
5. **Construcción**: Margen 15-20% por proyecto
6. **BEMS**: 100-300€/mes/edificio
7. **Gemelo Digital**: Setup 10-30K€ + 500€/mes mantenimiento
8. **Consultoría BIM + IA**: 500€/proyecto generado
9. **Venta energía**: Compartir % ahorro con edificios

**Target ingresos Año 3:** 5-10M€

---

## 🏗️ ARQUITECTURA TECNOLÓGICA GLOBAL

### Stack Principal

```
FRONTEND
├── Landing/Marketing: Next.js + Tailwind + Framer Motion
├── Marketplace Web: React SPA + Redux/Zustand
├── Dashboards: React + Chart.js/Recharts
├── Mobile Apps: React Native (iOS + Android)
└── Visor BIM 3D: React + Three.js + IFC.js

BACKEND
├── API Principal: FastAPI (Python) o Django REST Framework
├── ML Services: Python + scikit-learn + TensorFlow
├── BIM Processing: Python + IFC.js/IfcOpenShell
├── IoT Gateway: Node.js + MQTT + Redis
└── Home Assistant: Python (domótica base)

DATOS
├── Principal: PostgreSQL 14+
├── Geoespacial: PostGIS extension
├── Time-Series: InfluxDB / TimescaleDB
├── Cache: Redis
├── Búsqueda: ElasticSearch (opcional Fase 2)
└── Files: AWS S3 / Cloudinary

INFRAESTRUCTURA
├── Hosting: DigitalOcean (Fase 1) → AWS/Azure (Fase 2+)
├── Containers: Docker + Docker Compose
├── Orchestration: Kubernetes (Fase 3)
├── CI/CD: GitHub Actions
├── Monitoring: Sentry + Prometheus + Grafana
└── CDN: Cloudflare
```

### Principios Arquitectónicos

1. **API-First**: Backend expone APIs RESTful bien documentadas (OpenAPI/Swagger)
2. **Microservicios (desde Fase 2)**: Servicios independientes y escalables
3. **Event-Driven**: Comunicación asíncrona cuando sea apropiado (MQTT, Redis Pub/Sub)
4. **Mobile-First UI**: Diseño responsive con prioridad móvil
5. **Progressive Enhancement**: Funcionalidad básica sin JS, mejorada con JS
6. **Security by Design**: Autenticación, autorización, encriptación en todo

---

## 🗄️ MODELO DE DATOS CORE

### Entidades Principales

#### **Users**
```
- id (UUID)
- email (unique)
- password_hash
- user_type (owner, seeker, developer, admin)
- profile_data (JSONB - flexible)
- verification_status
- created_at
- last_login
```

#### **Properties (Inmuebles)**
```
- id (UUID)
- owner_id (FK → Users)
- title
- description
- property_type (apartment, house, office, commercial)
- listing_type (rent, sale, rent_to_own)
- price_monthly / price_sale
- surface_m2
- bedrooms, bathrooms
- energy_certificate (A+ → G)
- location (Point - PostGIS)
- address_full
- available_from
- features (JSONB - flexible)
- status (draft, published, rented, sold)
- created_at, updated_at
```

#### **Photos**
```
- id
- property_id (FK)
- url (S3)
- order
- caption
```

#### **Inquiries (Solicitudes)**
```
- id
- property_id (FK)
- user_id (FK) - quien pregunta
- message
- status (pending, answered, closed)
- created_at
```

#### **Valuations (Valoraciones ML)**
```
- id
- user_id (FK)
- property_data (JSONB)
- predicted_value
- confidence_interval
- comparable_properties (Array)
- report_pdf_url
- status (pending, completed)
- created_at
```

#### **Buildings (Edificios gestionados)**
```
- id
- name
- address
- owner_entity
- num_units
- construction_year
- bems_active (boolean)
- digital_twin_url
- created_at
```

#### **IoT_Devices**
```
- id
- building_id (FK)
- device_type (thermostat, light, sensor)
- brand, model
- location_within_building
- mqtt_topic
- status (online, offline)
- last_seen
```

#### **Energy_Readings (Time-Series)**
```
- timestamp
- building_id / device_id
- metric_type (consumption_kwh, production_kwh, temperature, etc.)
- value
- unit
```

---

## 🔐 AUTENTICACIÓN Y AUTORIZACIÓN

### Estrategia
- **JWT (JSON Web Tokens)** para APIs
- **OAuth2** para integraciones terceros
- **Session-based** para web admin (optional)

### Roles y Permisos

| Role | Permisos |
|------|----------|
| **Seeker** (Buscador) | Ver propiedades, guardar favoritos, enviar solicitudes |
| **Owner** (Propietario) | Todo lo anterior + publicar propiedades, ver estadísticas |
| **Developer** (Promotor) | Todo lo anterior + publicación masiva, acceso API |
| **Admin** | Gestión total, moderación, analytics |
| **Super Admin** | Acceso infraestructura, backups |

### Implementación
```python
# Ejemplo decorador FastAPI
@router.get("/properties/me")
async def my_properties(current_user: User = Depends(get_current_user)):
    if current_user.user_type not in ["owner", "developer"]:
        raise HTTPException(403)
    # ...
```

---

## 🌍 INTEGRACIONES EXTERNAS CLAVE

### APIs Gubernamentales (España)
1. **Catastro**: Datos catastrales inmuebles
   - URL: http://ovc.catastro.meh.es/
   - Datos: Referencia catastral, superficie, año construcción
   
2. **AEMET**: Datos meteorológicos
   - Para BEMS (predicción consumo calefacción)
   
3. **REE (Red Eléctrica España)**: Precios electricidad
   - PVPC (Precio Voluntario Pequeño Consumidor)

### APIs Mapas
- **Mapbox GL JS**: Mapa interactivo principal
- **OpenStreetMap**: POIs (colegios, metro, etc.)
- **Google Maps Geocoding**: Conversión direcciones ↔ coordenadas

### APIs Inmobiliarias
- **Idealista API** (si disponible): Datos mercado
- **Web Scraping ético**: Fotocasa, etc. (con respeto robots.txt)

### IoT / Domótica
- **Home Assistant**: Core domótica
- **Tuya API**: Dispositivos inteligentes
- **Philips Hue API**: Iluminación
- **Nest API**: Termostatos

### BIM
- **Autodesk Forge**: Visor BIM (Fase 1)
- **Speckle**: Colaboración BIM (open source)

### Pagos
- **Stripe**: Suscripciones SaaS
- **Redsys**: Pasarela española (opcional)

### Comunicación
- **SendGrid / Amazon SES**: Emails transaccionales
- **Twilio**: SMS (opcional)
- **Intercom / Drift**: Chat en vivo

---

## 🧪 ML / DATA SCIENCE

### Modelo Valoración Inmuebles

**Objetivo:** Predecir precio de mercado de inmuebles

**Features (variables):**
- Ubicación (lat, lon, distrito, barrio)
- Superficie construida
- Año construcción
- Certificación energética
- Nº habitaciones/baños
- Tipo inmueble
- Distancia a metro más cercano
- Distancia a centros educativos
- Renta media zona (INE)
- Densidad población
- Precio m² histórico zona

**Target (variable a predecir):**
- Precio venta o precio alquiler

**Algoritmos:**
1. Random Forest (baseline)
2. Gradient Boosting (XGBoost, LightGBM)
3. Ensemble (combinación)

**Métricas Evaluación:**
- MAE (Mean Absolute Error)
- RMSE (Root Mean Squared Error)
- R² (coeficiente determinación)
- MAPE (Mean Absolute Percentage Error)

**Pipeline:**
```python
# Pseudocódigo
1. Data Collection (web scraping + Kaggle + Catastro)
2. Data Cleaning (outliers, missing values)
3. Feature Engineering (distancias, ratios, encoding)
4. Train/Test Split (80/20, estratificado por distrito)
5. Model Training (cross-validation)
6. Hyperparameter Tuning (GridSearch/RandomSearch)
7. Model Evaluation
8. Deployment (FastAPI endpoint)
9. Monitoring (drift detection)
10. Retraining (mensual)
```

**Deployment:**
- Modelo serializado (pickle / joblib)
- API endpoint: `POST /api/v1/valuations/predict`
- Response time: <2 segundos
- Logging de todas las predicciones para retraining

---

## 🏠 DOMÓTICA / IoT

### Arquitectura IoT

```
Dispositivos IoT (sensores, actuadores)
          ↓ (MQTT)
    MQTT Broker (Mosquitto)
          ↓
   Home Assistant Core
          ↓
   Viennify IoT Gateway (custom)
          ↓ (REST/WebSocket)
   Viennify Backend API
          ↓
   PostgreSQL + InfluxDB
          ↓
   Dashboards / Mobile Apps
```

### Protocolos
- **MQTT**: Comunicación dispositivos ↔ broker (ligero, pub/sub)
- **Zigbee / Z-Wave**: Sensores inalámbricos (coordinador USB)
- **WiFi**: Dispositivos inteligentes (Tuya, etc.)
- **Modbus**: Equipos industriales (HVAC, contadores)

### Home Assistant
- **Instalación**: Docker container
- **Config**: YAML (configuración dispositivos)
- **Automatizaciones**: Script Python (AppDaemon) o YAML
- **Customización**: Frontend Lovelace (YAML/UI)

### Nuestro Valor Añadido sobre Home Assistant
1. **UI Mejorada**: Dashboard profesional (no Lovelace genérico)
2. **Multi-edificio**: Gestión centralizada múltiples propiedades
3. **ML Integrado**: Predicción consumos, optimización automática
4. **BEMS**: Funcionalidades profesionales (demand response, etc.)
5. **Facturación**: Sistema cobro recurrente
6. **Soporte**: Asistencia técnica incluida

---

## 📐 BIM (Building Information Modeling)

### Formato Principal: IFC (Industry Foundation Classes)
- Estándar abierto ISO 16739
- Exportable desde: Revit, ArchiCAD, Allplan, Vectorworks

### Librerías

**JavaScript (Frontend):**
```javascript
// IFC.js - parsing y visualización IFC en web
import { IfcViewerAPI } from 'web-ifc-viewer';
const viewer = new IfcViewerAPI({ container });
await viewer.IFC.loadIfcUrl('model.ifc');
```

**Python (Backend):**
```python
# IfcOpenShell - manipulación IFC en backend
import ifcopenshell
model = ifcopenshell.open('edificio.ifc')
walls = model.by_type('IfcWall')
for wall in walls:
    print(wall.Name, wall.get_info())
```

### Análisis Reconversión (Algoritmo)

**Input:** Archivo IFC edificio oficinas

**Proceso:**
1. Extraer geometría plantas
2. Calcular superficie útil por planta
3. Identificar núcleos húmedos existentes
4. Medir altura libre plantas
5. Analizar fachadas (orientación, huecos)
6. Comprobar estructuras (pilares, vigas)

**Reglas Viabilidad:**
- Altura libre ≥2.5m → ✅
- Iluminación natural >30% superficie → ✅
- Distancia máxima núcleo húmedo <30m → ✅
- Carga estructural soporta residencial → ✅

**Output:**
- Score viabilidad (0-100)
- Nº viviendas posibles
- Distribución propuesta (plano 2D)
- Coste estimado €/m²
- Informe PDF

---

## 🎨 DISEÑO UI/UX

### Principios
1. **Claridad sobre densidad**: Espacios blancos, jerarquía visual clara
2. **Mobile-first**: Diseñar para móvil, expandir a escritorio
3. **Accesibilidad**: WCAG 2.1 AA (contraste, navegación teclado, screen readers)
4. **Performance**: <3seg carga, animaciones 60fps
5. **Consistencia**: Design system (colores, tipografía, componentes)

### Design System "Viennify"

**Colores Primarios:**
- Primary: #00ffb3 (Verde-cian vibrante - innovación, modernidad, sostenibilidad)
  - Uso: Botones principales, CTAs, fondo del logo, elementos de identidad de marca
- Secondary: #7f00b2 (Púrpura lujo - elegancia, exclusividad, premium)
  - Uso: Elementos premium, badges de lujo, propiedades destacadas

**Colores de Acento:**
- Accent Yellow: #ffff00 (Amarillo vibrante - alertas, warnings, elementos de atención)
- Accent Blue: #2196f3 (Azul información - links, información secundaria, tarjetas)

**Colores Funcionales:**
- Success: #00C896 (Verde éxito - mensajes de éxito)
- Warning: #ffff00 (Amarillo - ya definido arriba, reutilizar)
- Error: #FF4757 (Rojo error - errores y alertas críticas)
- Neutral: Escala grises (50-900) - textos, fondos y elementos neutros

**Tipografía:**
- **Tipografía de marca:** Tipografía oficial Viennify (ver referencias visuales del logo)
  - Uso: Logo y marca (texto "VIENNIFY"), headings principales (H1, H2), elementos de branding destacados
  - Características: Moderna, bold, sans-serif con cortes angulares distintivos
- **Tipografía secundaria:** "Inter" (Google Fonts)
  - Uso: Body text, descripciones, contenido general, navegación y elementos de UI
- **Tipografía mono:** "JetBrains Mono" (código, datos técnicos)

**Espaciado:**
- Base: 8px
- Escala: 8, 16, 24, 32, 48, 64, 96px

**Componentes Base:**
- Buttons (primario, secundario, outline, text)
- Inputs (text, textarea, select, checkbox, radio)
- Cards (propiedades, proyectos)
- Modals / Dialogs
- Navigation (navbar, sidebar)
- Tables
- Charts (consumo energético, estadísticas)

### Frameworks CSS
- **Tailwind CSS**: Utility-first, rápido desarrollo
- **Shadcn/ui**: Componentes React pre-hechos (customizables)
- **Framer Motion**: Animaciones fluidas

---

## 🔒 SEGURIDAD

### Checklist Implementación

**Autenticación:**
- [x] Passwords hasheados (bcrypt, rounds≥12)
- [x] JWT con expiración corta (15min access, 7d refresh)
- [x] MFA (2FA) para admins
- [x] Rate limiting login (max 5 intentos/min)

**Autorización:**
- [x] Verificar permisos en cada endpoint
- [x] Principle of Least Privilege
- [x] No confiar en inputs cliente (validar server-side)

**Inputs:**
- [x] Sanitización HTML (evitar XSS)
- [x] Prepared statements (evitar SQL injection)
- [x] Validación tipos (Pydantic en FastAPI)
- [x] File upload: whitelist extensiones, virus scan

**Comunicación:**
- [x] HTTPS en todo (TLS 1.3)
- [x] HSTS headers
- [x] CORS configurado correctamente
- [x] CSP (Content Security Policy)

**Datos Sensibles:**
- [x] Encriptación en reposo (DB encryption)
- [x] Secrets en variables entorno (nunca en código)
- [x] Backups encriptados
- [x] Logs sin datos sensibles (PII)

**Cumplimiento:**
- [x] RGPD (consentimiento, derecho olvido, portabilidad)
- [x] LOPD España
- [x] Términos y Condiciones
- [x] Política Privacidad
- [x] Cookies consent

---

## 🧪 TESTING

### Estrategia Pirámide

```
        /\
       /  \  E2E (5%)
      /────\
     / Inte \  Integration (15%)
    /────────\
   /   Unit   \  Unit Tests (80%)
  /────────────\
```

### Unit Tests
- **Framework**: pytest (Python), Jest (JavaScript)
- **Coverage objetivo**: >80%
- **Qué testear**: Funciones puras, utilidades, modelos

```python
# Ejemplo pytest
def test_calculate_property_score():
    property_data = {"surface": 80, "energy_cert": "A"}
    score = calculate_score(property_data)
    assert 80 <= score <= 100
```

### Integration Tests
- **Qué testear**: APIs, integración BD, servicios externos (mocked)
- **Tools**: pytest + httpx, Postman/Newman

```python
def test_create_property_api(client, auth_token):
    response = client.post(
        "/api/v1/properties",
        json=property_payload,
        headers={"Authorization": f"Bearer {auth_token}"}
    )
    assert response.status_code == 201
    assert response.json()["id"]
```

### E2E Tests
- **Framework**: Playwright / Cypress
- **Qué testear**: Flujos críticos usuarios
- **Ejemplos**: Registro → Publicar propiedad → Recibir inquiry

### Performance Tests
- **Tools**: Locust, k6
- **Escenarios**: 100 usuarios concurrentes, latencia <200ms

---

## 📊 ANALYTICS & MONITORING

### Métricas Negocio (Product Analytics)

**Marketplace:**
- Propiedades publicadas (nuevas/mes)
- Usuarios activos (DAU, MAU)
- Tasa conversión (vista → contacto → visita)
- Tiempo medio en plataforma
- Búsquedas realizadas
- Propiedades favoritas

**Domótica SaaS:**
- MRR (Monthly Recurring Revenue)
- Churn rate
- Usuarios activos diarios
- Dispositivos conectados
- Automatizaciones creadas
- Consumo energético ahorrado (agregado)

**Herramientas:**
- Mixpanel / Amplitude (eventos usuarios)
- Google Analytics 4 (tráfico web)
- Dashboards custom (Metabase / Superset)

### Métricas Técnicas (Observability)

**Logs:**
- Centralizado: ELK Stack (Elasticsearch, Logstash, Kibana)
- Structured logging (JSON)
- Niveles: DEBUG, INFO, WARNING, ERROR, CRITICAL
- Retention: 30 días

**Métricas:**
- Prometheus (recolección time-series)
- Grafana (visualización dashboards)
- Métricas clave:
  - Request rate (req/s)
  - Error rate (%)
  - Response time (p50, p95, p99)
  - CPU, RAM, Disk
  - DB connections, query time

**Alertas:**
- PagerDuty / Opsgenie (on-call)
- Slack integration
- Escalation policies
- Alertas ejemplo:
  - API error rate >5%
  - Response time p95 >1seg
  - Disk usage >85%
  - Dispositivo IoT offline >30min

**APM (Application Performance Monitoring):**
- Sentry (errores + stack traces)
- New Relic / DataDog (opcional, costoso)

---

## 🚀 DEPLOYMENT & DEVOPS

### Ambientes

| Ambiente | Propósito | URL ejemplo | Deploy |
|----------|-----------|-------------|--------|
| **Local** | Desarrollo individual | localhost:3000 | Manual |
| **Development** | Testing integración equipo | dev.viennify.com | Auto (push dev branch) |
| **Staging** | Pre-producción, QA | staging.viennify.com | Auto (push staging) |
| **Production** | Usuarios reales | viennify.com | Manual approval |

### CI/CD Pipeline (GitHub Actions)

**On Push (any branch):**
1. Lint (flake8, eslint)
2. Run unit tests
3. Build (check success)

**On Push (dev/staging/main):**
1. Todo lo anterior +
2. Build Docker images
3. Push to registry
4. Deploy to ambiente correspondiente
5. Run smoke tests
6. Notify Slack

**On Tag (vX.Y.Z):**
1. Todo lo anterior +
2. Create GitHub Release
3. Generate changelog
4. Deploy to production (approval requerida)

### Docker

**Dockerfile Backend (Python/FastAPI):**
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**docker-compose.yml (Local development):**
```yaml
services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
    depends_on: [db, redis]
  
  frontend:
    build: ./frontend
    ports: ["3000:3000"]
  
  db:
    image: postgres:14
    environment:
      POSTGRES_DB: viennify
      POSTGRES_PASSWORD: dev123
  
  redis:
    image: redis:7-alpine
```

### Secrets Management
- **Local/Dev**: `.env` files (gitignored)
- **Staging/Prod**: 
  - AWS Secrets Manager
  - GitHub Secrets (para CI/CD)
  - Vault (Fase 3)

### Backups
- **Database**: 
  - Diario automático (retention 30 días)
  - Semanal (retention 3 meses)
  - Mensual (retention 1 año)
- **Files (S3)**: Versionado activado
- **Disaster Recovery**: RTO <4h, RPO <1h

---

## 📚 DOCUMENTACIÓN

### Para Desarrolladores

**README.md (cada repo):**
- Descripción proyecto
- Setup local (paso a paso)
- Arquitectura overview
- Comandos útiles
- Cómo contribuir

**docs/ (carpeta):**
- `/architecture`: Diagramas sistema
- `/api`: Documentación OpenAPI (Swagger)
- `/database`: Schema ER, migraciones
- `/deployment`: Guías deploy
- `/onboarding`: Guía nuevos devs

**Código:**
- Docstrings (Python: Google style, JS: JSDoc)
- Comments para lógica compleja (no obviedades)
- Type hints (Python) / TypeScript

### Para Usuarios

**Help Center (Intercom/Zendesk):**
- FAQs
- Tutoriales paso a paso (con screenshots)
- Videos explicativos
- Troubleshooting común

**In-App:**
- Tooltips
- Onboarding tours (primera vez)
- Contextual help

---

## 🤝 PRÁCTICAS DESARROLLO

### Git Workflow

**Branching Strategy: Git Flow simplificado**

```
main (production)
  ↑
staging (pre-production)
  ↑
dev (integration)
  ↑
feature/XXX (features individuales)
```

**Commits:**
- Mensajes descriptivos: `feat: add property search filters`
- Conventional Commits: `feat|fix|docs|style|refactor|test|chore`
- Small, atomic commits

**Pull Requests:**
- Template con checklist
- Code review obligatorio (≥1 aprobación)
- Tests passing
- No merge conflicts

### Code Review Checklist
- [ ] Funcionalidad cumple requisitos
- [ ] Tests incluidos (unit + integration si aplica)
- [ ] Código legible, bien estructurado
- [ ] Sin secretos/credenciales
- [ ] Performance aceptable
- [ ] Documentación actualizada
- [ ] Accesibilidad considerada (si UI)
- [ ] Seguridad verificada

### Pair Programming
- Sesiones regulares (2-3/semana)
- Especialmente para:
  - Features complejas
  - Onboarding nuevos devs
  - Debugging difícil

---

## 🎓 RECURSOS DE APRENDIZAJE

### Para Equipo Técnico

**PropTech/Real Estate:**
- Libro: "PropTech 101" - Ashworth & Baaki
- Podcast: PropTech Espresso

**BIM:**
- Tutorial: IFC.js documentation
- Curso: Autodesk Forge tutorials

**IoT/Smart Buildings:**
- Libro: "Building Internet of Things with the Arduino"
- Comunidad: Home Assistant forums

**ML:**
- Curso: fast.ai Practical Deep Learning
- Kaggle: House Prices competitions

**Steel Frame:**
- Normativa: CTE DB SE-A (España)
- Asociación: AENOR steel construction

---

## 🔄 ACTUALIZACIÓN DE ESTE DOCUMENTO

**Frecuencia:** Trimestral o cuando decisión arquitectónica mayor

**Responsable:** CTO + Lead Developers

**Proceso:**
1. Propuesta cambio (issue GitHub)
2. Discusión equipo
3. Aprobación CTO
4. Update documento
5. Comunicar cambios (Slack #engineering)

**Versionado:**
- v1.0 (Nov 2025): Creación inicial
- v1.1 (Feb 2026): ...

---

## 💬 COMUNICACIÓN EQUIPO TÉCNICO

### Canales Slack

- `#engineering`: General técnico
- `#frontend`: Específico frontend
- `#backend`: Específico backend
- `#data-ml`: Data science y ML
- `#devops`: Infraestructura y deploy
- `#bugs`: Reporte bugs urgentes
- `#releases`: Anuncios releases

### Reuniones

**Daily Standup (15min, async en Slack):**
- ¿Qué hice ayer?
- ¿Qué haré hoy?
- ¿Bloqueadores?

**Sprint Planning (cada 2 semanas, 1h):**
- Review sprint anterior
- Planning próximo sprint
- Estimación tasks

**Retrospective (cada 2 semanas, 30min):**
- ¿Qué fue bien?
- ¿Qué mejorar?
- Action items

**Tech Sync (semanal, 30min):**
- Decisiones arquitectónicas
- Discusión técnica profunda
- Knowledge sharing

---

## 🎯 KPIS TÉCNICOS (OKRs)

### Q1 2026
- **Objetivo:** Lanzar MVP marketplace
  - KR1: 500 propiedades listadas
  - KR2: 99% uptime
  - KR3: <3seg page load

### Q2 2026
- **Objetivo:** Monetización domótica
  - KR1: 50 usuarios pagos
  - KR2: <5% churn mensual
  - KR3: 10 dispositivos/usuario promedio

### Q3-Q4 2026
- **Objetivo:** Consolidar PropTech
  - KR1: 5,000 usuarios registrados
  - KR2: 100 valoraciones ML/mes
  - KR3: 300K€ revenue

---

**Este documento es tu "cerebro externo" compartido. Manténlo actualizado y úsalo para acelerar desarrollo con IA.**

**Versión:** 1.0  
**Última actualización:** Noviembre 2025  
**Responsable:** CTO Viennify Smart Cities

