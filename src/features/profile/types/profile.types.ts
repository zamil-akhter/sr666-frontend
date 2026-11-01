import type { AppRoutePath } from '@/constants'

export type ProfileQuickActionId = 'withdraw' | 'deposit' | 'interest' | 'fund'

export interface ProfileQuickAction {
  id: ProfileQuickActionId
  label: string
  badge?: string
  badgeTone?: 'danger' | 'primary'
  targetRoute?: AppRoutePath
}

export type ProfileMenuItemId =
  | 'records'
  | 'manage-withdrawal'
  | 'invite'
  | 'profile'
  | 'security'
  | 'find-us'
  | 'language'
  | 'faq'
  | 'feedback'
  | 'login-device'
  | 'night-mode'
  | 'logout'

export interface ProfileMenuItem {
  id: ProfileMenuItemId
  label: string
  subtitle?: string
  highlight?: boolean
  rewardBadge?: string
  hasDot?: boolean
  targetRoute?: AppRoutePath
}
