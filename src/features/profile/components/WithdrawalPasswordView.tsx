import { useRef, useState } from 'react'
import type { ClipboardEvent, FormEvent, KeyboardEvent } from 'react'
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
  const { user } = useAuth()
  const storageKey = `${SECURITY_STORAGE_PREFIX}${user?.id ?? 'guest'}`

  const [pin, setPin] = useState<string[]>(() =>
    Array.from({ length: PIN_LENGTH }, () => ''),
  )
  const [confirmPin, setConfirmPin] = useState<string[]>(() =>
    Array.from({ length: PIN_LENGTH }, () => ''),
  )
  const [showPin, setShowPin] = useState(false)
  const [showConfirmPin, setShowConfirmPin] = useState(false)
  const [status, setStatus] = useState<{
    message: string
    isError?: boolean
  } | null>(null)

  const pinValue = pin.join('')
  const confirmValue = confirmPin.join('')
  const isConfirmComplete = confirmValue.length === PIN_LENGTH
  const pinsMatch = isConfirmComplete && pinValue === confirmValue

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (pinValue.length < PIN_LENGTH) {
      setStatus({
        message: 'Please enter all 6 digits for your withdrawal password.',
        isError: true,
      })
      return
    }

    if (confirmValue.length < PIN_LENGTH || pinValue !== confirmValue) {
      setStatus({
        message: 'Withdrawal passwords do not match.',
        isError: true,
      })
      return
    }

    markWithdrawalPasswordSet(storageKey)
    setPin(Array.from({ length: PIN_LENGTH }, () => ''))
    setConfirmPin(Array.from({ length: PIN_LENGTH }, () => ''))
    setStatus({
      message: 'Withdrawal password saved successfully (demo mode).',
    })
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

      <form className="wpass-card" onSubmit={handleSubmit} noValidate>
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
            setStatus(null)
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
            setStatus(null)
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

        {status ? (
          <p
            className={cn(
              'wpass-status',
              status.isError && 'wpass-status--error',
            )}
            role={status.isError ? 'alert' : 'status'}
          >
            {status.message}
          </p>
        ) : null}

        <Button type="submit" className="wpass-submit">
          Confirm
        </Button>
      </form>
    </div>
  )
}
