import { apiClient } from '@/lib/apiClient'
import type {
  GetMessagesParams,
  MessageCenterItem,
  MessageCenterTypeEnum,
  MessageCenterUnreadCounts,
  PaginatedMessagesData,
} from '../types/support.types'

interface ApiEnvelope<T> {
  statusCode: number
  message: string
  data: T
}

function buildQuery(params: GetMessagesParams): string {
  const search = new URLSearchParams()
  if (params.cursor) search.set('cursor', params.cursor)
  if (params.limit) search.set('limit', String(params.limit))
  if (params.type) search.set('type', params.type)
  if (params.search?.trim()) search.set('search', params.search.trim())
  if (typeof params.archived === 'boolean') search.set('archived', String(params.archived))
  const qs = search.toString()
  return qs ? `?${qs}` : ''
}

export const messageCenterApi = {
  listMessages: (params: GetMessagesParams = {}, token?: string) =>
    apiClient.get<ApiEnvelope<PaginatedMessagesData>>(
      `/messages${buildQuery(params)}`,
      token ? { token } : undefined,
    ),

  getUnreadCount: (token: string) =>
    apiClient.get<ApiEnvelope<MessageCenterUnreadCounts>>(
      '/messages/unread-count',
      { token },
    ),

  getMessageById: (id: string, token?: string) =>
    apiClient.get<ApiEnvelope<MessageCenterItem>>(
      `/messages/${encodeURIComponent(id)}`,
      token ? { token } : undefined,
    ),

  markAsRead: (id: string, token: string) =>
    apiClient.post<ApiEnvelope<{ id: string; isRead: boolean }>>(
      `/messages/${encodeURIComponent(id)}/read`,
      undefined,
      { token },
    ),

  markAsUnread: (id: string, token: string) =>
    apiClient.delete<ApiEnvelope<{ id: string; isRead: boolean }>>(
      `/messages/${encodeURIComponent(id)}/read`,
      { token },
    ),

  markAllAsRead: (token: string, type?: MessageCenterTypeEnum) =>
    apiClient.post<ApiEnvelope<{ markedCount: number; type?: MessageCenterTypeEnum }>>(
      '/messages/read-all',
      type ? { type } : {},
      { token },
    ),

  archiveMessage: (id: string, token: string) =>
    apiClient.post<ApiEnvelope<{ id: string; isArchived: boolean }>>(
      `/messages/${encodeURIComponent(id)}/archive`,
      undefined,
      { token },
    ),

  unarchiveMessage: (id: string, token: string) =>
    apiClient.delete<ApiEnvelope<{ id: string; isArchived: boolean }>>(
      `/messages/${encodeURIComponent(id)}/archive`,
      { token },
    ),

  deleteMessage: (id: string, token: string) =>
    apiClient.delete<ApiEnvelope<{ id: string; isDeleted: boolean }>>(
      `/messages/${encodeURIComponent(id)}`,
      { token },
    ),
} as const
