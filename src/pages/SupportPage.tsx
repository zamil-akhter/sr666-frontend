import { Button } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'

export interface SupportPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page for customer support and help resources.
 */
export function SupportPage({ onNavigate }: SupportPageProps) {
  return (
    <section className="card">
      <h1 style={{ marginTop: 0 }}>Support</h1>
      <p className="text-muted">
        Live chat, FAQs, and contact channels will be available here.
      </p>
      <div style={{ marginTop: '1.5rem' }}>
        <Button variant="secondary" onClick={() => onNavigate(ROUTES.HOME)}>
          Back to Home
        </Button>
      </div>
    </section>
  )
}
