/**
 * Property Images API Service
 * 
 * Servicios para gestionar imágenes de propiedades:
 * - Upload múltiple
 * - Listar imágenes
 * - Actualizar metadatos
 * - Eliminar
 * - Reordenar
 */

import { api, apiClient, getAccessToken } from '../client'
import { API_V1_URL } from '../config'
import { PropertyImage } from '../types'

export interface PropertyImageUploadResponse {
  success: boolean
  message: string
  image?: PropertyImage
  url?: string
}

export interface PropertyImageListResponse {
  items: PropertyImage[]
  total: number
}

/**
 * Subir una imagen a una propiedad
 */
export async function uploadPropertyImage(
  propertyId: number,
  file: File,
  options?: {
    caption?: string
    imageType?: 'exterior' | 'interior' | 'floorplan' | 'amenity' | 'other'
    order?: number
    isMain?: boolean
  }
) {
  const formData = new FormData()
  formData.append('file', file)
  
  if (options?.caption) formData.append('caption', options.caption)
  if (options?.imageType) formData.append('image_type', options.imageType)
  if (options?.order !== undefined) formData.append('order', options.order.toString())
  if (options?.isMain !== undefined) formData.append('is_main', options.isMain.toString())

  // Usar fetch directamente para FormData
  const token = getAccessToken()
  const url = `${API_V1_URL}/properties/${propertyId}/images`

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // NO establecer Content-Type manualmente para FormData
        // El navegador lo hace automáticamente con el boundary correcto
      },
      body: formData,
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        data: null,
        error: {
          detail: data.detail || 'Error al subir imagen',
          status: response.status,
        }
      }
    }

    return {
      data,
      error: null
    }
  } catch (error: any) {
    return {
      data: null,
      error: {
        detail: error.message || 'Error de red',
        status: 500
      }
    }
  }
}

/**
 * Listar imágenes de una propiedad
 */
export async function getPropertyImages(propertyId: number) {
  return api.get<PropertyImageListResponse>(`/properties/${propertyId}/images`)
}

/**
 * Actualizar metadatos de una imagen
 */
export async function updatePropertyImage(
  imageId: number,
  data: {
    caption?: string
    image_type?: 'exterior' | 'interior' | 'floorplan' | 'amenity' | 'other'
    order?: number
    is_main?: boolean
  }
) {
  return apiClient<PropertyImage>(`/images/${imageId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
    requireAuth: true,
  })
}

/**
 * Eliminar una imagen
 */
export async function deletePropertyImage(imageId: number) {
  return api.delete<{ success: boolean; message: string; deleted_image_id: number }>(
    `/images/${imageId}`
  )
}

/**
 * Reordenar imágenes
 */
export async function reorderPropertyImages(
  propertyId: number,
  imageOrders: Array<{ image_id: number; order: number }>
) {
  return api.post<{ success: boolean; message: string }>(
    `/properties/${propertyId}/images/reorder`,
    { image_orders: imageOrders }
  )
}

/**
 * Marcar una imagen como principal
 */
export async function setMainImage(imageId: number) {
  return api.post<PropertyImage>(`/images/${imageId}/set-main`, {})
}

