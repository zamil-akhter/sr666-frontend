import { useEffect, useRef, useState } from 'react'
import type { ClipboardEvent, FormEvent } from 'react'
import {
  Button,
  ChevronLeftIcon,
  ChevronRightIcon,
  KeyIcon,
  ShieldCheckIcon,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { useAuth } from '@/features/auth'
import { cn } from '@/utils'
import './SecurityQuestion.css'

const SECURITY_QUESTIONS = [
  "What is your father's name?",
  "What is your mother's name?",
  'What is your phone number?',
  "What is your spouse's name?",
  'What is the name of your partner?',
  'What is your place of birth?',
  'Who is the most handsome person in the world?',
] as const

const SECURITY_STORAGE_PREFIX = 'sr666-security-state:'

function saveSecurityQuestion(storageKey: string, question: string): void {
  try {
    const raw = window.localStorage.getItem(storageKey)
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ ...parsed, securityQuestion: question }),
    )
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully.
  }
}

export interface SecurityQuestionViewProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Dedicated security question configuration screen with custom dropdown selection.
 */
export function SecurityQuestionView({
  onNavigate,
}: SecurityQuestionViewProps) {
  const { user } = useAuth()
  const storageKey = `${SECURITY_STORAGE_PREFIX}${user?.id ?? 'guest'}`

  const [selectedQuestion, setSelectedQuestion] = useState<string>(
    SECURITY_QUESTIONS[0],
  )
  const [isOpen, setIsOpen] = useState(false)
  const [answer, setAnswer] = useState('')
  const [confirmAnswer, setConfirmAnswer] = useState('')
  const [status, setStatus] = useState<{
    message: string
    isError?: boolean
  } | null>(null)

  const dropdownRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!isOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const trimmedAnswer = answer.trim()
  const trimmedConfirm = confirmAnswer.trim()
  const answersMatch =
    trimmedConfirm.length > 0 && trimmedAnswer === trimmedConfirm

  function handleBlockPaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault()
    setStatus({
      message: 'Pasting is disabled. Please type your security answer manually.',
      isError: true,
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!trimmedAnswer) {
      setStatus({
        message: 'Please enter your security answer.',
        isError: true,
      })
      return
    }
    if (trimmedAnswer !== trimmedConfirm) {
      setStatus({
        message: 'Security answers do not match.',
        isError: true,
      })
      return
    }

    saveSecurityQuestion(storageKey, selectedQuestion)
    setAnswer('')
    setConfirmAnswer('')
    setStatus({
      message: 'Security question saved successfully (demo mode).',
    })
  }

  return (
    <div className="squest-page">
      <div className="squest-mobile-bar">
        <button
          type="button"
          className="squest-back-btn"
          aria-label="Go back to Security Center"
          onClick={() => onNavigate(ROUTES.SECURITY)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>
        <h1 className="squest-mobile-title">Security Question</h1>
      </div>

      <h1 className="squest-desktop-title">Security Question</h1>

      <form className="squest-card" onSubmit={handleSubmit} noValidate>
        <div className="squest-group" ref={dropdownRef}>
          <span className="squest-label">Set up security questions</span>
          <div className="squest-select-wrap">
            <button
              type="button"
              className={cn(
                'squest-select-trigger',
                isOpen && 'squest-select-trigger--open',
              )}
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              onClick={() => setIsOpen((prev) => !prev)}
            >
              <span className="squest-select-left">
                <span className="squest-icon">
                  <ShieldCheckIcon width={18} height={18} />
                </span>
                <span className="squest-select-text">{selectedQuestion}</span>
              </span>
              <ChevronRightIcon
                width={18}
                height={18}
                className={cn(
                  'squest-chevron',
                  isOpen && 'squest-chevron--open',
                )}
              />
            </button>

            {isOpen ? (
              <ul
                className="squest-dropdown"
                role="listbox"
                aria-label="Security questions"
              >
                {SECURITY_QUESTIONS.map((question, index) => {
                  const isSelected = selectedQuestion === question
                  return (
                    <li key={question} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        className={cn(
                          'squest-option',
                          isSelected && 'squest-option--selected',
                        )}
                        onClick={() => {
                          setSelectedQuestion(question)
                          setIsOpen(false)
                          setStatus(null)
                        }}
                      >
                        {index + 1}. {question}
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : null}
          </div>
        </div>

        <div className="squest-group">
          <label htmlFor="security-answer" className="squest-label">
            Enter security answer
          </label>
          <div className="squest-field">
            <span className="squest-icon">
              <KeyIcon width={18} height={18} />
            </span>
            <input
              id="security-answer"
              type="text"
              className="squest-input"
              placeholder="Enter Security Answer"
              value={answer}
              onPaste={handleBlockPaste}
              onDrop={(event) => event.preventDefault()}
              onChange={(event) => {
                setAnswer(event.target.value)
                setStatus(null)
              }}
              required
            />
          </div>
        </div>

        <div className="squest-group">
          <label htmlFor="security-answer-confirm" className="squest-label">
            Re-enter security answer
          </label>
          <div className="squest-field">
            <span className="squest-icon">
              <KeyIcon width={18} height={18} />
            </span>
            <input
              id="security-answer-confirm"
              type="text"
              className="squest-input"
              placeholder="Re-enter security answer"
              value={confirmAnswer}
              onPaste={handleBlockPaste}
              onDrop={(event) => event.preventDefault()}
              onChange={(event) => {
                setConfirmAnswer(event.target.value)
                setStatus(null)
              }}
              required
            />
          </div>
          {trimmedConfirm.length > 0 ? (
            <p
              className={cn(
                'squest-match-hint',
                answersMatch
                  ? 'squest-match-hint--ok'
                  : 'squest-match-hint--err',
              )}
            >
              {answersMatch
                ? 'Answers match.'
                : 'Answers do not match yet.'}
            </p>
          ) : null}
        </div>

        {status ? (
          <p
            className={cn(
              'squest-status',
              status.isError && 'squest-status--error',
            )}
            role={status.isError ? 'alert' : 'status'}
          >
            {status.message}
          </p>
        ) : null}

        <Button type="submit" className="squest-submit">
          Confirm
        </Button>
      </form>
    </div>
  )
}
