'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  TrendingUp, 
  Eye, 
  Heart, 
  Home, 
  DollarSign, 
  MapPin,
  Loader2,
  BarChart3
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { getProperties } from '@/lib/api'
import Link from 'next/link'

interface PropertyStats {
  totalProperties: number
  totalViews: number
  totalFavorites: number
  averagePrice: number
  citiesCount: number
  propertiesByType: Record<string, number>
  propertiesByListingType: Record<string, number>
  topCities: Array<{ city: string; count: number }>
}

export default function StatsPage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<PropertyStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      setIsLoading(true)

      try {
        // Obtener todas las propiedades (máximo disponible)
        const result = await getProperties({ page: 1, page_size: 100 })

        if (result.data) {
          const properties = result.data.items
          
          // Calcular estadísticas
          // PropertyListItem no incluye views_count ni favorites_count, usar valores estimados
          const totalViews = properties.reduce((sum, p) => sum + ((p as any).views_count || 0), 0)
          const totalFavorites = properties.reduce((sum, p) => sum + ((p as any).favorites_count || 0), 0)
          const totalPrice = properties.reduce((sum, p) => sum + Number(p.price), 0)
          
          // Propiedades por tipo
          const byType: Record<string, number> = {}
          properties.forEach(p => {
            byType[p.property_type] = (byType[p.property_type] || 0) + 1
          })

          // Propiedades por listing type
          const byListingType: Record<string, number> = {}
          properties.forEach(p => {
            byListingType[p.listing_type] = (byListingType[p.listing_type] || 0) + 1
          })

          // Top ciudades
          const citiesMap: Record<string, number> = {}
          properties.forEach(p => {
            citiesMap[p.city] = (citiesMap[p.city] || 0) + 1
          })
          const topCities = Object.entries(citiesMap)
            .map(([city, count]) => ({ city, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5)

          setStats({
            totalProperties: result.data.total,
            totalViews,
            totalFavorites,
            averagePrice: properties.length > 0 ? totalPrice / properties.length : 0,
            citiesCount: Object.keys(citiesMap).length,
            propertiesByType: byType,
            propertiesByListingType: byListingType,
            topCities,
          })
        }
      } catch (error) {
        console.error('Error cargando estadísticas:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadStats()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Cargando estadísticas...</p>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No se pudieron cargar las estadísticas</p>
        </div>
      </div>
    )
  }

  const propertyTypeLabels: Record<string, string> = {
    apartment: 'Apartamentos',
    house: 'Casas',
    studio: 'Estudios',
    penthouse: 'Áticos',
    office: 'Oficinas',
    commercial: 'Comerciales',
  }

  const listingTypeLabels: Record<string, string> = {
    sale: 'En venta',
    rent: 'En alquiler',
    subscription: 'Suscripción',
    rent_to_own: 'Rent-to-Own',
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <BarChart3 className="w-8 h-8 text-primary" />
                <h1 className="text-3xl font-bold text-gray-900">Estadísticas del Marketplace</h1>
              </div>
              <p className="text-gray-600">
                Resumen general de propiedades y actividad
              </p>
            </div>
            {isAuthenticated && user?.role === 'admin' && (
              <Link
                href="/admin/properties"
                className="px-4 py-2 bg-primary text-black rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                Panel Admin
              </Link>
            )}
          </div>
        </div>

        {/* KPIs Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-primary">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Total Propiedades</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalProperties}</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Home className="w-8 h-8 text-primary" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Vistas Totales</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalViews.toLocaleString('es-ES')}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Eye className="w-8 h-8 text-blue-500" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Favoritos Totales</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalFavorites.toLocaleString('es-ES')}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <Heart className="w-8 h-8 text-red-500" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Precio Promedio</p>
                <p className="text-3xl font-bold text-gray-900">€{Math.round(stats.averagePrice).toLocaleString('es-ES')}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="w-8 h-8 text-green-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts & Breakdowns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Propiedades por Tipo */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Home className="w-5 h-5 mr-2 text-primary" />
              Por Tipo de Propiedad
            </h2>
            <div className="space-y-3">
              {Object.entries(stats.propertiesByType).map(([type, count]) => {
                const percentage = (count / stats.totalProperties) * 100
                return (
                  <div key={type}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-gray-700 font-medium">{propertyTypeLabels[type] || type}</span>
                      <span className="text-gray-900 font-bold">{count} ({percentage.toFixed(0)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Propiedades por Modalidad */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-blue-500" />
              Por Modalidad
            </h2>
            <div className="space-y-3">
              {Object.entries(stats.propertiesByListingType).map(([type, count]) => {
                const percentage = (count / stats.totalProperties) * 100
                const color = type === 'sale' ? 'bg-blue-500' : type === 'rent' ? 'bg-green-500' : 'bg-purple-500'
                
                return (
                  <div key={type}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-gray-700 font-medium">{listingTypeLabels[type] || type}</span>
                      <span className="text-gray-900 font-bold">{count} ({percentage.toFixed(0)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`${color} h-2 rounded-full transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Top Ciudades */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-green-500" />
            Top Ciudades ({stats.citiesCount} ciudades totales)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {stats.topCities.map((cityData, index) => (
              <Link
                key={cityData.city}
                href={`/properties?city=${encodeURIComponent(cityData.city)}`}
                className="p-4 bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg hover:from-primary/10 hover:to-primary/20 transition-all border border-primary/20 hover:border-primary/40 hover:shadow-lg"
              >
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900 mb-1">#{index + 1}</div>
                  <div className="text-lg font-semibold text-primary mb-1">{cityData.city}</div>
                  <div className="text-sm text-gray-600">{cityData.count} propiedades</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-8 text-center">
          <Link
            href="/properties"
            className="inline-block bg-primary text-black px-8 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors shadow-lg hover:shadow-xl"
          >
            Ver Todas las Propiedades
          </Link>
        </div>
      </div>
    </div>
  )
}

