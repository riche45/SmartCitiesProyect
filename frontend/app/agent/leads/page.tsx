'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Users,
  Phone,
  Mail,
  MapPin,
  Clock,
  Filter,
  Search,
  CheckCircle,
  AlertTriangle,
  Archive,
  Loader2,
  ArrowLeft,
  Euro,
  Building2,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { getAgentLeads, updateLead } from '@/lib/api'
import type { AgentLead, LeadStatus } from '@/lib/api'

const statusLabels: Record<LeadStatus, string> = {
  new: 'Nuevo',
  contacted: 'Contactado',
  qualified: 'Calificado',
  nurturing: 'Nurturing',
  converted: 'Convertido',
  inactive: 'Inactivo',
  archived: 'Archivado',
}

const statusColors: Record<LeadStatus, string> = {
  new: 'bg-primary/10 text-primary border border-primary/30',
  contacted: 'bg-blue-50 text-blue-700 border border-blue-200',
  qualified: 'bg-green-50 text-green-700 border border-green-200',
  nurturing: 'bg-purple-50 text-purple-700 border border-purple-200',
  converted: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  inactive: 'bg-gray-100 text-gray-700 border border-gray-200',
  archived: 'bg-orange-50 text-orange-700 border border-orange-200',
}

export default function AgentLeadsPage() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const [initialLoading, setInitialLoading] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [leads, setLeads] = useState<AgentLead[]>([])
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 20
  const [total, setTotal] = useState(0)
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login?redirect=/agent/leads')
        return
      }
      if (user?.role !== 'agent' && user?.role !== 'admin') {
        router.push('/')
        return
      }

      const fetchLeads = async () => {
        if (initialLoading) {
          setInitialLoading(true)
        } else {
          setIsFetching(true)
        }
        const searchParam = searchTerm.trim().length >= 2 ? searchTerm.trim() : undefined
        const res = await getAgentLeads(
          page,
          pageSize,
          statusFilter === 'all' ? undefined : statusFilter,
          searchParam
        )
        if (res.data) {
          setLeads(res.data.items)
          setTotal(res.data.total)
        } else if (res.error) {
          console.error('Error fetching leads', res.error)
        }
        setInitialLoading(false)
        setIsFetching(false)
      }

      fetchLeads()
    }
  }, [authLoading, isAuthenticated, router, user?.role, page, statusFilter, searchTerm])

  const handleStatus = async (id: number, status: LeadStatus) => {
    const prev = [...leads]
    setLeads((lst) => lst.map((l) => (l.id === id ? { ...l, status } : l)))
    const res = await updateLead(id, { status })
    if (res.error || !res.data) {
      // revert
      setLeads(prev)
    } else {
      setLeads((lst) => lst.map((l) => (l.id === id ? res.data! : l)))
    }
  }

  const filteredLeads = leads

  if (authLoading || initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando leads...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <button
              onClick={() => router.push('/agent/dashboard')}
              className="text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Volver al panel
            </button>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Leads</h1>
            <p className="text-gray-600 mt-1">Gestiona y prioriza tus contactos</p>
          </div>
          <div className="bg-white rounded-xl shadow-md px-4 py-3 flex items-center gap-3">
            <Users className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xs text-gray-500">Leads totales</p>
              <p className="text-lg font-bold text-gray-900">{total}</p>
            </div>
          </div>
          {isFetching && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              Actualizando...
            </div>
          )}
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setPage(1)
              }}
              placeholder="Buscar por nombre, email, ciudad o propiedad..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as LeadStatus | 'all')
                setPage(1)
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="all">Todos los estados</option>
              <option value="new">Nuevos</option>
              <option value="contacted">Contactados</option>
              <option value="qualified">Calificados</option>
              <option value="nurturing">Nurturing</option>
              <option value="converted">Convertidos</option>
              <option value="inactive">Inactivos</option>
              <option value="archived">Archivados</option>
            </select>
          </div>
        </div>

        {/* Lista de leads */}
        {filteredLeads.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">No hay leads con estos filtros</h2>
            <p className="text-gray-600">Ajusta la búsqueda o espera nuevos contactos.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredLeads.map((lead) => (
              <div
                key={lead.id}
                className="bg-white rounded-xl shadow-md p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[lead.status]}`}>
                      {statusLabels[lead.status]}
                    </span>
                    {lead.assigned_to && (
                      <span className="text-xs text-gray-500 px-2 py-1 rounded-full bg-gray-100">
                        Asignado: {lead.assigned_to}
                      </span>
                    )}
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(lead.created_at).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{lead.full_name || lead.email}</h3>
                  <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      {lead.email}
                    </span>
                    {lead.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        {lead.phone}
                      </span>
                    )}
                    {lead.preferred_city && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {lead.preferred_city}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-700 flex flex-wrap gap-3">
                    {lead.property_type_preference && (
                      <span className="flex items-center gap-1">
                        <Building2 className="w-4 h-4" />
                        Tipo: {lead.property_type_preference}
                      </span>
                    )}
                    {lead.monthly_budget && (
                      <span className="flex items-center gap-1">
                        <Euro className="w-4 h-4" />
                        Presupuesto: €{lead.monthly_budget.toLocaleString('es-ES')}
                      </span>
                    )}
                  </div>
                  {lead.notes && <p className="text-sm text-gray-600">🗒️ {lead.notes}</p>}
                </div>

                {/* Acciones */}
                <div className="flex flex-wrap gap-2">
                  {lead.status !== 'contacted' && (
                    <button
                      onClick={() => handleStatus(lead.id, 'contacted')}
                      className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-semibold hover:bg-blue-100 transition-colors flex items-center gap-1"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Contactado
                    </button>
                  )}
                  {lead.status !== 'qualified' && (
                    <button
                      onClick={() => handleStatus(lead.id, 'qualified')}
                      className="px-3 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-semibold hover:bg-green-100 transition-colors flex items-center gap-1"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Calificado
                    </button>
                  )}
                  {lead.status !== 'archived' && (
                    <button
                      onClick={() => handleStatus(lead.id, 'archived')}
                      className="px-3 py-2 bg-orange-50 text-orange-700 rounded-lg text-sm font-semibold hover:bg-orange-100 transition-colors flex items-center gap-1"
                    >
                      <Archive className="w-4 h-4" />
                      Archivar
                    </button>
                  )}
                  {lead.status !== 'nurturing' && (
                    <button
                      onClick={() => handleStatus(lead.id, 'nurturing')}
                      className="px-3 py-2 bg-purple-50 text-purple-700 rounded-lg text-sm font-semibold hover:bg-purple-100 transition-colors flex items-center gap-1"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Nurturing
                    </button>
                  )}
                  {lead.status !== 'converted' && (
                    <button
                      onClick={() => handleStatus(lead.id, 'converted')}
                      className="px-3 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-semibold hover:bg-emerald-100 transition-colors flex items-center gap-1"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Convertido
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Paginación simple */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50"
            >
              Anterior
            </button>
            <span className="text-sm text-gray-600">
              Página {page} de {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        )}
      </div>
    </div>
  )
}


