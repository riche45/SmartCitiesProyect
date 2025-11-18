# 🏠 PROMPT PARA BOLT.NEW - CLON ZILLOW PARA VIENNIFY.COM

## CONTEXTO DEL PROYECTO

Viennify.com es una plataforma PropTech que democratiza el acceso a vivienda asequible mediante tecnología. El proyecto incluye un marketplace de propiedades similar a Zillow, pero adaptado al mercado español con características innovadoras como suscripción por m² y valoración mediante Machine Learning.

---

## PROMPT COMPLETO PARA BOLT.NEW

```
Crea un clon completo del marketplace de Zillow (zillow.com) adaptado para Viennify.com, una plataforma PropTech española de vivienda asequible.

**IMPORTANTE - REFERENCIAS VISUALES:**
Se proporcionarán imágenes de referencia del logo Viennify y tipografía oficial. Estas imágenes deben ser consultadas para:
- Implementar el logo correctamente (logo con fondo verde-cian #00ffb3 y logo en texto "VIENNIFY" en negro)
- Usar la tipografía exacta de la marca para headings y elementos de branding
- Mantener la identidad visual consistente con las referencias proporcionadas 

### ESPECIFICACIONES TÉCNICAS OBLIGATORIAS:

**Frontend:**
- React.js 18+ con TypeScript estricto
- Diseño MOBILE-FIRST (prioridad móvil, luego desktop)
- Next.js 14+ (App Router) para SSR y SEO
- Tailwind CSS para estilos (utility-first)
- Framer Motion para animaciones fluidas
- Shadcn/ui o componentes similares para UI consistente
- Responsive design: móvil (320px+), tablet (768px+), desktop (1024px+)

**Backend:**
- Node.js con Express o FastAPI (Python) - tu elección
- PostgreSQL 14+ con extensión PostGIS para datos geoespaciales
- Redis para cache y sesiones
- JWT para autenticación
- API RESTful bien documentada (OpenAPI/Swagger)

**Mapas:**
- Mapbox GL JS para mapas interactivos (alternativa: Leaflet + OpenStreetMap)
- Geocodificación de direcciones
- Búsqueda por radio/distancia
- Clusters de propiedades en zoom out

**Almacenamiento:**
- AWS S3 o Cloudinary para imágenes de propiedades
- Optimización automática de imágenes (WebP, lazy loading)
- Soporte para hasta 20 fotos por propiedad

**Performance:**
- Carga inicial <3 segundos
- Lazy loading de imágenes y componentes
- Code splitting automático
- CDN para assets estáticos

**Accesibilidad:**
- WCAG 2.1 AA compliance
- Navegación por teclado
- Screen reader friendly
- Contraste adecuado de colores

### FUNCIONALIDADES CORE (inspiradas en Zillow):

**1. BÚSQUEDA Y FILTROS AVANZADOS:**
- Búsqueda por ubicación (ciudad, barrio, dirección)
- Filtros por:
  - Rango de precio (alquiler/venta)
  - Superficie (m² mínimos/máximos)
  - Número de habitaciones y baños
  - Tipo de propiedad (apartamento, casa, oficina reconvertida)
  - Certificación energética (A+ a G)
  - Disponibilidad inmediata
  - Acceso a planes sociales (Mi Primera Vivienda, Plan Vive)
- Búsqueda por mapa (arrastrar y explorar)
- Guardar búsquedas favoritas
- Alertas de nuevas propiedades que coincidan

**2. LISTADO DE PROPIEDADES:**
- Vista de lista (scroll infinito o paginación)
- Vista de mapa (propiedades como marcadores)
- Vista de cuadrícula (grid responsive)
- Cards de propiedad con:
  - Imagen principal (lazy loading)
  - Precio destacado
  - Ubicación (barrio, ciudad)
  - Superficie, habitaciones, baños
  - Certificación energética (badge visual)
  - Botón "Ver detalles" y "Guardar favorito"
- Ordenamiento: precio, superficie, más recientes, más visitadas

**3. PÁGINA DE DETALLE DE PROPIEDAD:**
- Hero section con galería de imágenes (hasta 20 fotos)
  - Navegación por flechas o thumbnails
  - Zoom en imágenes
  - Vista 360° si está disponible
- Información principal:
  - Precio destacado (alquiler mensual o precio venta)
  - Dirección completa
  - Características: superficie, habitaciones, baños, año construcción
  - Certificación energética (visual con escala A+ a G)
- Descripción detallada (markdown support)
- Características adicionales (checklist):
  - Ascensor, parking, trastero, terraza, balcón
  - Domótica incluida
  - Accesibilidad (ascensor, rampas)
- Mapa interactivo con ubicación exacta
- Información del barrio:
  - Distancia a metro más cercano
  - Colegios cercanos
  - Comercios y servicios
  - Transporte público
- Calculadora de elegibilidad para ayudas públicas (Plan Vive, etc.)
- Botones de acción:
  - "Solicitar visita"
  - "Contactar propietario"
  - "Guardar en favoritos"
  - "Compartir" (redes sociales, WhatsApp)

**4. MAPA INTERACTIVO:**
- Mapa principal con todas las propiedades visibles
- Marcadores agrupados (clusters) en zoom out
- Filtros aplicables directamente en el mapa
- Click en marcador → preview card con info básica
- Búsqueda por arrastrar mapa (nuevas propiedades cargan automáticamente)
- Capas adicionales:
  - Zonas de transporte público
  - Colegios y servicios
  - Zonas de ayudas públicas

**5. PERFIL DE USUARIO:**
- Para BUSCADORES:
  - Favoritos guardados
  - Búsquedas guardadas
  - Solicitudes de contacto enviadas
  - Historial de visitas
- Para PROPIETARIOS:
  - Dashboard de propiedades publicadas
  - Estadísticas de visitas e interés
  - Gestión de solicitudes recibidas
  - Subir nuevas propiedades
  - Editar propiedades existentes

**6. PUBLICAR PROPIEDAD (para propietarios):**
- Formulario multi-paso:
  - Paso 1: Tipo de propiedad, ubicación (con autocompletado)
  - Paso 2: Características (superficie, habitaciones, baños, etc.)
  - Paso 3: Precio y disponibilidad
  - Paso 4: Subir fotos (drag & drop, hasta 20)
  - Paso 5: Descripción y características adicionales
  - Paso 6: Revisión y publicación
- Validación en tiempo real
- Guardado automático de borradores
- Geolocalización automática por dirección

**7. VALORACIÓN ML (Zestimate-like):**
- Estimación de precio basada en ML
- Mostrar en página de detalle:
  - Valoración estimada (rango con intervalo de confianza)
  - Comparables en la zona
  - Histórico de precios en la zona
  - Tendencias del mercado
- Botón "Obtener valoración completa" → formulario dedicado

**8. SISTEMA DE SUSCRIPCIÓN POR M² (INNOVACIÓN VIENNIFY):**
- Calculadora de precio por m²:
  - Input: metros cuadrados deseados
  - Output: precio mensual calculado (m² × tarifa/m²)
  - Mostrar servicios incluidos (internet, seguro, domótica)
- Filtro especial: "Solo propiedades con suscripción"
- Badge visual en propiedades con modelo suscripción
- Explicación del modelo en tooltip/modal

**9. AUTENTICACIÓN Y PERFILES:**
- Registro/Login con email y contraseña
- Verificación de email
- Recuperación de contraseña
- OAuth opcional (Google, Facebook)
- Perfiles diferenciados: Buscador, Propietario, Promotor, Admin

**10. NOTIFICACIONES Y ALERTAS:**
- Alertas por email cuando:
  - Nueva propiedad coincide con búsqueda guardada
  - Propiedad favorita cambia de precio
  - Nueva solicitud de contacto (propietarios)
- Notificaciones in-app (bell icon)
- Preferencias de notificaciones configurables

### DISEÑO UI/UX:

**LOGO Y BRANDING:**
- **Logo Viennify:** El logo oficial de Viennify será proporcionado como imagen de referencia en bolt.new. Debe incluirse en:
  - Header/navbar (versión horizontal con texto "VIENNIFY")
  - Favicon (versión simplificada del logo)
  - Footer
  - Páginas de autenticación (login/registro)
- **Fondo del logo:** Color primario #00ffb3 (verde-cian)
- **Logo:** Versión en negro sobre fondo #00ffb3, o versión en blanco sobre fondos oscuros
- **Uso del logo:** Mantener proporciones y espaciado adecuado, nunca distorsionar

**Paleta de Colores Viennify:**
- **Primary: #00ffb3** (Verde-cian vibrante)
  - Uso: Botones principales, CTAs, fondo del logo, elementos de identidad de marca
  - Aplicar en: Botones "Buscar", "Publicar propiedad", "Contactar", badges destacados
- **Secondary: #7f00b2** (Púrpura lujo)
  - Uso: Elementos premium, badges de lujo, propiedades destacadas, acentos de elegancia
  - Aplicar en: Badges "Premium", propiedades de alta gama, elementos de suscripción premium
- **Accent Yellow: #ffff00** (Amarillo vibrante)
  - Uso: Alertas, warnings, elementos de atención, destacados temporales
  - Aplicar en: Badges "Nuevo", "Oferta", notificaciones importantes, elementos de urgencia
- **Accent Blue: #2196f3** (Azul información)
  - Uso: Links, información secundaria, elementos informativos, tarjetas
  - Aplicar en: Links de navegación, cards de información, badges informativos, elementos de ayuda
- **Success: #00C896** (Verde éxito) - mantener para mensajes de éxito
- **Error: #FF4757** (Rojo error) - mantener para errores y alertas críticas
- **Neutral:** Escala de grises (50-900) para textos, fondos y elementos neutros

**Distribución de Colores en Componentes:**
- **Cards de propiedades:** Fondo blanco/gris claro, bordes sutiles, precio destacado en #00ffb3
- **Botones primarios:** Fondo #00ffb3, texto negro o blanco según contraste
- **Botones secundarios:** Outline con #7f00b2, texto #7f00b2
- **Badges de certificación energética:** Escala de colores (A+ en #00ffb3, G en gris)
- **Badges "Premium" o "Lujo":** Fondo #7f00b2, texto blanco
- **Badges "Nuevo" o "Oferta":** Fondo #ffff00, texto negro
- **Links y navegación:** Color #2196f3, hover más oscuro
- **Tarjetas informativas:** Borde o acento en #2196f3
- **Alertas importantes:** Fondo #ffff00 con texto negro

**Tipografía:**
- **Tipografía de marca:** La tipografía oficial de Viennify será proporcionada como referencia en bolt.new (ver imagen del logo con tipografía). Debe utilizarse para:
  - Logo y marca (texto "VIENNIFY")
  - Headings principales (H1, H2)
  - Elementos de branding destacados
- **Tipografía secundaria:** "Inter" (Google Fonts) para:
  - Body text, descripciones, contenido general
  - Navegación y elementos de UI
- **Tipografía mono:** "JetBrains Mono" para código y datos técnicos

**Componentes:**
- Botones: 
  - Primario: Fondo #00ffb3, texto negro, hover más oscuro
  - Secundario: Outline #7f00b2, texto #7f00b2
  - Outline: Borde #2196f3, texto #2196f3
  - Text: Color #2196f3, sin fondo
- Inputs: Bordes sutiles, focus con borde #00ffb3
- Cards de propiedades: 
  - Fondo blanco, sombra sutil
  - Precio destacado en #00ffb3 (bold)
  - Badges según tipo (premium: #7f00b2, nuevo: #ffff00)
- Modals: Fondo blanco, header con acento #00ffb3
- Navigation: Navbar con fondo blanco o transparente, logo destacado, links en #2196f3

**Principios de Diseño:**
- Claridad sobre densidad (espacios blancos generosos)
- Jerarquía visual clara usando la paleta de colores estratégicamente
- El color primario #00ffb3 debe transmitir innovación, modernidad y sostenibilidad
- El color secundario #7f00b2 debe usarse con moderación para transmitir lujo y exclusividad
- Animaciones sutiles (60fps) con transiciones suaves
- Feedback visual inmediato (hover, click, loading states) usando los colores de la paleta
- Contraste adecuado para accesibilidad (WCAG 2.1 AA)

### ESTRUCTURA DE DATOS (Ejemplo):

**Properties:**
- id, owner_id, title, description
- property_type, listing_type (rent/sale/rent_to_own)
- price_monthly, price_sale
- surface_m2, bedrooms, bathrooms
- energy_certificate
- location (PostGIS Point)
- address_full
- features (JSONB)
- status (draft/published/rented/sold)
- created_at, updated_at

**Photos:**
- id, property_id, url, order, caption

**Users:**
- id, email, password_hash
- user_type (seeker/owner/developer/admin)
- profile_data (JSONB)

**Favorites:**
- user_id, property_id, created_at

**Inquiries:**
- id, property_id, user_id, message, status

### INTEGRACIONES NECESARIAS:

- API Geocoding (Google Maps o Mapbox)
- Sistema de emails (SendGrid o Amazon SES)
- Analytics (Google Analytics 4)
- Error tracking (Sentry - opcional inicialmente)

### REQUERIMIENTOS ESPECÍFICOS:

1. **Mobile-First:** Diseñar primero para móvil (320px), luego expandir a tablet y desktop
2. **TypeScript estricto:** No usar `any`, tipos bien definidos
3. **SEO optimizado:** Meta tags, Open Graph, structured data (Schema.org para propiedades)
4. **Internacionalización:** Preparado para ES (español) y EN (inglés) - i18n
5. **Performance:** Lighthouse score >90 en todas las métricas
6. **Seguridad:** HTTPS, sanitización de inputs, protección CSRF
7. **RGPD compliance:** Consentimiento cookies, política de privacidad

### FEATURES ADICIONALES (Nice to have):

- Tours virtuales 360° (integración Matterport o similar)
- Comparador de propiedades (seleccionar 2-3 y comparar lado a lado)
- Calculadora de hipoteca (si es venta)
- Historial de precios de la propiedad
- Reviews/ratings de propiedades (futuro)
- Chat en tiempo real con propietarios (futuro)

### ENTREGABLES ESPERADOS:

1. Código fuente completo y bien estructurado
2. README con instrucciones de setup local
3. Variables de entorno documentadas (.env.example)
4. Base de datos: schema SQL o migraciones
5. Documentación API (Swagger/OpenAPI)
6. Tests básicos (unit tests para funciones críticas)

### NOTAS IMPORTANTES:

- Este es un MVP (Minimum Viable Product), enfócate en las funcionalidades core primero
- El diseño debe ser moderno y profesional, similar a Zillow pero con identidad propia Viennify
- Prioriza la experiencia móvil (la mayoría de usuarios buscarán desde el móvil)
- El código debe ser mantenible y escalable
- Usa convenciones de código consistentes (ESLint, Prettier)

¡Empieza a construir el marketplace ahora!
```

