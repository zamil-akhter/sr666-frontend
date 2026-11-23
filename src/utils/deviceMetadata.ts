import { env } from '@/config/env'

const DEVICE_ID_STORAGE_KEY = 'sr666-device-id'

interface NavigatorConnection {
  effectiveType?: string
  type?: string
}

function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return ''
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY)
    if (existing) return existing

    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, generated)
    return generated
  } catch {
    return ''
  }
}

/**
 * Collects non-sensitive client device metadata headers so the backend can
 * populate rich session records on login and registration.
 */
export function getDeviceHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {}

  const headers: Record<string, string> = {
    'x-client-name': `${env.appName} Web`,
    'x-client-version': '1.0.0',
  }

  const deviceId = getOrCreateDeviceId()
  if (deviceId) {
    headers['x-device-id'] = deviceId
  }

  if (window.screen?.width && window.screen?.height) {
    headers['x-screen-resolution'] = `${window.screen.width}x${window.screen.height}`
  }

  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (timezone) {
      headers['x-timezone'] = timezone
    }
  } catch {
    // Ignore Intl errors in restricted environments.
  }

  const nav = window.navigator as Navigator & {
    connection?: NavigatorConnection
  }
  const connectionType = nav.connection?.effectiveType ?? nav.connection?.type
  if (connectionType) {
    headers['x-connection-type'] = connectionType
  }

  return headers
}
