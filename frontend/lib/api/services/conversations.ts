import { api, apiClient } from '../client'
import type {
  ConversationCreate,
  ConversationListResponse,
  ConversationResponse,
  ConversationUpdateStatus,
  MessageCreate,
  MessageListResponse,
  MessageResponse,
  MarkReadResponse,
  UnreadCountResponse,
} from '../types'

// ==========================================
// Conversations
// ==========================================

export async function createConversation(body: ConversationCreate) {
  return api.post<ConversationResponse>('/conversations', body, { requireAuth: true })
}

export async function getMyConversations(page = 1, pageSize = 20, status?: string) {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  })
  if (status) params.set('status', status)
  return api.get<ConversationListResponse>(`/conversations/my?${params.toString()}`, {
    requireAuth: true,
  })
}

export async function getAgentConversations(page = 1, pageSize = 20, status?: string) {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  })
  if (status) params.set('status', status)
  return api.get<ConversationListResponse>(`/conversations/agent?${params.toString()}`, {
    requireAuth: true,
  })
}

export async function getConversationById(conversationId: number) {
  return api.get<ConversationResponse>(`/conversations/${conversationId}`, { requireAuth: true })
}

export async function updateConversationStatus(
  conversationId: number,
  body: ConversationUpdateStatus,
) {
  return apiClient<ConversationResponse>(`/conversations/${conversationId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(body),
    requireAuth: true,
  })
}

// ==========================================
// Messages
// ==========================================

export async function sendMessage(body: MessageCreate) {
  return api.post<MessageResponse>('/messages', body, { requireAuth: true })
}

export async function getMessagesByConversation(conversationId: number, page = 1, pageSize = 50) {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  })
  return api.get<MessageListResponse>(
    `/messages/conversation/${conversationId}?${params.toString()}`,
    { requireAuth: true },
  )
}

export async function markConversationMessagesAsRead(conversationId: number) {
  return api.post<MarkReadResponse>(
    `/messages/conversation/${conversationId}/mark-read`,
    undefined,
    { requireAuth: true },
  )
}

export async function markMessagesAsRead(messageIds: number[]) {
  return api.post<MarkReadResponse>(
    '/messages/mark-read',
    { message_ids: messageIds },
    { requireAuth: true },
  )
}

export async function getTotalUnreadCount() {
  return api.get<UnreadCountResponse>('/messages/unread-count', { requireAuth: true })
}


