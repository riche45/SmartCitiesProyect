'use client'

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { User, LogOut, Heart, Settings, Building2, ChevronDown, BarChart3, TrendingUp, LayoutDashboard, MessageSquare } from 'lucide-react'
import NotificationCenter from './NotificationCenter'

export default function Navbar() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Cerrar menú de usuario al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Prefetch de rutas principales
  useEffect(() => {
    router.prefetch('/')
    router.prefetch('/properties')
    router.prefetch('/sell')
    router.prefetch('/login')
  }, [router])

  const handleLogout = () => {
    logout()
    setIsUserMenuOpen(false)
    router.push('/')
  }

  // Obtener iniciales del usuario
  const getUserInitials = () => {
    if (!user) return 'U'
    if (user.full_name) {
      const names = user.full_name.split(' ')
      return names.map(n => n[0]).join('').toUpperCase().slice(0, 2)
    }
    return user.email[0].toUpperCase()
  }

  return (
    <nav className={`sticky top-0 z-50 w-full shadow-2xl transition-all duration-300 ${
      isScrolled 
        ? 'bg-black/40 backdrop-blur-lg border-b border-white/30'
        : 'bg-gray-900/80 backdrop-blur-md border-b border-white/20'
    }`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 relative">
          {/* Left Side - Desktop (Navigation Links) */}
          <div className="hidden md:flex items-center space-x-6 flex-1">
            <Link href="/properties?listing_type=sale" className="text-white hover:text-primary transition-colors font-medium">
              Comprar
            </Link>
            <Link href="/sell" className="text-white hover:text-primary transition-colors font-medium">
              Vender
            </Link>
            <Link href="/properties?listing_type=rent" className="text-white hover:text-primary transition-colors font-medium">
              Alquilar
            </Link>
            <Link href="/properties?listing_type=subscription&is_subscription_available=true" className="text-white hover:text-primary transition-colors font-medium">
              Suscripción
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg backdrop-blur-sm hover:bg-white/20 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Center - Logo */}
          <div className="flex items-center justify-center flex-1">
            <Link 
              href="/" 
              prefetch={true}
              onMouseEnter={() => router.prefetch('/')}
              className="flex items-center space-x-2 z-10"
            >
              <div className="w-9 h-9 md:w-10 md:h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0 shadow-md overflow-hidden">
                <img
                  src="/logo/viennify-logo.png"
                  alt="Viennify Logo"
                  className="w-full h-full object-cover"
                  style={{
                    filter: 'brightness(1.1) saturate(1.15) contrast(1.05)',
                  }}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    target.style.display = 'none'
                    const parent = target.parentElement
                    if (parent && !parent.querySelector('.fallback-logo')) {
                      const fallback = document.createElement('div')
                      fallback.className = 'fallback-logo text-black font-bold text-lg md:text-xl w-full h-full flex items-center justify-center'
                      fallback.innerHTML = 'V'
                      parent.appendChild(fallback)
                    }
                  }}
                />
              </div>
              <div className="relative h-6 md:h-7 flex items-center">
                <span className="text-fallback text-2xl md:text-3xl font-semibold text-white whitespace-nowrap leading-none drop-shadow-md" style={{ fontFamily: 'var(--font-viennify)' }}>
                  Viennify
                </span>
              </div>
            </Link>
          </div>

          {/* Mobile - User Menu */}
          <div className="md:hidden flex items-center">
            {isLoading ? (
              <div className="w-8 h-8 rounded-full bg-gray-700 animate-pulse" />
            ) : isAuthenticated ? (
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-black font-bold text-sm"
              >
                {getUserInitials()}
              </button>
            ) : (
              <Link 
                href="/login" 
                className="text-white hover:text-primary transition-colors text-sm font-medium"
              >
                Iniciar Sesión
              </Link>
            )}
          </div>

          {/* Right Side - Desktop */}
          <div className="hidden md:flex items-center space-x-4 flex-1 justify-end">
            {isLoading ? (
              <div className="w-24 h-8 rounded-lg bg-gray-700 animate-pulse" />
            ) : isAuthenticated ? (
              <>
                <NotificationCenter />
                <div className="h-6 border-l border-white/30" />
                <div className="relative" ref={userMenuRef}>
                <button 
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 text-white hover:text-primary transition-colors"
                >
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-black font-bold text-sm">
                    {getUserInitials()}
                  </div>
                  <span className="font-medium max-w-[120px] truncate">
                    {user?.full_name || user?.email.split('@')[0]}
                  </span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* User Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {user?.full_name || 'Usuario'}
                      </p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <Link
                      href="/favorites"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <Heart className="w-4 h-4 mr-3 text-gray-400" />
                      Mis Favoritos
                    </Link>
                    <Link
                      href="/conversations"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <MessageSquare className="w-4 h-4 mr-3 text-gray-400" />
                      Conversaciones
                    </Link>
                    <Link
                      href="/my-valuations"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <TrendingUp className="w-4 h-4 mr-3 text-gray-400" />
                      Mis Valoraciones
                    </Link>
                    {user?.role === 'agent' && (
                      <>
                        <Link
                          href="/agent/dashboard"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <LayoutDashboard className="w-4 h-4 mr-3 text-primary" />
                          <span className="font-medium">Panel de Agente</span>
                        </Link>
                        <Link
                          href="/agent/properties"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <Building2 className="w-4 h-4 mr-3 text-gray-400" />
                          Mis Propiedades
                        </Link>
                      </>
                    )}
                    {user?.role === 'admin' && (
                      <Link
                        href="/admin"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <LayoutDashboard className="w-4 h-4 mr-3 text-primary" />
                        <span className="font-medium">Panel Admin</span>
                      </Link>
                    )}
                    <Link
                      href="/profile"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <User className="w-4 h-4 mr-3 text-gray-400" />
                      Mi Perfil
                    </Link>
                    <Link
                      href="/settings"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <Settings className="w-4 h-4 mr-3 text-gray-400" />
                      Configuración
                    </Link>
                    <div className="border-t border-gray-100 mt-2">
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4 mr-3" />
                        Cerrar Sesión
                      </button>
                    </div>
                  </div>
                )}
              </div>
              </>
            ) : (
              <Link
                href="/login"
                className="text-white hover:text-primary transition-colors font-medium"
              >
                Iniciar Sesión
              </Link>
            )}
            <Link
              href={isAuthenticated ? "/agent/properties/new" : "/login"}
              className="bg-primary text-black px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-md"
            >
              Publicar Propiedad
            </Link>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className={`md:hidden py-4 border-t transition-all duration-300 ${
            isScrolled 
              ? 'border-white/30 bg-black/40 backdrop-blur-lg' 
              : 'border-white/20 bg-gray-900/80 backdrop-blur-md'
          }`}>
            <div className="flex flex-col space-y-3">
              <Link href="/properties?listing_type=sale" className="text-white hover:text-primary transition-colors">
                Comprar
              </Link>
              <Link href="/sell" className="text-white hover:text-primary transition-colors">
                Vender
              </Link>
              <Link href="/properties?listing_type=rent" className="text-white hover:text-primary transition-colors">
                Alquilar
              </Link>
              <Link href="/properties?listing_type=subscription&is_subscription_available=true" className="text-white hover:text-primary transition-colors">
                Suscripción
              </Link>
              
              {isAuthenticated && (
                <>
                  <div className="border-t border-white/20 pt-3 mt-3">
                    <Link href="/favorites" className="text-white hover:text-primary transition-colors flex items-center">
                      <Heart className="w-4 h-4 mr-2" />
                      Mis Favoritos
                    </Link>
                    <Link href="/my-valuations" className="text-white hover:text-primary transition-colors flex items-center">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Mis Valoraciones
                    </Link>
                  </div>
                  {user?.role === 'agent' && (
                    <>
                      <Link href="/agent/dashboard" className="text-primary hover:text-primary/80 transition-colors flex items-center font-medium">
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        Panel de Agente
                      </Link>
                      <Link href="/agent/properties" className="text-white hover:text-primary transition-colors flex items-center">
                        <Building2 className="w-4 h-4 mr-2" />
                        Mis Propiedades
                      </Link>
                    </>
                  )}
                  {user?.role === 'admin' && (
                    <Link href="/admin" className="text-primary hover:text-primary/80 transition-colors flex items-center font-medium">
                      <LayoutDashboard className="w-4 h-4 mr-2" />
                      Panel Admin
                    </Link>
                  )}
                  <Link href="/profile" className="text-white hover:text-primary transition-colors flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    Mi Perfil
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-red-400 hover:text-red-300 transition-colors flex items-center"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Cerrar Sesión
                  </button>
                </>
              )}
              
              <div className="pt-3 border-t border-white/20">
                <Link
                  href={isAuthenticated ? "/agent/properties/new" : "/login"}
                  className="bg-primary text-black px-4 py-2 rounded-lg text-center font-medium block"
                >
                  Publicar Propiedad
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Mobile User Dropdown */}
        {isUserMenuOpen && isAuthenticated && (
          <div className="md:hidden absolute right-4 top-16 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.full_name || 'Usuario'}
              </p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
            <Link
              href="/favorites"
              className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              onClick={() => setIsUserMenuOpen(false)}
            >
              <Heart className="w-4 h-4 mr-3 text-gray-400" />
              Mis Favoritos
            </Link>
            <Link
              href="/my-valuations"
              className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              onClick={() => setIsUserMenuOpen(false)}
            >
              <TrendingUp className="w-4 h-4 mr-3 text-gray-400" />
              Mis Valoraciones
            </Link>
            {user?.role === 'admin' && (
              <Link
                href="/admin"
                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                onClick={() => setIsUserMenuOpen(false)}
              >
                <LayoutDashboard className="w-4 h-4 mr-3 text-primary" />
                <span className="font-medium">Panel Admin</span>
              </Link>
            )}
            <Link
              href="/profile"
              className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              onClick={() => setIsUserMenuOpen(false)}
            >
              <User className="w-4 h-4 mr-3 text-gray-400" />
              Mi Perfil
            </Link>
            <div className="border-t border-gray-100 mt-2">
              <button
                onClick={handleLogout}
                className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4 mr-3" />
                Cerrar Sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

