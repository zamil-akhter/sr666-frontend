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
  LOGIN_PASSWORD: '/profile/security/login-password',
  WITHDRAWAL_PASSWORD: '/profile/security/withdrawal-password',
  GOOGLE_AUTH: '/profile/security/google-authenticator',
  THIRD_PARTY: '/profile/security/third-party',
  SECURITY_QUESTION: '/profile/security/question',
  LOGIN_DEVICE: '/profile/devices',
  RECORDS: '/profile/records',
  WITHDRAWAL: '/profile/withdrawal',
  INVITE: '/invite',
  LOGIN: '/login',
  REGISTER: '/register',
  NOT_FOUND: '*',
} as const

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES]
