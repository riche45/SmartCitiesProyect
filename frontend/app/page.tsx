'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import HeroSearch from '@/components/HeroSearch'
import LoginInvitation from '@/components/LoginInvitation'
import AccessibilityCalculator from '@/components/AccessibilityCalculator'
import RentToOwnSection from '@/components/RentToOwnSection'
import Toast from '@/components/Toast'
import { Sparkles, Shield, Home as HomeIcon, TrendingUp } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export default function Home() {
  const { isAuthenticated } = useAuth()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [showToast, setShowToast] = useState(false)
  const [valuationsCount, setValuationsCount] = useState(0)

  useEffect(() => {
    // Detectar si hay valoraciones encontradas después del registro
    const valuations = searchParams?.get('valuations')
    if (valuations && parseInt(valuations) > 0) {
      setValuationsCount(parseInt(valuations))
      setShowToast(true)
      
      // Limpiar URL después de 1 segundo
      setTimeout(() => {
        router.replace('/', { scroll: false })
      }, 1000)
    }
  }, [searchParams, router])

  return (
    <main className="min-h-screen">
      {/* Toast de Valoraciones Encontradas */}
      {showToast && (
        <Toast
          type="valuations"
          message={`🎉 ¡Bienvenido! Hemos encontrado ${valuationsCount} valoración${valuationsCount > 1 ? 'es' : ''} previa${valuationsCount > 1 ? 's' : ''} asociada${valuationsCount > 1 ? 's' : ''} a tu cuenta.`}
          actionText="Ver Valoraciones"
          onAction={() => router.push('/my-valuations')}
          onClose={() => setShowToast(false)}
          duration={8000}
        />
      )}

      {/* Hero Section con búsqueda y tabs */}
      <HeroSearch />

      {/* Invitación a iniciar sesión */}
      <LoginInvitation />

      {/* Calculadora de Accesibilidad */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Encuentra propiedades que puedes permitirte
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Responde algunas preguntas. Te mostraremos propiedades dentro de tu presupuesto y necesidades.
            </p>
          </div>
          <div className="max-w-2xl mx-auto">
            <AccessibilityCalculator />
          </div>
        </div>
      </section>

      {/* Sección: ¿Por qué elegir Viennify? */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              ¿Por qué elegir Viennify?
            </h2>
            <p className="text-lg text-gray-600">
              Revolucionando el acceso a vivienda asequible
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Suscripción por m²
              </h3>
              <p className="text-gray-600">
                Paga solo por los metros que necesitas, sin sorpresas.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-accent-blue/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-accent-blue" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Valoración ML
              </h3>
              <p className="text-gray-600">
                Estimación de precios con inteligencia artificial y datos del mercado.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-secondary" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Seguro y Transparente
              </h3>
              <p className="text-gray-600">
                Todas las propiedades verificadas. Proceso claro y sin comisiones ocultas.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-success/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <HomeIcon className="w-8 h-8 text-success" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Acceso a Ayudas
              </h3>
              <p className="text-gray-600">
                Te ayudamos con Plan Vive, Mi Primera Vivienda y más programas públicos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sección: Modelo de Suscripción */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
              El modelo de suscripción que cambia las reglas
            </h2>
            <p className="text-lg text-gray-700 mb-8">
              Con nuestro innovador modelo de <span className="font-bold text-secondary">suscripción por m²</span>,
              accedes a tu hogar ideal sin necesidad de grandes ahorros previos. Paga mensualmente en función
              de los metros cuadrados que ocupas.
            </p>
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="text-5xl font-bold text-primary mb-2">€12/m²</div>
              <div className="text-gray-600 mb-6">Precio promedio mensual</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="font-bold text-gray-900">50m²</div>
                  <div className="text-sm text-gray-600">€450/mes</div>
                </div>
                <div className="text-center p-4 bg-primary/10 rounded-xl border-2 border-primary">
                  <div className="font-bold text-gray-900">75m²</div>
                  <div className="text-sm text-gray-600">€825/mes</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="font-bold text-gray-900">100m²</div>
                  <div className="text-sm text-gray-600">€1,300/mes</div>
                </div>
              </div>
              <div className="text-sm text-gray-600">
                Incluye: Sistema domótico • Mantenimiento
              </div>
            </div>
            <Link
              href="/properties?subscription=true"
              prefetch={true}
              className="inline-block mt-8 px-8 py-4 bg-secondary text-white font-bold rounded-xl hover:bg-secondary/90 transition-colors"
            >
              Descubre las propiedades con suscripción
            </Link>
          </div>
        </div>
      </section>

      {/* CTA: Valoración Gratuita con IA */}
      <section className="py-16 bg-gradient-to-br from-accent-blue/5 to-primary/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
              {/* Lado izquierdo - Contenido */}
              <div className="p-8 lg:p-12 flex flex-col justify-center">
                <div className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-semibold mb-4 w-fit">
                  🎁 Valoración Gratis
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                  ¿Cuánto vale tu propiedad?
                </h2>
                <p className="text-lg text-gray-600 mb-6">
                  Obtén una VALORACIÓN INSTANTÁNEA con nuestra IA avanzada. 
                  Analizamos miles de datos del mercado para darte el precio real de tu propiedad.
                </p>
                <div className="space-y-3 mb-8">
                  <div className="flex items-center">
                    <svg className="w-6 h-6 text-success mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-700">Valoración con IA al instante</span>
                  </div>
                  <div className="flex items-center">
                    <svg className="w-6 h-6 text-success mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-700"><strong>Oferta de compra inmediata</strong> de Viennify</span>
                  </div>
                  <div className="flex items-center">
                    <svg className="w-6 h-6 text-success mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-700">100% gratuito y sin compromiso</span>
                  </div>
                </div>
                <Link
                  href="/valuation"
                  prefetch={true}
                  className="inline-block px-8 py-4 bg-primary text-black font-bold rounded-xl hover:bg-primary/90 transition-all transform hover:scale-105 text-center shadow-lg"
                >
                  Valorar Gratis Ahora →
                </Link>
                <p className="text-sm text-gray-500 mt-4">
                  Más de 10,000 propiedades valoradas este mes
                </p>
              </div>

              {/* Lado derecho - Visual */}
              <div className="relative bg-gradient-to-br from-primary/20 to-secondary/20 p-8 lg:p-12 flex items-center justify-center">
                <div className="relative">
                  {/* Mockup de valoración */}
                  <div className="bg-white rounded-2xl shadow-xl p-6 transform rotate-3 hover:rotate-0 transition-transform">
                    <div className="text-sm text-gray-500 mb-2">Tu propiedad en</div>
                    <div className="text-2xl font-bold text-gray-900 mb-4">Madrid, Centro</div>
                    <div className="h-2 bg-gray-200 rounded-full mb-4">
                      <div className="h-2 bg-primary rounded-full w-3/4 animate-pulse"></div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-primary">€425,000</span>
                      <span className="text-sm text-success">+2.8%</span>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="text-sm text-gray-600 mb-2">💰 Nuestra oferta:</div>
                      <div className="text-2xl font-bold text-secondary">€433,500</div>
                      <div className="text-xs text-gray-500 mt-1">Cierre en 7 días • Sin comisiones</div>
                    </div>
                  </div>
                  {/* Elementos decorativos */}
                  <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/30 rounded-full blur-2xl"></div>
                  <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-secondary/30 rounded-full blur-2xl"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección: El Camino a Casa Propia (Rent-to-Own) */}
      <RentToOwnSection />

      {/* CTA Final */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            ¿Listo para encontrar tu hogar?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            {isAuthenticated 
              ? 'Explora miles de propiedades disponibles'
              : 'Inicia sesión para ver todas las propiedades disponibles'
            }
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <>
                <Link
                  href="/properties"
                  prefetch={true}
                  className="px-8 py-4 bg-primary text-black font-bold rounded-xl hover:bg-primary/90 transition-colors"
                >
                  Ver Propiedades
                </Link>
                <Link
                  href="/valuation"
                  prefetch={true}
                  className="px-8 py-4 border-2 border-gray-300 text-gray-700 font-bold rounded-xl hover:border-primary hover:text-primary transition-colors"
                >
                  Valorar mi Propiedad
                </Link>
              </>
            ) : (
              <Link
                href="/login"
                prefetch={true}
                className="px-8 py-4 bg-primary text-black font-bold rounded-xl hover:bg-primary/90 transition-colors"
              >
                Iniciar Sesión para Ver Propiedades
              </Link>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

