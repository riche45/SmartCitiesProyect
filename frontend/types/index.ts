// Tipos globales para la aplicación

export interface User {
  id: string
  email: string
  user_type: 'seeker' | 'owner' | 'developer' | 'admin'
  created_at: string
}

export interface Property {
  id: string
  owner_id: string
  title: string
  description: string
  property_type: 'apartment' | 'house' | 'office' | 'commercial' | 'studio' | 'penthouse'
  listing_type: 'rent' | 'sale' | 'rent_to_own' | 'subscription'
  price_monthly?: number
  price_sale?: number
  price_per_m2?: number // Para suscripción
  surface_m2: number
  bedrooms: number
  bathrooms: number
  energy_certificate: 'A+' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G'
  address_full: string
  address_neighborhood?: string
  address_city?: string
  location: {
    lat: number
    lng: number
  }
  status: 'draft' | 'published' | 'rented' | 'sold'
  is_subscription_available?: boolean
  is_featured?: boolean
  created_at: string
  updated_at: string
}

export interface PropertyPhoto {
  id: string
  property_id: string
  url: string
  order: number
  caption?: string
}

