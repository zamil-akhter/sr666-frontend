import { useEffect } from 'react'
import { Button, LogoutIcon } from '@/components/ui'
import './LogoutConfirmModal.css'

export interface LogoutConfirmModalProps {
  onCancel: () => void
  onConfirm: () => void
}

/**
 * Compact confirmation dialog displayed before signing the user out.
 */
export function LogoutConfirmModal({
  onCancel,
  onConfirm,
}: LogoutConfirmModalProps) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCancel()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onCancel])

  return (
    <div
      className="logout-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel()
        }
      }}
    >
      <div className="logout-modal-card">
        <div className="logout-modal-icon" aria-hidden="true">
          <LogoutIcon width={22} height={22} />
        </div>
        <h2 id="logout-modal-title" className="logout-modal-title">
          Confirm Logout
        </h2>
        <p className="logout-modal-text">
          Are you sure you want to log out of your account?
        </p>
        <div className="logout-modal-actions">
          <Button
            variant="secondary"
            className="logout-modal-btn"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            className="logout-modal-btn"
            onClick={onConfirm}
          >
            Logout
          </Button>
        </div>
      </div>
    </div>
  )
}
