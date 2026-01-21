'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2, Home, Building2, Filter, RefreshCw, ArrowRight, Euro } from 'lucide-react'

import { useAuth } from '@/contexts/AuthContext'
import type { PropertyListResponse } from '@/lib/api/types'
import { getProperties } from '@/lib/api'

type AdminProperty = {
  id: number
  title: string
  city: string
  listing_type: string
  main_image?: string | null
  price: number
  bedrooms?: number | null
  bathrooms?: number | null
  square_meters?: number | null
  is_subscription_available?: boolean
  subscription_price_per_sqm?: number
}

export default function AdminPropertiesPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isAuthenticated, authLoading } = useAuth()

  const [data, setData] = useState<PropertyListResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  const listingLabels: Record<string, string> = {
    sale: 'Venta',
    rent: 'Alquiler',
    subscription: 'Suscripción',
    rent_to_own: 'Alq. con opción',
  }

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'admin')) {
      router.push('/')
    }
  }, [authLoading, isAuthenticated, user, router])

  const loadProperties = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const page = Number(searchParams.get('page') || '1')

      const result = await getProperties({
        page,
        page_size: 20,
        listing_type: typeFilter === 'all' ? undefined : (typeFilter as any),
      })

      if (result.error) {
        throw new Error(result.error.detail || 'Error al cargar propiedades')
      }

      setData(result.data || null)
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Error al cargar propiedades')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadProperties()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user, statusFilter, typeFilter, searchParams])

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb  -4" />
          <p className="text-gray-600">Cargando propiedades...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-width-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Gestión de Propiedades
            </h1>
            <p className="text-gray-600">
              Revisa y edita las propiedades de todos los agentes.
            </p>
          </div>
          <button
            onClick={loadProperties}
            className="inline-flex items-center gap-2 px  -4 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-100"
          >
            <RefreshCw className="w-4 h-4" />
            Actualizar
          </button>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-gray-600">
            <Filter className="w-4 h-4" />
            <span className="font-medium text-sm">Filtros rápidos</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            >
              <option value="all">Todos los tipos</option>
              <option value="sale">Venta</option>
              <option value="rent">Alquiler</option>
              <option value="subscription">Suscripción</option>
              <option value="rent_to_own">Alquiler con opción</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            >
              <option value="all">Todos los estados</option>
              <option value="active">Activas</option>
              <option value="pending">Pendientes</option>
              <option value="sold">Vendidas</option>
              <option value="rented">Alquiladas</option>
            </select>
          </div>
        </div>

        {/* Contenido */}
        {error && (
          <div className="max-w-md mx-auto mb-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
              {error}
            </div>
          </div>
        )}

        {data && data.items.length > 0 ? (
          // Cast to AdminProperty to permitir campos opcionales de suscripción
          // que pueden venir en el payload aunque no estén en el tipo base.
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(data.items as AdminProperty[]).map((property) => (
              <div
                key={property.id}
                className="bg-white rounded-xl shadow-md p-4 flex flex-col justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                    {property.main_image ? (
                      <img
                        src={property.main_image}
                        alt={property.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Home className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h2 className="font-semibold text-gray-900 line-clamp-2">
                      {property.title}
                    </h2>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                      <Building2 className="w-4 h-4" />
                      {property.city}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2 items-center text-xs">
                      <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-700">
                        {listingLabels[property.listing_type] ?? property.listing_type}
                      </span>
                      {property.is_subscription_available && property.subscription_price_per_sqm && (
                        <span className="px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 flex items-center gap-1">
                          <Euro className="w-3 h-3" />
                          {property.subscription_price_per_sqm.toLocaleString('es-ES')} €/m²
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1">
                      <span className="font-medium">Precio:</span>
                      <span>€{property.price.toLocaleString('es-ES')}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <span>{property.bedrooms ?? '-'} hab</span>
                      <span>•</span>
                      <span>{property.bathrooms ?? '-'} baños</span>
                      <span>•</span>
                      <span>{property.square_meters ?? '-'} m²</span>
                    </div>
                  </div>
                  <Link
                    href={`/agent/properties/edit/${property.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-primary text-primary text-xs font-medium hover:bg-primary/5"
                  >
                    Editar
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="max-w-xl mx-auto mt-10">
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <Home className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <h2 className="text-lg font-semibold text-gray-900 mb-1">
                No se encontraron propiedades
              </h2>
              <p className="text-sm text-gray-600">
                Aún no hay propiedades registradas o no coinciden con los filtros.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


