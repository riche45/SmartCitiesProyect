'use client'

import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Branding */}
          <div className="col-span-1 md:col-span-2 lg:col-span-2">
            <Link href="/" className="flex items-center space-x-3 mb-4 w-fit">
              {/* Logo Icon - Mismo diseño que Navbar */}
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center flex-shrink-0 shadow-md overflow-hidden">
                <img
                  src="/logo/viennify-logo.png"
                  alt="Viennify Logo"
                  className="w-full h-full object-cover"
                  style={{
                    filter: 'brightness(1.1) saturate(1.15) contrast(1.05)',
                  }}
                  onError={(e) => {
                    // Fallback si no existe la imagen
                    const target = e.target as HTMLImageElement
                    target.style.display = 'none'
                    const parent = target.parentElement
                    if (parent && !parent.querySelector('.fallback-logo')) {
                      const fallback = document.createElement('div')
                      fallback.className = 'fallback-logo text-black font-bold text-xl w-full h-full flex items-center justify-center'
                      fallback.innerHTML = 'V'
                      parent.appendChild(fallback)
                    }
                  }}
                />
              </div>
              {/* Text Logo - Mismo estilo que Navbar */}
              <div className="relative h-7 flex items-center">
                <span className="text-3xl font-semibold text-white whitespace-nowrap leading-none drop-shadow-md" style={{ fontFamily: 'var(--font-viennify)' }}>
                  Viennify
                </span>
              </div>
            </Link>
            <p className="text-gray-400 text-sm mb-4 max-w-md">
              Democratizando el acceso a vivienda asequible mediante tecnología e innovación.
            </p>
            <p className="text-gray-500 text-xs">
              © 2026 Viennify. Todos los derechos reservados.
            </p>
          </div>

          {/* Descubre */}
          <div>
            <h3 className="font-semibold mb-4">Descubre</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/properties?listing_type=sale" className="hover:text-primary transition-colors">
                  Comprar
                </Link>
              </li>
              <li>
                <Link href="/properties?listing_type=rent" className="hover:text-primary transition-colors">
                  Alquilar
                </Link>
              </li>
              <li>
                <Link href="/properties?subscription=true" className="hover:text-primary transition-colors">
                  Suscripción por m²
                </Link>
              </li>
              <li>
                <Link href="/valuation" className="hover:text-primary transition-colors">
                  Valoración ML
                </Link>
              </li>
            </ul>
          </div>

          {/* Recursos */}
          <div>
            <h3 className="font-semibold mb-4">Recursos</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/stats" className="hover:text-primary transition-colors">
                  Estadísticas
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-primary transition-colors">
                  Sobre Nosotros
                </Link>
              </li>
              <li>
                <Link href="/help" className="hover:text-primary transition-colors">
                  Centro de Ayuda
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-primary transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary transition-colors">
                  Contacto
                </Link>
              </li>
            </ul>
          </div>

          {/* Ayudas Públicas */}
          <div>
            <h3 className="font-semibold mb-4">¿Quieres comprar?</h3>
            <p className="text-sm text-gray-400 mb-3">
              Te ayudamos a acceder a ayudas públicas y financiación
            </p>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/help/plan-vive" className="hover:text-primary transition-colors">
                  Plan Vive
                </Link>
              </li>
              <li>
                <Link href="/help/mi-primera-vivienda" className="hover:text-primary transition-colors">
                  Mi Primera Vivienda
                </Link>
              </li>
              <li>
                <Link href="/help/creditos-hipotecarios" className="hover:text-primary transition-colors">
                  Créditos Hipotecarios
                </Link>
              </li>
              <li>
                <Link href="/help/asesoria-financiera" className="hover:text-primary transition-colors">
                  Asesoría Financiera
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
          <div className="flex space-x-6 mb-4 md:mb-0">
            <Link href="/privacy" className="hover:text-primary transition-colors">
              Privacidad
            </Link>
            <Link href="/terms" className="hover:text-primary transition-colors">
              Términos
            </Link>
            <Link href="/cookies" className="hover:text-primary transition-colors">
              Cookies
            </Link>
          </div>
          <div className="text-xs text-gray-500">
            Hecho con tecnología PropTech
          </div>
        </div>
      </div>
    </footer>
  )
}

