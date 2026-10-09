import { Button } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'

export interface DepositPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page for deposits and bonus offers.
 */
export function DepositPage({ onNavigate }: DepositPageProps) {
  return (
    <section className="card">
      <h1 style={{ marginTop: 0 }}>Deposit (+3%)</h1>
      <p className="text-muted">
        Payment methods and deposit bonus options will be configured here.
      </p>
      <div style={{ marginTop: '1.5rem' }}>
        <Button variant="secondary" onClick={() => onNavigate(ROUTES.PROFILE)}>
          Back to Profile
        </Button>
      </div>
    </section>
  )
}
