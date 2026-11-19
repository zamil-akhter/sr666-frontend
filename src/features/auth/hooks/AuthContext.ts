import { createContext } from 'react'
import type {
  BackendUser,
  LoginPayload,
  RegisterPayload,
  UpdateMePayload,
  User,
} from '../types/auth.types'

export interface AuthContextValue {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  sessionNotice: string | null
  register: (payload: RegisterPayload) => Promise<void>
  login: (payload: LoginPayload) => Promise<void>
  refreshUser: () => Promise<BackendUser | null>
  updateUser: (payload: UpdateMePayload) => Promise<BackendUser | null>
  clearSessionNotice: () => void
  demoLogin: () => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
