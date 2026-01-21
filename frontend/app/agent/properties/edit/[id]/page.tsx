'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2, ArrowLeft, Home, Image as ImageIcon, Euro } from 'lucide-react'

import { useAuth } from '@/contexts/AuthContext'
import { getProperty, updateProperty } from '@/lib/api'
import type { Property } from '@/lib/api/types'

export default function EditPropertyPage() {
  const router = useRouter()
  const params = useParams()
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()

  const propertyId = parseInt(params.id as string, 10)

  const [property, setProperty] = useState<Property | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Estado para edición rápida de suscripción
  const [isSubscriptionAvailable, setIsSubscriptionAvailable] = useState(false)
  const [subscriptionPrice, setSubscriptionPrice] = useState<number | ''>('')
  const [isSavingSubscription, setIsSavingSubscription] = useState(false)
  const [subscriptionMessage, setSubscriptionMessage] = useState<string | null>(null)

  // Proteger ruta para agentes / admin
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push(`/login?redirect=/agent/properties/edit/${propertyId}`)
        return
      }
      if (user?.role !== 'agent' && user?.role !== 'admin') {
        router.push('/')
      }
    }
  }, [authLoading, isAuthenticated, router, user, propertyId])

  // Cargar datos de la propiedad
  useEffect(() => {
    const loadProperty = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const result = await getProperty(propertyId)
        if (result.error || !result.data) {
          throw new Error(result.error?.detail || 'Propiedad no encontrada')
        }

        // Verificar ownership
        if (result.data.owner_id !== user?.id && user?.role !== 'admin') {
          throw new Error('No tienes permiso para editar esta propiedad')
        }

        const loaded = result.data as Property
        setProperty(loaded)

        // Inicializar estado de suscripción
        setIsSubscriptionAvailable(loaded.is_subscription_available)
        setSubscriptionPrice(
          loaded.subscription_price_per_sqm !== null
            ? loaded.subscription_price_per_sqm
            : ''
        )
      } catch (err: any) {
        console.error('Error loading property:', err)
        setError(err.message || 'Error al cargar la propiedad')
      } finally {
        setIsLoading(false)
      }
    }

    if (isAuthenticated && user && propertyId) {
      loadProperty()
    }
  }, [isAuthenticated, user, propertyId])

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando propiedad...</p>
        </div>
      </div>
    )
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md text-center">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-4">
            <p className="text-red-800 font-semibold mb-2">No se pudo cargar la propiedad</p>
            <p className="text-red-600 text-sm">{error || 'Inténtalo de nuevo más tarde.'}</p>
          </div>
          <Link href="/agent/properties" className="text-primary hover:underline">
            ← Volver a mis propiedades
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/agent/properties"
            className="inline-flex items-center text-primary hover:text-primary/80 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver a mis propiedades
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Editar Propiedad
          </h1>
          <p className="text-gray-600">
            {property.title}
          </p>
        </div>

        {/* Contenido principal: por ahora un resumen + accesos rápidos */}
        <div className="grid gap-6 md:grid-cols-3">
          {/* Resumen */}
          <div className="md:col-span-2 space-y-4">
            {/* Resumen */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Resumen de la propiedad
              </h2>
              <div className="space-y-2 text-sm text-gray-700">
                <p><strong>Ciudad:</strong> {property.city}</p>
                <p><strong>Tipo de operación:</strong> {property.listing_type}</p>
                <p><strong>Tipo de inmueble:</strong> {property.property_type}</p>
                <p><strong>Precio:</strong> €{Number(property.price).toLocaleString()}</p>
                {property.square_meters && (
                  <p><strong>Superficie:</strong> {property.square_meters} m²</p>
                )}
              </div>
            </div>

            {/* Bloque rápido de suscripción - Solo mostrar si es subscription o si se está activando */}
            {(property.listing_type === 'subscription' || isSubscriptionAvailable) && (
            <div className="bg-white rounded-xl shadow-md p-6 border border-primary/20">
              <h2 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Euro className="w-5 h-5 text-primary" />
                Suscripción por m²
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Configura si esta propiedad ofrece suscripción por metros cuadrados y el precio base por m²/mes.
                {property.listing_type !== 'subscription' && isSubscriptionAvailable && (
                  <span className="block mt-2 text-primary font-semibold">
                    ⚠️ Al guardar, esta propiedad se moverá a la sección de Suscripciones.
                  </span>
                )}
              </p>

              <div className="space-y-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSubscriptionAvailable}
                    onChange={(e) => setIsSubscriptionAvailable(e.target.checked)}
                    className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-gray-800">
                    Activar suscripción para esta propiedad
                  </span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Precio suscripción €/m²/mes
                    </label>
                    <div className="relative">
                      <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={subscriptionPrice}
                        onChange={(e) => {
                          const value = e.target.value
                          setSubscriptionPrice(value === '' ? '' : Number(value))
                        }}
                        disabled={!isSubscriptionAvailable}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100"
                        placeholder="Ej: 13"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Este es el precio que verá el usuario en la calculadora de suscripción.
                    </p>
                  </div>

                  <div className="text-sm text-gray-700 space-y-1">
                    <p>
                      <strong>Estado actual:</strong>{' '}
                      {property.is_subscription_available ? 'Suscripción activada' : 'Sin suscripción'}
                    </p>
                    {property.subscription_price_per_sqm && (
                      <p>
                        <strong>Precio actual:</strong>{' '}
                        €{property.subscription_price_per_sqm.toLocaleString('es-ES')}/m²/mes
                      </p>
                    )}
                  </div>
                </div>

                {subscriptionMessage && (
                  <p className="text-sm text-green-700">{subscriptionMessage}</p>
                )}

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={async () => {
                      setIsSavingSubscription(true)
                      setSubscriptionMessage(null)
                      try {
                        const payload: any = {
                          is_subscription_available: isSubscriptionAvailable,
                        }
                        // Si se activa la suscripción, cambiar el listing_type a 'subscription'
                        if (isSubscriptionAvailable) {
                          payload.listing_type = 'subscription'
                          if (subscriptionPrice !== '') {
                            payload.subscription_price_per_sqm = subscriptionPrice
                          }
                        } else {
                          // Si se desactiva, volver al tipo original (rent o sale según corresponda)
                          // Por ahora mantenemos el tipo actual si no es subscription
                          if (property.listing_type === 'subscription') {
                            // Si era subscription, cambiar a rent por defecto
                            payload.listing_type = 'rent'
                          }
                        }
                        const result = await updateProperty(property.id, payload)
                        if (result.error) {
                          throw new Error(result.error.detail || 'Error al guardar')
                        }
                        setSubscriptionMessage('Suscripción actualizada correctamente. La propiedad aparecerá en la sección de suscripciones.')
                        // Recargar la propiedad para reflejar los cambios
                        setTimeout(() => {
                          window.location.reload()
                        }, 1500)
                      } catch (err: any) {
                        setSubscriptionMessage(err.message || 'No se pudo actualizar la suscripción.')
                      } finally {
                        setIsSavingSubscription(false)
                      }
                    }}
                    disabled={isSavingSubscription}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-primary text-black font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
                  >
                    {isSavingSubscription ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      'Guardar cambios'
                    )}
                  </button>
                </div>
              </div>
            </div>
            )}
          </div>

          {/* Accesos rápidos */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-base font-semibold text-gray-900 mb-3">
                Acciones rápidas
              </h3>
              <div className="space-y-2">
                <Link
                  href={`/agent/properties/${property.id}/images`}
                  className="flex items-center justify-between px-4 py-2 rounded-lg border border-gray-200 hover:border-primary hover:bg-primary/5 transition-colors text-sm"
                >
                  <span className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-primary" />
                    Gestionar imágenes
                  </span>
                  <span className="text-xs text-gray-500">
                    {property.images?.length ?? 0} imágenes
                  </span>
                </Link>

                <Link
                  href={`/properties/${property.id}`}
                  className="flex items-center justify-between px-4 py-2 rounded-lg border border-gray-200 hover:border-primary hover:bg-primary/5 transition-colors text-sm"
                  target="_blank"
                >
                  <span className="flex items-center gap-2">
                    <Home className="w-4 h-4 text-gray-600" />
                    Ver anuncio público
                  </span>
                  <span className="text-xs text-gray-500">
                    Nueva pestaña
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


