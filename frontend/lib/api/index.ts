/**
 * API Module
 * 
 * Exporta todos los servicios y tipos de la API.
 * 
 * Uso:
 * ```typescript
 * import { getProperties, login, toggleFavorite } from '@/lib/api'
 * import type { Property, User } from '@/lib/api'
 * ```
 */

// Config
export { API_BASE_URL, API_V1_URL, STORAGE_KEYS } from './config'

// Client
export { api, apiClient, getAccessToken, setTokens, clearTokens } from './client'
export type { ApiError, ApiResponse } from './client'

// Types
export type {
  // Auth
  TokenResponse,
  LoginCredentials,
  RegisterData,
  
  // User
  User,
  
  // Property
  ListingType,
  PropertyType,
  PropertyStatus,
  EnergyRating,
  PropertyCondition,
  PropertyAmenities,
  Property,
  PropertyListItem,
  PropertyListResponse,
  PropertyFilters,
  PropertyCreate,
  PropertyImage,
  
  // Conversations
  ConversationStatus,
  MessageType,
  ConversationCreate,
  ConversationResponse,
  ConversationListResponse,
  ConversationUpdateStatus,
  MessageCreate,
  MessageResponse,
  MessageListResponse,
  MarkReadResponse,
  UnreadCountResponse,

  // Favorite
  Favorite,
  FavoriteWithProperty,
  FavoriteListResponse,
  FavoriteCheck,
  
  // Valuation
  ValuationCreate,
  ValuationResult,
  ValuationBasic,
  ValuationListResponse,
  // Leads
  AgentLead,
  AgentLeadListResponse,
  LeadStatus,
  UpdateLeadPayload,
  // Subscriptions
  SubscriptionResponse,
  SubscriptionListResponse,
  SubscriptionCreatePayload,
} from './types'

// Services - Auth
export {
  login,
  register,
  logout,
  refreshAccessToken,
  getCurrentUser,
  updateProfile,
  changePassword,
  isAuthenticated,
  getStoredUser,
} from './services/auth'

// Services - Properties
export {
  getProperties,
  searchProperties,
  getFeaturedProperties,
  getProperty,
  getPropertyBySlug,
  getSimilarProperties,
  createProperty,
  updateProperty,
  deleteProperty,
  registerView,
  getMyProperties,
} from './services/properties'

// Services - Favorites
export {
  getMyFavorites,
  checkFavorite,
  addToFavorites,
  toggleFavorite,
  updateFavoriteNotes,
  removeFavorite,
} from './services/favorites'

// Services - Valuations
export {
  createValuation,
  getValuation,
  getMyValuations,
} from './services/valuations'

// Services - Leads
export {
  getAgentLeads,
  updateLead,
} from './services/leads'

// Services - Subscriptions
export {
  createSubscription,
  getMySubscriptions,
} from './services/subscriptions'

// Services - Conversations & Messages
export {
  createConversation,
  getMyConversations,
  getAgentConversations,
  getConversationById,
  updateConversationStatus,
  sendMessage,
  getMessagesByConversation,
  markConversationMessagesAsRead,
  markMessagesAsRead,
  getTotalUnreadCount,
} from './services/conversations'

