/**
 * Hook para gestionar propiedades
 * Proporciona estado y funciones para listar, filtrar y buscar propiedades.
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  getProperties,
  searchProperties,
  getFeaturedProperties,
  getProperty,
  getSimilarProperties,
} from '@/lib/api'
import type {
  Property,
  PropertyListItem,
  PropertyListResponse,
  PropertyFilters,
} from '@/lib/api'


interface UsePropertiesOptions {
  initialFilters?: PropertyFilters
  page?: number
  pageSize?: number
  autoFetch?: boolean
}

interface UsePropertiesReturn {
  properties: PropertyListItem[]
  total: number
  totalPages: number
  page: number
  isLoading: boolean
  error: string | null
  filters: PropertyFilters
  setFilters: (filters: PropertyFilters) => void
  setPage: (page: number) => void
  refetch: () => void
}

export function useProperties(options: UsePropertiesOptions = {}): UsePropertiesReturn {
  const {
    initialFilters = {},
    page: initialPage = 1,
    pageSize = 20,
    autoFetch = true,
  } = options

  const [properties, setProperties] = useState<PropertyListItem[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [page, setPage] = useState(initialPage)
  const [filters, setFilters] = useState<PropertyFilters>(initialFilters)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProperties = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    const result = await getProperties({
      ...filters,
      page,
      page_size: pageSize,
    })

    if (result.error) {
      setError(result.error.detail)
      setProperties([])
    } else if (result.data) {
      setProperties(result.data.items)
      setTotal(result.data.total)
      setTotalPages(result.data.total_pages)
    }

    setIsLoading(false)
  }, [filters, page, pageSize])

  useEffect(() => {
    if (autoFetch) {
      fetchProperties()
    }
  }, [fetchProperties, autoFetch])

  // Reset page when filters change
  useEffect(() => {
    setPage(1)
  }, [filters])

  return {
    properties,
    total,
    totalPages,
    page,
    isLoading,
    error,
    filters,
    setFilters,
    setPage,
    refetch: fetchProperties,
  }
}

interface UsePropertyReturn {
  property: Property | null
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useProperty(id: number | null): UsePropertyReturn {
  const [property, setProperty] = useState<Property | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProperty = useCallback(async () => {
    if (!id) return

    setIsLoading(true)
    setError(null)

    const result = await getProperty(id)

    if (result.error) {
      setError(result.error.detail)
      setProperty(null)
    } else {
      setProperty(result.data)
    }

    setIsLoading(false)
  }, [id])

  useEffect(() => {
    fetchProperty()
  }, [fetchProperty])

  return {
    property,
    isLoading,
    error,
    refetch: fetchProperty,
  }
}

export function useFeaturedProperties(limit: number = 6) {
  const [properties, setProperties] = useState<PropertyListItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetch() {
      setIsLoading(true)
      const result = await getFeaturedProperties(limit)
      
      if (result.error) {
        setError(result.error.detail)
      } else {
        setProperties(result.data || [])
      }
      
      setIsLoading(false)
    }
    fetch()
  }, [limit])

  return { properties, isLoading, error }
}


export function useSimilarProperties(propertyId: number | null, limit: number = 4) {
  const [properties, setProperties] = useState<PropertyListItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!propertyId) return

    async function fetch() {
      setIsLoading(true)
      const result = await getSimilarProperties(propertyId!, limit)
      
      if (result.error) {
        setError(result.error.detail)
      } else {
        setProperties(result.data || [])
      }
      
      setIsLoading(false)
    }
    fetch()
  }, [propertyId, limit])

  return { properties, isLoading, error }
}


