import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Button, CheckIcon, CloseIcon } from '@/components/ui'
import { useAuth } from '@/features/auth'
import { cn } from '@/utils'
import { messageCenterApi } from '../api/messageCenter.api'
import type {
  MessageCenterItem,
  MessageCenterTypeEnum,
} from '../types/support.types'

export interface MessageListCardProps {
  title: string
  type: MessageCenterTypeEnum
  unreadCount: number
  onMessageMarkedRead: (type: MessageCenterTypeEnum) => void
  onAllMarkedRead: (type: MessageCenterTypeEnum) => void
  onUnreadRefresh: () => void
}

function formatMessageDate(iso?: string): string {
  if (!iso) return 'Just now'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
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

/**
 * Live announcement feed for News, Notice, and Marquee tabs wired to /messages APIs.
 * Clicking any unread message opens its detail modal, marks it read, and decrements unread counts.
 */
export function MessageListCard({
  title,
  type,
  unreadCount,
  onMessageMarkedRead,
  onAllMarkedRead,
  onUnreadRefresh,
}: MessageListCardProps) {
  const { accessToken, isAuthenticated } = useAuth()
  const [items, setItems] = useState<MessageCenterItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [isMarkingAll, setIsMarkingAll] = useState(false)

  const [selected, setSelected] = useState<MessageCenterItem | null>(null)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)

  useEffect(() => {
    let cancelled = false
    messageCenterApi
      .listMessages({ type, limit: 20 }, accessToken ?? undefined)
      .then((res) => {
        if (cancelled) return
        setItems(res.data?.items ?? [])
        setNextCursor(res.data?.pagination.nextCursor ?? null)
        setHasNextPage(Boolean(res.data?.pagination.hasNextPage))
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        toast.error(extractErrorMessage(err, `Failed to load ${title.toLowerCase()}.`))
        setItems([])
        setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [type, accessToken, title])

  useEffect(() => {
    if (!selected) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selected])

  async function handleLoadMore() {
    if (!nextCursor || isLoadingMore) return
    setIsLoadingMore(true)
    try {
      const res = await messageCenterApi.listMessages(
        { type, cursor: nextCursor, limit: 20 },
        accessToken ?? undefined,
      )
      setItems((prev) => [...prev, ...(res.data?.items ?? [])])
      setNextCursor(res.data?.pagination.nextCursor ?? null)
      setHasNextPage(Boolean(res.data?.pagination.hasNextPage))
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load more messages.'))
    } finally {
      setIsLoadingMore(false)
    }
  }

  async function handleOpenMessage(item: MessageCenterItem) {
    setSelected(item)
    setIsLoadingDetail(true)

    const shouldMarkRead = Boolean(isAuthenticated && accessToken && !item.isRead)
    if (shouldMarkRead && accessToken) {
      // Optimistically mark item read and decrement badge immediately.
      setItems((prev) =>
        prev.map((row) =>
          row.id === item.id ? { ...row, isRead: true } : row,
        ),
      )
      setSelected((prev) =>
        prev && prev.id === item.id ? { ...prev, isRead: true } : prev,
      )
      onMessageMarkedRead(type)

      try {
        await messageCenterApi.markAsRead(item.id, accessToken)
      } catch (err) {
        // Revert optimistic update if the server rejected it.
        setItems((prev) =>
          prev.map((row) =>
            row.id === item.id ? { ...row, isRead: false } : row,
          ),
        )
        setSelected((prev) =>
          prev && prev.id === item.id ? { ...prev, isRead: false } : prev,
        )
        onUnreadRefresh()
        toast.error(extractErrorMessage(err, 'Could not mark message as read.'))
      }
    }

    try {
      const res = await messageCenterApi.getMessageById(
        item.id,
        accessToken ?? undefined,
      )
      if (res.data) {
        setSelected((prev) => (prev && prev.id === item.id ? res.data : prev))
      }
    } catch {
      // Keep the already-loaded list copy visible if detail refresh fails.
    } finally {
      setIsLoadingDetail(false)
    }
  }

  async function handleMarkAllRead() {
    if (!isAuthenticated || !accessToken || isMarkingAll) return
    setIsMarkingAll(true)
    try {
      await messageCenterApi.markAllAsRead(accessToken, type)
      setItems((prev) => prev.map((row) => ({ ...row, isRead: true })))
      onAllMarkedRead(type)
      toast.success(`All ${title.toLowerCase()} marked as read.`)
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not mark all messages read.'))
    } finally {
      setIsMarkingAll(false)
    }
  }

  const hasUnreadVisible =
    isAuthenticated && (unreadCount > 0 || items.some((row) => !row.isRead))

  return (
    <>
      <section className="support-card" aria-label={title}>
        <div className="support-card-head message-card-head">
          <span className="support-section-tab">
            {title}
            {isAuthenticated && unreadCount > 0 ? (
              <span className="support-tab-badge message-head-badge">
                {unreadCount}
              </span>
            ) : null}
          </span>

          {hasUnreadVisible ? (
            <button
              type="button"
              className="message-mark-all-btn"
              disabled={isMarkingAll}
              onClick={() => void handleMarkAllRead()}
            >
              <CheckIcon width={13} height={13} />
              <span>{isMarkingAll ? 'Updating...' : 'Mark all read'}</span>
            </button>
          ) : null}
        </div>

        {isLoading ? (
          <div className="message-list" aria-label="Loading messages">
            {[1, 2, 3].map((n) => (
              <div key={n} className="message-skeleton" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="message-empty">
            <p className="message-empty-title">No {title.toLowerCase()} yet</p>
            <p className="message-empty-desc">
              New announcements published by the team will appear here.
            </p>
          </div>
        ) : (
          <div className="message-list">
            {items.map((item) => {
              const showUnreadDot = Boolean(isAuthenticated && !item.isRead)
              return (
                <button
                  key={item.id}
                  type="button"
                  className={cn(
                    'message-row message-row--interactive',
                    showUnreadDot && 'message-row--unread',
                  )}
                  onClick={() => void handleOpenMessage(item)}
                >
                  <div className="message-row-head">
                    <h3 className="message-title">
                      {showUnreadDot ? (
                        <span className="message-dot" aria-label="Unread" />
                      ) : null}
                      {item.isPinned ? (
                        <span className="message-pin-pill">Pinned</span>
                      ) : null}
                      <span className="message-title-text">{item.title}</span>
                    </h3>
                    <span className="message-time">
                      {formatMessageDate(item.createdAt)}
                    </span>
                  </div>
                  <p className="message-summary">{item.body}</p>
                </button>
              )
            })}

            {hasNextPage ? (
              <Button
                type="button"
                variant="secondary"
                className="message-load-more"
                disabled={isLoadingMore}
                onClick={() => void handleLoadMore()}
              >
                {isLoadingMore ? 'Loading...' : 'Load more'}
              </Button>
            ) : null}
          </div>
        )}
      </section>

      {selected ? (
        <div
          className="message-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="message-detail-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="message-modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="message-modal-head">
              <div className="message-modal-meta">
                <div className="message-modal-badges">
                  <span className="message-type-pill">{title}</span>
                  {selected.isPinned ? (
                    <span className="message-pin-pill">Pinned</span>
                  ) : null}
                </div>
                <h3 id="message-detail-title" className="message-modal-title">
                  {selected.title}
                </h3>
                <span className="message-time">
                  {formatMessageDate(selected.createdAt)}
                </span>
              </div>

              <button
                type="button"
                className="message-modal-close"
                aria-label="Close message details"
                onClick={() => setSelected(null)}
              >
                <CloseIcon width={16} height={16} />
              </button>
            </div>

            <div className="message-modal-body">
              <p className="message-detail-text">
                {selected.body}
              </p>
              {isLoadingDetail ? (
                <p className="message-detail-sync">Syncing latest details...</p>
              ) : null}
              {selected.endsAt ? (
                <p className="message-detail-schedule">
                  Valid until {formatMessageDate(selected.endsAt)}
                </p>
              ) : null}
            </div>

            <div className="message-modal-foot">
              <Button onClick={() => setSelected(null)}>Close</Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
