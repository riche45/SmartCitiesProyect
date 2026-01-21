import { apiClient } from '../client'
import type { ApiResult } from '../client'
import type { AgentLead, AgentLeadListResponse, UpdateLeadPayload } from '../types'

const BASE = '/agent/leads'

export async function getAgentLeads(
  page = 1,
  pageSize = 20,
  status?: string,
  search?: string
): Promise<ApiResult<AgentLeadListResponse>> {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  })
  if (status) params.set('status_filter', status)
  if (search) params.set('search', search)

  return apiClient<AgentLeadListResponse>(`${BASE}?${params.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export async function updateLead(
  leadId: number,
  payload: UpdateLeadPayload
): Promise<ApiResult<AgentLead>> {
  return apiClient<AgentLead>(`${BASE}/${leadId}`, {
    method: 'PATCH',
    body: payload,
    auth: true,
  })
}

