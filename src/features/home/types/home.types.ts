import type { AppRoutePath } from '@/constants'

export type HomeQuickLinkId =
  | 'invitation'
  | 'newplayer'
  | 'deposit'
  | 'spins'
  | 'vip'

export interface HomeQuickLink {
  id: HomeQuickLinkId
  label: string
  targetRoute: AppRoutePath
}

export interface HomeBannerSlide {
  id: string
  eyebrow: string
  title: string
  highlight: string
  ctaLabel: string
  targetRoute: AppRoutePath
  gradient: string
  /** Optional banner image URL; falls back to the gradient card when omitted or unavailable. */
  imageUrl?: string
  badgeCount?: number
}

export interface PartnerSiteTile {
  id: string
  label: string
  tag: string
  gradient: string
}

export type GameCategoryId = 'hot' | 'slot' | 'blockchain' | 'cards' | 'sports'

export interface GameCategory {
  id: GameCategoryId
  label: string
}

export interface GameItem {
  id: string
  title: string
  provider: string
  category: GameCategoryId
  accentLabel?: string
  gradient: string
  isHot?: boolean
}
