import type { AppRoutePath } from '@/constants'
import { WithdrawalView } from '@/features/withdrawal'

export interface WithdrawalPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page rendering the 3-tab Manage Withdrawal screen.
 */
export function WithdrawalPage({ onNavigate }: WithdrawalPageProps) {
  return <WithdrawalView onNavigate={onNavigate} />
}
