import type { AppRoutePath } from '@/constants'
import { DepositView } from '@/features/deposit'

export interface DepositPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page for deposits and bonus offers.
 */
export function DepositPage({ onNavigate }: DepositPageProps) {
  return <DepositView onNavigate={onNavigate} />
}
