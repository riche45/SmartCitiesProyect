/**
 * Cliente HTTP para la API
 * 
 * Maneja:
 * - Configuración de headers
 * - Token de autenticación
 * - Refresh automático de tokens
 * - Manejo de errores
 */

import { API_V1_URL, STORAGE_KEYS } from './config'

// ==========================================
// Types
// ==========================================

export interface ApiError {
  detail: string
  status: number
}

export interface ApiResponse<T> {
  data: T | null
  error: ApiError | null
}

// ==========================================
// Token Management
// ==========================================

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
}

export function setTokens(accessToken: string, refreshToken: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken)
  localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken)
}

export function clearTokens(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
  localStorage.removeItem(STORAGE_KEYS.USER)
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
}

// ==========================================
// HTTP Client
// ==========================================

interface FetchOptions extends RequestInit {
  requireAuth?: boolean
  timeout?: number
}

/**
 * Cliente fetch configurado para la API
 * 
 * @param endpoint - Ruta del endpoint (ej: '/properties')
 * @param options - Opciones de fetch + opciones custom
 * @returns Promise con los datos o error
 */
export async function apiClient<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<ApiResponse<T>> {
  const {
    requireAuth = false,
    timeout = 10000,
    headers = {},
    ...fetchOptions
  } = options

  // Obtener método HTTP ANTES de construir URL
  const method = fetchOptions.method || 'GET'
  
  // CRÍTICO: Normalizar endpoint ANTES de construir URL para evitar redirects 307
  // FastAPI hace redirect si falta la barra final en POST/PUT/PATCH, y en el redirect
  // el navegador hace OPTIONS preflight que NO incluye Authorization header, causando 401
  let normalizedEndpoint = endpoint
  if ((method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE') && 
      !normalizedEndpoint.endsWith('/') && 
      !normalizedEndpoint.includes('?') && 
      !normalizedEndpoint.match(/\/\d+$/)) {
    normalizedEndpoint = `${normalizedEndpoint}/`
  }
  
  // Construir URL completa
  // Si API_V1_URL está vacío, usar ruta relativa (proxy de Next.js)
  const url = API_V1_URL ? `${API_V1_URL}${normalizedEndpoint}` : `/api/v1${normalizedEndpoint}`
  
  // Debug en desarrollo
  if (process.env.NODE_ENV === 'development' && requireAuth) {
    console.log('[API Client] URL construida:', {
      endpoint,
      normalizedEndpoint,
      url,
      method,
      willHaveRedirect: !url.endsWith('/') && (method === 'POST' || method === 'PUT' || method === 'PATCH')
    })
  }

  // Headers por defecto
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  }

  // Añadir token si es requerido o si existe
  const token = getAccessToken()
  if (requireAuth || token) {
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`
      // Debug: verificar que el token se está enviando (solo en desarrollo)
      if (process.env.NODE_ENV === 'development') {
        console.log('[API Client] Enviando request con token:', {
          endpoint,
          hasToken: !!token,
          tokenLength: token.length,
          method: fetchOptions.method || 'GET'
        })
      }
    } else if (requireAuth) {
      console.error('[API Client] Token requerido pero no encontrado')
      return {
        data: null,
        error: { detail: 'No autenticado', status: 401 }
      }
    }
  }

  // Configurar timeout
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)

  try {
    // Configurar fetch - la URL ya está normalizada arriba para evitar redirects
    const finalHeaders = {
      ...defaultHeaders as Record<string, string>,
      ...headers as Record<string, string>,
    }
    const fetchOptionsWithHeaders = {
      ...fetchOptions,
      redirect: 'follow' as RequestRedirect, // Seguir redirects pero mantener headers
      headers: finalHeaders,
      signal: controller.signal,
    }

    // Debug en desarrollo
    if (process.env.NODE_ENV === 'development' && requireAuth) {
      console.log('[API Client] Request details:', {
        url,
        method: fetchOptions.method || 'GET',
        hasAuthHeader: !!defaultHeaders['Authorization'],
        authHeaderLength: defaultHeaders['Authorization']?.length || 0
      })
    }

    let response = await fetch(url, fetchOptionsWithHeaders)

    clearTimeout(timeoutId)

    // Manejar respuestas sin contenido primero (204 No Content)
    if (response.status === 204) {
      return { data: null, error: null }
    }

    // Si recibimos 401 y tenemos refresh token, intentar refrescar el access token
    if (response.status === 401 && requireAuth) {
      const refreshToken = getRefreshToken()
      if (refreshToken) {
        if (process.env.NODE_ENV === 'development') {
          console.log('[API Client] Token expirado, intentando refrescar...')
        }
        
        // Intentar refrescar el token
        try {
          const refreshResponse = await fetch('/api/v1/auth/refresh', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refresh_token: refreshToken }),
          })
          
          if (refreshResponse.ok) {
            const refreshData = await refreshResponse.json()
            if (refreshData.access_token) {
              // Guardar nuevo token
              setTokens(refreshData.access_token, refreshData.refresh_token || refreshToken)

              // Reintentar la petición original con el nuevo token
              const newToken = refreshData.access_token
              finalHeaders['Authorization'] = `Bearer ${newToken}`
              
              if (process.env.NODE_ENV === 'development') {
                console.log('[API Client] Token refrescado, reintentando petición...')
              }
              
              // Reintentar con el nuevo token
              response = await fetch(url, fetchOptionsWithHeaders)
            }
          }
        } catch (refreshError) {
          if (process.env.NODE_ENV === 'development') {
            console.error('[API Client] Error al refrescar token:', refreshError)
          }
        }
      }
    }

    // Parsear respuesta
    let data: T | null = null
    const contentType = response.headers.get('content-type')
    
    // Verificar si hay contenido en la respuesta
    const text = await response.text()
    
    // Solo intentar parsear si hay contenido y es JSON
    if (text && contentType?.includes('application/json')) {
      try {
        const json = JSON.parse(text)
        
        if (!response.ok) {
          // Error del servidor
          return {
            data: null,
            error: {
              detail: json.detail || 'Error del servidor',
              status: response.status,
            }
          }
        }
        
        data = json as T
      } catch (error) {
        console.warn('Error parsing JSON:', error, 'Text:', text)
        // Si falla el parsing de JSON en una respuesta OK, devolver null
        if (response.ok) {
          return { data: null, error: null }
        }
        return {
          data: null,
          error: {
            detail: 'Error al procesar la respuesta del servidor',
            status: response.status,
          }
        }
      }
    } else if (!response.ok) {
      // Respuesta no-JSON con error
      return {
        data: null,
        error: {
          detail: text || `Error HTTP ${response.status}`,
          status: response.status,
        }
      }
    }

    return { data, error: null }

  } catch (error) {
    clearTimeout(timeoutId)
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return {
          data: null,
          error: { detail: 'Timeout: La petición tardó demasiado', status: 408 }
        }
      }
      return {
        data: null,
        error: { detail: error.message, status: 500 }
      }
    }
    
    return {
      data: null,
      error: { detail: 'Error desconocido', status: 500 }
    }
  }
}

// ==========================================
// Convenience Methods
// ==========================================

export const api = {
  get: <T>(endpoint: string, options?: FetchOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, body?: unknown, options?: FetchOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T>(endpoint: string, body?: unknown, options?: FetchOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: <T>(endpoint: string, body?: unknown, options?: FetchOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(endpoint: string, options?: FetchOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'DELETE' }),
}


