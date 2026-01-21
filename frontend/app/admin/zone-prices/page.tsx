'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Plus,
  Edit,
  Trash2,
  Search,
  MapPin,
  Euro,
  Loader2,
  Check,
  X,
  AlertCircle,
  Info,
  Save,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import {
  getZoneRentalPrices,
  createZoneRentalPrice,
  updateZoneRentalPrice,
  deleteZoneRentalPrice,
  type ZoneRentalPrice,
  type ZoneRentalPriceCreate,
  type ZoneRentalPriceUpdate,
} from '@/lib/api/services/zone-rental-prices'

export default function ZonePricesAdminPage() {
  const router = useRouter()
  const { user, isAuthenticated, authLoading } = useAuth()
  const [zones, setZones] = useState<ZoneRentalPrice[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showInactive, setShowInactive] = useState(false)
  
  // Modal states
  const [showModal, setShowModal] = useState(false)
  const [editingZone, setEditingZone] = useState<ZoneRentalPrice | null>(null)
  const [formData, setFormData] = useState<ZoneRentalPriceCreate>({
    zone_name: '',
    zone_key: '',
    price_per_sqm: 0,
    is_active: true,
    notes: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Verificar permisos de admin
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login?redirect=/admin/zone-prices')
        return
      }
      if (user?.role !== 'admin') {
        router.push('/')
        return
      }
      loadZones()
    }
  }, [isAuthenticated, authLoading, user, router])

  const loadZones = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const result = await getZoneRentalPrices(showInactive)
      if (result.error) {
        throw new Error(result.error.detail || 'Error al cargar precios')
      }
      setZones(result.data?.items || [])
    } catch (err) {
      console.error('Error loading zones:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadZones()
    }
  }, [showInactive])

  const handleOpenModal = (zone?: ZoneRentalPrice) => {
    if (zone) {
      setEditingZone(zone)
      setFormData({
        zone_name: zone.zone_name,
        zone_key: zone.zone_key,
        price_per_sqm: zone.price_per_sqm,
        is_active: zone.is_active,
        notes: zone.notes || '',
      })
    } else {
      setEditingZone(null)
      setFormData({
        zone_name: '',
        zone_key: '',
        price_per_sqm: 0,
        is_active: true,
        notes: '',
      })
    }
    setSubmitError(null)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingZone(null)
    setSubmitError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      if (editingZone) {
        // Actualizar
        const updateData: ZoneRentalPriceUpdate = {
          zone_name: formData.zone_name,
          zone_key: formData.zone_key,
          price_per_sqm: formData.price_per_sqm,
          is_active: formData.is_active,
          notes: formData.notes,
        }
        const result = await updateZoneRentalPrice(editingZone.id, updateData)
        if (result.error) {
          throw new Error(result.error.detail || 'Error al actualizar precio')
        }
      } else {
        // Crear
        const result = await createZoneRentalPrice(formData)
        if (result.error) {
          throw new Error(result.error.detail || 'Error al crear precio')
        }
      }
      
      handleCloseModal()
      loadZones()
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (zoneId: number) => {
    if (!confirm('¿Estás seguro de eliminar este precio de zona? Esta acción no se puede deshacer.')) {
      return
    }

    try {
      const result = await deleteZoneRentalPrice(zoneId)
      if (result.error) {
        throw new Error(result.error.detail || 'Error al eliminar precio')
      }
      loadZones()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al eliminar')
    }
  }

  const filteredZones = zones.filter((zone) =>
    zone.zone_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    zone.zone_key.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando...</p>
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
              Precios de Alquiler por Zona
            </h1>
            <p className="text-gray-600">
              Gestiona los precios de alquiler tradicional por zona para comparación con suscripciones
            </p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-primary text-black px-6 py-3 rounded-xl font-bold hover:bg-primary/90 transition-all shadow-md hover:shadow-lg"
          >
            <Plus className="w-5 h-5" />
            Nueva Zona
          </button>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por nombre o clave..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(e) => setShowInactive(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span className="text-sm text-gray-700">Mostrar inactivos</span>
            </label>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-red-800">{error}</p>
            </div>
          </div>
        )}

        {/* Lista de zonas */}
        {filteredZones.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              No se encontraron zonas
            </h2>
            <p className="text-gray-600 mb-6">
              {searchTerm
                ? 'Intenta ajustar los filtros de búsqueda'
                : 'Comienza creando tu primera zona'}
            </p>
            {!searchTerm && (
              <button
                onClick={() => handleOpenModal()}
                className="inline-flex items-center gap-2 bg-primary text-black px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Crear Zona
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredZones.map((zone) => (
              <div
                key={zone.id}
                className={`bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-all ${
                  !zone.is_active ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                      {zone.zone_name}
                    </h3>
                    <p className="text-sm text-gray-500">Clave: {zone.zone_key}</p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      zone.is_active
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {zone.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                </div>

                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Euro className="w-5 h-5 text-primary" />
                    <span className="text-2xl font-bold text-primary">
                      €{zone.price_per_sqm.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-sm text-gray-600">/m²/mes</span>
                  </div>
                  {zone.notes && (
                    <p className="text-xs text-gray-500 mt-2">{zone.notes}</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenModal(zone)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(zone.id)}
                    className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-semibold hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal Crear/Editar */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingZone ? 'Editar Zona' : 'Nueva Zona'}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nombre de la Zona *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.zone_name}
                    onChange={(e) =>
                      setFormData({ ...formData, zone_name: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Ej: Madrid"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Clave Única *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.zone_key}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        zone_key: e.target.value.toLowerCase().replace(/\s+/g, '-'),
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Ej: madrid"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Se convertirá automáticamente a minúsculas y sin espacios
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Precio por m²/mes (€) *
                  </label>
                  <div className="relative">
                    <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formData.price_per_sqm}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          price_per_sqm: Number(e.target.value),
                        })
                      }
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) =>
                        setFormData({ ...formData, is_active: e.target.checked })
                      }
                      className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span className="text-sm font-semibold text-gray-700">
                      Zona activa
                    </span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Notas (opcional)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Notas adicionales sobre esta zona..."
                  />
                </div>

                {submitError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-sm text-red-800">{submitError}</p>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    disabled={isSubmitting}
                    className="px-6 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary text-black font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        {editingZone ? 'Actualizar' : 'Crear'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

