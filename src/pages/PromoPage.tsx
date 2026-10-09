import { Button } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'

export interface PromoPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page for promotions and referral rewards.
 */
export function PromoPage({ onNavigate }: PromoPageProps) {
  return (
    <section className="card">
      <h1 style={{ marginTop: 0 }}>Promo</h1>
      <p className="text-muted">
        Promotions, referral rewards, and invite bonuses will appear here.
      </p>
      <div style={{ marginTop: '1.5rem' }}>
        <Button variant="secondary" onClick={() => onNavigate(ROUTES.PROFILE)}>
          View Profile Rewards
        </Button>
      </div>
    </section>
  )
}
