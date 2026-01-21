'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  Home,
  Plus,
  Edit,
  Trash2,
  Eye,
  Heart,
  MapPin,
  Euro,
  Loader2,
  AlertCircle,
  Search,
  Filter,
  Grid3x3,
  List,
  ChevronDown,
  Image as ImageIcon,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { getMyProperties } from '@/lib/api'

interface AgentProperty {
  id: number
  title: string
  city: string
  price: number
  listing_type: 'sale' | 'rent' | 'rent_to_own' | 'subscription'
  property_type: string
  bedrooms: number
  bathrooms: number
  square_meters: number
  main_image: string | null
  status: 'active' | 'pending' | 'sold' | 'rented'
  views_count: number
  favorites_count: number
  created_at: string
}

export default function AgentPropertiesPage() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [properties, setProperties] = useState<AgentProperty[]>([])
  const [error, setError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login?redirect=/agent/properties')
        return
      }

      if (user?.role !== 'agent' && user?.role !== 'admin') {
        router.push('/')
        return
      }

      // Cargar propiedades del agente desde el backend
      const loadAgentProperties = async () => {
        try {
          setIsLoading(true)
          setError(null)

          // Usar la función de la API para obtener propiedades del agente
          const result = await getMyProperties(1, 50) // Página 1, 50 elementos

          if (result.error) {
            throw new Error(result.error.detail || 'Error al cargar propiedades')
          }

          // Los datos ya vienen en el formato correcto de la API
          const transformedProperties: AgentProperty[] = (result.data?.items || []).map((prop: any) => ({
            id: prop.id,
            title: prop.title,
            city: prop.city,
            price: parseFloat(prop.price), // Convertir string a number
            listing_type: prop.listing_type,
            property_type: prop.property_type,
            bedrooms: prop.bedrooms,
            bathrooms: prop.bathrooms,
            square_meters: prop.square_meters,
            main_image: prop.main_image,
            status: prop.status,
            views_count: prop.views_count || 0,
            favorites_count: prop.favorites_count || 0,
            created_at: prop.created_at,
          }))

          setProperties(transformedProperties)

        } catch (err) {
          console.error('Error cargando propiedades:', err)
          setError(err instanceof Error ? err.message : 'Error desconocido')
          setProperties([])
        } finally {
          setIsLoading(false)
        }
      }

      loadAgentProperties()
    }
  }, [isAuthenticated, authLoading, user, router])

  const filteredProperties = properties.filter((property) => {
    const matchesSearch = property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         property.city.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || property.status === statusFilter
    const matchesType = typeFilter === 'all' || property.listing_type === typeFilter
    return matchesSearch && matchesStatus && matchesType
  })

  const formatPrice = (price: number, type: string) => {
    if (type === 'rent' || type === 'rent_to_own') {
      return `€${price.toLocaleString()}/mes`
    }
    return `€${price.toLocaleString()}`
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      sold: 'bg-gray-100 text-gray-800',
      rented: 'bg-blue-100 text-blue-800',
    }
    const labels = {
      active: 'Activa',
      pending: 'Pendiente',
      sold: 'Vendida',
      rented: 'Alquilada',
    }
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    )
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando propiedades...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
              Mis Propiedades
            </h1>
            <p className="text-gray-600">
              Gestiona y administra todas tus publicaciones
            </p>
          </div>
          <Link
            href="/agent/properties/new"
            className="flex items-center gap-2 bg-primary text-black px-6 py-3 rounded-xl font-bold hover:bg-primary/90 transition-all shadow-md hover:shadow-lg"
          >
            <Plus className="w-5 h-5" />
            Nueva Propiedad
          </Link>
        </div>

        {/* Stats rápidas */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-md p-4">
            <p className="text-sm text-gray-600 mb-1">Total</p>
            <p className="text-2xl font-bold text-gray-900">{properties.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4">
            <p className="text-sm text-gray-600 mb-1">Activas</p>
            <p className="text-2xl font-bold text-green-600">
              {properties.filter(p => p.status === 'active').length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4">
            <p className="text-sm text-gray-600 mb-1">Vistas</p>
            <p className="text-2xl font-bold text-blue-600">
              {properties.reduce((sum, p) => sum + p.views_count, 0)}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4">
            <p className="text-sm text-gray-600 mb-1">Favoritos</p>
            <p className="text-2xl font-bold text-red-600">
              {properties.reduce((sum, p) => sum + p.favorites_count, 0)}
            </p>
          </div>
        </div>

        {/* Filtros y búsqueda */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Búsqueda */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por título o ciudad..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            {/* Filtro por estado */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="all">Todos los estados</option>
              <option value="active">Activas</option>
              <option value="pending">Pendientes</option>
              <option value="sold">Vendidas</option>
              <option value="rented">Alquiladas</option>
            </select>

            {/* Filtro por tipo */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="all">Todos los tipos</option>
              <option value="sale">Venta</option>
              <option value="rent">Alquiler</option>
              <option value="rent_to_own">Alquiler con opción</option>
            </select>

            {/* Toggle vista */}
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-primary text-black'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-primary text-black'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Lista de propiedades */}
        {filteredProperties.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Home className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              No se encontraron propiedades
            </h2>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                ? 'Intenta ajustar los filtros de búsqueda'
                : 'Comienza publicando tu primera propiedad'}
            </p>
            {!searchTerm && statusFilter === 'all' && typeFilter === 'all' && (
              <Link
                href="/agent/properties/new"
                className="inline-flex items-center gap-2 bg-primary text-black px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Publicar Propiedad
              </Link>
            )}
          </div>
        ) : (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
            : 'space-y-4'
          }>
            {filteredProperties.map((property) => (
              <div
                key={property.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden"
              >
                {/* Imagen */}
                <div className="relative h-48 bg-gradient-to-br from-gray-200 to-gray-300">
                  {property.main_image ? (
                    <Image
                      src={property.main_image}
                      alt={property.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Home className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-3 right-3 flex flex-col gap-2">
                    {getStatusBadge(property.status)}
                    {property.listing_type === 'subscription' && (
                      <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-lg">
                        Suscripción
                      </span>
                    )}
                  </div>
                </div>

                {/* Contenido */}
                <div className="p-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2 truncate">
                    {property.title}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                    <MapPin className="w-4 h-4" />
                    {property.city}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <span>{property.bedrooms} hab</span>
                    <span>•</span>
                    <span>{property.bathrooms} baños</span>
                    <span>•</span>
                    <span>{property.square_meters}m²</span>
                  </div>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-2xl font-bold text-primary">
                      {formatPrice(property.price, property.listing_type)}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      <span>{property.views_count}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart className="w-4 h-4" />
                      <span>{property.favorites_count}</span>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <Link
                        href={`/agent/properties/edit/${property.id}`}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-semibold hover:bg-blue-100 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                        Editar
                      </Link>
                      <button
                        onClick={() => {
                          if (confirm('¿Estás seguro de eliminar esta propiedad?')) {
                            // TODO: Implementar eliminación
                            console.log('Eliminar propiedad:', property.id)
                          }
                        }}
                        className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-semibold hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <Link
                      href={`/agent/properties/${property.id}/images`}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg font-semibold hover:bg-primary/20 transition-colors"
                    >
                      <ImageIcon className="w-4 h-4" />
                      Gestionar Imágenes
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

