/**
 * Servicio de Autenticación
 * 
 * Funciones para login, registro y gestión de sesión.
 */

import { API_V1_URL, STORAGE_KEYS } from '../config'
import { api, setTokens, clearTokens, getRefreshToken } from '../client'
import type { User, TokenResponse, RegisterData } from '../types'

// ==========================================
// Auth Functions
// ==========================================

/**
 * Inicia sesión con email y password
 */
export async function login(email: string, password: string) {
  // OAuth2PasswordRequestForm requiere form-data, no JSON
  const formData = new URLSearchParams()
  formData.append('username', email)
  formData.append('password', password)

  try {
    const response = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData,
    })

    if (!response.ok) {
      const error = await response.json()
      return {
        data: null,
        error: { detail: error.detail || 'Error de autenticación', status: response.status }
      }
    }

    const tokens: TokenResponse = await response.json()
    
    // Guardar tokens
    setTokens(tokens.access_token, tokens.refresh_token)
    
    // Obtener datos del usuario
    const userResult = await getCurrentUser()
    if (userResult.data) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userResult.data))
    }

    return { data: tokens, error: null }

  } catch (error) {
    return {
      data: null,
      error: { detail: 'Error de conexión', status: 500 }
    }
  }
}

/**
 * Registra un nuevo usuario
 */
export async function register(data: RegisterData) {
  return api.post<User>('/auth/register', data)
}

/**
 * Cierra sesión
 */
export function logout() {
  clearTokens()
  // Recargar para limpiar estado
  if (typeof window !== 'undefined') {
    window.location.href = '/'
  }
}

/**
 * Renueva el access token usando el refresh token
 */
export async function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    return { data: null, error: { detail: 'No refresh token', status: 401 } }
  }

  const result = await api.post<TokenResponse>('/auth/refresh', {
    refresh_token: refreshToken,
  })

  if (result.data) {
    setTokens(result.data.access_token, result.data.refresh_token)
  }

  return result
}

// ==========================================
// User Functions
// ==========================================

/**
 * Obtiene el usuario actual
 */
export async function getCurrentUser() {
  return api.get<User>('/users/me', { requireAuth: true })
}

/**
 * Actualiza el perfil del usuario
 */
export async function updateProfile(data: Partial<User>) {
  return api.put<User>('/users/me', data, { requireAuth: true })
}

/**
 * Cambia el password
 */
export async function changePassword(currentPassword: string, newPassword: string) {
  return api.post<User>('/users/me/password', {
    current_password: currentPassword,
    new_password: newPassword,
  }, { requireAuth: true })
}

// ==========================================
// Helper Functions
// ==========================================

/**
 * Verifica si el usuario está autenticado
 */
export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false
  return !!localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
}

/**
 * Obtiene el usuario guardado en localStorage
 */
export function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null
  const stored = localStorage.getItem(STORAGE_KEYS.USER)
  if (!stored) return null
  try {
    return JSON.parse(stored)
  } catch {
    return null
  }
}


