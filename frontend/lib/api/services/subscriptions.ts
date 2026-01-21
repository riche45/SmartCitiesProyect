import { apiClient } from '../client'
import type { ApiResponse } from '../client'
import type { SubscriptionCreatePayload, SubscriptionResponse, SubscriptionListResponse } from '../types'

const BASE = '/subscriptions'

export async function createSubscription(payload: SubscriptionCreatePayload): Promise<ApiResponse<SubscriptionResponse>> {
  return apiClient<SubscriptionResponse>(`${BASE}`, {
    method: 'POST',
    body: JSON.stringify(payload),
    requireAuth: true,
  })
}

export async function getMySubscriptions(page = 1, pageSize = 20): Promise<ApiResponse<SubscriptionListResponse>> {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  })
  return apiClient<SubscriptionListResponse>(`${BASE}/my?${params.toString()}`, {
    method: 'GET',
    requireAuth: true,
  })
}

