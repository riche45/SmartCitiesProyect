/**
 * Zone Rental Prices API Service
 * 
 * Servicio para gestionar precios de alquiler tradicional por zona.
 * Solo accesible para administradores.
 */

import { api } from '../client'

export interface ZoneRentalPrice {
  id: number
  zone_name: string
  zone_key: string
  price_per_sqm: number
  is_active: boolean
  notes?: string
  created_at: string
  updated_at?: string
}

export interface ZoneRentalPriceCreate {
  zone_name: string
  zone_key: string
  price_per_sqm: number
  is_active?: boolean
  notes?: string
}

export interface ZoneRentalPriceUpdate {
  zone_name?: string
  zone_key?: string
  price_per_sqm?: number
  is_active?: boolean
  notes?: string
}

export interface ZoneRentalPriceListResponse {
  items: ZoneRentalPrice[]
  total: number
}

export interface SuggestedPriceResponse {
  city: string
  suggested_price_per_sqm: number | null
  found: boolean
  message?: string
}

/**
 * Listar todos los precios de zona
 */
export async function getZoneRentalPrices(includeInactive = false) {
  return api.get<ZoneRentalPriceListResponse>(
    `/admin/zone-prices?include_inactive=${includeInactive}`
  )
}

/**
 * Obtener un precio de zona por ID
 */
export async function getZoneRentalPrice(zoneId: number) {
  return api.get<ZoneRentalPrice>(`/admin/zone-prices/${zoneId}`)
}

/**
 * Crear un nuevo precio de zona
 */
export async function createZoneRentalPrice(data: ZoneRentalPriceCreate) {
  return api.post<ZoneRentalPrice>('/admin/zone-prices', data)
}

/**
 * Actualizar un precio de zona
 */
export async function updateZoneRentalPrice(
  zoneId: number,
  data: ZoneRentalPriceUpdate
) {
  return api.patch<ZoneRentalPrice>(`/admin/zone-prices/${zoneId}`, data)
}

/**
 * Eliminar un precio de zona
 */
export async function deleteZoneRentalPrice(zoneId: number) {
  return api.delete(`/admin/zone-prices/${zoneId}`)
}

/**
 * Obtener precio sugerido para una ciudad (público, sin auth)
 */
export async function getSuggestedPriceForCity(city: string) {
  return api.get<SuggestedPriceResponse>(`/admin/zone-prices/suggest/${encodeURIComponent(city)}`)
}

