'use client'

import Link from 'next/link'
import { User, Bell, Heart, Calculator } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export default function LoginInvitation() {
  const { isAuthenticated } = useAuth()

  // No mostrar si el usuario ya está autenticado
  if (isAuthenticated) {
    return null
  }

  return (
    <section className="py-8 bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 border-y border-primary/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
              Inicia sesión para disfrutar de una experiencia más personalizada
            </h2>
            <p className="text-gray-600 text-sm sm:text-base">
              Guarda tus búsquedas, recibe alertas personalizadas y calcula tu accesibilidad a vivienda
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4 justify-center md:justify-end">
            {/* Beneficios rápidos */}
            <div className="hidden sm:flex items-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-primary" />
                <span>Favoritos</span>
              </div>
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-primary" />
                <span>Alertas</span>
              </div>
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-primary" />
                <span>Calculadora</span>
              </div>
            </div>
            
            <Link
              href="/login"
              className="bg-primary text-black px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors shadow-md hover:shadow-lg flex items-center gap-2"
            >
              <User className="w-5 h-5" />
              Iniciar Sesión
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

