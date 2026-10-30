export type InviteTabId =
  | 'home'
  | 'sharing'
  | 'data'
  | 'performance'
  | 'commission'
  | 'subordinate-info'
  | 'subordinate-betting'
  | 'subordinate-finance'
  | 'subordinate-claim'
  | 'commission-rate'

export interface InviteTab {
  id: InviteTabId
  label: string
}

export interface TickerWinner {
  id: string
  agentId: string
  amount: string
}

export interface InviteBonusCard {
  id: string
  label: string
  description: string
  reward: string
  gradient: string
}

export interface CommissionTier {
  level: string
  validPerformance: string
  rate: string
}

export interface InviteShareTemplate {
  id: string
  title: string
  text: string
}
