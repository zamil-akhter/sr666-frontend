import { ROUTES } from '@/constants'
import type {
  GameCategory,
  GameItem,
  HomeBannerSlide,
  HomeQuickLink,
  PartnerSiteTile,
} from '../types/home.types'

/**
 * Static placeholder data structured to match future backend API payloads.
 * Replace these constants with API responses inside `home.api.ts` once endpoints are ready.
 */
export const HOME_QUICK_LINKS: readonly HomeQuickLink[] = [
  { id: 'invitation', label: 'Invitation', targetRoute: ROUTES.PROMO },
  { id: 'newplayer', label: 'Newplayer', targetRoute: ROUTES.PROMO },
  { id: 'deposit', label: 'Deposit', targetRoute: ROUTES.DEPOSIT },
  { id: 'spins', label: 'Spins', targetRoute: ROUTES.PROMO },
  { id: 'vip', label: 'VIP', targetRoute: ROUTES.PROFILE },
] as const

export const HOME_BANNERS: readonly HomeBannerSlide[] = [
  {
    id: 'invite-bonus',
    eyebrow: 'NEW PLATFORM',
    title: 'Invite 1 Friend Bonus',
    highlight: 'Rs 600',
    ctaLabel: 'Invite Now',
    targetRoute: ROUTES.PROMO,
    gradient: 'linear-gradient(125deg, #063d36 0%, #0b8579 58%, #0f172a 100%)',
    badgeCount: 1,
  },
  {
    id: 'welcome-bonus',
    eyebrow: 'WELCOME REWARD',
    title: 'Download & Register Bonus',
    highlight: 'Rs 7,777',
    ctaLabel: 'Claim Now',
    targetRoute: ROUTES.REGISTER,
    gradient: 'linear-gradient(125deg, #0f172a 0%, #115e59 55%, #0d9488 100%)',
  },
  {
    id: 'deposit-bonus',
    eyebrow: 'DAILY OFFER',
    title: 'Extra Cashback On Every Deposit',
    highlight: '+3% Bonus',
    ctaLabel: 'Deposit Now',
    targetRoute: ROUTES.DEPOSIT,
    gradient: 'linear-gradient(125deg, #134e4a 0%, #0f766e 50%, #1e293b 100%)',
  },
] as const

export const HOME_PARTNER_TILES: readonly PartnerSiteTile[] = [
  {
    id: 'tile-1',
    label: '588win',
    tag: 'HOT',
    gradient: 'linear-gradient(135deg, #b45309, #ea580c)',
  },
  {
    id: 'tile-2',
    label: '360win',
    tag: 'VIP',
    gradient: 'linear-gradient(135deg, #0f766e, #0d9488)',
  },
  {
    id: 'tile-3',
    label: '288win',
    tag: 'NEW',
    gradient: 'linear-gradient(135deg, #dc2626, #f59e0b)',
  },
  {
    id: 'tile-4',
    label: '877bet',
    tag: 'LIVE',
    gradient: 'linear-gradient(135deg, #1d4ed8, #0284c7)',
  },
  {
    id: 'tile-5',
    label: 'SR666',
    tag: 'PRO',
    gradient: 'linear-gradient(135deg, #065f46, #10b981)',
  },
  {
    id: 'tile-6',
    label: 'GT888',
    tag: 'TOP',
    gradient: 'linear-gradient(135deg, #7c3aed, #db2777)',
  },
] as const

export const HOME_ANNOUNCEMENT =
  'Official Website Collection ~ Necessary! If you have any questions, contact Online Support 24/7. Daily +3% Deposit Bonus is live now!'

export const HOME_CATEGORIES: readonly GameCategory[] = [
  { id: 'hot', label: 'Hot' },
  { id: 'slot', label: 'Slot' },
  { id: 'blockchain', label: 'Blockchain' },
  { id: 'cards', label: 'Cards' },
  { id: 'sports', label: 'Sports' },
] as const

