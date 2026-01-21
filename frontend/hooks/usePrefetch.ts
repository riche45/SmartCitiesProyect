'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Hook personalizado para gestionar prefetch de rutas de manera eficiente
 * Evita prefetch duplicados y optimiza el rendimiento
 */
export function usePrefetch(routes: string[], options?: {
  immediate?: boolean
  delay?: number
  onInteraction?: boolean
}) {
  const router = useRouter()
  const prefetchedRoutes = useRef<Set<string>>(new Set())
  const { immediate = true, delay = 0, onInteraction = false } = options || {}

  const prefetchRoute = (route: string) => {
    // Evitar prefetch duplicado
    if (prefetchedRoutes.current.has(route)) {
      return
    }
    
    prefetchedRoutes.current.add(route)
    router.prefetch(route)
  }

  useEffect(() => {
    if (!immediate) return

    // Prefetch inmediato
    routes.forEach(route => {
      prefetchRoute(route)
    })

    // Prefetch con delay si se especifica
    if (delay > 0) {
      const timer = setTimeout(() => {
        routes.forEach(route => {
          prefetchRoute(route)
        })
      }, delay)

      return () => clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immediate, delay, router]) // routes se pasa como parámetro, no necesita estar en deps

  useEffect(() => {
    if (!onInteraction) return

    // Prefetch cuando el usuario interactúa (solo una vez por ruta)
    const handleInteraction = () => {
      routes.forEach(route => {
        prefetchRoute(route)
      })
    }

    // Usar requestIdleCallback si está disponible para mejor rendimiento
    const schedulePrefetch = () => {
      if ('requestIdleCallback' in window) {
        requestIdleCallback(handleInteraction, { timeout: 2000 })
      } else {
        setTimeout(handleInteraction, 100)
      }
    }

    // Event listeners optimizados (solo una vez)
    let hasInteracted = false
    const handleFirstInteraction = () => {
      if (!hasInteracted) {
        hasInteracted = true
        schedulePrefetch()
      }
    }

    window.addEventListener('scroll', handleFirstInteraction, { 
      once: true, 
      passive: true 
    })
    window.addEventListener('mousemove', handleFirstInteraction, { 
      once: true, 
      passive: true 
    })

    return () => {
      window.removeEventListener('scroll', handleFirstInteraction)
      window.removeEventListener('mousemove', handleFirstInteraction)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onInteraction, router]) // routes se pasa como parámetro, no necesita estar en deps

  return { prefetchRoute }
}

