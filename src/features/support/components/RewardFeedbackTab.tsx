import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Button, ChevronRightIcon, CloseIcon } from '@/components/ui'
import { cn } from '@/utils'
import { FEEDBACK_TYPES } from '../constants/support.data'
import type {
  FeedbackAttachment,
  FeedbackEntry,
} from '../types/support.types'
import './RewardFeedback.css'

type FeedbackSubTab = 'create' | 'mine'

const STORAGE_KEY = 'sr666-feedback-entries'
const MAX_CONTENT_LENGTH = 1000
const MAX_IMAGE_BYTES = 10 * 1024 * 1024
const MAX_VIDEO_BYTES = 20 * 1024 * 1024

function loadFeedbackEntries(): FeedbackEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as FeedbackEntry[]) : []
  } catch {
    return []
  }
}

/**
 * Reward Feedback module inside Message Center featuring Create Feedback and My Feedback sub-tabs.
 */
export function RewardFeedbackTab() {
  const [subTab, setSubTab] = useState<FeedbackSubTab>('create')
  const [feedbackType, setFeedbackType] = useState('')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [content, setContent] = useState('')
  const [attachments, setAttachments] = useState<FeedbackAttachment[]>([])
  const [entries, setEntries] = useState<FeedbackEntry[]>(() =>
    loadFeedbackEntries(),
  )
  const [status, setStatus] = useState<{
    message: string
    isError?: boolean
  } | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const dropdownRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!isDropdownOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isDropdownOpen])

  const unclaimedTotal = entries.reduce((sum, entry) => sum + entry.reward, 0)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return

    const accepted: FeedbackAttachment[] = []

    for (const file of files) {
      const isImage = file.type === 'image/png' || file.type === 'image/jpeg'
      const isVideo = file.type === 'video/mp4'

      if (!isImage && !isVideo) {
        setStatus({
          message: `"${file.name}" is unsupported. Use PNG, JPG, JPEG, or MP4.`,
          isError: true,
        })
        return
      }

      if (isImage && file.size > MAX_IMAGE_BYTES) {
        setStatus({
          message: `Image "${file.name}" exceeds the 10MB limit.`,
          isError: true,
        })
        return
      }

      if (isVideo && file.size > MAX_VIDEO_BYTES) {
        setStatus({
          message: `Video "${file.name}" exceeds the 20MB limit.`,
          isError: true,
        })
        return
      }

      accepted.push({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        name: file.name,
        kind: isVideo ? 'video' : 'image',
        previewUrl: isImage ? URL.createObjectURL(file) : undefined,
      })
    }

    setAttachments((prev) => [...prev, ...accepted])
    setStatus(null)
  }

  function handleRemoveAttachment(id: string) {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl)
      }
      return prev.filter((item) => item.id !== id)
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!feedbackType) {
      setStatus({
        message: 'Please select a feedback type.',
        isError: true,
      })
      return
    }

    if (!content.trim()) {
      setStatus({
        message: 'Please enter your feedback content.',
        isError: true,
      })
      return
    }

    const newEntry: FeedbackEntry = {
      id: `fb-${Date.now()}`,
      type: feedbackType,
      content: content.trim(),
      attachmentCount: attachments.length,
      createdAt: new Date().toLocaleString(),
      status: 'Pending review',
      reward: 0,
    }

    const nextEntries = [newEntry, ...entries]
    setEntries(nextEntries)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextEntries))
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully.
    }

    attachments.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
    })
    setFeedbackType('')
    setContent('')
    setAttachments([])
    setStatus({
      message: 'Feedback submitted successfully! Check My Feedback for updates.',
    })
  }

  return (
    <div className="rfb-wrap">
      <div className="rfb-bar">
        <div className="rfb-pills" role="tablist" aria-label="Feedback views">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'create'}
            className={cn(
              'rfb-pill',
              subTab === 'create' && 'rfb-pill--active',
            )}
            onClick={() => {
              setSubTab('create')
              setStatus(null)
            }}
          >
            Create Feedback
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'mine'}
            className={cn('rfb-pill', subTab === 'mine' && 'rfb-pill--active')}
            onClick={() => {
              setSubTab('mine')
              setStatus(null)
            }}
          >
            My Feedback
          </button>
        </div>

        {subTab === 'mine' ? (
          <div className="rfb-unclaimed">
            <div className="rfb-unclaimed-meta">
              <span className="rfb-unclaimed-label">Unclaimed</span>
              <span className="rfb-unclaimed-val">
                {unclaimedTotal.toFixed(2)}
              </span>
            </div>
            <Button
              className="rfb-receive-btn"
              disabled={unclaimedTotal <= 0}
              onClick={() =>
                setStatus({ message: 'Rewards received (demo mode).' })
              }
            >
              Receive
            </Button>
          </div>
        ) : null}
      </div>

      {status ? (
        <p
          className={cn('rfb-status', status.isError && 'rfb-status--error')}
          role={status.isError ? 'alert' : 'status'}
        >
          {status.message}
        </p>
      ) : null}

      {subTab === 'create' ? (
        <form className="rfb-card" onSubmit={handleSubmit} noValidate>
          <div className="rfb-group" ref={dropdownRef}>
            <span className="rfb-label">
              Feedback Type
              <span className="rfb-required" aria-hidden="true">
                *
              </span>
            </span>
            <div className="rfb-select-wrap">
              <button
                type="button"
                className={cn(
                  'rfb-select-trigger',
                  !feedbackType && 'rfb-select-trigger--placeholder',
                  isDropdownOpen && 'rfb-select-trigger--open',
                )}
                aria-haspopup="listbox"
                aria-expanded={isDropdownOpen}
                onClick={() => setIsDropdownOpen((prev) => !prev)}
              >
                <span>{feedbackType || 'Please select feedback type'}</span>
                <ChevronRightIcon
                  width={18}
                  height={18}
                  className={cn(
                    'rfb-chevron',
                    isDropdownOpen && 'rfb-chevron--open',
                  )}
                />
              </button>

              {isDropdownOpen ? (
                <ul
                  className="rfb-dropdown"
                  role="listbox"
                  aria-label="Feedback types"
                >
                  {FEEDBACK_TYPES.map((type) => (
                    <li
                      key={type}
                      role="option"
                      aria-selected={feedbackType === type}
                    >
                      <button
                        type="button"
                        className={cn(
                          'rfb-option',
                          feedbackType === type && 'rfb-option--selected',
                        )}
                        onClick={() => {
                          setFeedbackType(type)
                          setIsDropdownOpen(false)
                          setStatus(null)
                        }}
                      >
                        {type}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          <div className="rfb-group">
            <label htmlFor="rfb-content" className="rfb-label">
              Feedback Content{' '}
              <span className="rfb-label-hint">(Suggestions for revision)</span>
              <span className="rfb-required" aria-hidden="true">
                *
              </span>
            </label>
            <textarea
              id="rfb-content"
              className="rfb-textarea"
              maxLength={MAX_CONTENT_LENGTH}
              placeholder="Your opinions matter to us. All valuable feedback will be accepted and rewarded with cash based on its importance. We welcome you to share your thoughts!"
              value={content}
              onChange={(event) => {
                setContent(event.target.value)
                setStatus(null)
              }}
              required
            />
            <p className="rfb-counter">
              {content.length}/{MAX_CONTENT_LENGTH}
            </p>
          </div>

          <div className="rfb-group">
            <span className="rfb-label">
              Pictures don&apos;t lie{' '}
              <span className="rfb-label-hint">(Easier to be adopted)</span>
            </span>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,video/mp4"
              multiple
              hidden
              onChange={handleFileChange}
            />

            <div className="rfb-upload-grid">
              {attachments.map((item) => (
                <div key={item.id} className="rfb-upload-tile">
                  {item.kind === 'image' && item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      className="rfb-preview-img"
                    />
                  ) : (
                    <span className="rfb-video-chip">MP4 {item.name}</span>
                  )}
                  <button
                    type="button"
                    className="rfb-remove-media"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => handleRemoveAttachment(item.id)}
                  >
                    <CloseIcon width={12} height={12} />
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="rfb-upload-tile"
                aria-label="Upload image or video"
                onClick={() => fileInputRef.current?.click()}
              >
                <span className="rfb-plus" aria-hidden="true">
                  +
                </span>
              </button>
            </div>

            <p className="rfb-upload-hint">
              Supports image and video uploads. Images: PNG, JPG, JPEG, up to
              10MB each; videos: MP4, up to 20MB each.
            </p>
          </div>

          <div className="rfb-rules">
            <h3 className="rfb-rules-title">Reward Rules</h3>
            <p className="rfb-rules-text">
              We&apos;ve set up huge bonuses specifically to collect feedback so
              that we can optimize the system and features to give you a better
              experience. Valuable suggestions accepted by our team will be
              rewarded based on their importance.
            </p>
          </div>

          <Button type="submit" className="rfb-submit">
            Submit feedback
          </Button>
        </form>
      ) : entries.length === 0 ? (
        <div className="rfb-empty">
          <svg
            width={72}
            height={72}
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ opacity: 0.45 }}
          >
            <path d="M12 28l8-12h24l8 12v20a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V28z" />
            <path d="M12 28h14l3 6h6l3-6h14" />
            <path d="M26 14l14-6-4 14-4-5-6-3z" opacity={0.65} />
          </svg>
          <p className="rfb-empty-text">No feedback yet</p>
        </div>
      ) : (
        <div className="rfb-entry-list">
          {entries.map((entry) => (
            <article key={entry.id} className="rfb-entry">
              <div className="rfb-entry-head">
                <span className="rfb-entry-type">{entry.type}</span>
                <span className="rfb-entry-status">{entry.status}</span>
              </div>
              <p className="rfb-entry-content">{entry.content}</p>
              <div className="rfb-entry-meta">
                <span>{entry.createdAt}</span>
                <span>
                  {entry.attachmentCount}{' '}
                  {entry.attachmentCount === 1 ? 'attachment' : 'attachments'}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
