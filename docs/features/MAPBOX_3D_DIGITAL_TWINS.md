# 🏗️ Mapbox para Gemelos Digitales 3D - Guía Vectuel

## ¿Qué es un Gemelo Digital?

Un **gemelo digital** (digital twin) es una réplica virtual en 3D de un entorno físico real, como una ciudad, un edificio o un distrito. Permite visualizar, analizar y simular escenarios en tiempo real.

## Cómo Vectuel Usa Mapbox para Gemelos Digitales

Según el [showcase de Vectuel](https://www.mapbox.com/showcase/vectuel), esta empresa francesa utiliza Mapbox GL JS para crear gemelos digitales 3D de alta calidad. Aquí te explico cómo lo hacen:

### 1. **Mapbox GL JS como Base**

**¿Por qué Mapbox GL JS?**
- ✅ Renderiza grandes cantidades de datos 3D eficientemente
- ✅ 60 FPS en desktop y móvil
- ✅ Flexibilidad para integrar librerías 3D personalizadas
- ✅ Escalabilidad y confiabilidad

**Cita de Vectuel:**
> "Mapbox proporcionó la flexibilidad para construir paisajes 3D con nuestra propia librería personalizada, pudiendo personalizar el mapa y hacerlo muy pulido y fácil de usar."

### 2. **Características Clave para Gemelos Digitales**

#### A. **Terreno 3D (3D Terrain)**
```javascript
// Agregar fuente de terreno
map.addSource('mapbox-dem', {
  type: 'raster-dem',
  url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
  tileSize: 512,
  maxzoom: 14
})

// Configurar terreno 3D
map.setTerrain({ 
  source: 'mapbox-dem', 
  exaggeration: 1.5 // Exageración para mejor visualización
})
```

#### B. **Vista 3D con Pitch y Bearing**
```javascript
const map = new mapboxgl.Map({
  container: 'map',
  style: 'mapbox://styles/mapbox/satellite-streets-v12',
  center: [lng, lat],
  zoom: 15,
  pitch: 60,    // Inclinación (0 = plano, 60 = vista aérea)
  bearing: -17.6, // Rotación
  antialias: true // Suavizado para mejor calidad
})
```

#### C. **Modelos 3D Personalizados**

Vectuel integra su propia librería 3D con Mapbox usando **Three.js** o **deck.gl**:

```javascript
// Ejemplo de integración con Three.js
import * as THREE from 'three'

// Crear escena 3D
const scene = new THREE.Scene()

// Agregar modelos 3D de edificios
const loader = new THREE.GLTFLoader()
loader.load('building.gltf', (gltf) => {
  scene.add(gltf.scene)
})

// Sincronizar con Mapbox
map.on('render', () => {
  // Actualizar posición de modelos 3D según el mapa
})
```

### 3. **Casos de Uso de Vectuel**

#### **Grand Paris Express**
- **70 estaciones de metro** modeladas en 3D
- **2 millones de edificios** en el área metropolitana de París
- **150,000 usuarios/mes**
- **70% acceso móvil** - funciona perfectamente

#### **París 2024 (Juegos Olímpicos)**
- Mapa de impacto de transporte
- **11 millones de usuarios** durante los juegos
- Escalabilidad perfecta bajo carga pesada

### 4. **Configuración para Viennify**

Para lograr calidad similar a Vectuel en tu proyecto:

#### **Paso 1: Estilo de Mapa Mejorado**

```javascript
// Usar estilo con mejor calidad 3D
style: 'mapbox://styles/mapbox/satellite-streets-v12'
// O estilo personalizado con Mapbox Studio
style: 'mapbox://styles/tu-usuario/tu-estilo-id'
```

#### **Paso 2: Habilitar Terreno 3D**

Ya está implementado en `PropertyMap.tsx` mejorado.

#### **Paso 3: Agregar Modelos 3D de Propiedades**

```javascript
// Para cada propiedad, agregar modelo 3D
map.addLayer({
  id: '3d-buildings',
  source: 'composite',
  'source-layer': 'building',
  filter: ['==', 'extrude', 'true'],
  type: 'fill-extrusion',
  paint: {
    'fill-extrusion-color': '#00ffb3',
    'fill-extrusion-height': [
      'interpolate',
      ['linear'],
      ['zoom'],
      15, 0,
      15.05, ['get', 'height']
    ],
    'fill-extrusion-base': [
      'interpolate',
      ['linear'],
      ['zoom'],
      15, 0,
      15.05, ['get', 'min_height']
    ],
    'fill-extrusion-opacity': 0.6
  }
})
```

#### **Paso 4: Integrar con Librerías 3D**

Para modelos 3D personalizados de propiedades:

```bash
npm install @deck.gl/core @deck.gl/layers @deck.gl/mapbox
```

```javascript
import { MapboxLayer } from '@deck.gl/mapbox'
import { ScatterplotLayer } from '@deck.gl/layers'

const layer = new MapboxLayer({
  id: 'properties-3d',
  type: ScatterplotLayer,
  data: properties,
  getPosition: d => [d.location.lng, d.location.lat],
  getRadius: 100,
  getFillColor: [0, 255, 179], // Color Viennify
  radiusMinPixels: 5,
  radiusMaxPixels: 50
})

map.addLayer(layer)
```

### 5. **Optimización de Rendimiento**

Vectuel logra 60 FPS incluso con millones de edificios:

#### **A. Clustering**
```javascript
import Supercluster from 'supercluster'

const cluster = new Supercluster({
  radius: 50,
  maxZoom: 14
})

cluster.load(properties.map(p => ({
  type: 'Feature',
  geometry: {
    type: 'Point',
    coordinates: [p.location.lng, p.location.lat]
  },
  properties: { ...p }
})))
```

#### **B. Lazy Loading**
```javascript
// Cargar modelos 3D solo cuando están visibles
map.on('moveend', () => {
  const bounds = map.getBounds()
  const visibleProperties = properties.filter(p => 
    bounds.contains([p.location.lng, p.location.lat])
  )
  load3DModels(visibleProperties)
})
```

#### **C. Niveles de Detalle (LOD)**
```javascript
// Mostrar diferentes niveles de detalle según el zoom
map.on('zoom', () => {
  const zoom = map.getZoom()
  if (zoom < 12) {
    // Vista simple
  } else if (zoom < 15) {
    // Vista media
  } else {
    // Vista detallada con modelos 3D completos
  }
})
```

### 6. **Recursos Adicionales**

- **Mapbox Studio:** Crear estilos personalizados
- **deck.gl:** Librería para visualizaciones 3D avanzadas
- **Three.js:** Para modelos 3D complejos
- **Mapbox Tiling Service:** Para datos personalizados

### 7. **Próximos Pasos para Viennify**

1. ✅ Configurar Mapbox GL JS (hecho)
2. ✅ Habilitar terreno 3D (hecho)
3. ⏳ Crear modelos 3D de propiedades
4. ⏳ Integrar con deck.gl para visualizaciones avanzadas
5. ⏳ Implementar clustering para muchas propiedades
6. ⏳ Agregar estilos personalizados en Mapbox Studio

---

## Referencias

- [Vectuel Showcase](https://www.mapbox.com/showcase/vectuel)
- [Mapbox GL JS Docs](https://docs.mapbox.com/mapbox-gl-js/)
- [Mapbox 3D Terrain](https://docs.mapbox.com/mapbox-gl-js/example/add-terrain/)
- [deck.gl Integration](https://deck.gl/docs/get-started/using-with-mapbox)

---

**Última actualización:** Noviembre 2025

