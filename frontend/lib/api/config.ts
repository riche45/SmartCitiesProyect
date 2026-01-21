/**
 * Configuración del cliente API
 * 
 * Este archivo centraliza la configuración de conexión con el backend.
 */

// URL base de la API
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''
export const API_V1_URL = `${API_BASE_URL}/api/v1`

// Timeouts
export const DEFAULT_TIMEOUT = 10000 // 10 segundos

// Keys para localStorage
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'viennify_access_token',
  REFRESH_TOKEN: 'viennify_refresh_token',
  USER: 'viennify_user',
} as const


