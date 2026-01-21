'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, Loader2, X } from 'lucide-react'
import PropertyCard from '@/components/PropertyCard'
import { useAuth } from '@/contexts/AuthContext'
import { getMyFavorites, removeFavorite } from '@/lib/api'
import type { FavoriteWithProperty } from '@/lib/api'

export default function FavoritesPage() {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth()
  const router = useRouter()
  const [favorites, setFavorites] = useState<FavoriteWithProperty[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Redirigir si no está autenticado
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login?redirect=/favorites')
    }
  }, [authLoading, isAuthenticated, router])

  // Cargar favoritos
  useEffect(() => {
    if (!isAuthenticated) return

    const loadFavorites = async () => {
      setIsLoading(true)
      setError(null)
      console.log('📥 Cargando favoritos...')

      const result = await getMyFavorites(page, 12)

      if (result.error) {
        console.error('❌ Error cargando favoritos:', result.error)
        setError(result.error.detail)
        setFavorites([])
      } else if (result.data) {
        console.log(`✅ Favoritos cargados: ${result.data.items.length} items`)
        setFavorites(result.data.items)
        setTotalPages(result.data.total_pages)
      }

      setIsLoading(false)
    }

    loadFavorites()
  }, [isAuthenticated, page])

  // Recargar favoritos cuando la página gana foco (cuando vuelves de otra página)
  useEffect(() => {
    if (!isAuthenticated) return

    const handleFocus = async () => {
      console.log('🔄 Página ganó foco, recargando favoritos...')
      const result = await getMyFavorites(page, 12)
      if (result.data) {
        setFavorites(result.data.items)
        setTotalPages(result.data.total_pages)
      }
    }

    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [isAuthenticated, page])

  const handleRemoveFavorite = async (favoriteId: number) => {
    console.log('🗑️ Iniciando eliminación de favorito ID:', favoriteId)
    
    try {
      const result = await removeFavorite(favoriteId)

      if (!result.error) {
        console.log('✅ Favorito eliminado exitosamente del backend')
        // Actualizar la lista eliminando el favorito
        setFavorites((prev) => {
          const updated = prev.filter((f) => f.id !== favoriteId)
          console.log(`📋 Lista actualizada: ${updated.length} favoritos restantes`)
          return updated
        })
      } else {
        console.error('❌ Error al eliminar favorito:', result.error)
        alert(`Error al eliminar favorito: ${result.error.detail || 'Intenta de nuevo'}`)
      }
    } catch (error) {
      console.error('❌ Exception al eliminar favorito:', error)
      alert('Error al eliminar favorito. Por favor, intenta de nuevo.')
    }
  }

  // Mostrar loading mientras se verifica autenticación
  if (authLoading || (isAuthenticated && isLoading && favorites.length === 0)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Cargando tus favoritos...</p>
        </div>
      </div>
    )
  }

  // No mostrar nada si no está autenticado (se redirigirá)
  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <Heart className="w-8 h-8 text-primary fill-primary" />
            <h1 className="text-3xl font-bold text-gray-900">Mis Favoritos</h1>
          </div>
          <p className="text-gray-600">
            {favorites.length === 0 
              ? 'Aún no has guardado ninguna propiedad'
              : `${favorites.length} ${favorites.length === 1 ? 'propiedad guardada' : 'propiedades guardadas'}`
            }
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Lista de favoritos */}
        {favorites.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((favorite) => {
                // Construir objeto de propiedad desde campos flatten
                const property = {
                  id: favorite.property_id,
                  title: favorite.property_title,
                  price: favorite.property_price,
                  listing_type: favorite.property_listing_type,
                  city: favorite.property_city,
                  main_image: favorite.property_main_image,
                  bedrooms: favorite.property_bedrooms,
                  bathrooms: favorite.property_bathrooms,
                  square_meters: favorite.property_square_meters,
                  status: favorite.property_status,
                }

                return (
                  <div key={favorite.id} className="relative group">
                    {/* Botón para eliminar - Posicionado sobre el card */}
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        console.log('🗑️ Botón X clickeado para favorito ID:', favorite.id)
                        handleRemoveFavorite(favorite.id)
                      }}
                      type="button"
                      className="absolute top-4 right-4 z-50 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full transition-all shadow-lg hover:shadow-xl hover:scale-110"
                      style={{ pointerEvents: 'auto' }}
                      aria-label="Eliminar de favoritos"
                      title="Eliminar de favoritos"
                    >
                      <X className="w-4 h-4" />
                    </button>

                    {/* Property Card - con corazón deshabilitado */}
                    <div className="property-card-wrapper">
                      <PropertyCard
                        property={property}
                        initialFavorited={true}
                        mainImage={favorite.property_main_image}
                        onFavoriteToggle={(propertyId, isFavorite) => {
                          // Solo eliminar si explícitamente se desmarca
                          console.log('💗 onFavoriteToggle desde favoritos - propertyId:', propertyId, 'isFavorite:', isFavorite)
                          if (!isFavorite) {
                            console.log('🗑️ Eliminando favorito desde callback')
                            handleRemoveFavorite(favorite.id)
                          }
                        }}
                      />
                    </div>

                    {/* Notas (si existen) */}
                    {favorite.notes && (
                      <div className="mt-2 p-3 bg-white rounded-lg border border-gray-200">
                        <p className="text-sm text-gray-600 italic">"{favorite.notes}"</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center space-x-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Anterior
                </button>
                <span className="px-4 py-2 bg-white border border-gray-300 rounded-lg">
                  Página {page} de {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <Heart className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No tienes favoritos todavía</h2>
            <p className="text-gray-600 mb-8">
              Explora propiedades y guarda las que te interesen haciendo clic en el corazón
            </p>
            <button
              onClick={() => router.push('/properties')}
              className="inline-block bg-primary text-black px-8 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              Explorar Propiedades
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

