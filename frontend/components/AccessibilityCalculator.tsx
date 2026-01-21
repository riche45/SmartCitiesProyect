'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createPortal } from 'react-dom'
import { X, Calculator, MapPin, Euro, Home, Info } from 'lucide-react'

interface CalculatorData {
  location: string
  monthlyBudget: string
  desiredM2: string
  propertyType: 'apartment' | 'house' | 'any'
  listingType: 'rent' | 'sale' | 'rent_to_own' | 'subscription'
}

export default function AccessibilityCalculator() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState<'initial' | 'results'>('initial')
  const [mounted, setMounted] = useState(false)
  const [formData, setFormData] = useState<CalculatorData>({
    location: '',
    monthlyBudget: '',
    desiredM2: '',
    propertyType: 'any',
    listingType: 'rent',
  })

  // Manejar el montaje del componente para portal
  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Guardar en base de datos cuando esté implementado
    // Por ahora, solo redirigir a búsqueda con los parámetros
    setStep('results')
    
    // Construir URL con parámetros
    const params = new URLSearchParams()
    if (formData.location) params.set('search', formData.location)
    if (formData.monthlyBudget) params.set('max_price', formData.monthlyBudget)
    if (formData.desiredM2) params.set('min_m2', formData.desiredM2)
    if (formData.propertyType !== 'any') params.set('property_type', formData.propertyType)
    if (formData.listingType) params.set('listing_type', formData.listingType)
    
    // Cerrar modal y redirigir después de un breve delay
    setTimeout(() => {
      setIsOpen(false)
      router.push(`/properties?${params.toString()}`)
    }, 1500)
  }

  const handleInputChange = (field: keyof CalculatorData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Calcular propiedades disponibles (mock - luego vendrá del backend)
  const calculateResults = () => {
    const budget = parseInt(formData.monthlyBudget) || 0
    const m2 = parseInt(formData.desiredM2) || 0
    
    // Mock calculation
    const avgPricePerM2 = 12 // €/m²/mes promedio
    const maxM2Affordable = Math.floor(budget / avgPricePerM2)
    const propertiesAvailable = Math.floor(Math.random() * 50) + 10
    
    return {
      maxM2Affordable,
      propertiesAvailable,
      avgPricePerM2,
    }
  }

  const results = calculateResults()

  // Bloquear scroll del body y manejar tecla Escape cuando el modal está abierto
  useEffect(() => {
    if (isOpen) {
      // Prevenir scroll automático al abrir el modal
      const scrollY = window.pageYOffset
      const scrollX = window.pageXOffset
      
      // Bloquear scroll del body
      document.body.style.overflow = 'hidden'
      document.body.style.position = 'fixed'
      document.body.style.top = `-${scrollY}px`
      document.body.style.left = `-${scrollX}px`
      document.body.style.right = '0'
      document.body.style.width = '100%'
      
      // Manejar tecla Escape para cerrar
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsOpen(false)
          setStep('initial')
        }
      }
      
      window.addEventListener('keydown', handleEscape)
      
      return () => {
        // Restaurar scroll del body
        const bodyScrollY = parseInt(document.body.style.top || '0', 10)
        const bodyScrollX = parseInt(document.body.style.left || '0', 10)
        
        document.body.style.overflow = ''
        document.body.style.position = ''
        document.body.style.top = ''
        document.body.style.left = ''
        document.body.style.right = ''
        document.body.style.width = ''
        
        // Restaurar la posición exacta
        window.scrollTo(Math.abs(bodyScrollX), Math.abs(bodyScrollY))
        
        window.removeEventListener('keydown', handleEscape)
      }
    }
  }, [isOpen])

  // Renderizar el modal
  const modalContent = isOpen ? (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn"
          style={{ 
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            overflow: 'hidden',
          }}
          onClick={(e) => {
            // Cerrar al hacer clic fuera del modal
            if (e.target === e.currentTarget) {
              setIsOpen(false)
              setStep('initial')
            }
          }}
        >
          <div 
            className="bg-white rounded-xl sm:rounded-2xl shadow-2xl max-w-2xl w-full flex flex-col animate-slideUp overflow-hidden"
            style={{
              maxHeight: '90vh',
              maxWidth: '100%',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex-shrink-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Calculator className="w-6 h-6 text-secondary" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 truncate">Calcula tu Accesibilidad</h2>
                  <p className="text-xs sm:text-sm text-gray-600 truncate">Encuentra propiedades dentro de tu presupuesto</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false)
                  setStep('initial')
                }}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors flex-shrink-0 ml-2"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Content - Scrollable */}
            <div 
              className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6" 
              style={{ 
                minHeight: 0,
                WebkitOverflowScrolling: 'touch'
              }}
            >
              {step === 'initial' ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Ubicación */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      Ubicación preferida
                    </label>
                    <input
                      type="text"
                      placeholder="Ciudad, barrio o código postal..."
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                    />
                  </div>

                  {/* Presupuesto mensual */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Euro className="w-4 h-4 text-primary" />
                      Presupuesto mensual disponible
                      <span className="group relative">
                        <Info className="w-4 h-4 text-gray-400 cursor-help" />
                        <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-48 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-10 pointer-events-none">
                          Ingresa el monto máximo que puedes pagar mensualmente
                        </span>
                      </span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="Ej: 800"
                        value={formData.monthlyBudget}
                        onChange={(e) => handleInputChange('monthlyBudget', e.target.value)}
                        min="300"
                        max="5000"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                        required
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">€/mes</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Ingresa una cantidad entre €300 - €5,000</p>
                  </div>

                  {/* Metros cuadrados deseados */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Home className="w-4 h-4 text-primary" />
                      Metros cuadrados deseados
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="Ej: 60"
                        value={formData.desiredM2}
                        onChange={(e) => handleInputChange('desiredM2', e.target.value)}
                        min="20"
                        max="200"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">m²</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Tamaño mínimo que necesitas</p>
                  </div>

                  {/* Tipo de propiedad */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Tipo de propiedad
                    </label>
                    <select
                      value={formData.propertyType}
                      onChange={(e) => handleInputChange('propertyType', e.target.value as any)}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                    >
                      <option value="any">Cualquiera</option>
                      <option value="apartment">Apartamento</option>
                      <option value="house">Casa</option>
                    </select>
                  </div>

                  {/* Tipo de listado */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      ¿Qué buscas?
                    </label>
                    <select
                      value={formData.listingType}
                      onChange={(e) => handleInputChange('listingType', e.target.value as any)}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                    >
                      <option value="rent">Alquiler tradicional</option>
                      <option value="subscription">Suscripción por m²</option>
                      <option value="rent_to_own">Alquiler con opción de compra</option>
                      <option value="sale">Compra</option>
                    </select>
                  </div>

                  {/* Botón submit */}
                  <button
                    type="submit"
                    className="w-full bg-secondary text-white py-4 rounded-lg font-bold text-lg hover:bg-secondary/90 transition-colors shadow-lg"
                  >
                    Calcular mi Accesibilidad
                  </button>
                </form>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calculator className="w-8 h-8 text-success" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">¡Cálculo completado!</h3>
                  <p className="text-gray-600 mb-6">Redirigiendo a propiedades disponibles...</p>
                  <div className="bg-gray-50 rounded-xl p-6 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Presupuesto:</span>
                      <span className="font-bold text-lg text-gray-900">{formData.monthlyBudget}€/mes</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Metros máximos:</span>
                      <span className="font-bold text-lg text-gray-900">{results.maxM2Affordable}m²</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Propiedades disponibles:</span>
                      <span className="font-bold text-lg text-primary">{results.propertiesAvailable}+</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
  ) : null

  return (
    <>
      {/* Botón para abrir calculadora */}
      <button
        onClick={(e) => {
          e.preventDefault()
          setIsOpen(true)
        }}
        type="button"
        className="w-full bg-gradient-to-r from-secondary to-secondary/80 text-white px-8 py-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-3 group"
      >
        <Calculator className="w-6 h-6 group-hover:scale-110 transition-transform" />
        <div className="text-left">
          <div className="text-xl font-bold">Calcula tu Accesibilidad</div>
          <div className="text-sm opacity-90">Descubre qué propiedades puedes permitirte</div>
        </div>
      </button>

      {/* Modal usando Portal para renderizar en body */}
      {mounted && modalContent && createPortal(modalContent, document.body)}
    </>
  )
}

