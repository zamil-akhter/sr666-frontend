import type { AppRoutePath } from '@/constants'
import { HomeView } from '@/features/home'

export interface HomePageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page that renders the Home feature.
 */
export function HomePage({ onNavigate }: HomePageProps) {
  return <HomeView onNavigate={onNavigate} />
}
