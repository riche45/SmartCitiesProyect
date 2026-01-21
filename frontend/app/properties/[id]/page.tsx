'use client'

import { useState, Suspense, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  Heart, 
  Share2, 
  MapPin, 
  Bed, 
  Bath, 
  Maximize, 
  ArrowLeft,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-react'
import Image from 'next/image'
import PropertyMap from '@/components/PropertyMap'
import SubscriptionCalculator from '@/components/SubscriptionCalculator'
import { useProperty } from '@/hooks/useProperties'
import { toggleFavorite, checkFavorite, createSubscription } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { createConversation } from '@/lib/api'
import type { Property } from '@/lib/api'

// Ya no necesitamos datos mock
const mockPropertiesOLD: Record<string, any> = {
  '1': {
    id: '1',
    owner_id: 'owner1',
    title: 'Apartamento moderno en el centro',
    description: 'Hermoso apartamento completamente renovado en el corazón de Madrid. Ubicado en una zona céntrica con excelentes comunicaciones y cerca de todos los servicios. El apartamento cuenta con 2 habitaciones amplias, 1 baño completo, salón comedor luminoso y cocina totalmente equipada. Perfecto para parejas o profesionales jóvenes.',
    property_type: 'apartment',
    listing_type: 'rent',
    price_monthly: 850,
    surface_m2: 65,
    bedrooms: 2,
    bathrooms: 1,
    energy_certificate: 'B',
    address_full: 'Calle Gran Vía 123, Madrid',
    location: { lat: 40.4168, lng: -3.7038 },
    status: 'published',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  '2': {
    id: '2',
    owner_id: 'owner2',
    title: 'Casa con jardín en zona residencial',
    description: 'Casa familiar con jardín y terraza en zona tranquila de Barcelona. Ideal para familias que buscan espacio y tranquilidad.',
    property_type: 'house',
    listing_type: 'sale',
    price_sale: 285000,
    surface_m2: 120,
    bedrooms: 3,
    bathrooms: 2,
    energy_certificate: 'A',
    address_full: 'Avenida de la Paz 45, Barcelona',
    location: { lat: 41.3851, lng: 2.1734 },
    status: 'published',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  '3': {
    id: '3',
    owner_id: 'owner3',
    title: 'Estudio luminoso cerca del metro',
    description: 'Estudio perfecto para estudiantes o jóvenes profesionales.',
    property_type: 'apartment',
    listing_type: 'rent',
    price_monthly: 650,
    surface_m2: 35,
    bedrooms: 1,
    bathrooms: 1,
    energy_certificate: 'C',
    address_full: 'Calle Mayor 78, Valencia',
    location: { lat: 39.4699, lng: -0.3763 },
    status: 'published',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  '4': {
    id: '4',
    owner_id: 'owner4',
    title: 'Piso amplio con terraza',
    description: 'Apartamento de 3 habitaciones con terraza privada en zona céntrica.',
    property_type: 'apartment',
    listing_type: 'rent',
    price_monthly: 1200,
    surface_m2: 95,
    bedrooms: 3,
    bathrooms: 2,
    energy_certificate: 'A+',
    address_full: 'Calle Serrano 12, Madrid',
    location: { lat: 40.4284, lng: -3.6800 },
    status: 'published',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  '5': {
    id: '5',
    owner_id: 'owner5',
    title: 'Casa adosada con garaje',
    description: 'Casa adosada de 4 habitaciones con garaje y trastero en zona residencial.',
    property_type: 'house',
    listing_type: 'sale',
    price_sale: 320000,
    surface_m2: 140,
    bedrooms: 4,
    bathrooms: 3,
    energy_certificate: 'B',
    address_full: 'Calle del Sol 56, Sevilla',
    location: { lat: 37.3891, lng: -5.9845 },
    status: 'published',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  '6': {
    id: '6',
    owner_id: 'owner6',
    title: 'Ático con vistas panorámicas',
    description: 'Ático de lujo con vistas a la ciudad y terraza privada.',
    property_type: 'apartment',
    listing_type: 'sale',
    price_sale: 450000,
    surface_m2: 110,
    bedrooms: 3,
    bathrooms: 2,
    energy_certificate: 'A',
    address_full: 'Avenida Diagonal 234, Barcelona',
    location: { lat: 41.3948, lng: 2.1643 },
    status: 'published',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
}

function PropertyDetailContent() {
  const params = useParams()
  const router = useRouter()
  const { isAuthenticated, authLoading } = useAuth()
  const [activeTab, setActiveTab] = useState<'overview' | 'facts' | 'neighborhood'>('overview')
  const [favorite, setFavorite] = useState(false)
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [showSubModal, setShowSubModal] = useState(false)
  const [subLoading, setSubLoading] = useState(false)
  const [subError, setSubError] = useState<string | null>(null)
  const [subSuccess, setSubSuccess] = useState<string | null>(null)
  const [visitLoading, setVisitLoading] = useState(false)
  const [visitError, setVisitError] = useState<string | null>(null)
  const [visitSuccess, setVisitSuccess] = useState<string | null>(null)
  const [contactLoading, setContactLoading] = useState(false)
  const [contactError, setContactError] = useState<string | null>(null)

  const propertyId = params.id as string
  const { property, isLoading, error } = useProperty(Number(propertyId))

  // Proteger ruta - solo usuarios autenticados
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      const currentUrl = window.location.pathname
      router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`)
    }
  }, [isAuthenticated, authLoading, router])

  // Obtener imágenes de la propiedad
  const propertyImages = property?.images || []
  const hasMultipleImages = propertyImages.length > 1

  // Prefetch de rutas principales para navegación más fluida
  useEffect(() => {
    router.prefetch('/')
    router.prefetch('/properties')
  }, [router])

  // Verificar si está en favoritos cuando el usuario está autenticado
  useEffect(() => {
    if (isAuthenticated && property) {
      checkFavorite(property.id).then((result) => {
        if (result.data) {
          setFavorite(result.data.is_favorite)
        }
      })
    }
  }, [isAuthenticated, property])

  // Navegación con teclado en la galería
  useEffect(() => {
    if (propertyImages.length <= 1) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prevImage()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        nextImage()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [propertyImages.length])

  const canSubscribe = property?.is_subscription_available === true
  const minSqm = property && property.min_subscription_sqm ? Number(property.min_subscription_sqm) : 1
  const pricePerSqm = property && property.subscription_price_per_sqm
    ? Number(property.subscription_price_per_sqm)
    : property && property.listing_type === 'subscription' && typeof property.price === 'number'
      ? Number(property.price)
      : undefined


  // Manejar toggle de favoritos
  const handleFavoriteToggle = async () => {
    // Si no está autenticado, redirigir al login
    if (!isAuthenticated) {
      router.push(`/login?redirect=/properties/${propertyId}`)
      return
    }

    if (!property || isTogglingFavorite) return

    setIsTogglingFavorite(true)
    const newFavoriteState = !favorite

    // Optimistic update
    setFavorite(newFavoriteState)

    try {
      const result = await toggleFavorite(property.id)
      
      if (result.data) {
        setFavorite(result.data.is_favorite)
      } else if (result.error) {
        // Revertir en caso de error
        setFavorite(!newFavoriteState)
        console.error('Error toggling favorite:', result.error)
      }
    } catch (error) {
      // Revertir en caso de error
      setFavorite(!newFavoriteState)
      console.error('Error toggling favorite:', error)
    } finally {
      setIsTogglingFavorite(false)
    }
  }

  const handleOpenSub = () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/properties/${propertyId}`)
      return
    }
    setSubError(null)
    setSubSuccess(null)
    setShowSubModal(true)
  }

  const handleCreateSub = async (data: { square_meters: number; price_per_sqm: number; interested_in_sharing?: boolean }) => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/properties/${propertyId}`)
      return
    }
    if (!property) {
      setSubError('No se pudo obtener datos de la propiedad')
      return
    }
    setSubLoading(true)
    setSubError(null)
    setSubSuccess(null)
    
    // Guardar interés en compartir (por ahora solo en frontend, se puede implementar en backend después)
    if (data.interested_in_sharing) {
      console.log('Usuario interesado en compartir propiedad:', property.id)
      // TODO: Enviar a backend cuando esté implementado
    }
    
    const res = await createSubscription({
      property_id: property.id,
      square_meters: data.square_meters,
      price_per_sqm: data.price_per_sqm,
    })
    
    setSubLoading(false)
    
    if (res.error || !res.data) {
      if (res.error?.status === 401) {
        setSubError('Inicia sesión para suscribirte')
        router.push(`/login?redirect=/properties/${propertyId}`)
        return
      }
      const detail = res.error?.detail
      if (Array.isArray(detail) && detail[0]?.msg) {
        setSubError(detail[0].msg)
      } else if (typeof detail === 'string') {
        setSubError(detail)
      } else {
        setSubError('No se pudo crear la suscripción')
      }
      return
    }
    
    setSubSuccess('Suscripción creada. Revisa "Mis suscripciones".')
    // Cerrar modal después de 2 segundos
    setTimeout(() => {
      setShowSubModal(false)
      setSubSuccess(null)
    }, 2000)
  }

  const handleRequestVisit = async () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/properties/${propertyId}`)
      return
    }
    if (!property) return

    setVisitLoading(true)
    setVisitError(null)
    setVisitSuccess(null)

    // Crear conversación para solicitar visita
    const result = await createConversation({
      property_id: property.id,
      subject: `Solicitud de visita - ${property.title}`,
      initial_message: `Hola, me gustaría solicitar una visita para esta propiedad: ${property.title}. ¿Podríamos coordinar una fecha y hora conveniente?`,
    })

    setVisitLoading(false)

    if (result.error) {
      const detail = result.error.detail
      if (typeof detail === 'string') {
        setVisitError(detail)
      } else {
        setVisitError('No se pudo solicitar la visita. Inténtalo de nuevo.')
      }
      return
    }

    if (result.data) {
      setVisitSuccess('Solicitud de visita enviada. Revisa tus conversaciones.')
      // Opcional: redirigir directamente al chat
      // router.push(`/conversations/${result.data.id}`)
    }
  }

  const handleContactOwner = async () => {
    if (!property) return
    if (!isAuthenticated) {
      router.push(`/login?redirect=/properties/${propertyId}`)
      return
    }
    setContactLoading(true)
    setContactError(null)
    const subject = `Interés en ${property.title}`
    const initialMessage = `Hola, me interesa la propiedad "${property.title}". ¿Podrías darme más información?`
    const result = await createConversation({
      property_id: property.id,
      subject,
      initial_message: initialMessage,
    })
    setContactLoading(false)

    if (result.error || !result.data) {
      setContactError(result.error?.detail || 'No se pudo iniciar la conversación')
      return
    }

    router.push(`/conversations/${result.data.id}`)
  }


  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % propertyImages.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + propertyImages.length) % propertyImages.length)
  }

  // Auth check first
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Verificando acceso...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null // useEffect redirigirá a login
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Cargando propiedad...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !property) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Propiedad no encontrada</h1>
          <p className="text-gray-600 mb-8">
            {error || 'La propiedad que buscas no existe o ha sido eliminada.'}
          </p>
          <Link
            href="/properties"
            className="inline-block bg-primary text-black px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Volver a propiedades
          </Link>
        </div>
      </div>
    )
  }

  const formatPrice = () => {
    if (property.listing_type === 'rent') {
      return `€${property.price.toLocaleString('es-ES')}/mes`
    }
    if (property.listing_type === 'sale') {
      return `€${property.price.toLocaleString('es-ES')}`
    }
    if (property.listing_type === 'subscription' && property.subscription_price_per_sqm) {
      return `€${property.subscription_price_per_sqm}/m²/mes`
    }
    return 'Consultar precio'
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header con botón volver */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/properties"
            prefetch={true}
            className="inline-flex items-center space-x-2 text-gray-700 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver a búsqueda</span>
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Columna principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Galería de imágenes */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              {/* Imagen Principal */}
              <div className="relative aspect-video bg-gray-200 overflow-hidden">
                {propertyImages.length > 0 ? (
                  <>
                    {/* Renderizar todas las imágenes pero solo mostrar la activa */}
                    {propertyImages.map((img, index) => (
                      <div
                        key={`img-${index}`}
                        className={`absolute inset-0 transition-opacity duration-300 ease-in-out ${
                          index === currentImageIndex 
                            ? 'opacity-100 z-0' 
                            : 'opacity-0 z-[-1] pointer-events-none'
                        }`}
                      >
                        <Image
                          src={img.url}
                          alt={`${property.title} - Imagen ${index + 1}`}
                          fill
                          className="object-cover cursor-zoom-in"
                          sizes="(max-width: 768px) 100vw, 66vw"
                          priority={index === 0}
                          quality={90}
                          loading={index === 0 ? undefined : 'eager'}
                          unoptimized={true}
                          onClick={() => {
                            // TODO: Abrir lightbox en el futuro
                            console.log('🖼️ Click en imagen', index + 1)
                          }}
                        />
                      </div>
                    ))}
                    
                    {/* Navegación de imágenes */}
                    {hasMultipleImages && (
                      <>
                        <button
                          onClick={prevImage}
                          className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-lg z-10"
                          aria-label="Imagen anterior"
                        >
                          <ChevronLeft className="w-6 h-6 text-gray-800" />
                        </button>
                        <button
                          onClick={nextImage}
                          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-lg z-10"
                          aria-label="Siguiente imagen"
                        >
                          <ChevronRight className="w-6 h-6 text-gray-800" />
                        </button>
                        
                        {/* Indicadores de imágenes */}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
                          {propertyImages.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentImageIndex(index)}
                              className={`w-2 h-2 rounded-full transition-all ${
                                index === currentImageIndex
                                  ? 'bg-white w-8'
                                  : 'bg-white/50 hover:bg-white/75'
                              }`}
                              aria-label={`Ver imagen ${index + 1}`}
                            />
                          ))}
                        </div>
                        
                        {/* Contador de imágenes */}
                        <div className="absolute top-4 left-4 px-3 py-1 bg-black/50 backdrop-blur-sm rounded-full text-white text-sm z-10">
                          {currentImageIndex + 1} / {propertyImages.length}
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent-blue/20 flex items-center justify-center">
                    <span className="text-gray-400">Imagen no disponible</span>
                  </div>
                )}
                
                {/* Badge certificación energética */}
                {property.energy_rating && (
                  <div className={`absolute top-4 right-4 w-12 h-12 ${energyColors[property.energy_rating] || 'bg-gray-400'} rounded-full flex items-center justify-center text-white font-bold shadow-lg z-10`}>
                    {property.energy_rating}
                  </div>
                )}
              </div>

              {/* Thumbnails - Galería de miniaturas */}
              {hasMultipleImages && (
                <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {propertyImages.map((img, index) => (
                      <button
                        key={`thumb-${index}`}
                        type="button"
                        onClick={() => setCurrentImageIndex(index)}
                        className={`relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                          index === currentImageIndex
                            ? 'border-primary shadow-lg scale-105 ring-2 ring-primary/30'
                            : 'border-gray-300 opacity-70 hover:opacity-100 hover:border-gray-400 hover:scale-105'
                        }`}
                      >
                        <Image
                          src={img.url}
                          alt={`Miniatura ${index + 1}`}
                          fill
                          className="object-cover"
                          sizes="80px"
                          unoptimized={true}
                        />
                        {/* Indicador de imagen actual */}
                        {index === currentImageIndex && (
                          <div className="absolute inset-0 border-2 border-primary" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Información principal */}
              <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{property.title}</h1>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-5 h-5 mr-2" />
                    <span>{property.address || `${property.neighborhood || ''}, ${property.city}`.replace(/^,\s*/, '')}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleFavoriteToggle}
                    disabled={isTogglingFavorite}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
                    aria-label="Guardar en favoritos"
                    title={isAuthenticated ? (favorite ? 'Quitar de favoritos' : 'Agregar a favoritos') : 'Inicia sesión para guardar'}
                  >
                    <Heart className={`w-6 h-6 ${favorite ? 'fill-error text-error' : 'text-gray-600'}`} />
                  </button>
                  <button
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    aria-label="Compartir"
                  >
                    <Share2 className="w-6 h-6 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Precio */}
              <div className="text-4xl font-bold text-primary mb-6">
                {formatPrice()}
              </div>

              {canSubscribe && (
                <div className="bg-primary/5 border border-primary/30 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-primary">Suscripción por m² disponible</p>
                    <p className="text-sm text-gray-700">
                      Desde {pricePerSqm ? `€${pricePerSqm}/m²/mes` : 'consultar'} · Mínimo {minSqm} m²
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={handleOpenSub}
                      className="px-4 py-2 bg-primary text-black font-semibold rounded-lg hover:bg-primary/90 transition-colors"
                    >
                      Suscribirme por m²
                    </button>
                    <Link
                      href="/subscriptions"
                      className="px-4 py-2 bg-white border border-primary text-primary font-semibold rounded-lg hover:bg-primary/10 transition-colors"
                    >
                      Mis suscripciones
                    </Link>
                  </div>
                </div>
              )}

              {/* Características principales */}
              <div className="grid grid-cols-3 gap-4 py-6 border-y border-gray-200">
                <div className="text-center">
                  <Bed className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900">{property.bedrooms}</div>
                  <div className="text-sm text-gray-600">Habitaciones</div>
                </div>
                <div className="text-center">
                  <Bath className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900">{property.bathrooms}</div>
                  <div className="text-sm text-gray-600">Baños</div>
                </div>
                <div className="text-center">
                  <Maximize className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900">{property.square_meters || 'N/A'}</div>
                  <div className="text-sm text-gray-600">m²</div>
                </div>
              </div>

              {/* Tabs */}
              <div className="mt-6 border-b border-gray-200">
                <div className="flex space-x-6">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`pb-4 px-2 font-medium transition-colors ${
                      activeTab === 'overview'
                        ? 'text-primary border-b-2 border-primary'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Resumen
                  </button>
                  <button
                    onClick={() => setActiveTab('facts')}
                    className={`pb-4 px-2 font-medium transition-colors ${
                      activeTab === 'facts'
                        ? 'text-primary border-b-2 border-primary'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Características
                  </button>
                  <button
                    onClick={() => setActiveTab('neighborhood')}
                    className={`pb-4 px-2 font-medium transition-colors ${
                      activeTab === 'neighborhood'
                        ? 'text-primary border-b-2 border-primary'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Barrio
                  </button>
                </div>
              </div>

              {/* Contenido de tabs */}
              <div className="mt-6">
                {activeTab === 'overview' && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Descripción</h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {property.description}
                    </p>
                  </div>
                )}

                {activeTab === 'facts' && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Características y Políticas</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <Check className="w-5 h-5 text-success" />
                        <span className="text-gray-700">Ascensor</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Check className="w-5 h-5 text-success" />
                        <span className="text-gray-700">Parking</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Check className="w-5 h-5 text-success" />
                        <span className="text-gray-700">Terraza</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Check className="w-5 h-5 text-success" />
                        <span className="text-gray-700">Trastero</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Check className="w-5 h-5 text-success" />
                        <span className="text-gray-700">Domótica incluida</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <X className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-500">Mascotas permitidas</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'neighborhood' && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Información del Barrio</h3>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Transporte</h4>
                        <p className="text-gray-700">Metro más cercano: 5 minutos a pie</p>
                        <p className="text-gray-700">Autobuses: Líneas 1, 5, 10</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Servicios</h4>
                        <p className="text-gray-700">Supermercados, farmacias y comercios a menos de 200m</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Colegios</h4>
                        <p className="text-gray-700">Varios centros educativos en un radio de 500m</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Mapa */}
            <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">Ubicación</h3>
              <div 
                className="relative w-full rounded-lg overflow-hidden" 
                style={{ 
                  height: '300px',
                  maxWidth: '100%'
                }}
              >
                <PropertyMap
                  properties={property.latitude && property.longitude ? [{
                    id: String(property.id),
                    title: property.title,
                    location: { lat: property.latitude, lng: property.longitude },
                    price_monthly: property.listing_type === 'rent' ? property.price : undefined,
                    price_sale: property.listing_type === 'sale' || property.listing_type === 'subscription' ? property.price : undefined,
                    listing_type: property.listing_type as any
                  }] : []}
                  center={property.latitude && property.longitude ? { lat: property.latitude, lng: property.longitude } : { lat: 40.4168, lng: -3.7038 }}
                  zoom={15}
                />
              </div>
              <p className="text-gray-600 mt-4">
                {property.address || `${property.neighborhood || ''}, ${property.city}`.replace(/^,\s*/, '')}
              </p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Contactar</h3>
              <p className="text-gray-600 mb-6">
                ¿Interesado en esta propiedad? Contáctanos para más información.
              </p>
              
              <button
                onClick={handleRequestVisit}
                disabled={visitLoading}
                className="w-full bg-primary text-black font-bold py-4 rounded-xl hover:bg-primary/90 transition-colors mb-4 disabled:opacity-60"
              >
                {visitLoading ? 'Enviando solicitud...' : 'Solicitar Visita'}
              </button>
              
              <button
                onClick={handleContactOwner}
                disabled={contactLoading}
                className="w-full border-2 border-gray-300 text-gray-700 font-medium py-4 rounded-xl hover:border-primary hover:text-primary transition-colors disabled:opacity-60"
              >
                {contactLoading ? 'Iniciando conversación...' : 'Contactar Propietario'}
              </button>

              {visitError && (
                <p className="text-sm text-red-600 mt-3">{visitError}</p>
              )}
              {visitSuccess && (
                <p className="text-sm text-green-600 mt-3">{visitSuccess}</p>
              )}

              {contactError && (
                <p className="text-sm text-red-600 mt-3">{contactError}</p>
              )}

              {/* Información adicional */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tipo:</span>
                    <span className="font-medium capitalize">
                      {property.property_type === 'apartment' ? 'Apartamento' : 'Casa'}
                    </span>
                  </div>
                  {property.energy_rating && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Certificación:</span>
                      <span className={`font-medium px-2 py-1 rounded ${energyColors[property.energy_rating] || 'bg-gray-400'} text-white`}>
                        {property.energy_rating}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Disponible:</span>
                    <span className="font-medium text-success">Inmediatamente</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Modal Suscripción */}
      {showSubModal && property && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-8 overflow-y-auto">
          <div className="relative w-full max-w-2xl">
            <button
              onClick={() => {
                setShowSubModal(false)
                setSubError(null)
                setSubSuccess(null)
              }}
              className="absolute -top-12 right-0 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-lg z-10"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5 text-gray-700" />
            </button>
            <SubscriptionCalculator
              propertyId={property.id}
              propertyTitle={property.title}
              basePricePerSqm={pricePerSqm}
              minSqm={minSqm}
              maxSqm={property.square_meters || minSqm}
              propertyPrice={property.price ? Number(property.price) : undefined}
              city={property.city}
              onConfirm={handleCreateSub}
              onCancel={() => {
                setShowSubModal(false)
                setSubError(null)
                setSubSuccess(null)
              }}
              isLoading={subLoading}
              error={subError}
              success={subSuccess}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default function PropertyDetailPage() {
  return (
    <Suspense fallback={
      <div className="w-full py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-gray-500">Cargando propiedad...</p>
        </div>
      </div>
    }>
      <PropertyDetailContent />
    </Suspense>
  )
}

