import { useRef, useState } from 'react'
import type { ClipboardEvent, FormEvent, KeyboardEvent } from 'react'
import { toast } from 'react-toastify'
import {
  Button,
  ChevronLeftIcon,
  EyeIcon,
  EyeOffIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { useAuth } from '@/features/auth'
import { cn } from '@/utils'
import { withdrawalPasswordApi } from '../api/withdrawalPassword.api'
import './WithdrawalPassword.css'

const PIN_LENGTH = 6
const SECURITY_STORAGE_PREFIX = 'sr666-security-state:'

function markWithdrawalPasswordSet(storageKey: string): void {
  try {
    const raw = window.localStorage.getItem(storageKey)
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ ...parsed, withdrawalPasswordSet: true }),
    )
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully.
  }
}

interface PinInputRowProps {
  idPrefix: string
  label: string
  digits: string[]
  visible: boolean
  onToggleVisible: () => void
  onChange: (nextDigits: string[]) => void
}

function PinInputRow({
  idPrefix,
  label,
  digits,
  visible,
  onToggleVisible,
  onChange,
}: PinInputRowProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([])

  function handleCellChange(index: number, rawValue: string) {
    const onlyDigit = rawValue.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[index] = onlyDigit
    onChange(next)

    if (onlyDigit && index < PIN_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowRight' && index < PIN_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault()
    const pasted = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, PIN_LENGTH)
    if (!pasted) return

    const next = Array.from({ length: PIN_LENGTH }, (_, idx) => pasted[idx] ?? '')
    onChange(next)
    const focusIndex = Math.min(pasted.length, PIN_LENGTH - 1)
    inputRefs.current[focusIndex]?.focus()
  }

  return (
    <div className="wpass-group">
      <div className="wpass-label-row">
        <label htmlFor={`${idPrefix}-0`} className="wpass-label">
          {label}
        </label>
        <button
          type="button"
          className="wpass-eye-btn"
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          aria-pressed={visible}
          onClick={onToggleVisible}
        >
          {visible ? (
            <EyeIcon width={18} height={18} />
          ) : (
            <EyeOffIcon width={18} height={18} />
          )}
        </button>
      </div>

      <div className="wpass-pin-grid">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el
            }}
            id={`${idPrefix}-${index}`}
            type={visible ? 'text' : 'password'}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            className="wpass-pin-cell"
            aria-label={`${label} digit ${index + 1}`}
            value={digit}
            onChange={(event) => handleCellChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
          />
        ))}
      </div>
    </div>
  )
}

export interface WithdrawalPasswordViewProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Dedicated 6-digit withdrawal PIN setup screen.
 */
export function WithdrawalPasswordView({
  onNavigate,
}: WithdrawalPasswordViewProps) {
  const { user, accessToken } = useAuth()
  const storageKey = `${SECURITY_STORAGE_PREFIX}${user?.id ?? 'guest'}`

  const [pin, setPin] = useState<string[]>(() =>
    Array.from({ length: PIN_LENGTH }, () => ''),
  )
  const [confirmPin, setConfirmPin] = useState<string[]>(() =>
    Array.from({ length: PIN_LENGTH }, () => ''),
  )
  const [showPin, setShowPin] = useState(false)
  const [showConfirmPin, setShowConfirmPin] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const pinValue = pin.join('')
  const confirmValue = confirmPin.join('')
  const isConfirmComplete = confirmValue.length === PIN_LENGTH
  const pinsMatch = isConfirmComplete && pinValue === confirmValue

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (pinValue.length < PIN_LENGTH) {
      toast.error('Please enter all 6 digits for your withdrawal password.')
      return
    }

    if (confirmValue.length < PIN_LENGTH || pinValue !== confirmValue) {
      toast.error('Withdrawal passwords do not match.')
      return
    }

    if (accessToken) {
      setIsSaving(true)
      try {
        await withdrawalPasswordApi.setPassword(
          {
            withdrawalPassword: pinValue,
            confirmWithdrawalPassword: confirmValue,
          },
          accessToken,
        )
        toast.success('Withdrawal password saved successfully.')
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : 'Could not save withdrawal password.',
        )
        return
      } finally {
        setIsSaving(false)
      }
    } else {
      toast.success('Withdrawal password saved successfully (demo mode).')
    }

    markWithdrawalPasswordSet(storageKey)
    setPin(Array.from({ length: PIN_LENGTH }, () => ''))
    setConfirmPin(Array.from({ length: PIN_LENGTH }, () => ''))

    const nextTarget =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('next')
        : null
    if (nextTarget === 'receiving-account') {
      window.history.replaceState(
        null,
        '',
        `${ROUTES.WITHDRAWAL}?tab=receiving-account`,
      )
      onNavigate(ROUTES.WITHDRAWAL)
    }
  }

  return (
    <div className="wpass-page">
      <div className="wpass-mobile-bar">
        <button
          type="button"
          className="wpass-back-btn"
          aria-label="Go back to Security Center"
          onClick={() => onNavigate(ROUTES.SECURITY)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>
        <h1 className="wpass-mobile-title">Withdrawal Password</h1>
      </div>

      <h1 className="wpass-desktop-title">Withdrawal Password</h1>

      <form className="wpass-card" onSubmit={(event) => void handleSubmit(event)} noValidate>
        <p className="wpass-banner">
          For the safety of your funds, you need to set a withdrawal password
          first!
        </p>

        <PinInputRow
          idPrefix="wpass-new"
          label="Set up Withdrawal Password"
          digits={pin}
          visible={showPin}
          onToggleVisible={() => setShowPin((prev) => !prev)}
          onChange={(next) => {
            setPin(next)
          }}
        />

        <PinInputRow
          idPrefix="wpass-confirm"
          label="Confirm new Withdrawal Password"
          digits={confirmPin}
          visible={showConfirmPin}
          onToggleVisible={() => setShowConfirmPin((prev) => !prev)}
          onChange={(next) => {
            setConfirmPin(next)
          }}
        />

        {isConfirmComplete ? (
          <p
            className={cn(
              'wpass-match-hint',
              pinsMatch ? 'wpass-match-hint--ok' : 'wpass-match-hint--err',
            )}
          >
            {pinsMatch ? 'PINs match.' : 'PINs do not match.'}
          </p>
        ) : null}

        <div className="wpass-warning" role="note">
          <span className="wpass-warning-dot" aria-hidden="true">
            !
          </span>
          <span>
            Attention: The withdrawal password protects your funds and is
            extremely important. Keep it to yourself to prevent any financial
            loss.
          </span>
        </div>

        <Button type="submit" className="wpass-submit" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Confirm'}
        </Button>
      </form>
    </div>
  )
}
