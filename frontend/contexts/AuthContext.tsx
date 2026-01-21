'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { 
  login as apiLogin, 
  logout as apiLogout, 
  getCurrentUser, 
  getStoredUser,
  isAuthenticated as checkAuth,
} from '@/lib/api'
import type { User } from '@/lib/api'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  authLoading: boolean // Alias de isLoading para compatibilidad
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)


interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Verificar autenticación al cargar
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (!checkAuth()) {
          setIsLoading(false)
          return
        }

        // Intentar obtener usuario desde localStorage primero
        const storedUser = getStoredUser()
        if (storedUser) {
          setUser(storedUser)
        }

        // Verificar con el servidor (solo si está disponible)
        try {
          const result = await getCurrentUser()
          if (result.data) {
            setUser(result.data)
            // Actualizar localStorage
            localStorage.setItem('viennify_user', JSON.stringify(result.data))
          } else {
            // Token inválido, limpiar
            setUser(null)
            localStorage.removeItem('viennify_access_token')
            localStorage.removeItem('viennify_refresh_token')
            localStorage.removeItem('viennify_user')
          }
        } catch (apiError) {
          // Si el backend no está disponible, mantener los datos de localStorage
          console.warn('Backend no disponible, usando datos almacenados localmente')
        }
      } catch (error) {
        console.error('Error al inicializar autenticación:', error)
      } finally {
        setIsLoading(false)
      }
    }

    initAuth()
  }, [])

  // Login
  const login = useCallback(async (email: string, password: string) => {
    try {
      const result = await apiLogin(email, password)

      if (result.error) {
        return { success: false, error: result.error.detail }
      }

      // Obtener datos del usuario
      const userResult = await getCurrentUser()
      if (userResult.data) {
        setUser(userResult.data)
      }

      return { success: true }
    } catch (error) {
      console.error('Error en login:', error)
      return { 
        success: false, 
        error: 'Error de conexión. Por favor, verifica que el backend esté ejecutándose.' 
      }
    }
  }, [])

  // Logout
  const logout = useCallback(() => {
    apiLogout()
    setUser(null)
  }, [])

  // Refresh user data
  const refreshUser = useCallback(async () => {
    if (!checkAuth()) return

    try {
      const result = await getCurrentUser()
      if (result.data) {
        setUser(result.data)
        localStorage.setItem('viennify_user', JSON.stringify(result.data))
      }
    } catch (error) {
      console.warn('No se pudo refrescar el usuario, backend no disponible')
    }
  }, [])

  const value: AuthContextType = {
    user,
    isLoading,
    authLoading: isLoading, // Alias para compatibilidad
    isAuthenticated: !!user,
    login,
    logout,
    refreshUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}


export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface WithAuthProps {
  children: ReactNode
  fallback?: ReactNode
  redirectTo?: string
}

export function RequireAuth({ children, fallback, redirectTo = '/login' }: WithAuthProps) {
  const { isAuthenticated, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && !isAuthenticated && typeof window !== 'undefined') {
      window.location.href = redirectTo
    }
  }, [isLoading, isAuthenticated, redirectTo])

  if (isLoading) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return <>{children}</>
}


