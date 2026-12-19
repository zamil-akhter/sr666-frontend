import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { formatPhone } from '@/utils'
import { authApi } from '../api/auth.api'
import { AuthContext } from './AuthContext'
import { DISPLAY_NAME_PREFERENCE } from '../types/auth.types'
import type {
  BackendUser,
  DisplayNamePreference,
  LoginPayload,
  RegisterPayload,
  UpdateMePayload,
  User,
} from '../types/auth.types'

const AUTH_USER_STORAGE_KEY = 'sr666-auth-user'
const AUTH_TOKEN_STORAGE_KEY = 'sr666-auth-token'
const PROFILE_DETAILS_STORAGE_PREFIX = 'sr666-profile-details:'
const DELETED_OR_EXPIRED_NOTICE =
  'Your account was removed or your session has expired. Please sign in again.'

function isUnauthorizedOrDeletedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const candidate = err as { status?: unknown; message?: unknown }
  if (candidate.status === 401) return true
  if (
    typeof candidate.message === 'string' &&
    candidate.message.toLowerCase().includes('user not found')
  ) {
    return true
  }
  return false
}

function clearCachedProfileDetails(userId?: string): void {
  if (typeof window === 'undefined' || !userId) return
  try {
    window.localStorage.removeItem(`${PROFILE_DETAILS_STORAGE_PREFIX}${userId}`)
  } catch {
    // Ignore storage errors gracefully.
  }
}

function resolveDisplayName(
  backendUser: BackendUser,
  preference: DisplayNamePreference,
  phoneDisplay?: string,
  emailName?: string,
): string {
  const fallback =
    backendUser.nickName ||
    backendUser.accountId ||
    phoneDisplay ||
    emailName ||
    backendUser.id

  switch (preference) {
    case DISPLAY_NAME_PREFERENCE.ID:
      return backendUser.id
    case DISPLAY_NAME_PREFERENCE.PHONE:
      return phoneDisplay || fallback
    case DISPLAY_NAME_PREFERENCE.ACCOUNT_ID:
      return backendUser.accountId || fallback
    case DISPLAY_NAME_PREFERENCE.NICKNAME:
    default:
      return backendUser.nickName || fallback
  }
}

function mapBackendUser(backendUser: BackendUser): User {
  const phoneDisplay = formatPhone(
    backendUser.countryCode,
    backendUser.phoneNumber,
  ) || undefined
  const emailName = backendUser.email?.split('@')[0]
  const displayNamePreference =
    backendUser.displayNamePreference ?? DISPLAY_NAME_PREFERENCE.NICKNAME

  return {
    id: backendUser.id,
    name: resolveDisplayName(
      backendUser,
      displayNamePreference,
      phoneDisplay,
      emailName,
    ),
    email: backendUser.email ?? phoneDisplay ?? backendUser.accountId ?? '',
    registerAs: backendUser.registerAs,
    countryCode: backendUser.countryCode,
    phoneNumber: backendUser.phoneNumber,
    accountId: backendUser.accountId,
    isPhoneVerified: backendUser.isPhoneVerified,
    isEmailVerified: backendUser.isEmailVerified,
    nickName: backendUser.nickName,
    displayNamePreference,
    themePreference: backendUser.themePreference,
    themeSchedule: backendUser.themeSchedule,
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
      const formattedPhone = formatPhone(parsed.countryCode, parsed.phoneNumber)
      const legacyConcat =
        parsed.countryCode && parsed.phoneNumber
          ? `${parsed.countryCode.trim()}${parsed.phoneNumber.trim()}`
          : ''
      const normalizedName =
        formattedPhone && legacyConcat && parsed.name === legacyConcat
          ? formattedPhone
          : parsed.name
      const normalizedEmail =
        formattedPhone && legacyConcat && parsed.email === legacyConcat
          ? formattedPhone
          : parsed.email
      return {
        id: parsed.id,
        name: normalizedName,
        email: normalizedEmail,
        registerAs: parsed.registerAs,
        countryCode: parsed.countryCode,
        phoneNumber: parsed.phoneNumber,
        accountId: parsed.accountId,
        isPhoneVerified: parsed.isPhoneVerified,
        isEmailVerified: parsed.isEmailVerified,
        nickName: parsed.nickName,
        displayNamePreference: parsed.displayNamePreference,
        themePreference: parsed.themePreference,
        themeSchedule: parsed.themeSchedule,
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
  const [sessionNotice, setSessionNotice] = useState<string | null>(null)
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

  const clearSessionNotice = useCallback(() => {
    setSessionNotice(null)
  }, [])

  const invalidateSession = useCallback(
    (noticeMessage?: string) => {
      clearCachedProfileDetails(user?.id)
      setUser(null)
      setAccessToken(null)
      saveStoredSession(null, null)
      if (noticeMessage) {
        setSessionNotice(noticeMessage)
      }
    },
    [user?.id],
  )

  const register = useCallback(async (payload: RegisterPayload) => {
    setIsLoading(true)
    try {
      const response = await authApi.register(payload)
      const nextUser = mapBackendUser(response.data.user)
      const nextToken = response.data.accessToken
      setUser(nextUser)
      setAccessToken(nextToken)
      setSessionNotice(null)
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
      setSessionNotice(null)
      saveStoredSession(nextUser, nextToken)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const refreshUser = useCallback(async (): Promise<BackendUser | null> => {
    if (!accessToken) {
      return null
    }
    try {
      const response = await authApi.getCurrentUser(accessToken)
      const backendUser = response.data
      const nextUser = mapBackendUser(backendUser)
      setUser(nextUser)
      saveStoredSession(nextUser, accessToken)
      return backendUser
    } catch (err) {
      if (isUnauthorizedOrDeletedError(err)) {
        invalidateSession(DELETED_OR_EXPIRED_NOTICE)
        return null
      }
      throw err
    }
  }, [accessToken, invalidateSession])

  const updateUser = useCallback(
    async (payload: UpdateMePayload): Promise<BackendUser | null> => {
      if (!accessToken) {
        return null
      }
      try {
        const response = await authApi.updateCurrentUser(accessToken, payload)
        const backendUser = response.data
        const nextUser = mapBackendUser(backendUser)
        setUser(nextUser)
        saveStoredSession(nextUser, accessToken)
        return backendUser
      } catch (err) {
        if (isUnauthorizedOrDeletedError(err)) {
          invalidateSession(DELETED_OR_EXPIRED_NOTICE)
          return null
        }
        throw err
      }
    },
    [accessToken, invalidateSession],
  )

  const demoLogin = useCallback(() => {
    const nextUser: User = {
      id: 'demo-user',
      name: 'demo',
      email: 'demo@sr666.app',
    }
    setUser(nextUser)
    setAccessToken(null)
    setSessionNotice(null)
    saveStoredSession(nextUser, null)
  }, [])

  const logout = useCallback(() => {
    setSessionNotice(null)
    invalidateSession()
  }, [invalidateSession])

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: user !== null,
      isLoading,
      sessionNotice,
      register,
      login,
      refreshUser,
      updateUser,
      clearSessionNotice,
      demoLogin,
      logout,
    }),
    [
      user,
      accessToken,
      isLoading,
      sessionNotice,
      register,
      login,
      refreshUser,
      updateUser,
      clearSessionNotice,
      demoLogin,
      logout,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
