import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import {
  Button,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  DeviceIcon,
} from '@/components/ui'
import { env } from '@/config/env'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { authApi, useAuth } from '@/features/auth'
import type { UserSessionItem } from '@/features/auth'
import { cn, copyToClipboard, formatPhone } from '@/utils'
import './LoginDevice.css'

function formatClient(session: UserSessionItem): string {
  const name = session.clientName ?? `${env.appName} Web`
  const version = session.clientVersion ? ` (v${session.clientVersion})` : ''
  return `${name}${version}`
}

function formatBrowser(session: UserSessionItem): string {
  if (!session.browserName) return 'Unknown'
  return session.browserVersion
    ? `${session.browserName} v${session.browserVersion}`
    : session.browserName
}

function formatSystemVersion(session: UserSessionItem): string {
  if (!session.operatingSystem && !session.osVersion) return 'Unknown'
  return [session.operatingSystem, session.osVersion].filter(Boolean).join(' ')
}

function formatIpRegion(session: UserSessionItem): string {
  const region = [session.country, session.state, session.city]
    .filter(Boolean)
    .join('/')
  if (session.ipAddress && region) return `${session.ipAddress} ${region}`
  return session.ipAddress || region || 'Unknown'
}

function formatLoginTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso

  const offsetMinutes = -date.getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const abs = Math.abs(offsetMinutes)
  const oh = Math.floor(abs / 60)
  const om = abs % 60
  const utcTag = om === 0 ? `UTC${sign}${oh}` : `UTC${sign}${oh}:${String(om).padStart(2, '0')}`

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return `(${utcTag}) ${day}/${month}/${year} ${hours}:${minutes}:${seconds}`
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

function getDetailRows(session: UserSessionItem): Array<[string, string]> {
  const browser = formatBrowser(session)
  return [
    ['Client', formatClient(session)],
    ['Browser type', browser],
    ['Operating system', session.operatingSystem || 'Unknown'],
    ['System version', formatSystemVersion(session)],
    ['Equipment brand', session.deviceBrand || 'Unknown'],
    ['Device Model', session.deviceModel || browser],
    ['IP region', formatIpRegion(session)],
    ['Login time', formatLoginTime(session.loginAt)],
  ]
}

export interface LoginDeviceViewProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Displays the user's current and active login devices loaded from GET /auth/sessions.
 */
