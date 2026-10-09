import { Button } from '@/components/ui'
import { env } from '@/config/env'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { useAuth } from '@/features/auth'

export interface HomePageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page that composes shared UI and feature hooks.
 */
export function HomePage({ onNavigate }: HomePageProps) {
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <section className="card">
      <h1 style={{ marginTop: 0 }}>{env.appName}</h1>
      <p className="text-muted">
        Your project is configured with a scalable, feature-based React and TypeScript
        architecture.
      </p>

      {isAuthenticated && user ? (
        <div style={{ marginTop: '1.5rem' }}>
          <p>
            Signed in as <strong>{user.name}</strong> ({user.email}).
          </p>
          <Button variant="secondary" onClick={logout}>
            Sign out
          </Button>
        </div>
      ) : (
        <div
          style={{
            marginTop: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <Button onClick={() => onNavigate(ROUTES.PROFILE)}>
            Open Profile
          </Button>
          <Button variant="secondary" onClick={() => onNavigate(ROUTES.LOGIN)}>
            Sign in
          </Button>
        </div>
      )}
    </section>
  )
}
