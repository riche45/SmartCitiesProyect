/**
 * Valuation API Service
 * 
 * Servicio para gestionar valoraciones de propiedades con IA.
 */

import { apiClient } from '../client'
import type { ValuationCreate, ValuationResult, ValuationListResponse } from '../types'

/**
 * Crear una nueva valoración de propiedad
 * 
 * Endpoint público - no requiere autenticación
 * Si el usuario está autenticado, se asocia la valoración a su cuenta
 */
export async function createValuation(data: ValuationCreate) {
  return apiClient<ValuationResult>('/valuations', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

/**
 * Obtener una valoración específica por ID
 */
export async function getValuation(valuationId: number) {
  return apiClient<ValuationResult>(`/valuations/${valuationId}`)
}

/**
 * Obtener lista de valoraciones del usuario autenticado
 * Requiere autenticación
 */
export async function getMyValuations(page: number = 1, limit: number = 10) {
  const skip = (page - 1) * limit
  return apiClient<ValuationListResponse>(`/valuations?skip=${skip}&limit=${limit}`)
}

