'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { TrendingUp, Calendar, MapPin, Home, AlertCircle, Loader2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { getMyValuations } from '@/lib/api'
import type { ValuationListResponse } from '@/lib/api'

export default function MyValuationsPage() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const [valuations, setValuations] = useState<ValuationListResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login?redirect=/my-valuations')
      return
    }

    if (isAuthenticated) {
      fetchValuations()
    }
  }, [isAuthenticated, authLoading, router])

  const fetchValuations = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await getMyValuations(1, 20)
      
      if (result.data) {
        setValuations(result.data)
      } else if (result.error) {
        setError(result.error.detail || 'Error al cargar valoraciones')
      }
    } catch (err) {
      console.error('Error fetching valuations:', err)
      setError('Error al cargar tus valoraciones')
    } finally {
      setIsLoading(false)
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando tus valoraciones...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-md p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchValuations}
            className="bg-primary text-black px-6 py-2 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Mis Valoraciones
          </h1>
          <p className="text-gray-600">
            Historial completo de todas las propiedades que has valorado con Viennify
          </p>
        </div>

        {/* Stats rápidas */}
        {valuations && valuations.total > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Valoraciones</p>
                  <p className="text-3xl font-bold text-gray-900">{valuations.total}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-primary" />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Valor Total Estimado</p>
                  <p className="text-2xl font-bold text-gray-900">
                    €{valuations.items.reduce((sum, v) => sum + parseFloat(v.estimated_value || '0'), 0).toLocaleString('es-ES')}
                  </p>
                </div>
                <Home className="w-10 h-10 text-secondary" />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Última Valoración</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {new Date(valuations.items[0]?.created_at).toLocaleDateString('es-ES')}
                  </p>
                </div>
                <Calendar className="w-10 h-10 text-success" />
              </div>
            </div>
          </div>
        )}

        {/* Lista de valoraciones */}
        {valuations && valuations.items.length > 0 ? (
          <div className="space-y-4">
            {valuations.items.map((valuation) => {
              const estimatedValue = parseFloat(valuation.estimated_value || '0')
              const createdDate = new Date(valuation.created_at)
              
              return (
                <div
                  key={valuation.id}
                  className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="w-5 h-5 text-primary" />
                        <h3 className="text-lg font-bold text-gray-900">
                          {valuation.city}
                        </h3>
                        <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full">
                          {valuation.property_type}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>{valuation.square_meters}m²</span>
                        <span>•</span>
                        <span>{createdDate.toLocaleDateString('es-ES', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-sm text-gray-600 mb-1">Valor Estimado</p>
                        <p className="text-2xl font-bold text-primary">
                          €{estimatedValue.toLocaleString('es-ES')}
                        </p>
                      </div>
                      
                      <div className={`px-4 py-2 rounded-lg font-semibold text-sm ${
                        valuation.status === 'completed' 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {valuation.status === 'completed' ? '✅ Completada' : '⏳ Pendiente'}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Aún no has valorado ninguna propiedad
            </h2>
            <p className="text-gray-600 mb-6">
              Obtén una valoración instantánea con nuestra IA y descubre cuánto vale tu propiedad
            </p>
            <button
              onClick={() => router.push('/valuation')}
              className="bg-primary text-black px-8 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors"
            >
              Valorar mi Propiedad
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