export const HOME_GAMES: readonly GameItem[] = [
  {
    id: 'hot-aviator-spribe',
    title: 'Aviator',
    provider: 'SPRIBE',
    category: 'hot',
    accentLabel: 'CRASH',
    gradient: 'linear-gradient(155deg, #1f2937 0%, #991b1b 100%)',
    isHot: true,
  },
  {
    id: 'hot-aviator-wg',
    title: 'Aviator',
    provider: 'WG',
    category: 'hot',
    accentLabel: 'TOP',
    gradient: 'linear-gradient(155deg, #1e1b4b 0%, #6d28d9 100%)',
    isHot: true,
  },
  {
    id: 'hot-chicken-road',
    title: 'Chicken Road 2.0',
    provider: 'IN',
    category: 'hot',
    accentLabel: '2.0',
    gradient: 'linear-gradient(155deg, #9a3412 0%, #dc2626 100%)',
    isHot: true,
  },
  {
    id: 'hot-fortune-garuda-1000',
    title: 'Fortune Garuda 1000',
    provider: 'JILI',
    category: 'hot',
    accentLabel: '1000X',
    gradient: 'linear-gradient(155deg, #4c1d95 0%, #0284c7 100%)',
    isHot: true,
  },
  {
    id: 'hot-fortune-garuda-500',
    title: 'Fortune Garuda 500',
    provider: 'JILI',
    category: 'hot',
    accentLabel: '500X',
    gradient: 'linear-gradient(155deg, #92400e 0%, #eab308 100%)',
    isHot: true,
  },
  {
    id: 'hot-piggy-bank',
    title: 'Piggy Bank',
    provider: 'JDB',
    category: 'hot',
    accentLabel: '13000X',
    gradient: 'linear-gradient(155deg, #78350f 0%, #d97706 100%)',
    isHot: true,
  },
  {
    id: 'slot-golden-empire',
    title: 'Golden Empire',
    provider: 'JILI',
    category: 'slot',
    accentLabel: 'MEGA',
    gradient: 'linear-gradient(155deg, #713f12 0%, #f59e0b 100%)',
  },
  {
    id: 'slot-super-ace',
    title: 'Super Ace',
    provider: 'JILI',
    category: 'slot',
    accentLabel: 'HOT',
    gradient: 'linear-gradient(155deg, #064e3b 0%, #0d9488 100%)',
  },
  {
    id: 'slot-gates-olympus',
    title: 'Gates of Olympus',
    provider: 'PG',
    category: 'slot',
    accentLabel: '5000X',
    gradient: 'linear-gradient(155deg, #1e3a8a 0%, #7c3aed 100%)',
  },
  {
    id: 'slot-mahjong-ways',
    title: 'Mahjong Ways',
    provider: 'PG',
    category: 'slot',
    accentLabel: 'VIP',
    gradient: 'linear-gradient(155deg, #14532d 0%, #16a34a 100%)',
  },
  {
    id: 'slot-sugar-rush',
    title: 'Sugar Rush',
    provider: 'WG',
    category: 'slot',
    accentLabel: 'NEW',
    gradient: 'linear-gradient(155deg, #831843 0%, #ec4899 100%)',
  },
  {
    id: 'slot-dragon-hatch',
    title: 'Dragon Hatch',
    provider: 'PG',
    category: 'slot',
    accentLabel: '2000X',
    gradient: 'linear-gradient(155deg, #7c2d12 0%, #ea580c 100%)',
  },
  {
    id: 'chain-mines',
    title: 'Mines',
    provider: 'SPRIBE',
    category: 'blockchain',
    accentLabel: 'HASH',
    gradient: 'linear-gradient(155deg, #0f172a 0%, #0284c7 100%)',
  },
  {
    id: 'chain-plinko',
    title: 'Plinko',
    provider: 'SPRIBE',
    category: 'blockchain',
    accentLabel: 'FAIR',
    gradient: 'linear-gradient(155deg, #134e4a 0%, #14b8a6 100%)',
  },
  {
    id: 'chain-dice',
    title: 'Crypto Dice',
    provider: 'WG',
    category: 'blockchain',
    accentLabel: 'PROV',
    gradient: 'linear-gradient(155deg, #312e81 0%, #4f46e5 100%)',
  },
  {
    id: 'cards-teen-patti',
    title: 'Teen Patti',
    provider: 'JILI',
    category: 'cards',
    accentLabel: 'LIVE',
    gradient: 'linear-gradient(155deg, #064e3b 0%, #059669 100%)',
  },
  {
    id: 'cards-andar-bahar',
    title: 'Andar Bahar',
    provider: 'JILI',
    category: 'cards',
    accentLabel: 'HOT',
    gradient: 'linear-gradient(155deg, #450a0a 0%, #b91c1c 100%)',
  },
  {
    id: 'cards-blackjack',
    title: 'Blackjack',
    provider: 'WG',
    category: 'cards',
    accentLabel: 'VIP',
    gradient: 'linear-gradient(155deg, #111827 0%, #0f766e 100%)',
  },
  {
    id: 'sports-cricket',
    title: 'Cricket League',
    provider: 'SP',
    category: 'sports',
    accentLabel: 'LIVE',
    gradient: 'linear-gradient(155deg, #0c4a6e 0%, #0284c7 100%)',
  },
  {
    id: 'sports-football',
    title: 'Football Pro',
    provider: 'SP',
    category: 'sports',
    accentLabel: 'ODDS',
    gradient: 'linear-gradient(155deg, #14532d 0%, #15803d 100%)',
  },
  {
    id: 'sports-kabaddi',
    title: 'Kabaddi Arena',
    provider: 'SP',
    category: 'sports',
    accentLabel: 'HOT',
    gradient: 'linear-gradient(155deg, #7c2d12 0%, #f97316 100%)',
  },
] as const

export const HOME_FLOATING_LINKS = {
  whatsapp: 'https://whatsapp.com/channel/0029Vb96R4EFy72EnJPsDx0n',
  telegram: 'https://t.me/developerzamil',
} as const
