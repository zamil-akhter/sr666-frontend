export type MessageCenterTabId =
  | 'support'
  | 'news'
  | 'notice'
  | 'marquee'
  | 'feedback'

export interface MessageCenterTab {
  id: MessageCenterTabId
  label: string
  badge?: number
}

export type SupportChannelId = 'whatsapp' | 'facebook' | 'telegram' | 'instagram'

export interface SupportChannel {
  id: SupportChannelId
  nickname: string
  handle: string
  onlineTime: string
  url: string
}

export type FaqCategoryId = 'other' | 'cashout' | 'reload' | 'game'

export interface FaqCategory {
  id: FaqCategoryId
  label: string
}

export interface FaqItem {
  id: string
  categoryId: FaqCategoryId
  question: string
  answer: string
}

export interface MessageItem {
  id: string
  title: string
  summary: string
  timestamp: string
  unread?: boolean
}

export interface FeedbackAttachment {
  id: string
  name: string
  kind: 'image' | 'video'
  previewUrl?: string
}

export interface FeedbackEntry {
  id: string
  type: string
  content: string
  attachmentCount: number
  createdAt: string
  status: 'Pending review' | 'Adopted'
  reward: number
}
