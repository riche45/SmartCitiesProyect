/**
 * Servicio de Favoritos
 * 
 * Funciones para gestionar propiedades favoritas.
 */

import { api } from '../client'
import type {
  Favorite,
  FavoriteWithProperty,
  FavoriteListResponse,
  FavoriteCheck,
} from '../types'

// ==========================================
// Read
// ==========================================

/**
 * Obtiene los favoritos del usuario
 */
export async function getMyFavorites(page: number = 1, page_size: number = 20) {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(page_size),
  })

  return api.get<FavoriteListResponse>(`/favorites/?${params}`, { requireAuth: true })
}

/**
 * Verifica si una propiedad está en favoritos
 */
export async function checkFavorite(propertyId: number) {
  return api.get<FavoriteCheck>(`/favorites/check/${propertyId}`, { requireAuth: true })
}

// ==========================================
// Create & Update
// ==========================================

/**
 * Agrega una propiedad a favoritos
 */
export async function addToFavorites(propertyId: number, notes?: string) {
  return api.post<Favorite>('/favorites/', {
    property_id: propertyId,
    notes,
  }, { requireAuth: true })
}

/**
 * Toggle favorito (agregar/quitar)
 * 
 * Este es el endpoint más útil para el botón de corazón.
 * Retorna el nuevo estado.
 */
export async function toggleFavorite(propertyId: number) {
  return api.post<FavoriteCheck>(`/favorites/toggle/${propertyId}`, undefined, { requireAuth: true })
}

/**
 * Actualiza las notas de un favorito
 */
export async function updateFavoriteNotes(favoriteId: number, notes: string) {
  return api.put<Favorite>(`/favorites/${favoriteId}`, { notes }, { requireAuth: true })
}

// ==========================================
// Delete
// ==========================================

/**
 * Elimina un favorito
 */
export async function removeFavorite(favoriteId: number) {
  return api.delete<void>(`/favorites/${favoriteId}`, { requireAuth: true })
}


