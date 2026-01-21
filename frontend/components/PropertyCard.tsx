'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Heart, Bed, Bath, Maximize, MapPin } from 'lucide-react'
import { toggleFavorite, checkFavorite } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'

// Tipo flexible que acepta tanto el modelo antiguo como el nuevo
interface PropertyCardProps {
  property: any // Acepta cualquier formato de propiedad
  onFavoriteToggle?: (propertyId: string | number, isFavorite: boolean) => void
  initialFavorited?: boolean
  mainImage?: string | null // Imagen desde la API
}

const energyColors: Record<string, string> = {
  'A+': 'bg-green-500',
  'A': 'bg-green-400',
  'B': 'bg-lime-400',
  'C': 'bg-yellow-400',
  'D': 'bg-yellow-500',
  'E': 'bg-orange-400',
  'F': 'bg-orange-500',
  'G': 'bg-red-500',
}

export default function PropertyCard({ property, onFavoriteToggle, initialFavorited = false, mainImage }: PropertyCardProps) {
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const [favorite, setFavorite] = useState(initialFavorited)
  const [imageError, setImageError] = useState(false)
  const [isToggling, setIsToggling] = useState(false)

  // Verificar si está en favoritos cuando el usuario está autenticado
  useEffect(() => {
    let mounted = true
    let timeoutId: NodeJS.Timeout

    const checkFavoriteStatus = async () => {
      // Convertir ID a número si es necesario
      const propertyIdNum = typeof property.id === 'number' ? property.id : Number(property.id)
      
      // Si el usuario está autenticado y tenemos un ID válido, verificar con el backend
      if (isAuthenticated && !isNaN(propertyIdNum)) {
        try {
          const result = await checkFavorite(propertyIdNum)
          if (mounted && result.data) {
            setFavorite(result.data.is_favorite)
          } else if (mounted && result.error) {
            if (result.error.status === 401) {
              setFavorite(false)
            } else {
              console.warn(`⚠ Error checking favorite propiedad ${propertyIdNum}:`, result.error)
            }
          }
        } catch (error) {
          if (mounted) setFavorite(false)
        }
      } else if (!isAuthenticated && mounted) {
        // Si no está autenticado, resetear
        setFavorite(false)
      }
    }

    // Pequeño delay para evitar múltiples llamadas simultáneas
    timeoutId = setTimeout(() => {
      checkFavoriteStatus()
    }, 100)

    return () => {
      mounted = false
      clearTimeout(timeoutId)
    }
  }, [isAuthenticated, property.id])

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    // Si no está autenticado, redirigir al login
    if (!isAuthenticated) {
      router.push('/login?redirect=/properties')
      return
    }

    // Prevenir clicks múltiples
    if (isToggling) return
    
    setIsToggling(true)
    const newFavoriteState = !favorite

    // Optimistic update
    setFavorite(newFavoriteState)

    try {
      console.log('💗 Toggling favorite para propiedad ID:', property.id, 'Nuevo estado:', newFavoriteState)
      const result = await toggleFavorite(Number(property.id))
      
      if (result.data) {
        console.log('✅ Toggle exitoso. Nuevo estado:', result.data.is_favorite)
        setFavorite(result.data.is_favorite)
        onFavoriteToggle?.(property.id, result.data.is_favorite)
      } else if (result.error) {
        // Revertir en caso de error
        console.error('❌ Error toggling favorite:', result.error)
        setFavorite(!newFavoriteState)
      }
    } catch (error) {
      // Revertir en caso de error
      console.error('❌ Exception en toggleFavorite:', error)
      setFavorite(!newFavoriteState)
    } finally {
      setIsToggling(false)
    }
  }

  // Obtener la URL de la imagen (prioridad: prop > property.main_image > property.images > placeholder)
  const getImageUrl = () => {
    // Si viene imagen como prop, usarla
    if (mainImage) {
      return mainImage
    }
    // Si la propiedad tiene main_image del backend
    if (property.main_image) {
      return property.main_image
    }
    // Si la propiedad tiene images array del backend
    if (property.images && property.images.length > 0) {
      return property.images[0].url
    }
    // Placeholder por defecto (no usar rutas locales)
    return 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800'
  }

  // Obtener texto del tipo de propiedad
  const getListingTypeText = () => {
    switch (property.listing_type) {
      case 'sale':
        return 'En Venta'
      case 'rent':
        return 'En Alquiler'
      case 'rent_to_own':
        return 'Alquiler con Opción a Compra'
      case 'subscription':
        return 'Suscripción'
      default:
        return 'Propiedad'
    }
  }

  // Obtener estilo del tipo de propiedad
  const getListingTypeStyle = () => {
    switch (property.listing_type) {
      case 'sale':
        return 'bg-green-500 text-white'
      case 'rent':
        return 'bg-blue-500 text-white'
      case 'rent_to_own':
        return 'bg-purple-500 text-white'
      case 'subscription':
        return 'bg-orange-500 text-white'
      default:
        return 'bg-gray-500 text-white'
    }
  }

  // Formatear precio (compatible con ambos modelos)
  const formatPrice = () => {
    // Modelo nuevo (backend)
    if (property.price !== undefined) {
      if (property.listing_type === 'sale') {
        return `€${Number(property.price).toLocaleString('es-ES')}`
      }
      if (property.listing_type === 'rent') {
        return `€${Number(property.price).toLocaleString('es-ES')}/mes`
      }
      if (property.listing_type === 'subscription') {
        return `€${Number(property.price).toLocaleString('es-ES')}/m²/mes`
      }
    }
    
    // Modelo antiguo (fallback)
    if (property.listing_type === 'sale' && property.price_sale) {
      return `€${property.price_sale.toLocaleString('es-ES')}`
    }
    if (property.listing_type === 'rent' && property.price_monthly) {
      return `€${property.price_monthly.toLocaleString('es-ES')}/mes`
    }
    
    return 'Precio a consultar'
  }

  const getBadgeStyle = () => {
    if (property.listing_type === 'rent') return 'bg-accent-yellow text-black'
    if (property.listing_type === 'subscription') return 'bg-purple-600 text-white'
    if (property.listing_type === 'sale') return 'bg-primary text-black'
    return ''
  }

  const getBadgeText = () => {
    if (property.listing_type === 'rent') return 'Alquiler'
    if (property.listing_type === 'sale') return 'Venta'
    if (property.listing_type === 'subscription') return 'Suscripción m²'
    return ''
  }

  return (
    <Link href={`/properties/${property.id}`}>
      <div className="group block bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden">
        {/* Imagen */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-200">
          {!imageError ? (
            <Image
              src={getImageUrl()}
              alt={property.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={() => setImageError(true)}
              priority={false}
              quality={85}
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent-blue/20 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
              <span className="text-gray-400 text-sm">Imagen no disponible</span>
            </div>
          )}

          {/* Botón Favorito */}
          <button
            onClick={handleFavorite}
            className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors z-10"
            aria-label="Guardar en favoritos"
            title={favorite ? "Quitar de favoritos" : "Agregar a favoritos"}
          >
            <Heart
              className={`w-5 h-5 transition-all ${favorite ? 'fill-red-500 text-red-500' : 'text-gray-700 hover:text-red-500'}`}
            />
          </button>

          {/* Badges - Tipo de propiedad */}
          <div className="absolute top-3 left-3">
            {getBadgeText() && (
              <span className={`px-3 py-1 rounded-full text-xs font-semibold shadow ${getBadgeStyle()}`}>
                {getBadgeText()}
              </span>
            )}
          </div>

          {/* Badge Certificación Energética */}
          {(property.energy_certificate || property.energy_rating) && (
            <div className={`absolute bottom-3 right-3 w-10 h-10 ${energyColors[property.energy_certificate || property.energy_rating] || 'bg-gray-400'} rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
              {property.energy_certificate || property.energy_rating}
            </div>
          )}
        </div>

        {/* Contenido */}
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h3 className="font-bold text-xl text-gray-900 mb-1 group-hover:text-primary transition-colors line-clamp-1">
                {property.title}
              </h3>
              <div className="flex items-center text-gray-600 text-sm">
                <MapPin className="w-4 h-4 mr-1" />
                <span className="line-clamp-1">
                  {property.address_full || property.address || `${property.neighborhood || ''}, ${property.city || ''}`.replace(/^,\s*/, '')}
                </span>
              </div>
            </div>
          </div>

          {/* Características */}
          <div className="flex items-center gap-4 mb-3 text-gray-600 text-sm">
            <div className="flex items-center">
              <Bed className="w-4 h-4 mr-1" />
              <span>{property.bedrooms || 0}</span>
            </div>
            <div className="flex items-center">
              <Bath className="w-4 h-4 mr-1" />
              <span>{property.bathrooms || 0}</span>
            </div>
            <div className="flex items-center">
              <Maximize className="w-4 h-4 mr-1" />
              <span>{property.surface_m2 || property.square_meters || 0}m²</span>
            </div>
          </div>

          {/* Precio y tipo */}
          <div className="flex items-end justify-between pt-3 border-t border-gray-100">
            <div>
              <div className="text-2xl font-bold text-primary">
                {formatPrice()}
              </div>
            </div>
            <div className="text-xs text-gray-500">
              {property.listing_type === 'sale' ? 'En venta' :
               property.listing_type === 'rent' ? 'En alquiler' : 'Disponible'}
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}

