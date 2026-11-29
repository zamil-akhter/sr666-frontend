import { useEffect, useState } from 'react'
import { Button, CheckIcon, CloseIcon } from '@/components/ui'
import type {
  ThemePreference,
  ThemeRevealOrigin,
  ThemeSchedule,
} from '@/hooks'
import { cn } from '@/utils'
import './NightModeModal.css'

interface ModeOption {
  value: ThemePreference
  label: string
}

const MODE_OPTIONS: readonly ModeOption[] = [
  { value: 'light', label: 'Fixed day mode' },
  { value: 'dark', label: 'Fixed night mode' },
  { value: 'system', label: 'Follow the system to automatically switch' },
  { value: 'scheduled', label: 'Turn on night mode regularly' },
] as const

export interface NightModeModalProps {
  initialPreference: ThemePreference
  initialSchedule: ThemeSchedule
  onClose: () => void
  onConfirm: (
    preference: ThemePreference,
    schedule: ThemeSchedule,
    origin: ThemeRevealOrigin,
  ) => void
}

/**
 * Centered settings modal allowing the user to pick a day/night theme strategy.
 */
export function NightModeModal({
  initialPreference,
  initialSchedule,
  onClose,
  onConfirm,
}: NightModeModalProps) {
  const [selected, setSelected] = useState<ThemePreference>(initialPreference)
  const [schedule, setSchedule] = useState<ThemeSchedule>(initialSchedule)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  return (
    <div
      className="night-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="night-mode-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="night-modal-stack"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose()
          }
        }}
      >
        <div className="night-modal-card">
          <h2 id="night-mode-title" className="night-modal-title">
            Night mode settings
          </h2>
          <p className="night-modal-subtitle">Please select mode</p>

          <div className="night-modal-grid" role="radiogroup" aria-label="Night mode options">
            {MODE_OPTIONS.map((option) => {
              const isSelected = selected === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className="night-modal-option"
                  onClick={() => setSelected(option.value)}
                >
                  <span
                    className={cn(
                      'night-modal-radio',
                      isSelected && 'night-modal-radio--selected',
                    )}
                    aria-hidden="true"
                  >
                    {isSelected ? <CheckIcon width={12} height={12} /> : null}
                  </span>
                  <span>{option.label}</span>
                </button>
              )
            })}
          </div>

          {selected === 'scheduled' ? (
            <div className="night-modal-schedule">
              <label className="night-modal-time-field">
                Start time
                <input
                  type="time"
                  className="night-modal-time-input"
                  value={schedule.start}
                  onChange={(event) =>
                    setSchedule((prev) => ({
                      ...prev,
                      start: event.target.value,
                    }))
                  }
                />
              </label>

              <label className="night-modal-time-field">
                End time
                <input
                  type="time"
                  className="night-modal-time-input"
                  value={schedule.end}
                  onChange={(event) =>
                    setSchedule((prev) => ({
                      ...prev,
                      end: event.target.value,
                    }))
                  }
                />
              </label>
            </div>
          ) : null}

          <div className="night-modal-actions">
            <Button
              variant="secondary"
              className="night-modal-btn"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              className="night-modal-btn"
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect()
                const x =
                  event.clientX > 0
                    ? event.clientX
                    : rect.left + rect.width / 2
                const y =
                  event.clientY > 0
                    ? event.clientY
                    : rect.top + rect.height / 2
                onConfirm(selected, schedule, { x, y })
              }}
            >
              Confirm
            </Button>
          </div>
        </div>

        <button
          type="button"
          className="night-modal-close"
          aria-label="Close night mode settings"
          onClick={onClose}
        >
          <CloseIcon width={20} height={20} />
        </button>
      </div>
    </div>
  )
}
