import type { ReactNode } from 'react'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { ErrorBoundary } from '@/components/common'
import { AuthProvider } from '@/features/auth'
import { useTheme } from '@/hooks'

export interface AppProvidersProps {
  children: ReactNode
}

/**
 * Composes all application-level providers (error boundary, auth, theme, notifications).
 */
export function AppProviders({ children }: AppProvidersProps) {
  const { theme } = useTheme()

  return (
    <ErrorBoundary>
      <AuthProvider>
        {children}
        <ToastContainer
          position="top-center"
          autoClose={2500}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover={false}
          theme={theme}
        />
      </AuthProvider>
    </ErrorBoundary>
  )
}
