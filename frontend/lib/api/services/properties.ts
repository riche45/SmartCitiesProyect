/**
 * Servicio de Propiedades
 * 
 * Funciones para interactuar con los endpoints de propiedades.
 */

import { api } from '../client'
import type {
  Property,
  PropertyListItem,
  PropertyListResponse,
  PropertyFilters,
  PropertyCreate,
} from '../types'

// ==========================================
// List & Search
// ==========================================

/**
 * Obtiene lista de propiedades con filtros y paginación
 */
export async function getProperties(
  filters?: PropertyFilters & { page?: number; page_size?: number }
) {
  // Construir query string
  const params = new URLSearchParams()
  
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value))
      }
    })
  }

  const queryString = params.toString()
  const endpoint = `/properties/${queryString ? `?${queryString}` : ''}`

  return api.get<PropertyListResponse>(endpoint)
}

/**
 * Búsqueda de texto en propiedades
 */
export async function searchProperties(
  query: string,
  page: number = 1,
  page_size: number = 20,
  extraParams?: Record<string, string | number | boolean | undefined>
) {
  const params = new URLSearchParams({
    q: query,
    page: String(page),
    page_size: String(page_size),
  })
  if (extraParams) {
    Object.entries(extraParams).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        params.append(k, String(v))
      }
    })
  }

  return api.get<PropertyListResponse>(`/properties/search?${params}`)
}

/**
 * Obtiene propiedades destacadas
 */
export async function getFeaturedProperties(limit: number = 6) {
  return api.get<PropertyListItem[]>(`/properties/featured?limit=${limit}`)
}

// ==========================================
// Single Property
// ==========================================

/**
 * Obtiene una propiedad por ID
 */
export async function getProperty(id: number) {
  return api.get<Property>(`/properties/${id}`)
}

/**
 * Obtiene una propiedad por slug
 */
export async function getPropertyBySlug(slug: string) {
  return api.get<Property>(`/properties/slug/${slug}`)
}

/**
 * Obtiene propiedades similares
 */
export async function getSimilarProperties(propertyId: number, limit: number = 4) {
  return api.get<PropertyListItem[]>(`/properties/${propertyId}/similar?limit=${limit}`)
}

// ==========================================
// Create & Update (requieren auth)
// ==========================================

/**
 * Crea una nueva propiedad
 */
export async function createProperty(data: PropertyCreate) {
  // Asegurar que la URL tenga la barra final para evitar redirects
  return api.post<Property>('/properties/', data, { requireAuth: true })
}

/**
 * Actualiza una propiedad existente
 */
export async function updateProperty(id: number, data: Partial<PropertyCreate>) {
  return api.put<Property>(`/properties/${id}`, data, { requireAuth: true })
}

/**
 * Elimina una propiedad
 */
export async function deleteProperty(id: number) {
  return api.delete<void>(`/properties/${id}`, { requireAuth: true })
}

// ==========================================
// Actions
// ==========================================

/**
 * Registra una vista en la propiedad
 */
export async function registerView(propertyId: number) {
  return api.post<void>(`/properties/${propertyId}/view`)
}

/**
 * Obtiene las propiedades del usuario autenticado (agente)
 */
export async function getMyProperties(
  page: number = 1,
  page_size: number = 20,
  include_inactive: boolean = false
) {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(page_size),
    include_inactive: String(include_inactive),
  })

  return api.get<PropertyListResponse>(`/properties/my?${params}`, { requireAuth: true })
}


