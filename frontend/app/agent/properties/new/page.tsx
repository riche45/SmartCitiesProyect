'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { createProperty } from '@/lib/api'
import { uploadPropertyImage } from '@/lib/api/services/property-images'
import {
  Home,
  MapPin,
  Euro,
  Ruler,
  BedDouble,
  Bath,
  Car,
  Calendar,
  FileText,
  Image as ImageIcon,
  X,
  Loader2,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Upload,
  X as CloseIcon,
} from 'lucide-react'

export default function NewPropertyPage() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState(1)
  const [images, setImages] = useState<{ name: string; dataUrl: string }[]>([])

  // Proteger ruta para agentes / admin
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push(`/login?redirect=/agent/properties/new`)
        return
      }
      if (user?.role !== 'agent' && user?.role !== 'admin') {
        router.push('/')
      }
    }
  }, [authLoading, isAuthenticated, router, user])

  const [formData, setFormData] = useState({
    // Básico
    title: '',
    description: '',
    property_type: 'apartment',
    listing_type: 'sale',
    status: 'active',

    // Ubicación
    address: '',
    city: 'madrid',
    neighborhood: '',
    postal_code: '',
    latitude: '',
    longitude: '',

    // Características
    bedrooms: 2,
    bathrooms: 1,
    square_meters: 80,
    parking_spaces: 0,
    floor_number: 1,
    has_elevator: false,
    year_built: 2020,

    // Precios
    price_sale: '',
    price_monthly: '',
    price_per_sqm: '',
    
    // Suscripción
    is_subscription_available: false,
    subscription_price_per_sqm: '',
    
    // Detalles adicionales
    condition: 'good',
    orientation: 'north',
    energy_rating: 'C',
    heating_type: 'central',
    has_terrace: false,
    has_balcony: false,
    has_garden: false,
    has_pool: false,
    has_garage: false,
    is_furnished: false,
    allows_pets: false,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked
      setFormData(prev => ({ ...prev, [name]: checked }))
    } else if (type === 'number') {
      const numValue = parseFloat(value) || 0
      setFormData(prev => {
        const updated = { ...prev, [name]: numValue }
        // Si es suscripción y cambian precio/m², calcular precio mensual estimado
        if (prev.listing_type === 'subscription' && (name === 'subscription_price_per_sqm' || name === 'square_meters')) {
          const sqmPrice = name === 'subscription_price_per_sqm' ? numValue : Number(prev.subscription_price_per_sqm) || 0
          const sqm = name === 'square_meters' ? numValue : prev.square_meters
          updated.price_monthly = (sqmPrice * sqm).toFixed(2)
        }
        return updated
      })
    } else {
      setFormData(prev => {
        const updated = { ...prev, [name]: value }
        // Si cambia el listing_type a subscription, activar suscripción
        if (name === 'listing_type' && value === 'subscription') {
          updated.is_subscription_available = true
        }
        return updated
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    // Verificar autenticación antes de enviar
    if (!isAuthenticated || !user) {
      setError('Debes estar autenticado para crear una propiedad. Redirigiendo al login...')
      setTimeout(() => {
        router.push(`/login?redirect=/agent/properties/new`)
      }, 2000)
      setIsSubmitting(false)
      return
    }

    if (user.role !== 'agent' && user.role !== 'admin') {
      setError('Solo agentes y administradores pueden crear propiedades.')
      setIsSubmitting(false)
      return
    }

    try {
      // Calcular precio según el tipo de listado
      let price = 0
      if (formData.listing_type === 'sale') {
        price = Number(formData.price_sale) || 0
      } else if (formData.listing_type === 'subscription') {
        // Para suscripción, usar el precio mensual estimado o precio por m² * m²
        price = Number(formData.price_monthly) || (Number(formData.subscription_price_per_sqm) * formData.square_meters) || 0
      } else {
        price = Number(formData.price_monthly) || 0
      }

      // Construir objeto de propiedad para el backend
      const propertyData: any = {
        title: formData.title,
        description: formData.description,
        city: formData.city.charAt(0).toUpperCase() + formData.city.slice(1),
        address: formData.address,
        neighborhood: formData.neighborhood,
        postal_code: formData.postal_code,
        price: price,
        listing_type: formData.listing_type,
        property_type: formData.property_type,
        bedrooms: formData.bedrooms,
        bathrooms: formData.bathrooms,
        square_meters: formData.square_meters,
        floor_number: formData.floor_number,
        year_built: formData.year_built,
        condition: formData.condition,
        energy_rating: formData.energy_rating,
        amenities: {
          has_elevator: formData.has_elevator,
          has_parking: formData.parking_spaces > 0,
          parking_spaces: formData.parking_spaces,
          has_terrace: formData.has_terrace,
          has_balcony: formData.has_balcony,
          has_garden: formData.has_garden,
          has_pool: formData.has_pool,
          is_furnished: formData.is_furnished,
          pets_allowed: formData.allows_pets,
        },
      }

      // Si es suscripción, agregar campos específicos
      if (formData.listing_type === 'subscription') {
        propertyData.is_subscription_available = true
        propertyData.subscription_price_per_sqm = Number(formData.subscription_price_per_sqm) || 0
        propertyData.min_subscription_sqm = 1 // Mínimo 1 m²
      }

      // Verificar token antes de enviar
      const token = typeof window !== 'undefined' ? localStorage.getItem('viennify_access_token') : null
      if (!token) {
        throw new Error('No se encontró token de autenticación. Por favor, inicia sesión nuevamente.')
      }

      console.log('[Create Property] Enviando datos:', {
        hasToken: !!token,
        tokenLength: token.length,
        propertyData: { ...propertyData, amenities: '...' } // Omitir detalles de amenities para no saturar el log
      })

      // Llamar al backend
      const result = await createProperty(propertyData)

      if (result.error) {
        console.error('[Create Property] Error del backend:', result.error)
        // Si es 401, sugerir re-login
        if (result.error.status === 401) {
          throw new Error('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.')
        }
        throw new Error(result.error.detail || 'Error al crear la propiedad')
      }

      const newProperty = result.data
      console.log('[Create Property] Propiedad creada:', newProperty?.id)

      // Subir imágenes si hay alguna
      if (images.length > 0 && newProperty?.id) {
        console.log('[Create Property] Subiendo', images.length, 'imágenes...')

        try {

          for (let i = 0; i < images.length; i++) {
            const image = images[i]
            console.log('[Create Property] Subiendo imagen', i + 1, 'de', images.length)

            try {
              // Convertir dataUrl a File
              const response = await fetch(image.dataUrl)
              const blob = await response.blob()
              const file = new File([blob], image.name, { type: blob.type })

              // Subir imagen
              const uploadResult = await uploadPropertyImage(newProperty.id, file, {
                isMain: i === 0, // Primera imagen como principal
                imageType: 'exterior', // Por defecto
                order: i
              })

              if (uploadResult.error) {
                console.error('[Create Property] Error subiendo imagen', i + 1, ':', uploadResult.error)
              } else {
                console.log('[Create Property] Imagen', i + 1, 'subida correctamente')
              }
            } catch (imgError) {
              console.error('[Create Property] Error procesando imagen', i + 1, ':', imgError)
            }
          }
        } catch (uploadError) {
          console.error('[Create Property] Error general al subir imágenes:', uploadError)
          // No fallar la creación por errores de imagen
        }
      }

      setIsSubmitting(false)
      router.push('/agent/properties')
    } catch (err: any) {
      console.error('Error guardando propiedad', err)
      setError(err.message || 'No se pudo guardar la propiedad. Inténtalo de nuevo.')
      setIsSubmitting(false)
    }
  }

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return
    const files = Array.from(fileList).slice(0, 6 - images.length) // máximo 6
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string
        setImages((prev) => [...prev, { name: file.name, dataUrl }])
      }
      reader.readAsDataURL(file)
    })
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    handleFiles(e.dataTransfer.files)
  }

  const handleRemoveImage = (name: string) => {
    setImages((prev) => prev.filter((img) => img.name !== name))
  }

  const steps = [
    { number: 1, title: 'Información Básica' },
    { number: 2, title: 'Ubicación' },
    { number: 3, title: 'Características' },
    { number: 4, title: 'Precios y Extras' },
  ]

  // Mostrar loading mientras se verifica autenticación
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    )
  }

  // Si no está autenticado o no es agente/admin, no mostrar el formulario
  if (!isAuthenticated || (user?.role !== 'agent' && user?.role !== 'admin')) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md text-center">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-4">
            <p className="text-red-800 font-semibold mb-2">Acceso restringido</p>
            <p className="text-red-600 text-sm">
              {!isAuthenticated 
                ? 'Debes iniciar sesión como agente o administrador para crear propiedades.'
                : 'Solo agentes y administradores pueden crear propiedades.'}
            </p>
          </div>
          <button
            onClick={() => router.push('/login?redirect=/agent/properties/new')}
            className="text-primary hover:underline"
          >
            Ir al login →
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver
          </button>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Publicar Nueva Propiedad
          </h1>
          <p className="text-gray-600">
            Completa la información de tu propiedad para publicarla
          </p>
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                      currentStep >= step.number
                        ? 'bg-primary text-black'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {currentStep > step.number ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : (
                      step.number
                    )}
                  </div>
                  <p className="text-xs mt-2 text-gray-600 hidden sm:block">{step.title}</p>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${
                      currentStep > step.number ? 'bg-primary' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Paso 1: Información Básica */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Información Básica</h2>

              {/* Título */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Título de la propiedad *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="Ej: Apartamento moderno en el centro de Madrid"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Descripción *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={6}
                  placeholder="Describe tu propiedad en detalle..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                />
              </div>

              {/* Tipo de propiedad y tipo de listado */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tipo de propiedad *
                  </label>
                  <select
                    name="property_type"
                    value={formData.property_type}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="apartment">Apartamento</option>
                    <option value="house">Casa</option>
                    <option value="studio">Estudio</option>
                    <option value="penthouse">Ático</option>
                    <option value="duplex">Dúplex</option>
                    <option value="villa">Villa</option>
                    <option value="townhouse">Casa adosada</option>
                    <option value="land">Terreno</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tipo de anuncio *
                  </label>
                  <select
                    name="listing_type"
                    value={formData.listing_type}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="sale">Venta</option>
                    <option value="rent">Alquiler</option>
                    <option value="subscription">Suscripción por m²</option>
                    <option value="rent_to_own">Alquiler con opción a compra</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-8 py-3 bg-primary text-black rounded-lg font-bold hover:bg-primary/90 transition-colors"
                >
                  Siguiente →
                </button>
              </div>
            </div>
          )}

          {/* Paso 2: Ubicación */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Ubicación</h2>

              {/* Dirección */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Dirección completa *
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="Calle, número, piso, puerta"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              {/* Ciudad y Barrio */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Ciudad *
                  </label>
                  <select
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="madrid">Madrid</option>
                    <option value="barcelona">Barcelona</option>
                    <option value="valencia">Valencia</option>
                    <option value="sevilla">Sevilla</option>
                    <option value="bilbao">Bilbao</option>
                    <option value="malaga">Málaga</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Barrio *
                  </label>
                  <input
                    type="text"
                    name="neighborhood"
                    value={formData.neighborhood}
                    onChange={handleChange}
                    required
                    placeholder="Ej: Malasaña"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              {/* Código Postal */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Código Postal *
                </label>
                <input
                  type="text"
                  name="postal_code"
                  value={formData.postal_code}
                  onChange={handleChange}
                  required
                  placeholder="28001"
                  maxLength={5}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div className="flex justify-between gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-8 py-3 bg-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-300 transition-colors"
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-8 py-3 bg-primary text-black rounded-lg font-bold hover:bg-primary/90 transition-colors"
                >
                  Siguiente →
                </button>
              </div>
            </div>
          )}

          {/* Paso 3: Características */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Características</h2>

              {/* Habitaciones, Baños, m² */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Habitaciones *
                  </label>
                  <input
                    type="number"
                    name="bedrooms"
                    value={formData.bedrooms}
                    onChange={handleChange}
                    required
                    min="0"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Baños *
                  </label>
                  <input
                    type="number"
                    name="bathrooms"
                    value={formData.bathrooms}
                    onChange={handleChange}
                    required
                    min="1"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Metros cuadrados *
                  </label>
                  <input
                    type="number"
                    name="square_meters"
                    value={formData.square_meters}
                    onChange={handleChange}
                    required
                    min="1"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              {/* Plazas de parking, Planta, Año */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Plazas de parking
                  </label>
                  <input
                    type="number"
                    name="parking_spaces"
                    value={formData.parking_spaces}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Planta
                  </label>
                  <input
                    type="number"
                    name="floor_number"
                    value={formData.floor_number}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Año de construcción
                  </label>
                  <input
                    type="number"
                    name="year_built"
                    value={formData.year_built}
                    onChange={handleChange}
                    min="1900"
                    max={new Date().getFullYear()}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="has_elevator"
                    checked={formData.has_elevator}
                    onChange={handleChange}
                    className="w-5 h-5 text-primary rounded focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-gray-700">Ascensor</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="has_terrace"
                    checked={formData.has_terrace}
                    onChange={handleChange}
                    className="w-5 h-5 text-primary rounded focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-gray-700">Terraza</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="has_balcony"
                    checked={formData.has_balcony}
                    onChange={handleChange}
                    className="w-5 h-5 text-primary rounded focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-gray-700">Balcón</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="has_garden"
                    checked={formData.has_garden}
                    onChange={handleChange}
                    className="w-5 h-5 text-primary rounded focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-gray-700">Jardín</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="has_pool"
                    checked={formData.has_pool}
                    onChange={handleChange}
                    className="w-5 h-5 text-primary rounded focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-gray-700">Piscina</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="is_furnished"
                    checked={formData.is_furnished}
                    onChange={handleChange}
                    className="w-5 h-5 text-primary rounded focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-gray-700">Amueblado</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="allows_pets"
                    checked={formData.allows_pets}
                    onChange={handleChange}
                    className="w-5 h-5 text-primary rounded focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-gray-700">Admite mascotas</span>
                </label>
              </div>

              <div className="flex justify-between gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-8 py-3 bg-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-300 transition-colors"
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="px-8 py-3 bg-primary text-black rounded-lg font-bold hover:bg-primary/90 transition-colors"
                >
                  Siguiente →
                </button>
              </div>
            </div>
          )}

          {/* Paso 4: Precios y Extras */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Precios y Extras</h2>

              {/* Precios */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {formData.listing_type === 'sale' && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Precio de venta (€) *
                    </label>
                    <input
                      type="number"
                      name="price_sale"
                      value={formData.price_sale}
                      onChange={handleChange}
                      required
                      min="0"
                      placeholder="350000"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                )}

                {(formData.listing_type === 'rent' || formData.listing_type === 'rent_to_own') && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Precio mensual (€) *
                    </label>
                    <input
                      type="number"
                      name="price_monthly"
                      value={formData.price_monthly}
                      onChange={handleChange}
                      required
                      min="0"
                      placeholder="1200"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                )}

                {formData.listing_type === 'subscription' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Precio suscripción €/m²/mes *
                      </label>
                      <input
                        type="number"
                        name="subscription_price_per_sqm"
                        value={formData.subscription_price_per_sqm}
                        onChange={handleChange}
                        required
                        min="0"
                        step="0.5"
                        placeholder="13.5"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Precio base por metro cuadrado mensual
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Precio mensual estimado (€)
                      </label>
                      <input
                        type="number"
                        name="price_monthly"
                        value={formData.price_monthly}
                        onChange={handleChange}
                        min="0"
                        placeholder="Calculado automáticamente"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-gray-50"
                        readOnly
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {formData.subscription_price_per_sqm && formData.square_meters
                          ? `≈ €${(Number(formData.subscription_price_per_sqm) * formData.square_meters).toFixed(2)}/mes`
                          : 'Se calculará automáticamente'}
                      </p>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Precio por m² (€)
                  </label>
                  <input
                    type="number"
                    name="price_per_sqm"
                    value={formData.price_per_sqm}
                    onChange={handleChange}
                    min="0"
                    placeholder="2900"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              {/* Estado, Calificación energética */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Estado de la propiedad *
                  </label>
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="new">Nuevo</option>
                    <option value="excellent">Excelente</option>
                    <option value="good">Buen estado</option>
                    <option value="needs_renovation">Para reformar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Calificación energética *
                  </label>
                  <select
                    name="energy_rating"
                    value={formData.energy_rating}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                    <option value="E">E</option>
                    <option value="F">F</option>
                    <option value="G">G</option>
                  </select>
                </div>
              </div>

              {/* Fotos (mock UI) */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-semibold text-gray-900">Fotos (mock)</h3>
                </div>
                <p className="text-sm text-gray-600">
                  Arrastra y suelta hasta 6 imágenes. Se guardan solo en este dispositivo (sin subir al servidor).
                </p>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-primary transition-colors"
                  onClick={() => {
                    const input = document.createElement('input')
                    input.type = 'file'
                    input.accept = 'image/*'
                    input.multiple = true
                    input.onchange = (ev: any) => handleFiles(ev.target.files)
                    input.click()
                  }}
                >
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-700 font-medium">Haz click o arrastra imágenes aquí</p>
                  <p className="text-xs text-gray-500 mt-1">Máximo 6 imágenes, JPG/PNG</p>
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {images.map((img) => (
                      <div key={img.name} className="relative rounded-lg overflow-hidden border border-gray-200">
                        <img src={img.dataUrl} alt={img.name} className="h-32 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(img.name)}
                          className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black/80 transition-colors"
                          aria-label="Eliminar imagen"
                        >
                          <CloseIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-between gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-8 py-3 bg-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-300 transition-colors"
                >
                  ← Anterior
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-primary text-black rounded-lg font-bold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Publicando...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Publicar Propiedad
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}

