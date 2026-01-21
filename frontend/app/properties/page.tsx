'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Grid, List, SlidersHorizontal, Map, Loader2 } from 'lucide-react'
import PropertyCard from '@/components/PropertyCard'
import PropertyFilters, { FilterValues } from '@/components/PropertyFilters'
import PropertyMap from '@/components/PropertyMap'
import { useProperties } from '@/hooks/useProperties'
import { useAuth } from '@/contexts/AuthContext'
import type { PropertyFilters as ApiFilters, PropertyListItem } from '@/lib/api'

function PropertiesContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { isAuthenticated, authLoading } = useAuth()
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  
  // Proteger ruta - solo usuarios autenticados
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      const currentUrl = window.location.pathname + window.location.search
      router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`)
    }
  }, [isAuthenticated, authLoading, router])
  
  // Construir filtros iniciales desde URL
  const getInitialFilters = (): ApiFilters => {
    const filters: ApiFilters = {}
    
    const listingType = searchParams.get('listing_type')
    if (listingType === 'sale' || listingType === 'rent' || listingType === 'subscription') {
      filters.listing_type = listingType
    }
    
    const propertyType = searchParams.get('property_type')
    if (propertyType) {
      filters.property_type = propertyType as ApiFilters['property_type']
    }
    
    const minPrice = searchParams.get('min_price')
    if (minPrice) filters.min_price = Number(minPrice)
    
    const maxPrice = searchParams.get('max_price')
    if (maxPrice) filters.max_price = Number(maxPrice)
    
    const minBedrooms = searchParams.get('min_bedrooms')
    if (minBedrooms) filters.min_bedrooms = Number(minBedrooms)
    
    const city = searchParams.get('city')
    if (city) filters.city = city
    
    const neighborhood = searchParams.get('neighborhood')
    if (neighborhood) filters.neighborhood = neighborhood
    
    if (searchParams.get('subscription') === 'true') {
      filters.is_subscription_available = true
    }
    
    return filters
  }

  const [localFilters, setLocalFilters] = useState<FilterValues>({
    priceMin: searchParams.get('min_price') ? Number(searchParams.get('min_price')) : undefined,
    priceMax: searchParams.get('max_price') ? Number(searchParams.get('max_price')) : undefined,
    propertyType: searchParams.get('property_type') || undefined,
    bedrooms: searchParams.get('min_bedrooms') ? Number(searchParams.get('min_bedrooms')) : undefined,
    subscriptionOnly: searchParams.get('subscription') === 'true',
  })

  // Hook de propiedades con datos de la API
  const {
    properties,
    total,
    totalPages,
    page,
    isLoading,
    error,
    filters,
    setFilters,
    setPage,
  } = useProperties({
    initialFilters: getInitialFilters(),
    pageSize: 12,
  })

  // Sincronizar filtros cuando cambien los searchParams (Navbar navigation)
  useEffect(() => {
    const newFilters = getInitialFilters()
    setFilters(newFilters)
    setPage(1) // Reset a primera página
  }, [searchParams]) // Detectar cambios en URL

  // Sincronizar filtros locales con filtros de API
  const handleFiltersChange = (newFilters: FilterValues) => {
    setLocalFilters(newFilters)
    
    // Convertir a filtros de API
    const apiFilters: ApiFilters = {
      ...filters,
      min_price: newFilters.priceMin,
      max_price: newFilters.priceMax,
      min_bedrooms: newFilters.bedrooms,
      min_bathrooms: newFilters.bathrooms,
      min_sqm: newFilters.surfaceMin,
      max_sqm: newFilters.surfaceMax,
      property_type: newFilters.propertyType as ApiFilters['property_type'],
      is_subscription_available: newFilters.subscriptionOnly || undefined,
    }
    
    setFilters(apiFilters)
  }

  // Adaptar propiedades de API a formato del componente
  const adaptedProperties = properties.map((p: PropertyListItem) => ({
    id: p.id, // MANTENER COMO NÚMERO para que checkFavorite funcione
    owner_id: 'unknown',
    title: p.title,
    description: '',
    property_type: p.property_type as 'apartment' | 'house' | 'studio' | 'penthouse',
    listing_type: p.listing_type as 'rent' | 'sale' | 'subscription',
    price_monthly: p.listing_type === 'rent' || p.listing_type === 'subscription' ? p.price : undefined,
    price_sale: p.listing_type === 'sale' ? p.price : undefined,
    surface_m2: p.square_meters || 0,
    bedrooms: p.bedrooms || 0,
    bathrooms: p.bathrooms || 0,
    energy_certificate: 'C' as const, // Default, no viene en list item
    address_full: `${p.neighborhood || ''}, ${p.city}`.trim().replace(/^,\s*/, ''),
    location: { lat: 40.4168, lng: -3.7038 }, // Default Madrid
    status: p.status === 'active' ? 'published' as const : 'draft' as const,
    is_featured: p.is_featured,
    created_at: p.created_at,
    updated_at: p.created_at,
    // Campos adicionales para la imagen
    main_image: p.main_image,
  }))

  // Mostrar loading mientras se verifica autenticación
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Verificando acceso...</p>
        </div>
      </div>
    )
  }

  // Si no está autenticado, no mostrar nada (useEffect redirigirá)
  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Propiedades Disponibles
              </h1>
              <p className="text-gray-600 mt-1">
                {isLoading ? (
                  'Cargando...'
                ) : (
                  `${total} ${total === 1 ? 'propiedad encontrada' : 'propiedades encontradas'}`
                )}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              {/* Botón Filtros */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:border-primary transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span className="hidden sm:inline">Filtros</span>
              </button>
              {/* Vista Grid/List/Map */}
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-primary text-black' : 'hover:bg-gray-100'}`}
                  aria-label="Vista de cuadrícula"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-primary text-black' : 'hover:bg-gray-100'}`}
                  aria-label="Vista de lista"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`p-2 ${viewMode === 'map' ? 'bg-primary text-black' : 'hover:bg-gray-100'}`}
                  aria-label="Vista de mapa"
                >
                  <Map className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Sidebar de Filtros - Desktop */}
          {showFilters && (
            <aside className="hidden lg:block w-80 flex-shrink-0">
              <div className="sticky top-24">
                <PropertyFilters
                  filters={localFilters}
                  onFiltersChange={handleFiltersChange}
                />
              </div>
            </aside>
          )}

          {/* Filtros Mobile - Modal */}
          {showFilters && (
            <div className="lg:hidden fixed inset-0 bg-black/50 z-50" onClick={() => setShowFilters(false)}>
              <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="p-6">
                  <PropertyFilters
                    filters={localFilters}
                    onFiltersChange={handleFiltersChange}
                    onClose={() => setShowFilters(false)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Lista de Propiedades o Mapa */}
          <main className="flex-1">
            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-3 text-gray-600">Cargando propiedades...</span>
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">⚠️</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Error al cargar propiedades
                </h3>
                <p className="text-gray-600 mb-6">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-6 py-3 bg-primary text-black font-medium rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Reintentar
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && properties.length === 0 && (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🏠</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  No se encontraron propiedades
                </h3>
                <p className="text-gray-600 mb-6">
                  Intenta ajustar los filtros para ver más resultados
                </p>
                <button
                  onClick={() => {
                    setLocalFilters({})
                    setFilters({})
                  }}
                  className="px-6 py-3 bg-primary text-black font-medium rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Limpiar Filtros
                </button>
              </div>
            )}

            {/* Properties List */}
            {!isLoading && !error && properties.length > 0 && (
              <>
                {viewMode === 'map' ? (
                  <div 
                    className="rounded-xl overflow-hidden shadow-lg w-full" 
                    style={{ 
                      height: 'calc(100vh - 250px)',
                      minHeight: '400px',
                      maxHeight: '800px',
                      maxWidth: '100%'
                    }}
                  >
                    <PropertyMap
                      properties={adaptedProperties.map(p => ({
                        id: String(p.id),
                        title: p.title,
                        location: p.location,
                        price_monthly: p.price_monthly,
                        price_sale: p.price_sale,
                        listing_type: p.listing_type
                      }))}
                      onPropertyClick={(id) => router.push(`/properties/${id}`)}
                    />
                  </div>
                ) : (
                  <div className={viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                    : 'space-y-6'
                  }>
                    {adaptedProperties.map((property) => (
                      <PropertyCard 
                        key={property.id} 
                        property={property}
                        mainImage={property.main_image}
                      />
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex justify-center items-center space-x-2">
                    <button
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Anterior
                    </button>
                    <span className="px-4 py-2 text-gray-600">
                      Página {page} de {totalPages}
                    </span>
                    <button
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Siguiente
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={
      <div className="w-full py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-gray-500">Cargando propiedades...</p>
        </div>
      </div>
    }>
      <PropertiesContent />
    </Suspense>
  )
}

