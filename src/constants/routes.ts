/**
 * Central route path definitions.
 * Uses `as const` objects instead of TypeScript enums for erasable syntax compatibility.
 */
export const ROUTES = {
  HOME: '/',
  PROMO: '/promo',
  DEPOSIT: '/deposit',
  SUPPORT: '/support',
  PROFILE: '/profile',
  PROFILE_EDIT: '/profile/edit',
  SECURITY: '/profile/security',
  INVITE: '/invite',
  LOGIN: '/login',
  REGISTER: '/register',
  NOT_FOUND: '*',
} as const

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES]
