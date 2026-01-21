/**
 * Tipos TypeScript que coinciden con los schemas del backend
 * 
 * Estos tipos reflejan exactamente las respuestas de la API.
 */

// ==========================================
// Property Image Types
// ==========================================

export interface PropertyImage {
  id: number
  property_id: number
  url: string
  cloudinary_public_id?: string
  order: number
  caption?: string
  image_type: 'exterior' | 'interior' | 'floorplan' | 'amenity' | 'other'
  is_main: boolean
  width?: number
  height?: number
  file_size?: number
  format?: string
  created_at: string
  updated_at?: string
}

// ==========================================
// Auth Types
// ==========================================

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface LoginCredentials {
  username: string  // email
  password: string
}

export interface RegisterData {
  email: string
  password: string
  full_name?: string
  phone?: string
}

// ==========================================
// User Types
// ==========================================

export interface User {
  id: number
  email: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  bio: string | null
  company_name: string | null
  license_number: string | null
  is_active: boolean
  is_verified: boolean
  role: 'user' | 'agent' | 'admin'
  created_at: string
  last_login: string | null
  valuations_found?: number // Solo en respuesta de registro
}

// ==========================================
// Property Types
// ==========================================

export type ListingType = 'sale' | 'rent' | 'subscription'
export type PropertyType = 'apartment' | 'house' | 'studio' | 'penthouse' | 'duplex' | 'loft' | 'villa' | 'land'
export type PropertyStatus = 'draft' | 'pending' | 'active' | 'sold' | 'rented' | 'paused'
export type EnergyRating = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G'
export type PropertyCondition = 'new' | 'good' | 'needs_renovation'

export interface PropertyAmenities {
  has_elevator?: boolean
  has_parking?: boolean
  parking_spaces?: number
  has_pool?: boolean
  has_gym?: boolean
  has_terrace?: boolean
  terrace_sqm?: number
  has_garden?: boolean
  has_storage?: boolean
  has_air_conditioning?: boolean
  has_heating?: boolean
  heating_type?: string
  is_furnished?: boolean
  pets_allowed?: boolean
  is_accessible?: boolean
}

export interface Property {
  id: number
  title: string
  slug: string | null
  description: string | null
  
  price: number
  price_per_sqm: number | null
  listing_type: ListingType
  property_type: PropertyType
  
  bedrooms: number | null
  bathrooms: number | null
  square_meters: number | null
  floor_number: number | null
  total_floors: number | null
  year_built: number | null
  condition: PropertyCondition | null
  energy_rating: EnergyRating | null
  
  address: string | null
  city: string
  neighborhood: string | null
  district: string | null
  postal_code: string | null
  country: string | null
  latitude: number | null
  longitude: number | null
  
  images: PropertyImage[]
  main_image: string | null
  virtual_tour_url: string | null
  video_url: string | null
  
  amenities: PropertyAmenities
  
  status: PropertyStatus
  is_featured: boolean
  is_verified: boolean
  views_count: number
  favorites_count: number
  
  is_subscription_available: boolean
  min_subscription_sqm: number | null
  subscription_price_per_sqm: number | null
  
  owner_id: number
  created_at: string
  updated_at: string | null
  published_at: string | null
}

// Versión simplificada para listados
export interface PropertyListItem {
  id: number
  title: string
  slug: string | null
  price: number
  listing_type: ListingType
  property_type: PropertyType
  bedrooms: number | null
  bathrooms: number | null
  square_meters: number | null
  city: string
  neighborhood: string | null
  main_image: string | null
  status: PropertyStatus
  is_featured: boolean
  views_count: number
  favorites_count: number
  created_at: string
}

