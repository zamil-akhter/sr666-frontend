import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Button, DeviceIcon } from '@/components/ui'
import { authApi, useAuth } from '@/features/auth'
import type { UserSessionItem } from '@/features/auth'

function formatDeviceTitle(session: UserSessionItem): string {
  const browser = [session.browserName, session.browserVersion?.split('.')[0]]
    .filter(Boolean)
    .join(' ')
  const os = [session.operatingSystem, session.osVersion]
    .filter(Boolean)
    .join(' ')
  if (browser && os) return `${browser} on ${os}`
  return browser || os || session.deviceModel || session.deviceType || 'Unknown device'
}

function formatMeta(session: UserSessionItem): string {
  const parts: string[] = []
  const location = [session.city, session.country].filter(Boolean).join(', ')
  if (location) parts.push(location)
  if (session.ipAddress) parts.push(session.ipAddress)
  if (session.screenResolution) parts.push(session.screenResolution)
  if (session.lastActiveAt) {
    parts.push(`Active ${new Date(session.lastActiveAt).toLocaleString()}`)
  }
  return parts.join(' • ')
}

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message
  if (
    err &&
    typeof err === 'object' &&
    'message' in err &&
    typeof err.message === 'string'
  ) {
    return err.message
  }
  return fallback
}

/**
 * Displays active logged-in devices for the authenticated user and lets them revoke any session.
 */
export function ActiveDevicesCard() {
  const { accessToken, logout } = useAuth()
  const [sessions, setSessions] = useState<UserSessionItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [revokingId, setRevokingId] = useState<string | null>(null)
  const [isRevokingAll, setIsRevokingAll] = useState(false)

  useEffect(() => {
    if (!accessToken) return

    let isCancelled = false

    Promise.resolve()
      .then(() => {
        if (!isCancelled) setIsLoading(true)
        return authApi.getSessions(accessToken)
      })
      .then((response) => {
        if (!isCancelled) {
          setSessions(response.data ?? [])
        }
      })
      .catch((err: unknown) => {
        if (!isCancelled) {
          toast.error(
            extractErrorMessage(err, 'Failed to load active sessions.'),
          )
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false)
      })

    return () => {
      isCancelled = true
    }
  }, [accessToken])

  async function handleRevoke(session: UserSessionItem) {
    if (!accessToken) return

    setRevokingId(session.id)
    try {
      const response = await authApi.revokeSession(accessToken, session.id)
      const wasCurrent = response.data?.isCurrentDevice ?? session.isCurrentDevice

      if (wasCurrent) {
        toast.success('Logged out from this device.')
        logout()
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      setSessions((prev) => prev.filter((item) => item.id !== session.id))
      toast.success(response.message ?? 'Device logged out successfully.')
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not log out device.'))
    } finally {
      setRevokingId(null)
    }
  }

  async function handleRevokeAll() {
    if (!accessToken) return

    setIsRevokingAll(true)
    try {
      const response = await authApi.revokeAllSessions(accessToken)
      toast.success(
        response.message ?? 'Logged out from all devices successfully.',
      )
      logout()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      toast.error(
        extractErrorMessage(err, 'Could not log out from all devices.'),
      )
    } finally {
      setIsRevokingAll(false)
    }
  }

  if (!accessToken) {
    return null
  }

  return (
    <section className="security-card security-devices-card" aria-label="Logged-in devices">
      <div className="security-devices-head">
        <span className="security-row-left">
          <span className="security-row-icon">
            <DeviceIcon width={20} height={20} />
          </span>
          <span className="security-row-label">Logged-in Devices</span>
          <span className="security-devices-count">{sessions.length}</span>
        </span>
        {sessions.length > 0 ? (
          <Button
            variant="secondary"
            className="security-device-logout-btn security-device-logout-all-btn"
            disabled={isRevokingAll || revokingId !== null}
            onClick={() => void handleRevokeAll()}
          >
            {isRevokingAll ? 'Logging out...' : 'Log out all'}
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="security-devices-list" aria-label="Loading active sessions" aria-busy="true">
          {[1, 2].map((row) => (
            <div key={row} className="security-device-row" aria-hidden="true">
              <div className="security-device-info" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="security-device-title-row">
                  <span className="sk sk-line sk-line--md" style={{ width: row === 1 ? '46%' : '38%' }} />
                  {row === 1 ? <span className="sk sk-pill" style={{ width: 58, height: 19 }} /> : null}
                </div>
                <span className="sk sk-line sk-line--xs" style={{ width: row === 1 ? '72%' : '62%' }} />
              </div>
              <span className="sk sk-pill" style={{ width: 74, height: 34 }} />
            </div>
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <p className="security-devices-empty">No active sessions found.</p>
      ) : (
        <div className="security-devices-list">
          {sessions.map((session) => (
            <div key={session.id} className="security-device-row">
              <div className="security-device-info">
                <div className="security-device-title-row">
                  <span className="security-device-title">
                    {formatDeviceTitle(session)}
                  </span>
                  {session.isCurrentDevice ? (
                    <span className="security-current-pill">Current</span>
                  ) : null}
                </div>
                <p className="security-device-meta">{formatMeta(session)}</p>
              </div>

              <Button
                variant="secondary"
                className="security-device-logout-btn"
                disabled={isRevokingAll || revokingId === session.id}
                onClick={() => void handleRevoke(session)}
              >
                {revokingId === session.id ? 'Logging out...' : 'Log out'}
              </Button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
