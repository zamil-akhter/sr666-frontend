import type { AppRoutePath } from '@/constants'
import { RecordsView } from '@/features/records'

export interface RecordsPageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page rendering the 6-tab My Records screen.
 */
export function RecordsPage({ onNavigate }: RecordsPageProps) {
  return <RecordsView onNavigate={onNavigate} />
}