---

## CARACTERÍSTICAS ADICIONALES PARA PERSONALIZACIÓN POSTERIOR

Una vez que tengas el clon base funcionando, podrás agregar estas características específicas de Viennify:

### 1. **Sistema de Suscripción por m²**
- Calculadora interactiva de precio por m²
- Filtro especial para propiedades con modelo de suscripción
- Dashboard de gestión de suscripciones

### 2. **Valoración ML Avanzada**
- Integración con modelo ML propio
- Visualización de comparables
- Reportes PDF de valoración

### 3. **Integración Domótica**
- Badge "Smart Home" en propiedades
- Información de dispositivos incluidos
- Demo de control domótica (futuro)

### 4. **Visor BIM**
- Carga de archivos IFC
- Visualización 3D de propiedades
- Análisis de reconversión (para oficinas)

### 5. **Programas Sociales**
- Calculadora de elegibilidad para ayudas públicas
- Filtro por programas disponibles (Plan Vive, Mi Primera Vivienda)
- Información sobre requisitos y trámites

---

## PRÓXIMOS PASOS DESPUÉS DE BOLT.NEW

1. **Revisar y ajustar** el código generado
2. **Personalizar** con branding Viennify (colores, logo, textos)
3. **Integrar** con backend propio (si es diferente)
4. **Agregar** features específicas de Viennify (suscripción por m², ML, etc.)
5. **Testing** exhaustivo en dispositivos reales
6. **Deploy** a producción (Vercel para frontend, AWS/DigitalOcean para backend)

---

**Versión:** 1.0  
**Fecha:** Noviembre 2025  
**Para uso en:** bolt.new

