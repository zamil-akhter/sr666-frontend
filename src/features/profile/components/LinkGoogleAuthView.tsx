import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Button,
  CheckIcon,
  ChevronLeftIcon,
  CopyIcon,
  GoogleAuthenticatorIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { useAuth } from '@/features/auth'
import { cn, copyToClipboard } from '@/utils'
import './LinkGoogleAuth.css'

const PLAY_STORE_URL =
  'https://play.google.com/store/search?q=google-authenticator'
const MANUAL_SECRET_KEY = 'SR66 6PRO 2FA7 K9XQ'
const SECURITY_STORAGE_PREFIX = 'sr666-security-state:'

function markTotpLinked(storageKey: string): void {
  try {
    const raw = window.localStorage.getItem(storageKey)
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ ...parsed, totpLinked: true }),
    )
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully.
  }
}

export interface LinkGoogleAuthViewProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Three-step Google Authenticator (2FA) binding flow with QR code, manual secret key,
 * and clipboard paste support.
 */
export function LinkGoogleAuthView({ onNavigate }: LinkGoogleAuthViewProps) {
  const { user } = useAuth()
  const storageKey = `${SECURITY_STORAGE_PREFIX}${user?.id ?? 'guest'}`

  const [showKey, setShowKey] = useState(false)
  const [copiedKey, setCopiedKey] = useState(false)
  const [code, setCode] = useState('')
  const [status, setStatus] = useState<{
    message: string
    isError?: boolean
  } | null>(null)

  async function handleCopySecret() {
    const success = await copyToClipboard(MANUAL_SECRET_KEY.replace(/\s+/g, ''))
    if (success) {
      setCopiedKey(true)
      setStatus({ message: 'Secret key copied to clipboard.' })
      window.setTimeout(() => setCopiedKey(false), 1800)
    } else {
      setStatus({
        message: 'Could not copy secret key. Please copy it manually.',
        isError: true,
      })
    }
  }

  async function handlePasteCode() {
    setStatus(null)
    if (navigator.clipboard?.readText) {
      try {
        const text = await navigator.clipboard.readText()
        const digits = text.replace(/\D/g, '').slice(0, 6)
        if (digits) {
          setCode(digits)
          return
        }
      } catch {
        // Permission denied or unavailable; show helpful fallback message below.
      }
    }
    setStatus({
      message: 'Clipboard access unavailable. Please type the 6-digit code.',
      isError: true,
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (code.length !== 6) {
      setStatus({
        message: 'Please enter the 6-digit Google Authenticator code.',
        isError: true,
      })
      return
    }

    markTotpLinked(storageKey)
    setCode('')
    setStatus({
      message: 'Google Authenticator linked successfully (demo mode).',
    })
  }

  return (
    <div className="gauth-page">
      <div className="gauth-mobile-bar">
        <button
          type="button"
          className="gauth-back-btn"
          aria-label="Go back to Security Center"
          onClick={() => onNavigate(ROUTES.SECURITY)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>
        <h1 className="gauth-mobile-title">Link Google Authenticator</h1>
      </div>

      <h1 className="gauth-desktop-title">Link Google Authenticator</h1>

      <form className="gauth-card" onSubmit={handleSubmit} noValidate>
        <section className="gauth-step" aria-label="Step 1">
          <h2 className="gauth-step-title">
            Step 1: <span>Download Google Authenticator</span>
          </h2>
          <p className="gauth-download-text">
            Search in app stores
            <span className="gauth-inline-brand">
              <GoogleAuthenticatorIcon width={18} height={18} />
              Google Authenticator
            </span>
            or click the link{' '}
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="gauth-link"
            >
              {PLAY_STORE_URL}
            </a>{' '}
            to download.
          </p>
        </section>

        <section className="gauth-step" aria-label="Step 2">
          <h2 className="gauth-step-title">
            Step 2: <span>Open the Authenticator App and add a QR code</span>
          </h2>

          <div className="gauth-qr-wrap">
            <div className="gauth-qr-frame">
              <svg
                width={176}
                height={176}
                viewBox="0 0 29 29"
                role="img"
                aria-label="Google Authenticator setup QR code"
              >
                <rect width="29" height="29" fill="#ffffff" />
                <path
                  fill="#0a2623"
                  fillRule="evenodd"
                  d="M1 1h7v7H1V1zm1 1v5h5V2H2zm1 1h3v3H3V3zM21 1h7v7h-7V1zm1 1v5h5V2h-5zm1 1h3v3h-3V3zM1 21h7v7H1v-7zm1 1v5h5v-5H2zm1 1h3v3H3v-3z"
                />
                <path
                  fill="#0a2623"
                  d="M10 1h2v2h-2zm4 0h1v3h-1zm3 1h2v1h-2zm-7 3h3v1h-3zm5 1h2v2h-2zm4 1h1v2h-1zM1 10h2v2H1zm4 0h1v3H5zm3 1h2v2H8zm4-1h2v1h-2zm4 1h3v2h-3zm5-1h2v3h-2zm4 1h2v1h-2zM2 14h2v2H2zm5 0h2v2H7zm4-1h3v3h-3zm5 1h1v2h-1zm3 0h3v2h-3zm5 1h2v2h-2zM1 18h3v1H1zm5 0h2v2H6zm4-1h2v2h-2zm4 1h2v2h-2zm4-1h2v1h-2zm3 1h3v2h-3zm4 0h2v1h-2zM10 21h1v3h-1zm3 0h2v2h-2zm4 0h2v3h-2zm4 1h2v1h-2zm4-1h2v3h-2zM10 26h2v2h-2zm4-1h2v3h-2zm4 1h3v2h-3zm5-1h2v2h-2z"
                />
              </svg>
            </div>

            <p className="gauth-manual-row">
              Can&apos;t scan? Copy the key to add it manually
              <button
                type="button"
                className="gauth-toggle-key"
                onClick={() => setShowKey((prev) => !prev)}
              >
                {showKey ? 'Hide Key' : 'Show Key'}
              </button>
            </p>

            {showKey ? (
              <div className="gauth-secret-box">
                <span className="gauth-secret-code">{MANUAL_SECRET_KEY}</span>
                <button
                  type="button"
                  className="gauth-copy-btn"
                  onClick={() => void handleCopySecret()}
                >
                  {copiedKey ? (
                    <CheckIcon width={13} height={13} />
                  ) : (
                    <CopyIcon width={13} height={13} />
                  )}
                  <span>{copiedKey ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            ) : null}
          </div>
        </section>

        <section className="gauth-step" aria-label="Step 3">
          <h2 className="gauth-step-title">
            Step 3:{' '}
            <span>
              Enter the six-digit number in the Authenticator App to verify
            </span>
          </h2>

          <div className="gauth-field">
            <GoogleAuthenticatorIcon width={22} height={22} />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              className="gauth-input"
              placeholder="Please enter Google Authenticator code"
              aria-label="Google Authenticator 6-digit code"
              value={code}
              onChange={(event) => {
                setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                setStatus(null)
              }}
              required
            />
            <button
              type="button"
              className="gauth-paste-btn"
              onClick={() => void handlePasteCode()}
            >
              Paste
            </button>
          </div>
        </section>

        {status ? (
          <p
            className={cn(
              'gauth-status',
              status.isError && 'gauth-status--error',
            )}
            role={status.isError ? 'alert' : 'status'}
          >
            {status.message}
          </p>
        ) : null}

        <Button type="submit" className="gauth-submit">
          Confirm
        </Button>
      </form>
    </div>
  )
}
