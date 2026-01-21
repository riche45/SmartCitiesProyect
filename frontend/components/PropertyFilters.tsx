'use client'

import { useState } from 'react'
import { Filter, X } from 'lucide-react'

export interface FilterValues {
  priceMin?: number
  priceMax?: number
  surfaceMin?: number
  surfaceMax?: number
  bedrooms?: number
  bathrooms?: number
  propertyType?: string
  energyCertificate?: string
  subscriptionOnly?: boolean
}

interface PropertyFiltersProps {
  filters: FilterValues
  onFiltersChange: (filters: FilterValues) => void
  onClose?: () => void
}

export default function PropertyFilters({ filters, onFiltersChange, onClose }: PropertyFiltersProps) {
  const [localFilters, setLocalFilters] = useState<FilterValues>(filters)

  const handleChange = (key: keyof FilterValues, value: any) => {
    const updated = { ...localFilters, [key]: value }
    setLocalFilters(updated)
  }

  const handleApply = () => {
    onFiltersChange(localFilters)
    onClose?.()
  }

  const handleClear = () => {
    const cleared = {}
    setLocalFilters(cleared)
    onFiltersChange(cleared)
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-gray-700" />
          <h3 className="font-bold text-lg">Filtros</h3>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* Rango de Precio */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Rango de Precio (€)
          </label>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Mínimo"
              value={localFilters.priceMin || ''}
              onChange={(e) => handleChange('priceMin', e.target.value ? Number(e.target.value) : undefined)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Máximo"
              value={localFilters.priceMax || ''}
              onChange={(e) => handleChange('priceMax', e.target.value ? Number(e.target.value) : undefined)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>

        {/* Superficie */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Superficie (m²)
          </label>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Mínimo"
              value={localFilters.surfaceMin || ''}
              onChange={(e) => handleChange('surfaceMin', e.target.value ? Number(e.target.value) : undefined)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Máximo"
              value={localFilters.surfaceMax || ''}
              onChange={(e) => handleChange('surfaceMax', e.target.value ? Number(e.target.value) : undefined)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>

        {/* Habitaciones */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Habitaciones
          </label>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                onClick={() => handleChange('bedrooms', localFilters.bedrooms === num ? undefined : num)}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  localFilters.bedrooms === num
                    ? 'bg-primary border-primary text-black font-medium'
                    : 'border-gray-300 hover:border-primary'
                }`}
              >
                {num}+
              </button>
            ))}
          </div>
        </div>

        {/* Baños */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Baños
          </label>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((num) => (
              <button
                key={num}
                onClick={() => handleChange('bathrooms', localFilters.bathrooms === num ? undefined : num)}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  localFilters.bathrooms === num
                    ? 'bg-primary border-primary text-black font-medium'
                    : 'border-gray-300 hover:border-primary'
                }`}
              >
                {num}+
              </button>
            ))}
          </div>
        </div>

        {/* Tipo de Propiedad */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de Propiedad
          </label>
          <select
            value={localFilters.propertyType || ''}
            onChange={(e) => handleChange('propertyType', e.target.value || undefined)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="">Todos los tipos</option>
            <option value="apartment">Apartamento</option>
            <option value="house">Casa</option>
            <option value="studio">Estudio</option>
            <option value="penthouse">Ático</option>
            <option value="office">Oficina</option>
          </select>
        </div>

        {/* Certificación Energética */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Certificación Energética
          </label>
          <div className="flex flex-wrap gap-2">
            {['A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G'].map((cert) => (
              <button
                key={cert}
                onClick={() => handleChange('energyCertificate', localFilters.energyCertificate === cert ? undefined : cert)}
                className={`px-3 py-2 rounded-lg border transition-colors ${
                  localFilters.energyCertificate === cert
                    ? 'bg-primary border-primary text-black font-medium'
                    : 'border-gray-300 hover:border-primary'
                }`}
              >
                {cert}
              </button>
            ))}
          </div>
        </div>

        {/* Solo suscripción */}
        <div>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={localFilters.subscriptionOnly || false}
              onChange={(e) => handleChange('subscriptionOnly', e.target.checked)}
              className="w-4 h-4 text-secondary focus:ring-secondary border-gray-300 rounded"
            />
            <span className="text-sm font-medium text-gray-700">
              Solo propiedades con suscripción
            </span>
          </label>
        </div>
      </div>

      {/* Botones */}
      <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
        <button
          onClick={handleClear}
          className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
        >
          Limpiar
        </button>
        <button
          onClick={handleApply}
          className="flex-1 px-4 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
        >
          Aplicar Filtros
        </button>
      </div>
    </div>
  )
}

