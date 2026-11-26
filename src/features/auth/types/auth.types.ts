export const REGISTER_AS = {
  PHONE: 'PHONE',
  ACCOUNT: 'ACCOUNT',
} as const

export type RegisterAs = (typeof REGISTER_AS)[keyof typeof REGISTER_AS]

export const DISPLAY_NAME_PREFERENCE = {
  NICKNAME: 'NICKNAME',
  ID: 'ID',
  PHONE: 'PHONE',
  ACCOUNT_ID: 'ACCOUNT_ID',
} as const

export type DisplayNamePreference =
  (typeof DISPLAY_NAME_PREFERENCE)[keyof typeof DISPLAY_NAME_PREFERENCE]

export const THEME_PREFERENCE = {
  LIGHT: 'LIGHT',
  DARK: 'DARK',
  SYSTEM: 'SYSTEM',
  SCHEDULED: 'SCHEDULED',
} as const

export type BackendThemePreference =
  (typeof THEME_PREFERENCE)[keyof typeof THEME_PREFERENCE]

export interface UserThemeSchedule {
  start: string
  end: string
}

export interface User {
  id: string
  name: string
  email: string
  registerAs?: RegisterAs
  countryCode?: string
  phoneNumber?: string
  accountId?: string
  isPhoneVerified?: boolean
  isEmailVerified?: boolean
  nickName?: string
  displayNamePreference?: DisplayNamePreference
  themePreference?: BackendThemePreference
  themeSchedule?: UserThemeSchedule
}

export interface BackendUser {
  id: string
  registerAs: RegisterAs
  countryCode?: string
  phoneNumber?: string
  accountId?: string
  email?: string
  isPhoneVerified: boolean
  isEmailVerified: boolean
  agreedToTerms: boolean
  agreedToTermsAt: string
  nickName?: string
  displayNamePreference?: DisplayNamePreference
  themePreference?: BackendThemePreference
  themeSchedule?: UserThemeSchedule
  dateOfBirth?: string
  socialAccounts: {
    whatsapp?: string
    facebook?: string
    telegram?: string
    instagram?: string
  }
  profilePic?: string
  createdAt?: string
  updatedAt?: string
}

export interface RegisterPayload {
  registerAs: RegisterAs
  countryCode?: string
  phoneNumber?: string
  accountId?: string
  password?: string
  verificationCode?: string
  email?: string
  agreedToTerms: boolean
}

export interface AuthResponseData {
  accessToken: string
  user: BackendUser
}

export type RegisterResponseData = AuthResponseData

export interface LoginPayload {
  loginAs: RegisterAs
  countryCode?: string
  phoneNumber?: string
  accountId?: string
  password: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface UpdateMePayload {
  nickName?: string
  displayNamePreference?: DisplayNamePreference
  themePreference?: BackendThemePreference
  themeSchedule?: Partial<UserThemeSchedule>
  email?: string
  dateOfBirth?: string
  profilePic?: string
  socialAccounts?: {
    whatsapp?: string
    facebook?: string
    telegram?: string
    instagram?: string
  }
}

export interface AuthSession {
  user: User
  accessToken: string
}

export interface UserSessionItem {
  id: string
  userId: string
  deviceId?: string
  clientName?: string
  clientVersion?: string
  deviceType: string
  deviceBrand?: string
  deviceModel?: string
  browserName?: string
  browserVersion?: string
  browserEngine?: string
  operatingSystem?: string
  osVersion?: string
  userAgent?: string
  screenResolution?: string
  language?: string
  timezone?: string
  connectionType?: string
  ipAddress?: string
  country?: string
  countryCode?: string
  state?: string
  city?: string
  region?: string
  latitude?: number
  longitude?: number
  loginAt: string
  lastActiveAt: string
  expiresAt: string
  revokedAt?: string
  revokeReason?: string
  isActive: boolean
  isCurrentDevice: boolean
  createdAt?: string
  updatedAt?: string
}

export interface RevokeSessionResult {
  id: string
  isCurrentDevice: boolean
}

export interface RevokeAllSessionsResult {
  revokedCount: number
}
