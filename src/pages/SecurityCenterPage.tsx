import type { AppRoutePath } from '@/constants'
import { SecurityCenterView } from '@/features/profile'

export interface SecurityCenterPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page rendering the Security Center feature.
 */
export function SecurityCenterPage({ onNavigate }: SecurityCenterPageProps) {
  return <SecurityCenterView onNavigate={onNavigate} />
}
