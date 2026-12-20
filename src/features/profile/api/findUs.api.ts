import { apiClient } from '@/lib/apiClient'

export type FindUsLinkType = 'OFFICIAL' | 'MIRROR'

export interface FindUsLinkItem {
  id: string
  type: FindUsLinkType
  label?: string
  url: string
  sortOrder: number
}

export interface FindUsLinksResponse {
  statusCode: number
  message: string
  data: {
    officialDomains: FindUsLinkItem[]
    mirrors: FindUsLinkItem[]
    items: FindUsLinkItem[]
  }
}

export const findUsApi = {
  getActiveLinks: () => apiClient.get<FindUsLinksResponse>('/find-us'),
} as const
