import type { AppRoutePath } from '@/constants'
import { PromoView } from '@/features/promo'

export interface PromoPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page that renders the Promo feature.
 */
export function PromoPage({ onNavigate }: PromoPageProps) {
  return <PromoView onNavigate={onNavigate} />
}
