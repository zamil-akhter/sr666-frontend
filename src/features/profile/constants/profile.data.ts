import { ROUTES } from '@/constants'
import type { ProfileMenuItem, ProfileQuickAction } from '../types/profile.types'

export const PROFILE_QUICK_ACTIONS: readonly ProfileQuickAction[] = [
  { id: 'withdraw', label: 'Withdraw' },
  {
    id: 'deposit',
    label: 'Deposit',
    badge: '+3%',
    badgeTone: 'primary',
    targetRoute: ROUTES.DEPOSIT,
  },
  { id: 'interest', label: 'Interest', badge: '200%', badgeTone: 'primary' },
  { id: 'fund', label: 'Fund', badge: '50%', badgeTone: 'primary' },
] as const

export const PROFILE_ACCOUNT_ITEMS: readonly ProfileMenuItem[] = [
  {
    id: 'records',
    label: 'My Records',
    subtitle: 'Details, records, reports, recover balance',
    targetRoute: ROUTES.RECORDS,
  },
  {
    id: 'manage-withdrawal',
    label: 'Manage withdrawal',
  },
] as const

export const PROFILE_REWARD_ITEMS: readonly ProfileMenuItem[] = [
  {
    id: 'invite',
    label: 'Invite',
    rewardBadge: 'Rs 5,000',
    targetRoute: ROUTES.INVITE,
  },
  {
    id: 'profile',
    label: 'Profile',
    rewardBadge: '20-2,000',
    hasDot: true,
    targetRoute: ROUTES.PROFILE_EDIT,
  },
  {
    id: 'security',
    label: 'Security Center',
    rewardBadge: '40-1,666',
    hasDot: true,
    targetRoute: ROUTES.SECURITY,
  },
] as const

export const PROFILE_SUPPORT_ITEMS: readonly ProfileMenuItem[] = [
  {
    id: 'find-us',
    label: 'Find us',
    subtitle: 'Official links',
  },
  {
    id: 'language',
    label: 'Language',
    subtitle: 'English',
  },
  {
    id: 'faq',
    label: 'FAQ',
    targetRoute: ROUTES.SUPPORT,
  },
  {
    id: 'feedback',
    label: 'Reward Feedback',
  },
] as const

export const PROFILE_SESSION_ITEMS: readonly ProfileMenuItem[] = [
  {
    id: 'login-device',
    label: 'Login device',
    targetRoute: ROUTES.LOGIN_DEVICE,
  },
  {
    id: 'night-mode',
    label: 'Night mode',
  },
  {
    id: 'logout',
    label: 'Logout',
  },
] as const

export const PROFILE_MENU_ITEMS: readonly ProfileMenuItem[] = [
  ...PROFILE_REWARD_ITEMS,
  ...PROFILE_SUPPORT_ITEMS,
  ...PROFILE_SESSION_ITEMS,
] as const
