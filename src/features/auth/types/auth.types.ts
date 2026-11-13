export const REGISTER_AS = {
  PHONE: 'PHONE',
  ACCOUNT: 'ACCOUNT',
} as const

export type RegisterAs = (typeof REGISTER_AS)[keyof typeof REGISTER_AS]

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

export interface RegisterResponseData {
  accessToken: string
  user: BackendUser
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthSession {
  user: User
  accessToken: string
}