export interface PropertyListResponse {
  items: PropertyListItem[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface PropertyFilters {
  listing_type?: ListingType
  property_type?: PropertyType
  min_price?: number
  max_price?: number
  min_bedrooms?: number
  max_bedrooms?: number
  min_bathrooms?: number
  max_bathrooms?: number
  min_sqm?: number
  max_sqm?: number
  city?: string
  neighborhood?: string
  has_elevator?: boolean
  has_parking?: boolean
  has_pool?: boolean
  has_terrace?: boolean
  is_furnished?: boolean
  pets_allowed?: boolean
  is_subscription_available?: boolean
  is_featured?: boolean
  sort_by?: 'price' | 'created_at' | 'square_meters'
  sort_order?: 'asc' | 'desc'
}

export interface PropertyCreate {
  title: string
  description?: string
  price: number
  listing_type: ListingType
  property_type: PropertyType
  bedrooms?: number
  bathrooms?: number
  square_meters?: number
  floor_number?: number
  total_floors?: number
  year_built?: number
  condition?: PropertyCondition
  energy_rating?: EnergyRating
  address?: string
  city: string
  neighborhood?: string
  district?: string
  postal_code?: string
  country?: string
  latitude?: number
  longitude?: number
  images?: string[]
  main_image?: string
  virtual_tour_url?: string
  video_url?: string
  amenities?: PropertyAmenities
  is_subscription_available?: boolean
  min_subscription_sqm?: number
  subscription_price_per_sqm?: number
}

// ==========================================
// Valuation Types
// ==========================================

export interface ValuationCreate {
  // Location
  city: string
  neighborhood?: string
  district?: string
  postal_code: string
  address?: string
  
  // Property characteristics
  property_type: 'apartment' | 'house' | 'studio' | 'penthouse' | 'duplex'
  square_meters: number
  bedrooms: number
  bathrooms: number
  
  // Building details
  floor_number?: number
  year_built?: number
  has_elevator: boolean
  
  // Condition
  condition: 'new' | 'excellent' | 'good' | 'needs_renovation'
  
  // Amenities
  has_parking: boolean
  has_terrace: boolean
  has_pool: boolean
  
  // Additional info
  additional_info?: string
  
  // Contact info
  contact_name: string
  contact_email: string
  contact_phone: string
}

// ==========================================
// Conversations & Messages
// ==========================================

export type ConversationStatus = 'open' | 'closed' | 'archived'
export type MessageType = 'text' | 'system' | 'notification'

export interface ConversationCreate {
  property_id: number
  subject: string
  initial_message: string
}

export interface ConversationResponse {
  id: number
  property_id: number
  user_id: number
  agent_id: number
  subject: string
  status: ConversationStatus
  unread_count_user: number
  unread_count_agent: number
  last_message_at: string | null
  last_message_preview: string | null
  last_message_sender_id: number | null
  created_at: string
  updated_at: string | null
  property_title?: string | null
  property_address?: string | null
  property_main_image?: string | null
  user_full_name?: string | null
  user_email?: string | null
  agent_full_name?: string | null
  agent_email?: string | null
}

export interface ConversationListResponse {
  items: ConversationResponse[]
  total: number
  page: number
  page_size: number
  total_pages: number
  unread_total: number
}

export interface ConversationUpdateStatus {
  status: ConversationStatus
}

export interface MessageCreate {
  conversation_id: number
  content: string
  message_type?: MessageType
}

export interface MessageResponse {
  id: number
  conversation_id: number
  sender_id: number
  receiver_id: number
  content: string
  message_type: MessageType
  is_read: boolean
  read_at: string | null
  is_from_agent: boolean
  created_at: string
  updated_at: string | null
  sender_name?: string | null
  sender_email?: string | null
}

export interface MessageListResponse {
  items: MessageResponse[]
  total: number
  conversation_id: number
  unread_count: number
}

export interface MarkReadResponse {
  marked_as_read: number
}

export interface UnreadCountResponse {
  unread_count: number
}

export interface ValuationResult {
  id: number
  user_id: number | null
  
  // Input data
  property_type: string
  city: string
  neighborhood: string | null
  square_meters: number
  bedrooms: number
  bathrooms: number
  condition: string
  
  // ML Output
  estimated_value: string | null
  confidence_score: number | null
  price_range_min: string | null
  price_range_max: string | null
  estimated_price_per_sqm: string | null
  
  // Viennify Offers
  viennify_offer: string | null
  viennify_offer_percentage: number | null
  viennify_premium_offer: string | null
  premium_offer_percentage: number | null
  premium_offer_expires_hours: number | null
  
  // Comparables
  comparable_properties: Array<{
    id: number
    price: number
    similarity: number
  }>
  
  // Status
  status: string
  model_version: string | null
  
  // Timestamps
  created_at: string
}

export interface ValuationBasic {
  id: number
  property_type: string
  city: string
  square_meters: number
  estimated_value: string | null
  status: string
  created_at: string
}

export interface ValuationListResponse {
  items: ValuationBasic[]
  total: number
  page: number
  size: number
  pages: number
}

// ==========================================
// Leads (Rent-to-Own) Types
// ==========================================

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'nurturing'
  | 'converted'
  | 'inactive'
  | 'archived'

export interface AgentLead {
  id: number
  full_name?: string | null
  email: string
  phone?: string | null
  preferred_city?: string | null
  preferred_neighborhoods?: string | null
  desired_bedrooms?: number | null
  desired_bathrooms?: number | null
  desired_sqm_min?: number | null
  desired_sqm_max?: number | null
  property_type_preference?: string | null
  monthly_budget?: number | null
  target_price?: number | null
  status: LeadStatus
  notes?: string | null
  assigned_to?: string | null
  created_at: string
  updated_at?: string | null
}

export interface AgentLeadListResponse {
  items: AgentLead[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface UpdateLeadPayload {
  status?: LeadStatus
  notes?: string
  assigned_to?: string | null
  full_name?: string | null
  phone?: string | null
  monthly_budget?: number | null
  target_price?: number | null
  preferred_city?: string | null
  preferred_neighborhoods?: string | null
  desired_bedrooms?: number | null
  desired_bathrooms?: number | null
  desired_sqm_min?: number | null
  desired_sqm_max?: number | null
  property_type_preference?: string | null
}

// ==========================================
// Subscription Types
// ==========================================

export interface SubscriptionResponse {
  id: number
  user_id: number
  property_id: number
  square_meters: number
  price_per_sqm: number
  monthly_payment: number
  status: 'pending' | 'active' | 'cancelled' | 'ended'
  billing_cycle: 'monthly'
  start_date?: string | null
  end_date?: string | null
  created_at: string
  updated_at?: string | null
}

export interface SubscriptionListResponse {
  items: SubscriptionResponse[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface SubscriptionCreatePayload {
  property_id: number
  square_meters: number
  price_per_sqm: number
  start_date?: string | null
  billing_cycle?: 'monthly'
}

// ==========================================
// Favorite Types
// ==========================================

export interface Favorite {
  id: number
  property_id: number
  notes: string | null
  created_at: string
}

export interface FavoriteWithProperty {
  id: number
  property_id: number
  notes: string | null
  created_at: string
  property_title: string
  property_price: number
  property_listing_type: ListingType
  property_city: string
  property_main_image: string | null
  property_bedrooms: number | null
  property_bathrooms: number | null
  property_square_meters: number | null
  property_status: PropertyStatus
}

export interface FavoriteListResponse {
  items: FavoriteWithProperty[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface FavoriteCheck {
  is_favorite: boolean
  favorite_id: number | null
}


