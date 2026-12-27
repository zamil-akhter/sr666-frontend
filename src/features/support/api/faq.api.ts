import { apiClient } from '@/lib/apiClient'
import type { FaqCategoryEnum, ApiFaqItem, FaqListData } from '../types/support.types'

interface ApiEnvelope<T> {
  statusCode: number
  message: string
  data: T
}

export const faqApi = {
  listFaqs: (category?: FaqCategoryEnum) => {
    const query = category ? `?category=${encodeURIComponent(category)}` : ''
    return apiClient.get<ApiEnvelope<FaqListData>>(`/faqs${query}`)
  },

  getFaqById: (id: string) =>
    apiClient.get<ApiEnvelope<ApiFaqItem>>(`/faqs/${encodeURIComponent(id)}`),
} as const
