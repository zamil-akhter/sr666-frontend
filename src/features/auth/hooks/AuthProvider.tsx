import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import type { LoginCredentials, User } from '../types/auth.types'

export interface AuthProviderProps {
  children: ReactNode
}

/**
 * Manages authentication state for the application.
 * Replace the demo sign-in handler with `authApi.login` once the backend is connected.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true)
    try {
      // Placeholder session for local scaffolding before connecting the API.
      const displayName = credentials.email.split('@')[0] || 'User'
      setUser({
        id: 'demo-user',
        name: displayName,
        email: credentials.email,
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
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
