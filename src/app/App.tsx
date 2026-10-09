import { Suspense } from 'react'
import { PageLoader } from '@/components/common'
import { AppProviders } from './providers'
import { AppRoutes } from './routes'

/**
 * Root application component combining global providers and route definitions.
 */
export function App() {
  return (
    <AppProviders>
      <Suspense fallback={<PageLoader />}>
        <AppRoutes />
      </Suspense>
    </AppProviders>
  )
}
