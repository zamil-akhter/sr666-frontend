import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { toast } from 'react-toastify'
import { Button, ChevronRightIcon, CloseIcon } from '@/components/ui'
import { useAuth } from '@/features/auth'
import { cn } from '@/utils'
import { feedbackApi, resolveFeedbackAssetUrl } from '../api/feedback.api'
import {
  FEEDBACK_TYPE_LABELS,
  FEEDBACK_TYPE_OPTIONS,
} from '../constants/support.data'
import {
  FeedbackAttachmentKindEnum,
  FeedbackStatusEnum,
} from '../types/support.types'
import type {
  FeedbackAttachment,
  FeedbackEntry,
  FeedbackTypeEnum,
} from '../types/support.types'
import './RewardFeedback.css'

type FeedbackSubTab = 'create' | 'mine'

const MAX_CONTENT_LENGTH = 1000
const MAX_ATTACHMENTS = 5
const MAX_IMAGE_BYTES = 10 * 1024 * 1024
const MAX_VIDEO_BYTES = 20 * 1024 * 1024

function formatFeedbackDate(value?: string): string {
  if (!value) return 'Just now'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString()
}

function getStatusLabel(status: FeedbackStatusEnum): string {
  if (status === FeedbackStatusEnum.ADOPTED) return 'Adopted'
  if (status === FeedbackStatusEnum.REJECTED) return 'Rejected'
  return 'Pending review'
}

/**
 * Reward Feedback module inside Message Center featuring Create Feedback and My Feedback sub-tabs.
 */
