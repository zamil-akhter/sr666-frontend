import type { ReactNode } from 'react'
import { ErrorBoundary } from '@/components/common'
import { AuthProvider } from '@/features/auth'

export interface AppProvidersProps {
  children: ReactNode
}

/**
 * Composes all application-level providers (error boundary, auth, theme, query client, store).
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <AuthProvider>{children}</AuthProvider>
    </ErrorBoundary>
  )
}
