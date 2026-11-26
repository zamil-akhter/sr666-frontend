// Public API for the auth feature.
// External modules should import only from `@/features/auth`.
export { authApi } from './api/auth.api'
export { AuthModal } from './components/AuthModal'
export type { AuthModalProps, AuthModalTab } from './components/AuthModal'
export { AuthSuccessModal } from './components/AuthSuccessModal'
export type { AuthSuccessModalProps } from './components/AuthSuccessModal'
export { LoginCard } from './components/LoginCard'
export type { LoginCardProps } from './components/LoginCard'
export { RegisterCard } from './components/RegisterCard'
export type { RegisterCardProps } from './components/RegisterCard'
export { AuthProvider } from './hooks/AuthProvider'
export type { AuthProviderProps } from './hooks/AuthProvider'
export { useAuth } from './hooks/useAuth'
export { getPasswordStrength } from './utils/passwordStrength'
export type {
  PasswordStrengthResult,
  PasswordStrengthScore,
} from './utils/passwordStrength'
export {
  DISPLAY_NAME_PREFERENCE,
  REGISTER_AS,
  THEME_PREFERENCE,
} from './types/auth.types'
export type {
  AuthResponseData,
  AuthSession,
  BackendThemePreference,
  BackendUser,
  DisplayNamePreference,
  LoginCredentials,
  LoginPayload,
  RegisterAs,
  RegisterPayload,
  RegisterResponseData,
  RevokeAllSessionsResult,
  RevokeSessionResult,
  UpdateMePayload,
  User,
  UserSessionItem,
  UserThemeSchedule,
} from './types/auth.types'