export function RewardFeedbackTab() {
  const { accessToken, isAuthenticated } = useAuth()
  const [subTab, setSubTab] = useState<FeedbackSubTab>('create')
  const [feedbackType, setFeedbackType] = useState<FeedbackTypeEnum | ''>('')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [content, setContent] = useState('')
  const [attachments, setAttachments] = useState<FeedbackAttachment[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingList, setIsLoadingList] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [statusFilter, setStatusFilter] = useState<FeedbackStatusEnum | 'ALL'>(
    'ALL',
  )
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [entries, setEntries] = useState<FeedbackEntry[]>([])
  const [selectedDetail, setSelectedDetail] = useState<FeedbackEntry | null>(
    null,
  )
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [claimingId, setClaimingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<FeedbackEntry | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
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

  useEffect(() => {
    if (subTab !== 'mine' || !isAuthenticated || !accessToken) return

    let cancelled = false
    feedbackApi
      .getMyFeedbacks(accessToken, {
        limit: 10,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      })
      .then((res) => {
        if (cancelled) return
        setEntries(res.data?.items ?? [])
        setNextCursor(res.data?.pagination.nextCursor ?? null)
        setHasNextPage(Boolean(res.data?.pagination.hasNextPage))
        setIsLoadingList(false)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const message =
          error && typeof error === 'object' && 'message' in error
            ? String(error.message)
            : 'Failed to load feedbacks.'
        setStatus({ message, isError: true })
        setIsLoadingList(false)
      })

    return () => {
      cancelled = true
    }
  }, [subTab, isAuthenticated, accessToken, statusFilter])

  async function handleLoadMore() {
    if (!accessToken || !nextCursor || isLoadingMore) return
    setIsLoadingMore(true)
    try {
      const res = await feedbackApi.getMyFeedbacks(accessToken, {
        cursor: nextCursor,
        limit: 10,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      })
      setEntries((prev) => [...prev, ...(res.data?.items ?? [])])
      setNextCursor(res.data?.pagination.nextCursor ?? null)
      setHasNextPage(Boolean(res.data?.pagination.hasNextPage))
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'message' in error
          ? String(error.message)
          : 'Failed to load more feedbacks.'
      toast.error(message)
    } finally {
      setIsLoadingMore(false)
    }
  }

  const unclaimedTotal = entries.reduce((sum, entry) => {
    if (
      entry.status === FeedbackStatusEnum.ADOPTED &&
      !entry.isRewardClaimed
    ) {
      return sum + Number(entry.rewardAmount || 0)
    }
    return sum
  }, 0)

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return

    if (!isAuthenticated || !accessToken) {
      toast.info('Please log in to upload feedback attachments.')
      return
    }

    const remainingSlots = MAX_ATTACHMENTS - attachments.length
    if (remainingSlots <= 0) {
      toast.error(`You can attach up to ${MAX_ATTACHMENTS} files.`)
      return
    }

    const selectedFiles = files.slice(0, remainingSlots)
    if (files.length > remainingSlots) {
      toast.info(`Only the first ${remainingSlots} file(s) will be uploaded.`)
    }

    for (const file of selectedFiles) {
      const isImage = file.type === 'image/png' || file.type === 'image/jpeg'
      const isVideo = file.type === 'video/mp4'

      if (!isImage && !isVideo) {
        toast.error(`"${file.name}" is unsupported. Use PNG, JPG, JPEG, or MP4.`)
        return
      }

      if (isImage && file.size > MAX_IMAGE_BYTES) {
        toast.error(`Image "${file.name}" exceeds the 10MB limit.`)
        return
      }

      if (isVideo && file.size > MAX_VIDEO_BYTES) {
        toast.error(`Video "${file.name}" exceeds the 20MB limit.`)
        return
      }
    }

    setIsUploading(true)
    setStatus(null)
    try {
      const uploadedItems: FeedbackAttachment[] = []
      for (const file of selectedFiles) {
        const res = await feedbackApi.uploadAttachment(accessToken, file)
        const meta = res.data
        if (!meta) continue
        uploadedItems.push({
          ...meta,
          id: `${meta.url}-${Date.now()}-${Math.random()}`,
          previewUrl:
            meta.kind === FeedbackAttachmentKindEnum.IMAGE
              ? resolveFeedbackAssetUrl(meta.url)
              : undefined,
        })
      }
      setAttachments((prev) => [...prev, ...uploadedItems])
      if (uploadedItems.length > 0) {
        toast.success(
          `${uploadedItems.length} attachment${uploadedItems.length === 1 ? '' : 's'} uploaded`,
        )
      }
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'message' in error
          ? String(error.message)
          : 'Failed to upload attachment.'
      toast.error(message)
      setStatus({ message, isError: true })
    } finally {
      setIsUploading(false)
    }
  }

  function handleRemoveAttachment(id: string) {
    setAttachments((prev) => prev.filter((item) => item.id !== id))
  }

  async function handleClaimReward(entryId: string) {
    if (!accessToken || claimingId) return
    setClaimingId(entryId)
    try {
      const res = await feedbackApi.claimReward(accessToken, entryId)
      const data = res.data
      if (data?.feedback) {
        setEntries((prev) =>
          prev.map((item) => (item.id === entryId ? data.feedback : item)),
        )
        setSelectedDetail((prev) =>
          prev && prev.id === entryId ? data.feedback : prev,
        )
        toast.success(
          `Reward ${Number(data.creditedAmount).toFixed(2)} claimed! Balance: ${Number(data.availableBalance).toFixed(2)}`,
        )
      }
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'message' in error
          ? String(error.message)
          : 'Failed to claim reward.'
      toast.error(message)
    } finally {
      setClaimingId(null)
    }
  }

  async function handleReceiveAll() {
    if (!accessToken || claimingId) return
    const firstClaimable = entries.find(
      (entry) =>
        entry.status === FeedbackStatusEnum.ADOPTED &&
        !entry.isRewardClaimed &&
        Number(entry.rewardAmount || 0) > 0,
    )
    if (!firstClaimable) return
    await handleClaimReward(firstClaimable.id)
  }

  async function handleConfirmDelete() {
    if (!accessToken || !deleteTarget || isDeleting) return
    setIsDeleting(true)
    try {
      const res = await feedbackApi.deleteFeedback(accessToken, deleteTarget.id)
      setEntries((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      setSelectedDetail((prev) =>
        prev && prev.id === deleteTarget.id ? null : prev,
      )
      setDeleteTarget(null)
      toast.success(res.message || 'Feedback deleted successfully')
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'message' in error
          ? String(error.message)
          : 'Failed to delete feedback.'
      toast.error(message)
    } finally {
      setIsDeleting(false)
    }
  }

  async function handleOpenDetail(entryId: string) {
    if (!accessToken) return
    setIsLoadingDetail(true)
    try {
      const res = await feedbackApi.getFeedbackById(accessToken, entryId)
      if (res.data) {
        setSelectedDetail(res.data)
      }
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'message' in error
          ? String(error.message)
          : 'Failed to load feedback details.'
      toast.error(message)
    } finally {
      setIsLoadingDetail(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!isAuthenticated || !accessToken) {
      toast.info('Please log in to submit feedback.')
      setStatus({
        message: 'Please log in to submit feedback.',
        isError: true,
      })
      return
    }

    if (!feedbackType) {
      setStatus({ message: 'Please select a feedback type.', isError: true })
      return
    }

    if (!content.trim()) {
      setStatus({ message: 'Please enter your feedback content.', isError: true })
      return
    }

    setIsSubmitting(true)
    setStatus(null)
    try {
      const res = await feedbackApi.createFeedback(accessToken, {
        type: feedbackType,
        content: content.trim(),
        attachments: attachments.map(({ url, kind, name, sizeBytes }) => ({
          url,
          kind,
          name,
          sizeBytes,
        })),
      })

      if (res.data) {
        setEntries((prev) => [res.data!, ...prev])
      }
      setFeedbackType('')
      setContent('')
      setAttachments([])
      toast.success(res.message || 'Feedback submitted successfully!')
      setStatus({
        message: 'Feedback submitted! Check My Feedback for updates.',
      })
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'message' in error
          ? String(error.message)
          : 'Failed to submit feedback.'
      toast.error(message)
      setStatus({ message, isError: true })
    } finally {
      setIsSubmitting(false)
    }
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
              if (isAuthenticated && accessToken) {
                setIsLoadingList(true)
              }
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
              disabled={unclaimedTotal <= 0 || Boolean(claimingId)}
              onClick={() => void handleReceiveAll()}
            >
              {claimingId ? 'Claiming...' : 'Receive'}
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
                <span>
                  {feedbackType
                    ? FEEDBACK_TYPE_LABELS[feedbackType]
                    : 'Please select feedback type'}
                </span>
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
                  {FEEDBACK_TYPE_OPTIONS.map((option) => (
                    <li
                      key={option.value}
                      role="option"
                      aria-selected={feedbackType === option.value}
                    >
                      <button
                        type="button"
                        className={cn(
                          'rfb-option',
                          feedbackType === option.value &&
                            'rfb-option--selected',
                        )}
                        onClick={() => {
                          setFeedbackType(option.value)
                          setIsDropdownOpen(false)
                          setStatus(null)
                        }}
                      >
                        {option.label}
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
              <span className="rfb-label-hint">
                (Easier to be adopted · {attachments.length}/{MAX_ATTACHMENTS})
              </span>
            </span>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,video/mp4"
              multiple
              hidden
              onChange={(event) => void handleFileChange(event)}
            />

            <div className="rfb-upload-grid">
              {attachments.map((item) => (
                <div key={item.id} className="rfb-upload-tile">
                  {item.kind === FeedbackAttachmentKindEnum.IMAGE &&
                  item.previewUrl ? (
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

              {attachments.length < MAX_ATTACHMENTS ? (
                <button
                  type="button"
                  className="rfb-upload-tile"
                  aria-label="Upload image or video"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <span className="rfb-plus" aria-hidden="true">
                    {isUploading ? '…' : '+'}
                  </span>
                </button>
              ) : null}
            </div>

            <p className="rfb-upload-hint">
              {isUploading
                ? 'Uploading attachment...'
                : 'Supports image and video uploads. Images: PNG, JPG, JPEG, up to 10MB each; videos: MP4, up to 20MB each (max 5 files).'}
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

          <Button
            type="submit"
            className="rfb-submit"
            disabled={isUploading || isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit feedback'}
          </Button>
        </form>
      ) : !isAuthenticated ? (
        <div className="rfb-empty">
          <p className="rfb-empty-text">Log in to view your feedback history</p>
        </div>
      ) : (
        <div className="rfb-entry-list">
          <div className="rfb-filter-row" role="tablist" aria-label="Filter by status">
            {(
              [
                { value: 'ALL', label: 'All' },
                { value: FeedbackStatusEnum.PENDING, label: 'Pending' },
                { value: FeedbackStatusEnum.ADOPTED, label: 'Adopted' },
                { value: FeedbackStatusEnum.REJECTED, label: 'Rejected' },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={statusFilter === item.value}
                className={cn(
                  'rfb-filter-chip',
                  statusFilter === item.value && 'rfb-filter-chip--active',
                )}
                onClick={() => {
                  if (statusFilter === item.value) return
                  setStatusFilter(item.value)
                  setIsLoadingList(true)
                  setStatus(null)
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          {isLoadingList ? (
            <div className="rfb-empty">
              <p className="rfb-empty-text">Loading feedback...</p>
            </div>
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
            <>
              {entries.map((entry) => (
                <article key={entry.id} className="rfb-entry">
                  <div className="rfb-entry-head">
                    <span className="rfb-entry-type">
                      {FEEDBACK_TYPE_LABELS[entry.type]}
                    </span>
                    <span
                      className={cn(
                        'rfb-entry-status',
                        entry.status === FeedbackStatusEnum.ADOPTED &&
                          'rfb-entry-status--adopted',
                        entry.status === FeedbackStatusEnum.REJECTED &&
                          'rfb-entry-status--rejected',
                      )}
                    >
                      {getStatusLabel(entry.status)}
                    </span>
                  </div>
                  <p className="rfb-entry-content">{entry.content}</p>
                  <div className="rfb-entry-meta">
                    <span>{formatFeedbackDate(entry.createdAt)}</span>
                    <div className="rfb-entry-actions">
                      {entry.status === FeedbackStatusEnum.ADOPTED &&
                      !entry.isRewardClaimed &&
                      Number(entry.rewardAmount || 0) > 0 ? (
                        <button
                          type="button"
                          className="rfb-claim-btn"
                          disabled={claimingId === entry.id}
                          onClick={() => void handleClaimReward(entry.id)}
                        >
                          {claimingId === entry.id
                            ? 'Claiming...'
                            : `Claim ${Number(entry.rewardAmount).toFixed(0)}`}
                        </button>
                      ) : null}
                      {entry.status === FeedbackStatusEnum.PENDING ? (
                        <button
                          type="button"
                          className="rfb-delete-btn"
                          onClick={() => setDeleteTarget(entry)}
                        >
                          Delete
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="rfb-text-action"
                        disabled={isLoadingDetail}
                        onClick={() => void handleOpenDetail(entry.id)}
                      >
                        {entry.attachments.length}{' '}
                        {entry.attachments.length === 1
                          ? 'attachment'
                          : 'attachments'}{' '}
                        · View
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              {hasNextPage ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="rfb-load-more"
                  disabled={isLoadingMore}
                  onClick={() => void handleLoadMore()}
                >
                  {isLoadingMore ? 'Loading...' : 'Load more'}
                </Button>
              ) : null}
            </>
          )}
        </div>
      )}

      {selectedDetail ? (
        <div
          className="rfb-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Feedback details"
          onClick={() => setSelectedDetail(null)}
        >
          <div
            className="rfb-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="rfb-modal-head">
              <div>
                <h3 className="rfb-modal-title">
                  {FEEDBACK_TYPE_LABELS[selectedDetail.type]}
                </h3>
                <span className="rfb-modal-date">
                  {formatFeedbackDate(selectedDetail.createdAt)}
                </span>
              </div>
              <button
                type="button"
                className="rfb-modal-close"
                aria-label="Close feedback details"
                onClick={() => setSelectedDetail(null)}
              >
                <CloseIcon width={16} height={16} />
              </button>
            </div>

            <div className="rfb-modal-body">
              <div className="rfb-entry-head">
                <span
                  className={cn(
                    'rfb-entry-status',
                    selectedDetail.status === FeedbackStatusEnum.ADOPTED &&
                      'rfb-entry-status--adopted',
                    selectedDetail.status === FeedbackStatusEnum.REJECTED &&
                      'rfb-entry-status--rejected',
                  )}
                >
                  {getStatusLabel(selectedDetail.status)}
                </span>
                {Number(selectedDetail.rewardAmount || 0) > 0 ? (
                  <span className="rfb-reward-pill">
                    Reward: {Number(selectedDetail.rewardAmount).toFixed(2)}
                    {selectedDetail.isRewardClaimed ? ' (Claimed)' : ''}
                  </span>
                ) : null}
              </div>

              <p className="rfb-entry-content">{selectedDetail.content}</p>

              {selectedDetail.attachments.length > 0 ? (
                <div className="rfb-detail-media">
                  {selectedDetail.attachments.map((att) => {
                    const assetUrl = resolveFeedbackAssetUrl(att.url)
                    return att.kind === FeedbackAttachmentKindEnum.IMAGE ? (
                      <a
                        key={att.url}
                        href={assetUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rfb-detail-thumb"
                      >
                        <img src={assetUrl} alt={att.name} />
                      </a>
                    ) : (
                      <a
                        key={att.url}
                        href={assetUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rfb-video-link"
                      >
                        MP4 · {att.name}
                      </a>
                    )
                  })}
                </div>
              ) : null}

              {selectedDetail.adminNote ? (
                <div className="rfb-admin-note">
                  <strong>Team note:</strong> {selectedDetail.adminNote}
                </div>
              ) : null}

              {selectedDetail.status === FeedbackStatusEnum.ADOPTED &&
              !selectedDetail.isRewardClaimed &&
              Number(selectedDetail.rewardAmount || 0) > 0 ? (
                <Button
                  type="button"
                  className="rfb-submit"
                  disabled={claimingId === selectedDetail.id}
                  onClick={() => void handleClaimReward(selectedDetail.id)}
                >
                  {claimingId === selectedDetail.id
                    ? 'Claiming...'
                    : `Claim Reward (${Number(selectedDetail.rewardAmount).toFixed(2)})`}
                </Button>
              ) : null}

              {selectedDetail.status === FeedbackStatusEnum.PENDING ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="rfb-delete-outline"
                  onClick={() => setDeleteTarget(selectedDetail)}
                >
                  Delete Feedback
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div
          className="rfb-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Delete feedback confirmation"
          onClick={() => !isDeleting && setDeleteTarget(null)}
        >
          <div
            className="rfb-modal rfb-confirm-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="rfb-modal-head">
              <h3 className="rfb-modal-title">Delete feedback?</h3>
            </div>
            <div className="rfb-modal-body">
              <p className="rfb-rules-text">
                This pending feedback will be permanently removed.
              </p>
              <div className="rfb-confirm-actions">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isDeleting}
                  onClick={() => setDeleteTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="rfb-confirm-delete"
                  disabled={isDeleting}
                  onClick={() => void handleConfirmDelete()}
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
