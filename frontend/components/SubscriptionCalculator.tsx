'use client'

import { useState, useEffect } from 'react'
import { Calculator, TrendingUp, Home, Euro, Info, Users } from 'lucide-react'
import { getSuggestedPriceForCity } from '@/lib/api/services/zone-rental-prices'

// Precio por defecto si no se encuentra en la API
const DEFAULT_RENTAL_PRICE = 25

interface SubscriptionCalculatorProps {
  propertyId: number
  propertyTitle: string
  basePricePerSqm?: number
  minSqm?: number
  maxSqm: number
  propertyPrice?: number
  city?: string // Ciudad para determinar precio de mercado por zona
  onConfirm: (data: { square_meters: number; price_per_sqm: number; interested_in_sharing?: boolean }) => Promise<void>
  onCancel?: () => void
  isLoading?: boolean
  error?: string | null
  success?: string | null
}

export default function SubscriptionCalculator({
  propertyId,
  propertyTitle,
  basePricePerSqm = 12,
  minSqm = 10,
  maxSqm,
  propertyPrice,
  city,
  onConfirm,
  onCancel,
  isLoading = false,
  error = null,
  success = null,
}: SubscriptionCalculatorProps) {
  // En esta etapa, solo se puede suscribir a la totalidad de la propiedad
  // Y el precio es fijo (no se puede modificar)
  const selectedSqm = maxSqm
  const pricePerSqm = basePricePerSqm || 12 // Precio fijo, no modificable
  const [interestedInSharing, setInterestedInSharing] = useState(false)
  
  // Mostrar pregunta de compartir solo para propiedades grandes (>60m²)
  const showSharingQuestion = maxSqm > 60
  
  // Estado para precio de alquiler tradicional
  const [traditionalRentalPricePerSqm, setTraditionalRentalPricePerSqm] = useState<number>(DEFAULT_RENTAL_PRICE)
  const [isLoadingPrice, setIsLoadingPrice] = useState(false)
  
  // Obtener precio de alquiler tradicional desde la API
  useEffect(() => {
    if (city) {
      setIsLoadingPrice(true)
      getSuggestedPriceForCity(city)
        .then((result) => {
          if (result.data?.found && result.data.suggested_price_per_sqm) {
            setTraditionalRentalPricePerSqm(result.data.suggested_price_per_sqm)
          } else {
            setTraditionalRentalPricePerSqm(DEFAULT_RENTAL_PRICE)
          }
        })
        .catch((err) => {
          console.error('Error obteniendo precio sugerido:', err)
          setTraditionalRentalPricePerSqm(DEFAULT_RENTAL_PRICE)
        })
        .finally(() => {
          setIsLoadingPrice(false)
        })
    } else {
      setTraditionalRentalPricePerSqm(DEFAULT_RENTAL_PRICE)
    }
  }, [city])

  // Calcular valores de suscripción
  const subscriptionMonthlyCost = pricePerSqm * selectedSqm
  const subscriptionYearlyCost = subscriptionMonthlyCost * 12
  
  // Calcular valores de alquiler tradicional
  const traditionalRentalMonthlyCost = traditionalRentalPricePerSqm * selectedSqm
  const traditionalRentalYearlyCost = traditionalRentalMonthlyCost * 12
  
  // Calcular ahorro vs alquiler tradicional
  const monthlySavings = traditionalRentalMonthlyCost - subscriptionMonthlyCost
  const annualSavings = traditionalRentalYearlyCost - subscriptionYearlyCost
  const savingsPercentage = traditionalRentalYearlyCost > 0 
    ? ((annualSavings / traditionalRentalYearlyCost) * 100).toFixed(1)
    : null

  const handleConfirm = async () => {
    await onConfirm({
      square_meters: selectedSqm,
      price_per_sqm: pricePerSqm,
      interested_in_sharing: showSharingQuestion ? interestedInSharing : undefined,
    })
  }

  return (
    <div className="bg-white rounded-2xl shadow-2xl overflow-hidden max-w-2xl w-full">
      {/* Header con gradiente */}
      <div className="bg-gradient-to-r from-primary via-primary/90 to-accent-blue p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-bold">Calculadora de Suscripción</h3>
              <p className="text-white/90 text-sm mt-1">
                {propertyTitle}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Precio por m² (fijo - no modificable) */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Euro className="w-4 h-4" />
            Precio por m²/mes
          </label>
          
          <div className="bg-gradient-to-r from-primary/10 to-accent-blue/10 rounded-xl p-4 border-2 border-primary/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Precio base de suscripción</p>
                <p className="text-xs text-gray-500 mt-1">
                  Precio establecido para esta propiedad
                </p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold text-primary">
                  €{pricePerSqm.toLocaleString('es-ES')}
                </span>
                <span className="text-sm text-gray-600 ml-1">/m²/mes</span>
              </div>
            </div>
          </div>
        </div>

        {/* Metros cuadrados (fijo - totalidad de la propiedad) */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Home className="w-4 h-4" />
            Metros cuadrados a suscribir
          </label>
          
          <div className="bg-gradient-to-r from-primary/10 to-accent-blue/10 rounded-xl p-4 border-2 border-primary/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Suscripción de Metros Disponibles</p>
                <p className="text-xs text-gray-500 mt-1">
                  El precio por m²/mes es el precio base de la propiedad.
                </p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold text-primary">
                  {selectedSqm}
                </span>
                <span className="text-lg text-gray-600 ml-1">m²</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pregunta sobre compartir (solo para propiedades grandes) */}
        {showSharingQuestion && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={interestedInSharing}
                    onChange={(e) => setInterestedInSharing(e.target.checked)}
                    className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      ¿Te interesaría compartir esta propiedad?
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      Si estás interesado en compartir el espacio con otras personas, lo tendremos en cuenta para facilitar la conexión con posibles compañeros de piso.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Resultados destacados */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Cuota mensual suscripción */}
          <div className="bg-gradient-to-br from-primary/10 to-accent-blue/10 rounded-xl p-5 border-2 border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <Euro className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium text-gray-600">Cuota mensual</span>
            </div>
            <p className="text-3xl font-bold text-primary mt-1">
              €{subscriptionMonthlyCost.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {pricePerSqm.toLocaleString('es-ES')} €/m² × {selectedSqm} m²
            </p>
            <p className="text-xs text-primary font-medium mt-2">
              €{subscriptionYearlyCost.toLocaleString('es-ES')}/año
            </p>
          </div>

          {/* Comparación con alquiler tradicional */}
          {traditionalRentalYearlyCost > 0 && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border-2 border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-gray-600">Ahorro vs alquiler tradicional</span>
                <div className="group relative">
                  <Info className="w-4 h-4 text-gray-400 cursor-help" />
                  <div className="absolute bottom-full right-0 mb-2 w-72 p-3 bg-gray-900 text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 shadow-xl">
                    <p className="font-semibold mb-1">¿Qué significa esto?</p>
                    <p>
                      Compara el costo de tu suscripción con el precio de alquiler tradicional en el mercado.
                    </p>
                    <p className="mt-2">
                      <strong>Alquiler tradicional estimado:</strong> €{traditionalRentalMonthlyCost.toLocaleString('es-ES')}/mes
                      <br />(€{traditionalRentalPricePerSqm.toLocaleString('es-ES')}/m²/mes × {selectedSqm} m²)
                      <br />
                      <strong>Total anual:</strong> €{traditionalRentalYearlyCost.toLocaleString('es-ES')}
                    </p>
                    <p className="mt-2 text-green-300">
                      💡 Con la suscripción pagas un precio justo y ahorras significativamente vs el mercado tradicional.
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-lg font-bold text-green-700 mt-1">
                Ahorras €{annualSavings.toLocaleString('es-ES')}/año
              </p>
              <p className="text-xs text-gray-600 mt-2">
                vs alquiler tradicional (€{traditionalRentalYearlyCost.toLocaleString('es-ES')}/año)
              </p>
              <p className="text-xs text-green-700 mt-2 font-semibold">
                {savingsPercentage}% de ahorro anual
              </p>
              <div className="mt-3 pt-3 border-t border-green-200">
                <p className="text-xs text-gray-600">Desglose mensual:</p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-gray-500">Alquiler tradicional:</span>
                  <span className="text-xs font-semibold text-gray-700">€{traditionalRentalMonthlyCost.toLocaleString('es-ES')}/mes</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-gray-500">Tu suscripción:</span>
                  <span className="text-xs font-semibold text-primary">€{subscriptionMonthlyCost.toLocaleString('es-ES')}/mes</span>
                </div>
                <div className="flex justify-between items-center mt-1 pt-1 border-t border-green-200">
                  <span className="text-xs font-semibold text-green-700">Ahorro mensual:</span>
                  <span className="text-xs font-bold text-green-700">€{monthlySavings.toLocaleString('es-ES')}/mes</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Información adicional */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-semibold mb-1">¿Cómo funciona?</p>
              <ul className="list-disc list-inside space-y-1 text-blue-800">
                <li>Suscríbete solo por los metros que necesites</li>
                <li>Pago mensual fijo sin sorpresas</li>
                <li>Flexibilidad para ajustar tu suscripción</li>
                {propertyPrice && (
                  <li>Una alternativa más accesible que la compra tradicional</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Mensajes de error/éxito */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}
        
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-green-800">{success}</p>
          </div>
        )}

        {/* Botones de acción */}
        <div className="flex justify-end gap-3 pt-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="px-6 py-3 rounded-lg border-2 border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
          )}
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className="px-6 py-3 rounded-lg bg-gradient-to-r from-primary to-accent-blue text-black font-bold hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Procesando...' : 'Confirmar Suscripción'}
          </button>
        </div>
      </div>
    </div>
  )
}

