'use client'

import { ReactNode } from 'react'
import { AuthProvider } from '@/contexts/AuthContext'

interface ProvidersProps {
  children: ReactNode
}

/**
 * Componente que envuelve todos los providers de la aplicación.
 * Es un Client Component para poder usar contextos.
 */
export default function Providers({ children }: ProvidersProps) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  )
}


