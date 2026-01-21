'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Home, MapPin, Ruler, BedDouble, Bath, Calendar, Wrench, Mail, Phone, User, CheckCircle, AlertCircle } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { createValuation } from '@/lib/api'
import type { ValuationResult } from '@/lib/api'

interface ValuationFormData {
  // Ubicación
  address: string
  city: string
  postal_code: string
  neighborhood: string
  
  // Características básicas
  property_type: 'apartment' | 'house' | 'studio' | 'penthouse' | 'duplex' | ''
  square_meters: string
  bedrooms: string
  bathrooms: string
  
  // Detalles adicionales
  year_built: string
  floor: string
  has_elevator: boolean
  has_parking: boolean
  has_terrace: boolean
  has_pool: boolean
  condition: 'new' | 'excellent' | 'good' | 'needs_renovation' | ''
  
  // Descripción adicional
  additional_info: string
  
  // Contacto
  contact_name: string
  contact_email: string
  contact_phone: string
}

export default function ValuationPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [valuationResult, setValuationResult] = useState<ValuationResult | null>(null)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [showAIEffect, setShowAIEffect] = useState(false)

  const [formData, setFormData] = useState<ValuationFormData>({
    address: '',
    city: '',
    postal_code: '',
    neighborhood: '',
    property_type: '',
    square_meters: '',
    bedrooms: '',
    bathrooms: '',
    year_built: '',
    floor: '',
    has_elevator: false,
    has_parking: false,
    has_terrace: false,
    has_pool: false,
    condition: '',
    additional_info: '',
    contact_name: user?.full_name || '',
    contact_email: user?.email || '',
    contact_phone: user?.phone || '',
  })

  // Actualizar temporizador cada segundo
  useEffect(() => {
    if (submitStatus === 'success' && valuationResult) {
      const interval = setInterval(() => {
        setCurrentTime(new Date())
      }, 1000) // Actualizar cada segundo

      return () => clearInterval(interval)
    }
  }, [submitStatus, valuationResult])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked
      setFormData(prev => ({ ...prev, [name]: checked }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus('idle')
    setErrorMessage('')

    try {
      // Preparar datos para el API
      const valuationData = {
        // Location
        city: formData.city,
        neighborhood: formData.neighborhood || undefined,
        district: undefined,
        postal_code: formData.postal_code,
        address: formData.address || undefined,
        
        // Property characteristics
        property_type: formData.property_type as 'apartment' | 'house' | 'studio' | 'penthouse' | 'duplex',
        square_meters: parseFloat(formData.square_meters),
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseFloat(formData.bathrooms),
        
        // Building details
        floor_number: formData.floor ? parseInt(formData.floor) : undefined,
        year_built: formData.year_built ? parseInt(formData.year_built) : undefined,
        has_elevator: formData.has_elevator,
        
        // Condition
        condition: formData.condition as 'new' | 'excellent' | 'good' | 'needs_renovation',
        
        // Amenities
        has_parking: formData.has_parking,
        has_terrace: formData.has_terrace,
        has_pool: formData.has_pool,
        
        // Additional info
        additional_info: formData.additional_info || undefined,
        
        // Contact info
        contact_name: formData.contact_name,
        contact_email: formData.contact_email,
        contact_phone: formData.contact_phone,
      }
      
      // Mostrar efecto de IA procesando
      setShowAIEffect(true)
      
      // Simular procesamiento de IA (1.5 segundos)
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Llamar al API
      const result = await createValuation(valuationData)
      
      if (result.data) {
        setValuationResult(result.data)
        setShowAIEffect(false)
        setSubmitStatus('success')
        
        // Scroll suave al top para ver el resultado inmediatamente
        window.scrollTo({ top: 0, behavior: 'smooth' })
        
        console.log('✅ Valoración creada:', result.data)
        console.log('💰 Oferta Premium:', result.data.viennify_premium_offer)
        console.log('⏰ Expira en:', result.data.premium_offer_expires_hours, 'horas')
      } else if (result.error) {
        setShowAIEffect(false)
        throw new Error(result.error.detail || 'Error al crear valoración')
      }
      
    } catch (error) {
      console.error('Error al enviar solicitud:', error)
      setSubmitStatus('error')
      setErrorMessage(error instanceof Error ? error.message : 'Hubo un error al enviar tu solicitud. Por favor, intenta de nuevo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const propertyTypes = [
    { value: 'apartment', label: 'Apartamento' },
    { value: 'house', label: 'Casa' },
    { value: 'studio', label: 'Estudio' },
    { value: 'penthouse', label: 'Ático' },
    { value: 'duplex', label: 'Dúplex' },
  ]

  const conditions = [
    { value: 'new', label: 'Nueva construcción' },
    { value: 'excellent', label: 'Excelente estado' },
    { value: 'good', label: 'Buen estado' },
    { value: 'needs_renovation', label: 'Necesita reforma' },
  ]

  // Pantalla de "IA Procesando"
  if (showAIEffect) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center px-4">
        <div className="max-w-2xl w-full text-center">
          {/* Animación de IA */}
          <div className="relative mb-8">
            <div className="w-32 h-32 mx-auto relative">
              <div className="absolute inset-0 border-4 border-primary/30 rounded-full animate-ping"></div>
              <div className="absolute inset-0 border-4 border-primary rounded-full animate-pulse"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-5xl">🤖</span>
              </div>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-white mb-4">
            Analizando tu propiedad...
          </h2>
          
          <div className="space-y-3 text-gray-300">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
              <p className="text-lg">Analizando ubicación y mercado local</p>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <p className="text-lg">Comparando con 10,000+ propiedades similares</p>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              <p className="text-lg">Calculando valor de mercado con IA</p>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.6s' }}></div>
              <p className="text-lg">Generando oferta personalizada...</p>
            </div>
          </div>

          {/* Barra de progreso */}
          <div className="mt-8 max-w-md mx-auto">
            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-secondary animate-pulse w-full"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Mostrar resultado de valoración
  if (submitStatus === 'success' && valuationResult) {
    const estimatedValue = parseFloat(valuationResult.estimated_value || '0')
    const viennifyOffer = parseFloat(valuationResult.viennify_offer || '0')
    const premiumOffer = parseFloat(valuationResult.viennify_premium_offer || '0')
    const priceMin = parseFloat(valuationResult.price_range_min || '0')
    const priceMax = parseFloat(valuationResult.price_range_max || '0')
    
    // Calcular tiempo de expiración de oferta premium (3 días desde creación)
    const createdAt = new Date(valuationResult.created_at)
    const expiresAt = new Date(createdAt.getTime() + (72 * 60 * 60 * 1000)) // +72 horas
    const timeLeft = expiresAt.getTime() - currentTime.getTime()
    const daysLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60 * 24)))
    const hoursLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)))
    const minutesLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60)))
    const secondsLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60)) / 1000))
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header de éxito */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">¡Valoración Completada!</h2>
            <p className="text-gray-600">
              Tu propiedad en <span className="font-semibold">{formData.city}</span>
            </p>
          </div>

          {/* Resultado principal */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <div className="text-center mb-8">
              <p className="text-sm text-gray-600 mb-2">Valor de Mercado</p>
              <div className="text-5xl font-bold text-gray-900 mb-2">
                €{estimatedValue.toLocaleString('es-ES')}
              </div>
              
              <div className="mt-4 inline-block px-4 py-2 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                Confianza: {Math.round((valuationResult.confidence_score || 0) * 100)}%
              </div>
            </div>

            {/* Oferta Premium - Tiempo Limitado */}
            {premiumOffer > 0 && timeLeft > 0 && (
              <div className="border-t border-gray-200 pt-6 mb-6">
                <div className="bg-gradient-to-r from-accent-yellow/20 to-accent-yellow/10 rounded-xl p-4 sm:p-6 border-2 border-accent-yellow relative overflow-hidden">
                  {/* Ribbon de oferta especial */}
                  <div className="absolute top-4 -right-12 bg-accent-yellow text-black text-xs font-bold px-12 py-1 transform rotate-45">
                    OFERTA ESPECIAL
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xl sm:text-2xl">🔥</span>
                      <p className="text-base sm:text-lg font-bold text-gray-900">Oferta Premium - Tiempo Limitado</p>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600">
                      Aprovecha esta oferta exclusiva antes de que expire
                    </p>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <p className="text-3xl sm:text-4xl font-bold text-gray-900">
                        €{premiumOffer.toLocaleString('es-ES')}
                      </p>
                      <p className="text-xs sm:text-sm text-success font-semibold mt-1">
                        +€{(premiumOffer - viennifyOffer).toLocaleString('es-ES')} más que la oferta estándar
                      </p>
                    </div>
                    
                    {/* Temporizador en Tiempo Real */}
                    <div className="sm:text-right">
                      <p className="text-xs text-gray-600 mb-1">Oferta válida por:</p>
                      <div className="bg-white rounded-lg px-2 sm:px-3 py-2 shadow-md">
                        <div className="flex gap-0.5 sm:gap-1 items-center justify-center">
                          <div className="text-center px-0.5 sm:px-1">
                            <div className="text-lg sm:text-xl font-bold text-accent-yellow tabular-nums">{daysLeft}</div>
                            <div className="text-xs text-gray-500">días</div>
                          </div>
                          <div className="text-base sm:text-lg font-bold text-gray-400">:</div>
                          <div className="text-center px-0.5 sm:px-1">
                            <div className="text-lg sm:text-xl font-bold text-accent-yellow tabular-nums">{String(hoursLeft).padStart(2, '0')}</div>
                            <div className="text-xs text-gray-500">hrs</div>
                          </div>
                          <div className="text-base sm:text-lg font-bold text-gray-400">:</div>
                          <div className="text-center px-0.5 sm:px-1">
                            <div className="text-lg sm:text-xl font-bold text-accent-yellow tabular-nums">{String(minutesLeft).padStart(2, '0')}</div>
                            <div className="text-xs text-gray-500">min</div>
                          </div>
                          <div className="text-base sm:text-lg font-bold text-gray-400 hidden sm:block">:</div>
                          <div className="text-center px-0.5 sm:px-1 hidden sm:block">
                            <div className="text-lg sm:text-xl font-bold text-accent-yellow tabular-nums">{String(secondsLeft).padStart(2, '0')}</div>
                            <div className="text-xs text-gray-500">seg</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => {
                      // TODO: Implementar aceptar oferta premium
                      alert('Funcionalidad próximamente: Aceptar oferta premium')
                    }}
                    className="w-full bg-accent-yellow text-black font-bold py-4 rounded-lg hover:bg-accent-yellow/90 transition-all transform hover:scale-105 shadow-lg"
                  >
                    🚀 Aceptar Oferta Premium Ahora
                  </button>
                </div>
              </div>
            )}

            {/* Oferta Estándar */}
            <div className="border-t border-gray-200 pt-6">
              <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-4 sm:p-6 border-2 border-primary">
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-1">💰 Oferta Estándar de Viennify</p>
                  <p className="text-2xl sm:text-3xl font-bold text-primary">
                    €{viennifyOffer.toLocaleString('es-ES')}
                  </p>
                  <p className="text-xs sm:text-sm text-success font-semibold mt-1">
                    {Math.round((valuationResult.viennify_offer_percentage || 0) * 100)}% del valor estimado
                  </p>
                </div>
                
                <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="flex items-center text-xs sm:text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-success mr-2 flex-shrink-0" />
                    <span>Cierre en 7 días</span>
                  </div>
                  <div className="flex items-center text-xs sm:text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-success mr-2 flex-shrink-0" />
                    <span>Sin comisiones</span>
                  </div>
                  <div className="flex items-center text-xs sm:text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-success mr-2 flex-shrink-0" />
                    <span>Pago garantizado</span>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                  <button
                    onClick={() => {
                      // TODO: Implementar aceptar oferta estándar
                      alert('Funcionalidad próximamente: Aceptar oferta estándar')
                    }}
                    className="flex-1 bg-primary text-black font-bold py-3 rounded-lg hover:bg-primary/90 transition-colors text-sm sm:text-base"
                  >
                    Aceptar Oferta
                  </button>
                  <button
                    onClick={() => router.push('/')}
                    className="flex-1 bg-white border-2 border-gray-300 text-gray-700 font-bold py-3 rounded-lg hover:border-primary transition-colors text-sm sm:text-base"
                  >
                    Ver Más Tarde
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Opciones adicionales */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="font-bold text-gray-900 mb-2">📊 Informe Detallado Pro</h3>
              <p className="text-sm text-gray-600 mb-4">
                Análisis completo con comparables, tendencias del mercado y recomendaciones personalizadas.
              </p>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-2xl font-bold text-gray-900">€39</span>
                <span className="text-sm text-gray-500 line-through">€99</span>
              </div>
              <button className="w-full bg-secondary text-white font-bold py-2 rounded-lg hover:bg-secondary/90 transition-colors">
                Comprar Informe Pro
              </button>
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="font-bold text-gray-900 mb-2">📝 Publicar en Viennify</h3>
              <p className="text-sm text-gray-600 mb-4">
                Publica tu propiedad y llega a miles de compradores potenciales.
              </p>
              <button
                onClick={() => router.push('/agent/properties/new')}
                className="w-full bg-white border-2 border-gray-300 text-gray-700 font-bold py-2 rounded-lg hover:border-secondary transition-colors"
              >
                Publicar Propiedad
              </button>
            </div>
          </div>

          {/* Info de contacto */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Te hemos enviado un correo a <span className="font-semibold text-primary">{formData.contact_email}</span> con los detalles de tu valoración.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block p-3 bg-primary rounded-2xl mb-4">
            <Home className="w-8 h-8 text-black" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Valoración Inteligente con IA
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Descubre el valor real de tu propiedad al instante. Nuestra INTELIGENCIA ARTIFICIAL, analiza miles de datos del mercado, 
            transacciones recientes y características únicas de tu inmueble para ofrecerte una valoración precisa.
          </p>
          <div className="mt-6 flex items-center justify-center space-x-6 text-sm">
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 text-primary mr-2" />
              <span className="text-gray-700"><strong>Valoración Rápida:</strong> Gratis</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 text-secondary mr-2" />
              <span className="text-gray-700"><strong>Informe Pro:</strong> €39</span>
            </div>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-8">
          {/* Sección: Ubicación */}
          <div className="mb-8">
            <div className="flex items-center mb-4">
              <MapPin className="w-5 h-5 text-primary mr-2" />
              <h2 className="text-xl font-bold text-gray-900">Ubicación</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dirección completa *
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                  placeholder="Ej: Calle Gran Vía, 45, 3º B"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ciudad *
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  required
                  placeholder="Ej: Madrid"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Código Postal *
                </label>
                <input
                  type="text"
                  name="postal_code"
                  value={formData.postal_code}
                  onChange={handleInputChange}
                  required
                  placeholder="Ej: 28013"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Barrio
                </label>
                <input
                  type="text"
                  name="neighborhood"
                  value={formData.neighborhood}
                  onChange={handleInputChange}
                  placeholder="Ej: Malasaña"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Sección: Características */}
          <div className="mb-8 pt-8 border-t border-gray-200">
            <div className="flex items-center mb-4">
              <Ruler className="w-5 h-5 text-primary mr-2" />
              <h2 className="text-xl font-bold text-gray-900">Características</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de propiedad *
                </label>
                <select
                  name="property_type"
                  value={formData.property_type}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="">Selecciona un tipo</option>
                  {propertyTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Metros cuadrados *
                </label>
                <input
                  type="number"
                  name="square_meters"
                  value={formData.square_meters}
                  onChange={handleInputChange}
                  required
                  min="1"
                  placeholder="Ej: 85"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <BedDouble className="w-4 h-4 inline mr-1" />
                  Habitaciones *
                </label>
                <input
                  type="number"
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={handleInputChange}
                  required
                  min="0"
                  placeholder="Ej: 3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Bath className="w-4 h-4 inline mr-1" />
                  Baños *
                </label>
                <input
                  type="number"
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={handleInputChange}
                  required
                  min="1"
                  step="0.5"
                  placeholder="Ej: 2"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Año de construcción
                </label>
                <input
                  type="number"
                  name="year_built"
                  value={formData.year_built}
                  onChange={handleInputChange}
                  min="1800"
                  max={new Date().getFullYear()}
                  placeholder="Ej: 2010"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Planta
                </label>
                <input
                  type="text"
                  name="floor"
                  value={formData.floor}
                  onChange={handleInputChange}
                  placeholder="Ej: 3º, Bajo, Ático"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Sección: Estado y extras */}
          <div className="mb-8 pt-8 border-t border-gray-200">
            <div className="flex items-center mb-4">
              <Wrench className="w-5 h-5 text-primary mr-2" />
              <h2 className="text-xl font-bold text-gray-900">Estado y Extras</h2>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado de la propiedad *
              </label>
              <select
                name="condition"
                value={formData.condition}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">Selecciona el estado</option>
                {conditions.map(cond => (
                  <option key={cond.value} value={cond.value}>{cond.label}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="has_elevator"
                  checked={formData.has_elevator}
                  onChange={handleInputChange}
                  className="w-5 h-5 text-primary rounded focus:ring-primary"
                />
                <span className="text-sm text-gray-700">Ascensor</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="has_parking"
                  checked={formData.has_parking}
                  onChange={handleInputChange}
                  className="w-5 h-5 text-primary rounded focus:ring-primary"
                />
                <span className="text-sm text-gray-700">Parking</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="has_terrace"
                  checked={formData.has_terrace}
                  onChange={handleInputChange}
                  className="w-5 h-5 text-primary rounded focus:ring-primary"
                />
                <span className="text-sm text-gray-700">Terraza</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="has_pool"
                  checked={formData.has_pool}
                  onChange={handleInputChange}
                  className="w-5 h-5 text-primary rounded focus:ring-primary"
                />
                <span className="text-sm text-gray-700">Piscina</span>
              </label>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Información adicional
              </label>
              <textarea
                name="additional_info"
                value={formData.additional_info}
                onChange={handleInputChange}
                rows={4}
                placeholder="¿Renovaciones recientes? ¿Características especiales? Cuéntanos más sobre tu propiedad..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
              />
            </div>
          </div>

          {/* Sección: Contacto */}
          <div className="mb-8 pt-8 border-t border-gray-200">
            <div className="flex items-center mb-4">
              <User className="w-5 h-5 text-primary mr-2" />
              <h2 className="text-xl font-bold text-gray-900">Datos de Contacto</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  name="contact_name"
                  value={formData.contact_name}
                  onChange={handleInputChange}
                  required
                  placeholder="Tu nombre"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email *
                </label>
                <input
                  type="email"
                  name="contact_email"
                  value={formData.contact_email}
                  onChange={handleInputChange}
                  required
                  placeholder="tu@email.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-1" />
                  Teléfono *
                </label>
                <input
                  type="tel"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleInputChange}
                  required
                  placeholder="+34 600 000 000"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Error message */}
          {submitStatus === 'error' && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
              <AlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{errorMessage}</p>
            </div>
          )}

          {/* Submit button */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              * Campos obligatorios
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary text-black px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin mr-2" />
                  Enviando...
                </>
              ) : (
                'Solicitar Valoración'
              )}
            </button>
          </div>

          {/* Info adicional */}
          <div className="mt-6 p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border border-primary/20">
            <p className="text-sm text-gray-700">
              <strong className="text-gray-900">🤖 Valoración con IA:</strong> Recibirás tu valoración <strong>al instante</strong> tras completar el formulario. 
              Para un informe detallado con comparables, tendencias del mercado y recomendaciones personalizadas, 
              podrás actualizar a nuestro <strong>Informe Pro (€39)</strong>.
            </p>
          </div>
        </form>

        {/* Beneficios */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Valoración Instantánea</h3>
            <p className="text-sm text-gray-600">Resultado al momento con IA avanzada</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Datos del Mercado Real</h3>
            <p className="text-sm text-gray-600">Análisis de miles de transacciones actuales</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">100% Confidencial</h3>
            <p className="text-sm text-gray-600">Sin compromiso, tus datos protegidos</p>
          </div>
        </div>
      </div>
    </div>
  )
}
