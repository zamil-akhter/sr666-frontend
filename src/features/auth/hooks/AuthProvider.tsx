import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import type { LoginCredentials, User } from '../types/auth.types'

const AUTH_STORAGE_KEY = 'sr666-auth-user'

function loadStoredUser(): User | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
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
      }
    }
  } catch {
    // Ignore malformed stored session data and start signed out.
  }
  return null
}

function saveStoredUser(user: User | null): void {
  if (typeof window === 'undefined') return
  try {
    if (user) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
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
 * Replace the demo sign-in handler with `authApi.login` once the backend is connected.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(() => loadStoredUser())
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === AUTH_STORAGE_KEY) {
        setUser(loadStoredUser())
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true)
    try {
      // Placeholder session for local scaffolding before connecting the API.
      const displayName = credentials.email.split('@')[0] || 'User'
      const nextUser: User = {
        id: 'demo-user',
        name: displayName,
        email: credentials.email,
      }
      setUser(nextUser)
      saveStoredUser(nextUser)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    saveStoredUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
