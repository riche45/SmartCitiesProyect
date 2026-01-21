'use client'

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { Search, MapPin, Loader2 } from 'lucide-react'
import { searchProperties } from '@/lib/api'

type SearchType = 'buy' | 'rent' | 'sell' | 'subscription'

interface SearchSuggestion {
  text: string
  type: 'city' | 'neighborhood' | 'property'
  propertyId?: number
}

export default function HeroSearch() {
  const [searchType, setSearchType] = useState<SearchType>('rent')
  const [location, setLocation] = useState('')
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 })
  const searchTimeoutRef = useRef<NodeJS.Timeout>()
  const suggestionsRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  // Búsqueda en tiempo real con debouncing
  useEffect(() => {
    // Limpiar timeout anterior
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    // Si no hay texto, limpiar sugerencias
    if (!location || location.length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    // Buscar después de 300ms de inactividad
    setIsSearching(true)
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const extra =
          searchType === 'subscription'
            ? { listing_type: 'subscription', is_subscription_available: true }
            : undefined
        const result = await searchProperties(location, 1, 5, extra)
        
        if (result.data && result.data.items.length > 0) {
          // Crear sugerencias únicas de ciudades y barrios
          const citiesSet = new Set<string>()
          const neighborhoodsSet = new Set<string>()
          const propertySuggestions: SearchSuggestion[] = []

          result.data.items.forEach((prop) => {
            if (prop.city) citiesSet.add(prop.city)
            if (prop.neighborhood) neighborhoodsSet.add(prop.neighborhood)
            
            // Agregar las primeras 3 propiedades como sugerencias
            if (propertySuggestions.length < 3) {
              propertySuggestions.push({
                text: prop.title,
                type: 'property',
                propertyId: prop.id,
              })
            }
          })

          const newSuggestions: SearchSuggestion[] = [
            ...Array.from(citiesSet).map(city => ({ text: city, type: 'city' as const })),
            ...Array.from(neighborhoodsSet).map(neighborhood => ({ text: neighborhood, type: 'neighborhood' as const })),
            ...propertySuggestions,
          ].slice(0, 8) // Máximo 8 sugerencias

          setSuggestions(newSuggestions)
          setShowSuggestions(newSuggestions.length > 0)
        } else {
          setSuggestions([])
          setShowSuggestions(false)
        }
      } catch (error) {
        console.warn('Error en búsqueda:', error)
        setSuggestions([])
        setShowSuggestions(false)
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [location])

  // Cerrar sugerencias al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Manejar hydration para Portal
  useEffect(() => {
    setMounted(true)
  }, [])

  // Calcular posición del dropdown cuando se muestre
  useEffect(() => {
    if (showSuggestions && inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect()
      setDropdownPosition({
        top: rect.bottom + window.scrollY + 8, // 8px de margen
        left: rect.left + window.scrollX,
        width: rect.width,
      })
    }
  }, [showSuggestions])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    performSearch(location)
  }

  const performSearch = (searchText: string) => {
    const params = new URLSearchParams()
    
    // Manejar diferentes tipos de búsqueda
    if (searchType === 'sell') {
      // Para vender, redirigir a la página de valoración
      router.push('/valuation')
      return
    }
    
    if (searchType === 'buy') {
      params.set('listing_type', 'sale')
    } else if (searchType === 'rent') {
      params.set('listing_type', 'rent')
    } else if (searchType === 'subscription') {
      params.set('listing_type', 'subscription')
      params.set('is_subscription_available', 'true')
    }
    
    if (searchText) {
      params.set('search', searchText)
    }
    
    setShowSuggestions(false)
    router.push(`/properties?${params.toString()}`)
  }

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    if (suggestion.type === 'property' && suggestion.propertyId) {
      // Si es una propiedad específica, ir directamente a su detalle
      router.push(`/properties/${suggestion.propertyId}`)
    } else {
      // Si es ciudad o barrio, buscar
      setLocation(suggestion.text)
      performSearch(suggestion.text)
    }
  }

  return (
    <div 
      className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white min-h-[600px] sm:min-h-[700px]"
      style={{
        backgroundImage: 'url(/images/hero/hero-background.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Overlay oscuro para mejor legibilidad - ajustado para que se vea la imagen */}
      <div className="absolute inset-0 bg-black/40"></div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
        {/* Heading */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4">
            Encuentra tu hogar ideal
          </h1>
          <p className="text-xl sm:text-2xl lg:text-3xl text-gray-300 mb-2">
            con <span className="text-primary font-bold text-3xl sm:text-4xl lg:text-5xl">Viennify</span>
          </p>
          <p className="text-lg text-gray-400">
            Vivienda asequible al alcance de todos
          </p>
        </div>

        {/* Search Box */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 sm:p-8 border border-white/20">
            {/* Tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                onClick={() => setSearchType('buy')}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  searchType === 'buy'
                    ? 'bg-primary text-black shadow-lg'
                    : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 border border-white/30'
                }`}
              >
                Comprar
              </button>
              <button
                onClick={() => setSearchType('sell')}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  searchType === 'sell'
                    ? 'bg-primary text-black shadow-lg'
                    : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 border border-white/30'
                }`}
              >
                Vender
              </button>
              <button
                onClick={() => setSearchType('rent')}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  searchType === 'rent'
                    ? 'bg-primary text-black shadow-lg'
                    : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 border border-white/30'
                }`}
              >
                Alquilar
              </button>
              <button
                onClick={() => setSearchType('subscription')}
                className={`px-6 py-3 rounded-lg font-medium transition-all relative ${
                  searchType === 'subscription'
                    ? 'bg-secondary text-white shadow-lg'
                    : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 border border-white/30'
                }`}
              >
                Suscripción por m²
                <span className="absolute -top-2 -right-2 bg-accent-yellow text-black text-xs px-2 py-0.5 rounded-full font-bold shadow-md">
                  NUEVO
                </span>
              </button>
            </div>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="relative z-[100]">
              <div className="relative" ref={suggestionsRef}>
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 z-10" />
                <input
                  ref={inputRef}
                  type="text"
                  id="location-search"
                  name="location-search"
                  placeholder="Ciudad, barrio o nombre de propiedad..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                  autoComplete="off"
                  className="w-full pl-12 pr-32 sm:pr-36 py-4 bg-white border-2 border-white/50 rounded-xl focus:border-primary focus:outline-none text-gray-900 text-lg shadow-lg backdrop-blur-sm relative z-10"
                />
                
                {/* Loading Indicator */}
                {isSearching && (
                  <div className="absolute right-24 sm:right-40 top-1/2 -translate-y-1/2 z-20">
                    <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                  </div>
                )}

                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary hover:bg-primary/90 text-black font-bold px-4 sm:px-6 py-3 rounded-lg flex items-center justify-center space-x-2 transition-all shadow-lg hover:shadow-xl z-20"
                >
                  <Search className="w-5 h-5" />
                  <span className="hidden sm:inline">Buscar</span>
                </button>

                {/* Suggestions Dropdown - Renderizado con Portal */}
              </div>
            </form>

            {/* Info sobre suscripción */}
            {searchType === 'subscription' && (
              <div className="mt-6 p-4 bg-secondary border-2 border-secondary rounded-xl">
                <p className="text-sm text-white">
                  <span className="font-bold">Modelo de suscripción:</span> Paga solo por los m² que necesitas.
                  Incluye servicios de domótica. Sin entrada, sin sorpresas.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 shadow-xl hover:bg-white/15 transition-all">
            <div className="text-3xl font-bold text-primary mb-1">1000+</div>
            <div className="text-sm text-gray-200">Propiedades</div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 shadow-xl hover:bg-white/15 transition-all">
            <div className="text-3xl font-bold text-primary mb-1">50+</div>
            <div className="text-sm text-gray-200">Ciudades</div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 shadow-xl hover:bg-white/15 transition-all">
            <div className="text-3xl font-bold text-primary mb-1">98%</div>
            <div className="text-sm text-gray-200">Satisfacción</div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 shadow-xl hover:bg-white/15 transition-all">
            <div className="text-3xl font-bold text-primary mb-1">24/7</div>
            <div className="text-sm text-gray-200">Soporte</div>
          </div>
        </div>
      </div>

      {/* Suggestions Dropdown - Portal */}
      {mounted && showSuggestions && suggestions.length > 0 && createPortal(
        <div
          ref={suggestionsRef}
          style={{
            position: 'fixed',
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`,
            width: `${dropdownPosition.width}px`,
            zIndex: 9999,
          }}
          className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden max-h-80 overflow-y-auto"
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={`${suggestion.type}-${suggestion.text}-${index}`}
              type="button"
              onClick={() => handleSuggestionClick(suggestion)}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center space-x-3 border-b border-gray-100 last:border-b-0"
            >
              <div className={`p-2 rounded-lg ${
                suggestion.type === 'city' ? 'bg-blue-100' :
                suggestion.type === 'neighborhood' ? 'bg-green-100' :
                'bg-purple-100'
              }`}>
                {suggestion.type === 'city' && <MapPin className="w-4 h-4 text-blue-600" />}
                {suggestion.type === 'neighborhood' && <MapPin className="w-4 h-4 text-green-600" />}
                {suggestion.type === 'property' && <Search className="w-4 h-4 text-purple-600" />}
              </div>
              <div className="flex-1">
                <div className="text-gray-900 font-medium">{suggestion.text}</div>
                <div className="text-xs text-gray-500">
                  {suggestion.type === 'city' && 'Ciudad'}
                  {suggestion.type === 'neighborhood' && 'Barrio'}
                  {suggestion.type === 'property' && 'Propiedad'}
                </div>
              </div>
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  )
}