export function LoginDeviceView({ onNavigate }: LoginDeviceViewProps) {
  const { user, accessToken, logout } = useAuth()
  const memberId = user?.id ?? '—'
  const formattedPhone = formatPhone(user?.countryCode, user?.phoneNumber)
  const accountLabel =
    user?.accountId || formattedPhone || user?.name || 'Guest'

  const [sessions, setSessions] = useState<UserSessionItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [copiedId, setCopiedId] = useState(false)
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
            extractErrorMessage(err, 'Failed to load login devices.'),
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

  async function handleCopyId() {
    const success = await copyToClipboard(memberId)
    if (success) {
      setCopiedId(true)
      toast.success('Copied member ID to clipboard.')
      window.setTimeout(() => setCopiedId(false), 1800)
    } else {
      toast.error('Could not copy member ID.')
    }
  }

  async function handleRevoke(session: UserSessionItem) {
    if (!accessToken) return

    setRevokingId(session.id)
    try {
      const response = await authApi.revokeSession(accessToken, session.id)
      const wasCurrent =
        response.data?.isCurrentDevice ?? session.isCurrentDevice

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

  return (
    <div className="ldev-page">
      <div className="ldev-mobile-bar">
        <button
          type="button"
          className="ldev-back-btn"
          aria-label="Go back to Profile"
          onClick={() => onNavigate(ROUTES.PROFILE)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>
        <h1 className="ldev-mobile-title">Login device</h1>
      </div>

      <h1 className="ldev-desktop-title">Login device</h1>

      <section className="ldev-hero" aria-label="Account summary">
        <div className="ldev-brand-wrap">
          <span className="ldev-brand-mark" aria-hidden="true">
            SR666
          </span>
          <span className="ldev-brand-name">{env.appName}</span>
        </div>

        <div className="ldev-identity">
          <div className="ldev-id-row">
            <span className="ldev-id-label">ID:</span>
            <span className="ldev-id-val">{memberId}</span>
            <button
              type="button"
              className="ldev-copy-btn"
              aria-label="Copy member ID"
              onClick={() => void handleCopyId()}
            >
              {copiedId ? (
                <CheckIcon width={13} height={13} />
              ) : (
                <CopyIcon width={13} height={13} />
              )}
            </button>
          </div>
          <div className="ldev-id-row">
            <span className="ldev-id-label">Account:</span>
            <span className="ldev-id-val">{accountLabel}</span>
          </div>
        </div>
      </section>

      <div className="ldev-idle-row">
        <span className="ldev-idle-left">
          Auto logout
          <span className="ldev-idle-hint">(Idle duration)</span>
        </span>
        <span className="ldev-idle-right">
          <span>1 year</span>
          <ChevronRightIcon width={16} height={16} />
        </span>
      </div>

      {isLoading ? (
        <div className="ldev-list" aria-label="Loading login devices" aria-busy="true">
          {[1, 2].map((card) => (
            <section key={card} className="ldev-card" aria-hidden="true">
              <div className="ldev-card-head">
                <span className="ldev-card-title-wrap" style={{ flex: 1 }}>
                  <span className="sk sk-box" style={{ width: 24, height: 24 }} />
                  <span className="sk sk-line sk-line--md" style={{ width: card === 1 ? '48%' : '40%' }} />
                </span>
                {card === 1 ? <span className="sk sk-pill" style={{ width: 64, height: 22 }} /> : null}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 6 }}>
                {[1, 2, 3, 4].map((row) => (
                  <div
                    key={row}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <span className="sk sk-line sk-line--xs" style={{ width: '32%' }} />
                    <span className="sk sk-line sk-line--sm" style={{ width: row % 2 === 0 ? '44%' : '54%' }} />
                  </div>
                ))}
              </div>
              <span className="sk sk-btn" style={{ width: '100%', marginTop: 8 }} />
            </section>
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <section className="ldev-card">
          <p className="ldev-empty">
            {accessToken
              ? 'No active login devices found.'
              : 'Sign in with a live account to view logged-in devices.'}
          </p>
        </section>
      ) : (
        <div
          className={cn(
            'ldev-list',
            sessions.length === 1 && 'ldev-list--single',
          )}
        >
          {sessions.map((session) => {
            const rows = getDetailRows(session)
            return (
              <section
                key={session.id}
                className="ldev-card"
                aria-label={
                  session.isCurrentDevice ? 'Current device' : 'Other device'
                }
              >
                <div className="ldev-card-head">
                  <span className="ldev-card-title-wrap">
                    <DeviceIcon
                      width={19}
                      height={19}
                      className="ldev-device-icon"
                    />
                    <span className="ldev-card-title">
                      {session.isCurrentDevice
                        ? 'Current device'
                        : formatSystemVersion(session)}
                    </span>
                    {session.isCurrentDevice ? (
                      <span className="ldev-current-check" aria-hidden="true">
                        <CheckIcon width={12} height={12} />
                      </span>
                    ) : null}
                  </span>

                  {!session.isCurrentDevice ? (
                    <Button
                      variant="secondary"
                      className="ldev-logout-btn"
                      disabled={isRevokingAll || revokingId === session.id}
                      onClick={() => void handleRevoke(session)}
                    >
                      {revokingId === session.id ? 'Logging out...' : 'Log out'}
                    </Button>
                  ) : null}
                </div>

                <div className="ldev-rows">
                  {rows.map(([label, value]) => (
                    <div key={label} className="ldev-row">
                      <span className="ldev-row-label">{label}</span>
                      <span className="ldev-row-value">{value}</span>
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}

      {sessions.length > 1 ? (
        <div className="ldev-actions">
          <Button
            variant="secondary"
            className="ldev-logout-all-btn"
            disabled={isRevokingAll || revokingId !== null}
            onClick={() => void handleRevokeAll()}
          >
            {isRevokingAll ? 'Logging out...' : 'Log out all devices'}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
