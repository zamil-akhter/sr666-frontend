import type { AppRoutePath } from '@/constants'
import { ProfileView } from '@/features/profile'

export interface ProfilePageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page that renders the profile feature.
 */
export function ProfilePage({ onNavigate }: ProfilePageProps) {
  return <ProfileView onNavigate={onNavigate} />
}
