import { useEffect, useRef, useState } from 'react'
import type { ClipboardEvent, FormEvent } from 'react'
import { toast } from 'react-toastify'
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
import {
  securityQuestionApi,
  type SecurityQuestionOption,
} from '../api/securityQuestion.api'
import './SecurityQuestion.css'

const SECURITY_STORAGE_PREFIX = 'sr666-security-state:'

function saveSecurityQuestionLocal(storageKey: string, question: string): void {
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
 * Live security question setup screen backed by /security-questions APIs.
 */
export function SecurityQuestionView({
  onNavigate,
}: SecurityQuestionViewProps) {
  const { user, accessToken, isAuthenticated } = useAuth()
  const storageKey = `${SECURITY_STORAGE_PREFIX}${user?.id ?? 'guest'}`

  const [questions, setQuestions] = useState<SecurityQuestionOption[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [currentSavedQuestion, setCurrentSavedQuestion] = useState<string | null>(
    null,
  )

  const [selectedId, setSelectedId] = useState<string>('')
  const [isOpen, setIsOpen] = useState(false)
  const [answer, setAnswer] = useState('')
  const [confirmAnswer, setConfirmAnswer] = useState('')

  const dropdownRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let cancelled = false

    const listPromise = securityQuestionApi.listQuestions()
    const myPromise =
      isAuthenticated && accessToken
        ? securityQuestionApi.getMyQuestion(accessToken).catch(() => null)
        : Promise.resolve(null)

    Promise.all([listPromise, myPromise])
      .then(([listRes, myRes]) => {
        if (cancelled) return
        const items = listRes.data?.items ?? []
        setQuestions(items)

        const saved = myRes?.data
        if (saved?.hasSecurityQuestion && saved.question) {
          setCurrentSavedQuestion(saved.question)
          saveSecurityQuestionLocal(storageKey, saved.question)
        }

        const matchedId =
          saved?.questionId && items.some((q) => q.id === saved.questionId)
            ? saved.questionId
            : (items[0]?.id ?? '')
        setSelectedId(matchedId)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        toast.error(
          err instanceof Error
            ? err.message
            : 'Unable to load security questions right now.',
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [accessToken, isAuthenticated, storageKey])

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

  const selectedQuestionObj =
    questions.find((q) => q.id === selectedId) ?? questions[0] ?? null

  const trimmedAnswer = answer.trim()
  const trimmedConfirm = confirmAnswer.trim()
  const answersMatch =
    trimmedConfirm.length > 0 && trimmedAnswer === trimmedConfirm

  function handleBlockPaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault()
    toast.error('Pasting is disabled. Please type your security answer manually.')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!isAuthenticated || !accessToken) {
      toast.error('Please log in to set up your security question.')
      return
    }
    if (!selectedQuestionObj) {
      toast.error('Please select a security question.')
      return
    }
    if (!trimmedAnswer) {
      toast.error('Please enter your security answer.')
      return
    }
    if (trimmedAnswer !== trimmedConfirm) {
      toast.error('Security answers do not match.')
      return
    }

    setSaving(true)
    try {
      const res = await securityQuestionApi.saveMyQuestion(
        {
          questionId: selectedQuestionObj.id,
          answer: trimmedAnswer,
          confirmAnswer: trimmedConfirm,
        },
        accessToken,
      )
      const savedQ = res.data?.question ?? selectedQuestionObj.question
      setCurrentSavedQuestion(savedQ)
      saveSecurityQuestionLocal(storageKey, savedQ)
      setAnswer('')
      setConfirmAnswer('')
      toast.success('Security question saved successfully.')
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Could not save your security question.',
      )
    } finally {
      setSaving(false)
    }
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

      <form
        className="squest-card"
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
      >
        {currentSavedQuestion ? (
          <p className="squest-status">
            Current question: <strong>{currentSavedQuestion}</strong>
          </p>
        ) : null}

        {loading ? (
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
            aria-label="Loading security questions"
            aria-busy="true"
          >
            <div className="squest-group" aria-hidden="true">
              <span className="sk sk-line sk-line--sm" style={{ width: 156, marginBottom: 8 }} />
              <span className="sk sk-field" />
            </div>
            <div className="squest-group" aria-hidden="true">
              <span className="sk sk-line sk-line--sm" style={{ width: 124, marginBottom: 8 }} />
              <span className="sk sk-field" />
            </div>
            <span className="sk sk-btn" style={{ width: '100%', height: 46 }} aria-hidden="true" />
          </div>
        ) : questions.length === 0 ? (
          <p className="squest-status squest-status--error">
            No security questions are available right now. Please check back later.
          </p>
        ) : (
          <>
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
                    <span className="squest-select-text">
                      {selectedQuestionObj?.question ?? 'Select a question'}
                    </span>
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
                    {questions.map((item, index) => {
                      const isSelected = selectedQuestionObj?.id === item.id
                      return (
                        <li
                          key={item.id}
                          role="option"
                          aria-selected={isSelected}
                        >
                          <button
                            type="button"
                            className={cn(
                              'squest-option',
                              isSelected && 'squest-option--selected',
                            )}
                            onClick={() => {
                              setSelectedId(item.id)
                              setIsOpen(false)
                            }}
                          >
                            {index + 1}. {item.question}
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

            <Button type="submit" className="squest-submit" disabled={saving}>
              {saving ? 'Saving...' : currentSavedQuestion ? 'Update Security Question' : 'Confirm'}
            </Button>
          </>
        )}
      </form>
    </div>
  )
}
