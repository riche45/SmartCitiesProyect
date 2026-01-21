'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard,
  Home,
  TrendingUp,
  Users,
  Eye,
  Heart,
  Plus,
  Edit,
  Trash2,
  MapPin,
  Euro,
  Loader2,
  AlertCircle,
  Calendar,
  Phone,
  Mail,
  Building2,
  MessageSquare,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export default function AgentDashboardPage() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({
    totalProperties: 0,
    activeListings: 0,
    totalViews: 0,
    totalFavorites: 0,
    pendingLeads: 0,
    valuations: 0,
  })

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login?redirect=/agent/dashboard')
        return
      }

      if (user?.role !== 'agent' && user?.role !== 'admin') {
        router.push('/')
        return
      }

      // TODO: Cargar estadísticas reales del backend
      // Por ahora usamos datos mock
      setTimeout(() => {
        setStats({
          totalProperties: 12,
          activeListings: 8,
          totalViews: 1543,
          totalFavorites: 87,
          pendingLeads: 5,
          valuations: 23,
        })
        setIsLoading(false)
      }, 500)
    }
  }, [isAuthenticated, authLoading, user, router])

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                Panel de Agente
              </h1>
              <p className="text-gray-600 mt-1">
                Bienvenido de nuevo, <span className="font-semibold">{user?.full_name || user?.email}</span>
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
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Total Propiedades */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Home className="w-6 h-6 text-primary" />
              </div>
              <span className="text-sm text-gray-500">Total</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-1">
              {stats.totalProperties}
            </h3>
            <p className="text-sm text-gray-600">Propiedades publicadas</p>
          </div>

          {/* Listings Activos */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Building2 className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-sm text-green-600 font-semibold">Activos</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-1">
              {stats.activeListings}
            </h3>
            <p className="text-sm text-gray-600">Propiedades activas</p>
          </div>

          {/* Total Vistas */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Eye className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-sm text-gray-500">Este mes</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-1">
              {stats.totalViews.toLocaleString()}
            </h3>
            <p className="text-sm text-gray-600">Vistas totales</p>
          </div>

          {/* Favoritos */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-red-100 rounded-lg">
                <Heart className="w-6 h-6 text-red-600" />
              </div>
              <span className="text-sm text-gray-500">Total</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-1">
              {stats.totalFavorites}
            </h3>
            <p className="text-sm text-gray-600">Favoritos recibidos</p>
          </div>

          {/* Leads Pendientes */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow border-2 border-orange-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
              <span className="px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded-full">
                ¡Nuevo!
              </span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-1">
              {stats.pendingLeads}
            </h3>
            <p className="text-sm text-gray-600">Leads pendientes</p>
          </div>

          {/* Valoraciones */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-sm text-gray-500">Total</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-1">
              {stats.valuations}
            </h3>
            <p className="text-sm text-gray-600">Valoraciones realizadas</p>
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Acciones Rápidas</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Link
              href="/agent/properties/new"
              className="flex items-center gap-3 p-4 bg-primary/5 hover:bg-primary/10 rounded-lg transition-colors group"
            >
              <Plus className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-gray-900">Nueva Propiedad</span>
            </Link>

            <Link
              href="/agent/properties"
              className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group"
            >
              <Home className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-gray-900">Mis Propiedades</span>
            </Link>

            <Link
              href="/agent/leads"
              className="flex items-center gap-3 p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors group"
            >
              <Users className="w-5 h-5 text-orange-600 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-gray-900">Leads</span>
            </Link>

            <Link
              href="/agent/valuations"
              className="flex items-center gap-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors group"
            >
              <TrendingUp className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-gray-900">Valoraciones</span>
            </Link>

            <Link
              href="/conversations"
              className="flex items-center gap-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors group"
            >
              <MessageSquare className="w-5 h-5 text-green-600 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-gray-900">Conversaciones</span>
            </Link>
          </div>
        </div>

        {/* Propiedades Recientes (Mock) */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Propiedades Recientes</h2>
            <Link
              href="/agent/properties"
              className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
            >
              Ver todas →
            </Link>
          </div>

          <div className="text-center py-12">
            <Home className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">
              Aún no has publicado ninguna propiedad
            </p>
            <Link
              href="/agent/properties/new"
              className="inline-flex items-center gap-2 bg-primary text-black px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Publicar Primera Propiedad
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

