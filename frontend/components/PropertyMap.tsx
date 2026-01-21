'use client'

import { useEffect, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import type mapboxgl from 'mapbox-gl'

interface PropertyMapProps {
  properties: Array<{
    id: string
    title: string
    location: { lat: number; lng: number }
    price_monthly?: number
    price_sale?: number
    listing_type: 'sale' | 'rent' | 'rent_to_own' | 'subscription'
  }>
  center?: { lat: number; lng: number }
  zoom?: number
  onPropertyClick?: (propertyId: string) => void
}

export default function PropertyMap({ 
  properties, 
  center = { lat: 40.4168, lng: -3.7038 }, // Madrid por defecto
  zoom = 12,
  onPropertyClick 
}: PropertyMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<mapboxgl.Map | null>(null)
  const markersRef = useRef<mapboxgl.Marker[]>([])
  const [mapLoaded, setMapLoaded] = useState(false)
  const [mapError, setMapError] = useState<string | null>(null)

  useEffect(() => {
    // Agregar CSS personalizado para popups responsive (solo una vez)
    if (typeof window !== 'undefined') {
      const customStyleId = 'mapbox-responsive-styles'
      if (!document.getElementById(customStyleId)) {
        const style = document.createElement('style')
        style.id = customStyleId
        style.innerHTML = `
          /* Contenedor del mapa responsive */
          .mapboxgl-map {
            max-width: 100% !important;
            overflow: hidden !important;
          }
          
          .mapboxgl-canvas-container {
            max-width: 100% !important;
          }
          
          .mapboxgl-canvas {
            max-width: 100% !important;
          }
          
          /* Popups responsive en móvil */
          .mapboxgl-popup {
            max-width: min(85vw, 280px) !important;
          }
          
          .mapboxgl-popup-content {
            padding: 0 !important;
            max-width: 100% !important;
            box-shadow: 0 6px 16px rgba(0,0,0,0.2);
            border-radius: 12px;
            overflow: hidden !important;
          }
          
          .mapboxgl-popup-tip {
            border-top-color: white !important;
          }
          
          /* Asegurar que el contenido no se desborde */
          .mapboxgl-popup-content * {
            max-width: 100% !important;
            box-sizing: border-box !important;
            overflow-wrap: break-word !important;
          }
          
          /* Ajustar el botón de cerrar */
          .mapboxgl-popup-close-button {
            padding: 8px;
            font-size: 20px;
            line-height: 1;
            color: #666;
            z-index: 10;
          }
          
          .mapboxgl-popup-close-button:hover {
            background-color: rgba(0,0,0,0.05);
            color: #333;
          }
          
          /* Controles del mapa */
          .mapboxgl-ctrl-group {
            box-shadow: 0 2px 8px rgba(0,0,0,0.15) !important;
          }
        `
        document.head.appendChild(style)
      }
    }
  }, [])

  useEffect(() => {
    // Verificar si Mapbox está configurado
    const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
    
    if (!mapboxToken || mapboxToken === 'tu_token_aqui') {
      setMapError('Mapbox no está configurado. Agrega NEXT_PUBLIC_MAPBOX_TOKEN en .env.local')
      return
    }

    if (!mapContainer.current) return

    // Limpiar marcadores anteriores primero
    markersRef.current.forEach(marker => {
      try {
        marker.remove()
      } catch (e) {
        // Ignorar errores de marcadores ya removidos
      }
    })
    markersRef.current = []

    // Limpiar mapa anterior si existe
    if (mapInstance.current) {
      try {
        mapInstance.current.remove()
      } catch (e) {
        // Ignorar errores de mapa ya removido
      }
      mapInstance.current = null
    }

    // Asegurar que el contenedor esté completamente vacío (requisito crítico de Mapbox)
    const container = mapContainer.current
    if (container) {
      // Eliminar todos los nodos hijos
      while (container.firstChild) {
        container.removeChild(container.firstChild)
      }
      // Limpiar atributos y clases que Mapbox pueda haber agregado
      container.className = 'w-full h-full'
      container.style.cssText = 'max-width: 100%; touch-action: pan-x pan-y;'
    }

    // Cargar Mapbox dinámicamente (solo en cliente)
    const loadMapbox = async () => {
      // Esperar un frame para asegurar que el DOM esté completamente limpio
      await new Promise(resolve => requestAnimationFrame(resolve))
      
      try {
        if (!mapContainer.current) return

        // Verificación final: el contenedor DEBE estar vacío
        if (mapContainer.current.children.length > 0) {
          console.warn('⚠️ Limpiando contenedor de mapa antes de inicializar Mapbox')
          mapContainer.current.innerHTML = ''
        }

        const mapboxglModule = await import('mapbox-gl')
        const mapboxgl = mapboxglModule.default

        // Configurar token
        mapboxgl.accessToken = mapboxToken

        // Inicializar mapa con configuración mejorada para 3D
        const map = new mapboxgl.Map({
          container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v12', // Puedes cambiar a 'satellite-streets-v12' para mejor calidad
        center: [center.lng, center.lat],
        zoom: zoom,
        pitch: 45, // Inclinación para vista 3D
        bearing: 0, // Rotación
        antialias: true, // Suavizado para mejor calidad visual
      })

      mapInstance.current = map

      // Esperar a que el mapa cargue completamente
      map.on('load', () => {
        // Habilitar terreno 3D (requiere estilo compatible)
        try {
          map.addSource('mapbox-dem', {
            type: 'raster-dem',
            url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
            tileSize: 512,
            maxzoom: 14
          })
          
          // Configurar terreno 3D
          map.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 })
        } catch (terrainError) {
          console.log('Terreno 3D no disponible con este estilo, continuando sin él')
        }

        // Agregar controles de navegación mejorados
        map.addControl(new mapboxgl.NavigationControl({
          showCompass: true,
          showZoom: true,
          visualizePitch: true
        }), 'top-right')

        // Agregar control de escala
        map.addControl(new mapboxgl.ScaleControl(), 'bottom-left')

        // Agregar marcadores para cada propiedad
        properties.forEach((property) => {
          // Determinar color del marcador según tipo
          const getMarkerColor = (listingType: string) => {
            switch (listingType) {
              case 'sale':
                return '#00ffb3' // Verde-cian (primary)
              case 'subscription':
                return '#7f00b2' // Púrpura (secondary)
              case 'rent_to_own':
                return '#ffff00' // Amarillo (accent-yellow)
              case 'rent':
              default:
                return '#2196f3' // Azul (accent-blue)
            }
          }

          // Formatear precio según tipo
          const formatPrice = () => {
            if (property.listing_type === 'sale') {
              return `€${property.price_sale?.toLocaleString('es-ES') || 'N/A'}`
            } else if (property.listing_type === 'subscription') {
              const price = property.price_monthly ?? property.price_sale
              return `€${price?.toLocaleString('es-ES') || 'N/A'}/m²`
            } else {
              return `€${property.price_monthly?.toLocaleString('es-ES') || 'N/A'}/mes`
            }
          }
          
          const getBadge = () => {
            if (property.listing_type === 'subscription') {
              return '<span style="display: inline-block; padding: 2px 8px; background: #7f00b2; color: white; border-radius: 12px; font-size: 11px; font-weight: 600; margin-left: 4px;">Suscripción m²</span>'
            }
            return ''
          }

          // Si solo hay una propiedad, usar marcador más grande
          const isSingleProperty = properties.length === 1
          
          const el = document.createElement('div')
          el.className = 'property-marker'
          el.style.width = isSingleProperty ? '48px' : '32px'
          el.style.height = isSingleProperty ? '48px' : '32px'
          el.style.borderRadius = '50%'
          el.style.backgroundColor = getMarkerColor(property.listing_type)
          el.style.border = '4px solid white'
          el.style.cursor = 'pointer'
          el.style.boxShadow = '0 4px 8px rgba(0,0,0,0.4)'
          el.style.transition = 'box-shadow 0.3s, opacity 0.3s'
          el.style.animation = isSingleProperty ? 'pulse 2s infinite' : 'none'

          // Agregar animación de pulso para propiedad única
          if (isSingleProperty && !document.getElementById('marker-pulse-animation')) {
            const style = document.createElement('style')
            style.id = 'marker-pulse-animation'
            style.innerHTML = `
              @keyframes pulse {
                0%, 100% { box-shadow: 0 4px 8px rgba(0,0,0,0.4); }
                50% { box-shadow: 0 0 20px 10px ${getMarkerColor(property.listing_type)}80; }
              }
            `
            document.head.appendChild(style)
          }

          // Hover efecto sin transform (para evitar problemas con Mapbox positioning)
          el.addEventListener('mouseenter', () => {
            el.style.boxShadow = `0 0 25px 12px ${getMarkerColor(property.listing_type)}AA`
            el.style.opacity = '0.9'
          })
          el.addEventListener('mouseleave', () => {
            el.style.boxShadow = '0 4px 8px rgba(0,0,0,0.4)'
            el.style.opacity = '1'
          })

          el.addEventListener('click', () => {
            onPropertyClick?.(property.id)
          })

          const popup = new mapboxgl.Popup({ 
            offset: isSingleProperty ? 35 : 25, 
            closeButton: !isSingleProperty,
            closeOnClick: false,
            maxWidth: 'none', // Dejar que el CSS global maneje el ancho
            className: 'property-popup'
          })
            .setHTML(`
              <div style="
                padding: 12px 14px;
                max-width: 100%;
                width: max-content;
                min-width: 200px;
              ">
                <h3 style="
                  font-weight: 600;
                  margin: 0 0 8px 0;
                  font-size: 14px;
                  color: #1a1a1a;
                  line-height: 1.4;
                  overflow-wrap: break-word;
                  word-break: break-word;
                ">
                  ${property.title}
                </h3>
                <div style="
                  display: flex;
                  align-items: center;
                  flex-wrap: wrap;
                  gap: 6px;
                  margin-bottom: ${isSingleProperty ? '8px' : '0'};
                ">
                  <span style="
                    color: #00ffb3;
                    font-weight: 700;
                    font-size: 17px;
                    white-space: nowrap;
                  ">
                    ${formatPrice()}
                  </span>
                  ${getBadge()}
                </div>
                ${isSingleProperty ? '<p style="margin: 0; font-size: 11px; color: #666; line-height: 1.3;">📍 Ubicación exacta</p>' : ''}
              </div>
            `)

          const marker = new mapboxgl.Marker(el)
            .setLngLat([property.location.lng, property.location.lat])
            .setPopup(popup)
            .addTo(map)

          // Abrir popup automáticamente si es una sola propiedad
          if (isSingleProperty) {
            setTimeout(() => {
              marker.togglePopup()
            }, 500)
          }

          markersRef.current.push(marker)
        })

        setMapLoaded(true)
        setMapError(null)
      })

        map.on('error', (e) => {
          console.error('Mapbox error:', e)
          setMapError(`Error del mapa: ${e.error?.message || 'Error desconocido'}`)
        })

      } catch (error) {
        console.error('Error loading Mapbox:', error)
        setMapError(`Error al cargar el mapa: ${error instanceof Error ? error.message : 'Error desconocido'}`)
      }
    }

    loadMapbox()

    // Cleanup
    return () => {
      markersRef.current.forEach(marker => marker.remove())
      markersRef.current = []
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
    }
  }, [properties, center, zoom, onPropertyClick])

  if (mapError) {
    return (
      <div className="relative w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
        <div className="text-center p-8">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">Mapa no disponible</p>
          <p className="text-sm text-gray-500">{mapError}</p>
          <p className="text-xs text-gray-400 mt-4">
            Para habilitar el mapa, configura NEXT_PUBLIC_MAPBOX_TOKEN en .env.local
          </p>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="relative w-full h-full rounded-lg overflow-hidden"
      style={{ 
        maxWidth: '100%',
        isolation: 'isolate' // Crear un nuevo contexto de apilamiento
      }}
    >
      {/* Contenedor del mapa - debe estar vacío para Mapbox */}
      <div 
        ref={mapContainer} 
        className="w-full h-full"
        style={{
          maxWidth: '100%',
          touchAction: 'pan-x pan-y' // Mejorar interacción táctil en móvil
        }}
      />
      {!mapLoaded && !mapError && (
        <div className="absolute inset-0 bg-gray-200 flex items-center justify-center z-10">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 text-sm sm:text-base">Cargando mapa...</p>
          </div>
        </div>
      )}
    </div>
  )
}

