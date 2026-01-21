'use client'

import Link from 'next/link'
import { TrendingUp, Upload, CheckCircle, Clock, Shield, Zap } from 'lucide-react'

export default function SellPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Vende tu Propiedad con Viennify
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Elige la opción que mejor se adapte a tus necesidades. Ya sea que quieras una valoración rápida 
            o publicar tu propiedad para llegar a miles de compradores.
          </p>
        </div>

        {/* Dos opciones principales */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          
          {/* Opción 1: Valorar con IA */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-primary hover:shadow-2xl transition-all group">
            <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-6 border-b border-primary/20">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-8 h-8 text-black" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Valoración Instantánea con IA
              </h2>
              <p className="text-gray-600">
                Descubre el valor real de tu propiedad y recibe una oferta de compra inmediata
              </p>
            </div>

            <div className="p-6">
              <div className="space-y-4 mb-6">
                <div className="flex items-start">
                  <Zap className="w-5 h-5 text-primary mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Resultado Instantáneo</h3>
                    <p className="text-sm text-gray-600">Valoración en segundos con IA avanzada</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-primary mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Oferta de Compra Directa</h3>
                    <p className="text-sm text-gray-600">Viennify te hace una oferta al instante</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Shield className="w-5 h-5 text-primary mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">100% Gratis</h3>
                    <p className="text-sm text-gray-600">Sin compromiso ni costes ocultos</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Clock className="w-5 h-5 text-primary mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Cierre Rápido</h3>
                    <p className="text-sm text-gray-600">Vendemos tu casa en 7 días</p>
                  </div>
                </div>
              </div>

              <div className="bg-primary/10 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-700">
                  <strong className="text-gray-900">Ideal si:</strong> Necesitas vender rápido, 
                  quieres evitar complicaciones o prefieres una oferta garantizada.
                </p>
              </div>

              <Link
                href="/valuation"
                className="block w-full py-4 bg-primary text-black font-bold text-center rounded-xl hover:bg-primary/90 transition-all transform hover:scale-105 shadow-lg"
              >
                Valorar Ahora Gratis →
              </Link>
            </div>
          </div>

          {/* Opción 2: Publicar Propiedad */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-gray-200 hover:border-secondary hover:shadow-2xl transition-all group">
            <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 p-6 border-b border-secondary/20">
              <div className="w-16 h-16 bg-secondary rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Upload className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Publicar tu Propiedad
              </h2>
              <p className="text-gray-600">
                Lista tu propiedad y llega a miles de compradores potenciales
              </p>
            </div>

            <div className="p-6">
              <div className="space-y-4 mb-6">
                <div className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-secondary mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Máxima Visibilidad</h3>
                    <p className="text-sm text-gray-600">Miles de compradores viendo tu propiedad</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-secondary mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Tú Controlas el Precio</h3>
                    <p className="text-sm text-gray-600">Establece tu propio precio de venta</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-secondary mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Sin Comisiones Ocultas</h3>
                    <p className="text-sm text-gray-600">Precios transparentes desde el inicio</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-secondary mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Soporte Profesional</h3>
                    <p className="text-sm text-gray-600">Acompañamiento en todo el proceso</p>
                  </div>
                </div>
              </div>

              <div className="bg-secondary/10 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-700">
                  <strong className="text-gray-900">Ideal si:</strong> Quieres el mejor precio posible, 
                  no tienes prisa y prefieres controlar el proceso de venta.
                </p>
              </div>

              <Link
                href="/agent/properties/new"
                className="block w-full py-4 bg-secondary text-white font-bold text-center rounded-xl hover:bg-secondary/90 transition-all transform hover:scale-105 shadow-lg"
              >
                Publicar Propiedad →
              </Link>
            </div>
          </div>
        </div>

        {/* Sección: ¿Cómo funciona? */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            ¿Cómo funciona Viennify?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 text-black font-bold text-xl">
                1
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Completa el Formulario</h3>
              <p className="text-sm text-gray-600">
                Proporciona información básica sobre tu propiedad
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 text-black font-bold text-xl">
                2
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Recibe Valoración</h3>
              <p className="text-sm text-gray-600">
                Nuestra IA analiza y te da un precio estimado al instante
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 text-black font-bold text-xl">
                3
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Decide y Vende</h3>
              <p className="text-sm text-gray-600">
                Acepta nuestra oferta o publica para conseguir más ofertas
              </p>
            </div>
          </div>
        </div>

        {/* FAQ rápido */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-6 text-center">Preguntas Frecuentes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">¿La valoración es realmente gratis?</h3>
              <p className="text-sm text-gray-300">
                Sí, completamente gratis y sin compromiso. Solo necesitas completar el formulario.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">¿Cuánto tarda la valoración?</h3>
              <p className="text-sm text-gray-300">
                La valoración con IA es instantánea. Recibes el resultado en menos de 1 minuto.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">¿Debo aceptar la oferta de Viennify?</h3>
              <p className="text-sm text-gray-300">
                No, es opcional. Puedes ver la valoración y decidir si prefieres publicar tu propiedad.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">¿Qué comisión cobra Viennify?</h3>
              <p className="text-sm text-gray-300">
                Si aceptas nuestra oferta: 0% de comisión. Si publicas: comisión competitiva del 3-5%.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

