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
export type { AuthSession, LoginCredentials, User } from './types/auth.types'
