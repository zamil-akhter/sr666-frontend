/**
 * Central route path definitions.
 * Uses `as const` objects instead of TypeScript enums for erasable syntax compatibility.
 */
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  NOT_FOUND: '*',
} as const

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES]
