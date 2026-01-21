'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Home, ArrowRight, CheckCircle, TrendingUp, Shield, Key } from 'lucide-react'

export default function RentToOwnSection() {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    monthlyBudget: '',
    desiredM2: '',
    location: '',
    interestedInBuying: false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Enviar a backend cuando esté implementado
    console.log('Datos capturados:', formData)
    // Por ahora solo mostrar mensaje de éxito
    alert('¡Gracias! Te contactaremos pronto con opciones de rent-to-own.')
    setShowForm(false)
    setFormData({
      name: '',
      email: '',
      phone: '',
      monthlyBudget: '',
      desiredM2: '',
      location: '',
      interestedInBuying: false,
    })
  }

  return (
    <section className="py-16 bg-gradient-to-br from-secondary/5 via-white to-primary/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Tu Camino a Casa Propia
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Alquila hoy, compra mañana. Construye tu historial mientras vives en tu hogar ideal.
            Con nuestro programa de rent-to-own, una parte del pago mensual se convierte en ahorro para tu compra futura.
          </p>
        </div>

        {/* Grid de beneficios */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <Home className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Vive desde el primer día</h3>
            <p className="text-gray-600">
              Accede a tu hogar ideal sin necesidad de ahorro inicial. Empieza a vivir donde quieres hoy.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-secondary" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Construye tu historial</h3>
            <p className="text-gray-600">
              Cada pago mensual cuenta hacia tu compra futura. Una parte se acumula como ahorro.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center mb-4">
              <Key className="w-6 h-6 text-success" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Opción de compra garantizada</h3>
            <p className="text-gray-600">
              Después de un período acordado, tienes la opción prioritaria de comprar la propiedad.
            </p>
          </div>
        </div>

        {/* CTA Principal */}
        <div className="bg-gradient-to-r from-secondary to-secondary/80 rounded-2xl p-8 text-white text-center shadow-xl">
          <h3 className="text-2xl sm:text-3xl font-bold mb-4">
            ¿Quieres comprar pero no puedes ahora?
          </h3>
          <p className="text-lg mb-6 opacity-90">
            Únete a nuestro programa y empieza tu camino hacia la propiedad hoy mismo
          </p>
          
          {!showForm ? (
            <button
              onClick={() => setShowForm(true)}
              className="bg-white text-secondary px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition-colors shadow-lg flex items-center gap-2 mx-auto"
            >
              Quiero saber más
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Nombre completo"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
                  required
                />
                <input
                  type="tel"
                  placeholder="Teléfono"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Ubicación preferida"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
                />
                <input
                  type="number"
                  placeholder="Presupuesto mensual (€)"
                  value={formData.monthlyBudget}
                  onChange={(e) => setFormData({ ...formData, monthlyBudget: e.target.value })}
                  className="px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
                />
                <input
                  type="number"
                  placeholder="Metros cuadrados deseados"
                  value={formData.desiredM2}
                  onChange={(e) => setFormData({ ...formData, desiredM2: e.target.value })}
                  className="px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
                />
              </div>
              <div className="flex items-center gap-2 text-white">
                <input
                  type="checkbox"
                  id="interestedInBuying"
                  checked={formData.interestedInBuying}
                  onChange={(e) => setFormData({ ...formData, interestedInBuying: e.target.checked })}
                  className="w-4 h-4 rounded"
                />
                <label htmlFor="interestedInBuying" className="text-sm">
                  Estoy interesado en comprar en el futuro
                </label>
              </div>
              <div className="flex gap-4 justify-center">
                <button
                  type="submit"
                  className="bg-white text-secondary px-8 py-4 rounded-lg font-bold hover:bg-gray-100 transition-colors"
                >
                  Enviar solicitud
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-white/20 text-white px-8 py-4 rounded-lg font-bold hover:bg-white/30 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Información adicional */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border-2 border-gray-100">
            <div className="flex items-start gap-4">
              <CheckCircle className="w-6 h-6 text-success flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Sin compromiso inicial</h4>
                <p className="text-gray-600 text-sm">
                  Puedes cancelar en cualquier momento. El ahorro acumulado es tuyo.
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 border-2 border-gray-100">
            <div className="flex items-start gap-4">
              <Shield className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Protección y transparencia</h4>
                <p className="text-gray-600 text-sm">
                  Contratos claros y seguros. Te acompañamos en todo el proceso.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

