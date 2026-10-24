export type PromoTabId =
  | 'event'
  | 'mission'
  | 'vip'
  | 'unclaimed'
  | 'interest'
  | 'history'
  | 'fund'
  | 'spins'

export interface PromoTab {
  id: PromoTabId
  label: string
}

export type PromoCategoryId = 'all' | 'cooperate' | 'wallet'

export interface PromoCategory {
  id: PromoCategoryId
  label: string
}

export interface PromoEventCard {
  id: string
  category: Exclude<PromoCategoryId, 'all'>
  brandTag: string
  title: string
  subtitle: string
  highlight: string
  badgeCount?: number
  gradient: string
  accentColor: string
}

export interface PromoMission {
  id: string
  title: string
  description: string
  reward: string
  progress: number
  target: number
  claimed?: boolean
}

export interface VipTier {
  level: string
  requirement: string
  weeklyBonus: string
  upgradeBonus: string
}

export interface UnclaimedReward {
  id: string
  title: string
  source: string
  amount: string
  expiresIn: string
}

export interface RewardHistoryEntry {
  id: string
  title: string
  amount: string
  date: string
  status: 'Claimed' | 'Completed'
}

export interface FundPlan {
  id: string
  title: string
  rate: string
  duration: string
  minAmount: string
}
