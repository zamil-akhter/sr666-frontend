import type {
  FundPlan,
  PromoCategory,
  PromoEventCard,
  PromoMission,
  PromoTab,
  RewardHistoryEntry,
  UnclaimedReward,
  VipTier,
} from '../types/promo.types'

/**
 * Static promotional data structured for easy replacement with backend API calls.
 */
export const PROMO_TABS: readonly PromoTab[] = [
  { id: 'event', label: 'Events' },
  { id: 'mission', label: 'Missions' },
  { id: 'vip', label: 'VIP' },
  { id: 'unclaimed', label: 'Unclaimed' },
  { id: 'interest', label: 'Interest' },
  { id: 'fund', label: 'Fund' },
  { id: 'spins', label: 'Lucky Spins' },
  { id: 'history', label: 'History' },
] as const

export const PROMO_CATEGORIES: readonly PromoCategory[] = [
  { id: 'all', label: 'All' },
  { id: 'cooperate', label: 'Corporate' },
  { id: 'wallet', label: 'NO Wallet' },
] as const

export const PROMO_EVENTS: readonly PromoEventCard[] = [
  {
    id: 'event-cashback-12th',
    category: 'cooperate',
    brandTag: 'SR666.com',
    title: '12th Cashback',
    subtitle: 'Automatically delivered on December 27',
    highlight: 'Rs 7,777,777',
    gradient: 'linear-gradient(125deg, var(--brand-primary) 0%, #0d4a6e 55%, #041926 100%)',
    accentColor: 'var(--brand-highlight)',
  },
  {
    id: 'event-invite-600-a',
    category: 'cooperate',
    brandTag: 'NEW PLATFORM',
    title: 'Invite 1 friend and get',
    subtitle: 'Share your referral link to unlock instant bonus',
    highlight: 'Rs 600',
    badgeCount: 1,
    gradient: 'linear-gradient(125deg, #7f1d1d 0%, #dc2626 58%, #450a0a 100%)',
    accentColor: '#fef08a',
  },
  {
    id: 'event-invite-600-b',
    category: 'cooperate',
    brandTag: 'VIP PARTNER',
    title: 'Invite 1 friend and get',
    subtitle: 'Unlimited referral rewards for active members',
    highlight: 'Rs 600',
    badgeCount: 1,
    gradient: 'linear-gradient(125deg, #78350f 0%, #d97706 58%, #451a03 100%)',
    accentColor: '#ffffff',
  },
  {
    id: 'event-no-wallet',
    category: 'wallet',
    brandTag: 'NO WALLET',
    title: 'Link NO Wallet Bonus',
    subtitle: 'Fast binding reward credited after verification',
    highlight: 'Rs 30 - 777',
    badgeCount: 1,
    gradient: 'linear-gradient(125deg, #1e3a8a 0%, #0284c7 60%, #0c4a6e 100%)',
    accentColor: '#fde047',
  },
  {
    id: 'event-deposit-bonus',
    category: 'wallet',
    brandTag: 'DAILY OFFER',
    title: 'Every Deposit Cashback',
    subtitle: 'Extra reward applied automatically on eligible reloads',
    highlight: '+3% Bonus',
    gradient: 'linear-gradient(125deg, #134e4a 0%, #0b8579 55%, #0f172a 100%)',
    accentColor: '#5eead4',
  },
  {
    id: 'event-referral-5000',
    category: 'cooperate',
    brandTag: 'SPECIAL EVENT',
    title: 'Invite 1 Friend Bonus',
    subtitle: 'Top partner commission with daily settlement',
    highlight: 'Rs 5,000',
    badgeCount: 1,
    gradient: 'linear-gradient(125deg, #312e81 0%, #6d28d9 60%, #1e1b4b 100%)',
    accentColor: '#fde047',
  },
] as const

export const PROMO_MISSIONS: readonly PromoMission[] = [
  {
    id: 'mission-login',
    title: 'Daily Check-in',
    description: 'Log in once today to claim your streak bonus.',
    reward: 'Rs 18',
    progress: 1,
    target: 1,
  },
  {
    id: 'mission-invite',
    title: 'Invite 1 Friend',
    description: 'Share your referral link and complete 1 valid signup.',
    reward: 'Rs 600',
    progress: 0,
    target: 1,
  },
  {
    id: 'mission-deposit',
    title: 'First Daily Deposit',
    description: 'Top up your balance to unlock +3% extra cashback.',
    reward: '+3%',
    progress: 0,
    target: 1,
  },
] as const

export const VIP_TIERS: readonly VipTier[] = [
  {
    level: 'VIP 1',
    requirement: 'Rs 1,000',
    upgradeBonus: 'Rs 50',
    weeklyBonus: 'Rs 20',
  },
  {
    level: 'VIP 2',
    requirement: 'Rs 10,000',
    upgradeBonus: 'Rs 200',
    weeklyBonus: 'Rs 80',
  },
  {
    level: 'VIP 3',
    requirement: 'Rs 50,000',
    upgradeBonus: 'Rs 800',
    weeklyBonus: 'Rs 300',
  },
  {
    level: 'VIP 4',
    requirement: 'Rs 200,000',
    upgradeBonus: 'Rs 2,500',
    weeklyBonus: 'Rs 900',
  },
] as const

export const UNCLAIMED_REWARDS: readonly UnclaimedReward[] = [
  {
    id: 'unclaimed-1',
    title: 'Welcome Starter Gift',
    source: 'Register Bonus',
    amount: 'Rs 77',
    expiresIn: '23h remaining',
  },
  {
    id: 'unclaimed-2',
    title: 'Daily Sign-in Bonus',
    source: 'Mission',
    amount: 'Rs 18',
    expiresIn: '11h remaining',
  },
] as const

export const REWARD_HISTORY: readonly RewardHistoryEntry[] = [
  {
    id: 'hist-1',
    title: 'Account Verification Reward',
    amount: 'Rs 40',
    date: 'Today, 09:15 AM',
    status: 'Claimed',
  },
  {
    id: 'hist-2',
    title: 'Daily Deposit +3% Cashback',
    amount: 'Rs 150',
    date: 'Yesterday, 08:40 PM',
    status: 'Completed',
  },
  {
    id: 'hist-3',
    title: 'Lucky Spin Prize',
    amount: 'Rs 25',
    date: 'Dec 25, 04:12 PM',
    status: 'Claimed',
  },
] as const

export const FUND_PLANS: readonly FundPlan[] = [
  {
    id: 'fund-7d',
    title: '7-Day Starter Fund',
    rate: '15%',
    duration: '7 days',
    minAmount: 'Rs 500',
  },
  {
    id: 'fund-30d',
    title: '30-Day Growth Fund',
    rate: '50%',
    duration: '30 days',
    minAmount: 'Rs 2,000',
  },
] as const
