import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from '../api/auth.api'
import { AuthContext } from './AuthContext'
import type {
  BackendUser,
  LoginPayload,
  RegisterPayload,
  UpdateMePayload,
  User,
} from '../types/auth.types'

const AUTH_USER_STORAGE_KEY = 'sr666-auth-user'
const AUTH_TOKEN_STORAGE_KEY = 'sr666-auth-token'

function mapBackendUser(backendUser: BackendUser): User {
  const phoneDisplay =
    backendUser.countryCode && backendUser.phoneNumber
      ? `${backendUser.countryCode}${backendUser.phoneNumber}`
      : undefined
  const emailName = backendUser.email?.split('@')[0]

  return {
    id: backendUser.id,
    name: backendUser.nickName || backendUser.accountId || phoneDisplay || emailName || 'User',
    email: backendUser.email ?? phoneDisplay ?? backendUser.accountId ?? '',
    registerAs: backendUser.registerAs,
    countryCode: backendUser.countryCode,
    phoneNumber: backendUser.phoneNumber,
    accountId: backendUser.accountId,
    isPhoneVerified: backendUser.isPhoneVerified,
    isEmailVerified: backendUser.isEmailVerified,
    nickName: backendUser.nickName,
  }
}

function loadStoredUser(): User | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(AUTH_USER_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<User>
    if (
      typeof parsed.id === 'string' &&
      typeof parsed.name === 'string' &&
      typeof parsed.email === 'string'
    ) {
      return {
        id: parsed.id,
        name: parsed.name,
        email: parsed.email,
        registerAs: parsed.registerAs,
        countryCode: parsed.countryCode,
        phoneNumber: parsed.phoneNumber,
        accountId: parsed.accountId,
        isPhoneVerified: parsed.isPhoneVerified,
        isEmailVerified: parsed.isEmailVerified,
        nickName: parsed.nickName,
      }
    }
  } catch {
    // Ignore malformed stored session data and start signed out.
  }
  return null
}

function loadStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

function saveStoredSession(user: User | null, token: string | null): void {
  if (typeof window === 'undefined') return
  try {
    if (user) {
      window.localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user))
    } else {
      window.localStorage.removeItem(AUTH_USER_STORAGE_KEY)
    }
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token)
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully.
  }
}

export interface AuthProviderProps {
  children: ReactNode
}

/**
 * Manages authentication state and persists the active session across page refreshes.
 * Both register and login call the live backend API and store the returned JWT token.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(() => loadStoredUser())
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    loadStoredToken(),
  )
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (
        event.key === AUTH_USER_STORAGE_KEY ||
        event.key === AUTH_TOKEN_STORAGE_KEY
      ) {
        setUser(loadStoredUser())
        setAccessToken(loadStoredToken())
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    setIsLoading(true)
    try {
      const response = await authApi.register(payload)
      const nextUser = mapBackendUser(response.data.user)
      const nextToken = response.data.accessToken
      setUser(nextUser)
      setAccessToken(nextToken)
      saveStoredSession(nextUser, nextToken)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload) => {
    setIsLoading(true)
    try {
      const response = await authApi.login(payload)
      const nextUser = mapBackendUser(response.data.user)
      const nextToken = response.data.accessToken
      setUser(nextUser)
      setAccessToken(nextToken)
      saveStoredSession(nextUser, nextToken)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const refreshUser = useCallback(async (): Promise<BackendUser | null> => {
    if (!accessToken) {
      return null
    }
    const response = await authApi.getCurrentUser(accessToken)
    const backendUser = response.data
    const nextUser = mapBackendUser(backendUser)
    setUser(nextUser)
    saveStoredSession(nextUser, accessToken)
    return backendUser
  }, [accessToken])

  const updateUser = useCallback(
    async (payload: UpdateMePayload): Promise<BackendUser | null> => {
      if (!accessToken) {
        return null
      }
      const response = await authApi.updateCurrentUser(accessToken, payload)
      const backendUser = response.data
      const nextUser = mapBackendUser(backendUser)
      setUser(nextUser)
      saveStoredSession(nextUser, accessToken)
      return backendUser
    },
    [accessToken],
  )

  const demoLogin = useCallback(() => {
    const nextUser: User = {
      id: 'demo-user',
      name: 'demo',
      email: 'demo@sr666.app',
    }
    setUser(nextUser)
    setAccessToken(null)
    saveStoredSession(nextUser, null)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setAccessToken(null)
    saveStoredSession(null, null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: user !== null,
      isLoading,
      register,
      login,
      refreshUser,
      updateUser,
      demoLogin,
      logout,
    }),
    [user, accessToken, isLoading, register, login, refreshUser, updateUser, demoLogin, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
