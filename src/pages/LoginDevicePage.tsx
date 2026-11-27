import type { AppRoutePath } from '@/constants'
import { LoginDeviceView } from '@/features/profile'

export interface LoginDevicePageProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Thin route-level page rendering the Login device feature screen.
 */
export function LoginDevicePage({ onNavigate }: LoginDevicePageProps) {
  return <LoginDeviceView onNavigate={onNavigate} />
}
