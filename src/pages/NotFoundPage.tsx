import { Button } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'

export interface NotFoundPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Fallback page displayed for unrecognized paths.
 */
export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <section className="card" style={{ textAlign: 'center' }}>
      <h1 style={{ marginTop: 0 }}>404</h1>
      <p className="text-muted">The page you are looking for does not exist.</p>
      <div style={{ marginTop: '1.5rem' }}>
        <Button onClick={() => onNavigate(ROUTES.HOME)}>Back to Home</Button>
      </div>
    </section>
  )
}
