'use client'

import SearchBar from './SearchBar'

export default function HeroSection() {
  return (
    <section className="relative bg-gradient-to-br from-primary/20 via-white to-accent-blue/10 py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* Heading Principal */}
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Encuentra tu hogar ideal
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-8">
            Vivienda asequible, sostenible e inteligente en España
          </p>

          {/* Barra de Búsqueda */}
          <div className="mb-8">
            <SearchBar />
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap justify-center gap-3 text-sm">
            <span className="text-gray-600">Búsquedas rápidas:</span>
            <a href="/properties?type=apartment" className="text-accent-blue hover:underline">
              Apartamentos
            </a>
            <span className="text-gray-300">•</span>
            <a href="/properties?type=house" className="text-accent-blue hover:underline">
              Casas
            </a>
            <span className="text-gray-300">•</span>
            <a href="/properties?listing_type=rent" className="text-accent-blue hover:underline">
              Alquiler
            </a>
            <span className="text-gray-300">•</span>
            <a href="/properties?listing_type=sale" className="text-accent-blue hover:underline">
              Venta
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

