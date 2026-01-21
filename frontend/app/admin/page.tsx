'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  MapPin,
  Euro,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export default function AdminDashboardPage() {
  const router = useRouter()
  const { user, isAuthenticated, authLoading } = useAuth()

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login?redirect=/admin')
        return
      }
      if (user?.role !== 'admin') {
        router.push('/')
      }
    }
  }, [authLoading, isAuthenticated, user, router])

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-600">Cargando panel de administración...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-10 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3">
              <ShieldCheck className="w-4 h-4" />
              Panel de Administración
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
              Hola, {user.full_name || user.email.split('@')[0]}
            </h1>
            <p className="text-gray-600">
              Gestiona la configuración avanzada de Viennify desde un solo lugar.
            </p>
          </div>
        </div>

        {/* Grid principal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tarjeta: Precios por zona */}
          <Link
            href="/admin/zone-prices"
            className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all border border-gray-100 p-6 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Precios por Zona
                  </h2>
                  <p className="text-xs text-gray-500">
                    Configura precios de alquiler tradicional por ciudad
                  </p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Estos precios se usan en la calculadora de suscripción para mostrar
              el ahorro frente al mercado tradicional.
            </p>
            <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-500">
              <span>Herramientas de conversión</span>
              <span className="inline-flex items-center gap-1 text-primary font-semibold">
                Abrir módulo
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </Link>

          {/* Tarjeta placeholder: Estadísticas */}
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 flex flex-col justify-between opacity-70">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Estadísticas (próximamente)
                </h2>
                <p className="text-xs text-gray-500">
                  Panel con métricas clave de la plataforma
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Visualiza el rendimiento de las suscripciones, leads generados y
              actividad de los agentes en tiempo real.
            </p>
            <div className="mt-auto pt-3 border-t border-gray-100 text-xs text-gray-400">
              En construcción
            </div>
          </div>

          {/* Tarjeta placeholder: Gestión avanzada */}
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 flex flex-col justify-between opacity-70">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                <Euro className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Configuración avanzada
                </h2>
                <p className="text-xs text-gray-500">
                  Reglas de negocio y automatizaciones
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Define reglas de pricing dinámico, campañas especiales y otras
              opciones avanzadas para próximos sprints.
            </p>
            <div className="mt-auto pt-3 border-t border-gray-100 text-xs text-gray-400">
              En planificación
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


