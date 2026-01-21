# 🗺️ Configuración de Mapbox para Viennify

## ¿Qué es Mapbox?

Mapbox es una plataforma de mapas que permite crear mapas interactivos personalizados, similar a lo que usa Zillow. Ofrece:
- Mapas interactivos con zoom y pan
- Marcadores personalizados
- Búsqueda de direcciones
- Geocodificación inversa
- Mapas estilo Zillow

## Paso 1: Crear cuenta en Mapbox

1. Ve a https://www.mapbox.com
2. Crea una cuenta gratuita (tiene 50,000 cargas de mapa gratis/mes)
3. Ve a tu cuenta → Tokens
4. Copia tu **Access Token** (público)

## Paso 2: Configurar en el proyecto

### 1. Crear archivo `.env.local`

En la raíz de `frontend/`, crea un archivo `.env.local`:

```env
NEXT_PUBLIC_MAPBOX_TOKEN=tu_token_aqui
```

**⚠️ IMPORTANTE:** 
- El prefijo `NEXT_PUBLIC_` es necesario para que Next.js exponga la variable al cliente
- **NO** subas este archivo a Git (ya está en `.gitignore`)

### 2. Instalar dependencias

```bash
cd frontend
npm install mapbox-gl
npm install --save-dev @types/mapbox-gl
```

### 3. Agregar CSS de Mapbox

En `frontend/app/globals.css`, agrega al final:

```css
@import 'mapbox-gl/dist/mapbox-gl.css';
```

## Paso 3: Usar el componente PropertyMap

El componente `PropertyMap` ya está creado en `frontend/components/PropertyMap.tsx`.

### Ejemplo de uso:

```tsx
import PropertyMap from '@/components/PropertyMap'

// En tu componente
<PropertyMap
  properties={properties}
  center={{ lat: 40.4168, lng: -3.7038 }}
  zoom={12}
  onPropertyClick={(id) => router.push(`/properties/${id}`)}
/>
```

## Estilos de Mapa Disponibles

Mapbox ofrece varios estilos predefinidos:

- `mapbox://styles/mapbox/streets-v12` - Calles (por defecto)
- `mapbox://styles/mapbox/outdoors-v12` - Exterior
- `mapbox://styles/mapbox/light-v11` - Claro
- `mapbox://styles/mapbox/dark-v11` - Oscuro
- `mapbox://styles/mapbox/satellite-v9` - Satelital

Puedes cambiar el estilo en `PropertyMap.tsx` línea 40.

## Características Implementadas

✅ Mapa interactivo con zoom y pan  
✅ Marcadores personalizados por tipo (venta/alquiler)  
✅ Popups con información de propiedad  
✅ Navegación (zoom in/out, rotación)  
✅ Click en marcador para ver detalles  

## Próximas Mejoras

- [ ] Clustering de marcadores cuando hay muchos
- [ ] Filtros en el mapa (precio, tipo, etc.)
- [ ] Dibujar área de búsqueda
- [ ] Búsqueda de direcciones con autocompletado
- [ ] Rutas y direcciones

## Alternativas a Mapbox

Si prefieres otra opción:

1. **Leaflet + OpenStreetMap** (Gratis, open source)
   - Más limitado pero sin costos
   - Requiere más configuración

2. **Google Maps** (Pago después de créditos gratuitos)
   - Más familiar para usuarios
   - API más completa

## Costos

- **Mapbox Free Tier:** 50,000 cargas/mes gratis
- **Después:** $5 por cada 1,000 cargas adicionales
- Para un marketplace pequeño-mediano, el tier gratuito suele ser suficiente

## Troubleshooting

### Error: "Mapbox no está configurado"
- Verifica que `.env.local` existe
- Verifica que el token tiene el prefijo `NEXT_PUBLIC_`
- Reinicia el servidor de desarrollo (`npm run dev`)

### Error: "Invalid token"
- Verifica que el token es correcto en Mapbox
- Asegúrate de que el token es público (no secreto)

### El mapa no carga
- Verifica la conexión a internet
- Revisa la consola del navegador para errores
- Verifica que `mapbox-gl` está instalado

---

**Última actualización:** Noviembre 2025

