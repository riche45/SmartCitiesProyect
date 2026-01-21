'use client'

import { useEffect, useState } from 'react'
import { Loader2, Calendar, Home, Euro, Clock4 } from 'lucide-react'
import { getMySubscriptions } from '@/lib/api'
import type { SubscriptionResponse } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'

export default function SubscriptionsPage() {
  const { isAuthenticated } = useAuth()
  const [subs, setSubs] = useState<SubscriptionResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) return
    const fetchSubs = async () => {
      setIsLoading(true)
      const res = await getMySubscriptions()
      if (res.data) setSubs(res.data.items)
      setIsLoading(false)
    }
    fetchSubs()
  }, [isAuthenticated])

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-700">Inicia sesión para ver tus suscripciones.</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 sm:py-10 px-3 sm:px-4">
      <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Mis Suscripciones</h1>
          <p className="text-sm sm:text-base text-gray-600">Gestiona tus suscripciones por m².</p>
        </div>

        {subs.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-6 sm:p-8 text-center">
            <p className="text-gray-700 mb-4">Aún no tienes suscripciones.</p>
            <Link href="/properties" className="text-primary font-semibold">Ver propiedades</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {subs.map((sub) => (
              <div key={sub.id} className="bg-white rounded-xl shadow p-4 sm:p-5 space-y-3">
                <div className="flex items-start sm:items-center gap-2 sm:gap-3">
                  <Home className="w-5 h-5 text-primary flex-shrink-0 mt-0.5 sm:mt-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 font-medium truncate">Propiedad #{sub.property_id}</p>
                    <p className="text-xs text-gray-500">ID: {sub.id}</p>
                  </div>
                  <span className="px-2 sm:px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary whitespace-nowrap">
                    {sub.status}
                  </span>
                </div>
                
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Clock4 className="w-4 h-4 text-gray-500 flex-shrink-0" />
                    <span className="truncate">{sub.square_meters} m² • {sub.billing_cycle}</span>
                  </div>
                  
                  <div className="flex items-start gap-2 text-gray-700">
                    <Euro className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-1 min-w-0">
                      <span className="whitespace-nowrap">€{Number(sub.price_per_sqm).toLocaleString('es-ES')}/m²</span>
                      <span className="hidden sm:inline">→</span>
                      <span className="font-semibold text-primary whitespace-nowrap">€{Number(sub.monthly_payment).toLocaleString('es-ES')}/mes</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="w-4 h-4 text-gray-500 flex-shrink-0" />
                    <span className="truncate">
                      Inicio: {sub.start_date ? new Date(sub.start_date).toLocaleDateString('es-ES') : 'N/D'}
                    </span>
                  </div>
                  
                  {sub.end_date && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <Calendar className="w-4 h-4 text-gray-500 flex-shrink-0" />
                      <span className="truncate">
                        Fin: {new Date(sub.end_date).toLocaleDateString('es-ES')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

