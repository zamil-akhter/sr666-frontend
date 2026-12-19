import type {
  CommissionTier,
  InviteBonusCard,
  InviteShareTemplate,
  InviteTab,
  TickerWinner,
} from '../types/invite.types'

/**
 * Static referral & commission data ready to be swapped with backend API endpoints.
 */
export const INVITE_TABS: readonly InviteTab[] = [
  { id: 'home', label: 'Home' },
  { id: 'sharing', label: 'Promotion Sharing' },
  { id: 'data', label: 'My Data' },
  { id: 'performance', label: 'Performance' },
  { id: 'commission', label: 'Commission' },
  { id: 'subordinate-info', label: 'Subordinate Information' },
  { id: 'subordinate-betting', label: 'Subordinate Betting' },
  { id: 'subordinate-finance', label: 'Subordinate Finance' },
  { id: 'subordinate-claim', label: 'Subordinate Claim' },
  { id: 'commission-rate', label: 'Commission Rate' },
] as const

export const INVITE_TICKER_ROW_1: readonly TickerWinner[] = [
  { id: 'w1', agentId: '14****467', amount: '33,008.76' },
  { id: 'w2', agentId: '89****210', amount: '18,450.00' },
  { id: 'w3', agentId: '62****904', amount: '12,720.40' },
  { id: 'w4', agentId: '31****558', amount: '9,885.15' },
] as const

export const INVITE_TICKER_ROW_2: readonly TickerWinner[] = [
  { id: 'w5', agentId: '43****155', amount: '4,218.04' },
  { id: 'w6', agentId: '54****891', amount: '7,640.90' },
  { id: 'w7', agentId: '77****302', amount: '15,120.00' },
  { id: 'w8', agentId: '28****649', amount: '6,305.50' },
] as const

export const INVITE_BONUS_CARDS: readonly InviteBonusCard[] = [
  {
    id: 'bonus-1',
    label: 'Invitation Bonus 1',
    description: 'First verified friend registration & deposit reward',
    reward: 'Rs 600',
    gradient: 'linear-gradient(130deg, var(--brand-primary) 0%, #0d4a6e 60%, #041926 100%)',
  },
  {
    id: 'bonus-2',
    label: 'Invitation Bonus 2',
    description: 'Cards / Fishing / Live / Sports special invitation reward',
    reward: 'Rs 1,000',
    gradient: 'linear-gradient(130deg, #041926 0%, var(--brand-primary) 55%, #125880 100%)',
  },
  {
    id: 'bonus-3',
    label: 'Invitation Bonus 3',
    description: 'Random milestone bonus unlocked every active cycle',
    reward: 'Rs 777',
    gradient: 'linear-gradient(130deg, #78350f 0%, #d97706 58%, #451a03 100%)',
  },
] as const

export const REFERRAL_CODE = 'SR666INV'

export const REFERRAL_DOMAINS = [
  `https://sr666.game/?ref=${REFERRAL_CODE}`,
  `https://sr666.co/?ref=${REFERRAL_CODE}`,
  `https://sr666.me/?ref=${REFERRAL_CODE}`,
] as const

export const COMMISSION_TIERS: readonly CommissionTier[] = [
  { level: 'Level 1', validPerformance: 'Rs 10,000+', rate: '0.6%' },
  { level: 'Level 2', validPerformance: 'Rs 100,000+', rate: '0.9%' },
  { level: 'Level 3', validPerformance: 'Rs 500,000+', rate: '1.2%' },
  { level: 'Level 4', validPerformance: 'Rs 2,000,000+', rate: '1.5%' },
  { level: 'Level 5', validPerformance: 'Rs 5,000,000+', rate: '2.0%' },
] as const

export const INVITE_SHARE_TEMPLATES: readonly InviteShareTemplate[] = [
  {
    id: 'tpl-whatsapp',
    title: 'WhatsApp Quick Invite',
    text: `Join SR666 using my invite link and claim starter bonuses up to Rs 6,666! Code: ${REFERRAL_CODE} — ${REFERRAL_DOMAINS[0]}`,
  },
  {
    id: 'tpl-social',
    title: 'Social Media Caption',
    text: `Play Slots, Live Cards, Sports & Fishing with daily +3% deposit cashback on SR666. Register via ${REFERRAL_DOMAINS[0]}`,
  },
] as const

export const SUBORDINATE_INFO_STATS = [
  { label: 'Direct Subordinates', value: '0' },
  { label: 'Team Subordinates', value: '0' },
  { label: 'New Registered Today', value: '0' },
  { label: 'Verified Accounts', value: '0' },
] as const

export const SUBORDINATE_BETTING_STATS = [
  { label: 'Today Valid Bets', value: 'Rs 0.00' },
  { label: 'Total Valid Bets', value: 'Rs 0.00' },
  { label: 'Active Bettors', value: '0' },
  { label: 'Estimated Rebate', value: 'Rs 0.00' },
] as const

export const SUBORDINATE_FINANCE_STATS = [
  { label: 'Today Deposits', value: 'Rs 0.00' },
  { label: 'Today Withdrawals', value: 'Rs 0.00' },
  { label: 'Total Deposits', value: 'Rs 0.00' },
  { label: 'Total Withdrawals', value: 'Rs 0.00' },
] as const

export const SUBORDINATE_CLAIM_STATS = [
  { label: 'Today Claimed', value: 'Rs 0.00' },
  { label: 'Pending Claims', value: 'Rs 0.00' },
  { label: 'Total Bonus Claimed', value: 'Rs 0.00' },
  { label: 'Claimed Members', value: '0' },
] as const
