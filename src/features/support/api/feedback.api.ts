import { env } from '@/config/env'
import { apiClient } from '@/lib/apiClient'
import type { ApiResponse } from '@/types'
import type {
  ClaimFeedbackRewardData,
  CreateFeedbackPayload,
  FeedbackAttachmentMetadata,
  FeedbackEntry,
  GetMyFeedbacksParams,
  PaginatedFeedbacksData,
} from '../types/support.types'

/**
 * Resolves a backend upload URL (e.g. /uploads/feedback/file.png) through the configured API base URL.
 */
export function resolveFeedbackAssetUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url
  const base = env.apiBaseUrl.replace(/\/$/, '')
  return `${base}${url.startsWith('/') ? url : `/${url}`}`
}

/**
 * User-side Reward Feedback API client mapped to /feedback endpoints.
 */
export const feedbackApi = {
  uploadAttachment: (token: string, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return apiClient.post<ApiResponse<FeedbackAttachmentMetadata>>(
      '/feedback/upload',
      formData,
      { token },
    )
  },

  createFeedback: (token: string, payload: CreateFeedbackPayload) =>
    apiClient.post<ApiResponse<FeedbackEntry>>('/feedback', payload, { token }),

  getMyFeedbacks: (token: string, params: GetMyFeedbacksParams = {}) => {
    const searchParams = new URLSearchParams()
    if (params.cursor) searchParams.set('cursor', params.cursor)
    if (params.limit) searchParams.set('limit', String(params.limit))
    if (params.status) searchParams.set('status', params.status)
    const qs = searchParams.toString()
    return apiClient.get<ApiResponse<PaginatedFeedbacksData>>(
      `/feedback/me${qs ? `?${qs}` : ''}`,
      { token },
    )
  },

  getFeedbackById: (token: string, id: string) =>
    apiClient.get<ApiResponse<FeedbackEntry>>(
      `/feedback/${encodeURIComponent(id)}`,
      { token },
    ),

  claimReward: (token: string, id: string) =>
    apiClient.post<ApiResponse<ClaimFeedbackRewardData>>(
      `/feedback/${encodeURIComponent(id)}/claim`,
      undefined,
      { token },
    ),

  deleteFeedback: (token: string, id: string) =>
    apiClient.delete<ApiResponse<undefined>>(
      `/feedback/${encodeURIComponent(id)}`,
      { token },
    ),
} as const
