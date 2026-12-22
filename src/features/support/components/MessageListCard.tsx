import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { toast } from 'react-toastify'
import { Button, CheckIcon, CloseIcon, CopyIcon, MailIcon, MegaphoneIcon } from '@/components/ui'
import { useAuth } from '@/features/auth'
import { cn, copyToClipboard } from '@/utils'
import { messageCenterApi } from '../api/messageCenter.api'
import { MessageCenterTypeEnum } from '../types/support.types'
import type { MessageCenterItem } from '../types/support.types'

export interface MessageListCardProps {
  title: string
  type: MessageCenterTypeEnum
  unreadCount: number
  onMessageMarkedRead: (type: MessageCenterTypeEnum) => void
  onAllMarkedRead: (type: MessageCenterTypeEnum) => void
  onUnreadRefresh: () => void
}

const ACTION_TRAY_WIDTH = 148
const OPEN_THRESHOLD = 54
const FULL_SWIPE_READ_THRESHOLD = 132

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

function MessageTypeIcon({ type }: { type: MessageCenterTypeEnum }) {
  if (type === MessageCenterTypeEnum.MARQUEE) {
    return <MegaphoneIcon width={18} height={18} filled />
  }
  return <MailIcon width={18} height={18} filled />
}

interface SwipeableMessageRowProps {
  item: MessageCenterItem
  type: MessageCenterTypeEnum
  isAuthenticated: boolean
  isOpen: boolean
  onOpenChange: (id: string | null) => void
  onOpenDetail: (item: MessageCenterItem) => void
  onQuickMarkRead: (item: MessageCenterItem) => void
  onCopy: (item: MessageCenterItem) => void
}

function SwipeableMessageRow({
  item,
  type,
  isAuthenticated,
  isOpen,
  onOpenChange,
  onOpenDetail,
  onQuickMarkRead,
  onCopy,
}: SwipeableMessageRowProps) {
  const [dragOffset, setDragOffset] = useState<number | null>(null)
  const justDraggedRef = useRef(false)
  const gestureRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    baseOffset: number
    axis: 'undecided' | 'x' | 'y'
    moved: boolean
  } | null>(null)

  const showUnread = Boolean(isAuthenticated && !item.isRead)
  const translateX = dragOffset !== null ? dragOffset : isOpen ? ACTION_TRAY_WIDTH : 0
  const isDragging = dragOffset !== null
  const isFullSwipeReady = dragOffset !== null && dragOffset >= FULL_SWIPE_READ_THRESHOLD && showUnread

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      baseOffset: isOpen ? ACTION_TRAY_WIDTH : 0,
      axis: 'undecided',
      moved: false,
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const g = gestureRef.current
    if (!g || g.pointerId !== event.pointerId) return

    const dx = event.clientX - g.startX
    const dy = event.clientY - g.startY

    if (g.axis === 'undecided') {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      if (g.axis === 'x') {
        g.moved = true
        event.currentTarget.setPointerCapture(event.pointerId)
      }
    }

    if (g.axis !== 'x') return

    const raw = g.baseOffset + dx
    const clamped = Math.max(0, Math.min(raw, ACTION_TRAY_WIDTH + 32))
    setDragOffset(clamped)
  }

  function finishGesture(event: ReactPointerEvent<HTMLDivElement>) {
    const g = gestureRef.current
    if (!g || g.pointerId !== event.pointerId) return
    gestureRef.current = null

    if (g.axis !== 'x') {
      setDragOffset(null)
      return
    }

    justDraggedRef.current = true
    window.setTimeout(() => {
      justDraggedRef.current = false
    }, 80)

    const dx = event.clientX - g.startX
    const finalOffset = Math.max(0, g.baseOffset + dx)
    setDragOffset(null)

    if (finalOffset >= FULL_SWIPE_READ_THRESHOLD && showUnread) {
      onOpenChange(null)
      onQuickMarkRead(item)
      return
    }

    if (finalOffset >= OPEN_THRESHOLD) {
      onOpenChange(item.id)
    } else {
      onOpenChange(null)
    }
  }

  function handleCardClick() {
    if (dragOffset !== null || justDraggedRef.current) return
    if (isOpen) {
      onOpenChange(null)
      return
    }
    onOpenDetail(item)
  }

  return (
    <div
      className={cn(
        'msg-swipe-container',
        isFullSwipeReady && 'msg-swipe-container--ready',
      )}
    >
      {/* Revealed action buttons on right-swipe */}
      <div className="msg-swipe-actions" aria-hidden={translateX === 0}>
        {showUnread ? (
          <button
            type="button"
            className="msg-swipe-btn msg-swipe-btn--read"
            onClick={(event) => {
              event.stopPropagation()
              onOpenChange(null)
              onQuickMarkRead(item)
            }}
          >
            <CheckIcon width={16} height={16} />
            <span>Read</span>
          </button>
        ) : (
          <button
            type="button"
            className="msg-swipe-btn msg-swipe-btn--view"
            onClick={(event) => {
              event.stopPropagation()
              onOpenChange(null)
              onOpenDetail(item)
            }}
          >
            <MailIcon width={15} height={15} />
            <span>Open</span>
          </button>
        )}

        <button
          type="button"
          className="msg-swipe-btn msg-swipe-btn--copy"
          onClick={(event) => {
            event.stopPropagation()
            onOpenChange(null)
            onCopy(item)
          }}
        >
          <CopyIcon width={15} height={15} />
          <span>Copy</span>
        </button>
      </div>

      {/* Foreground notification card */}
      <div
        role="button"
        tabIndex={0}
        className={cn(
          'msg-card',
          showUnread && 'msg-card--unread',
          isDragging && 'msg-card--dragging',
        )}
        style={{ transform: `translate3d(${translateX}px, 0, 0)` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishGesture}
        onPointerCancel={finishGesture}
        onClick={handleCardClick}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onOpenDetail(item)
          }
        }}
      >
        <div className={cn('msg-card-icon', item.isPinned && 'msg-card-icon--pinned', showUnread && 'msg-card-icon--unread')}>
          <MessageTypeIcon type={type} />
        </div>

        <div className="msg-card-content">
          <div className="msg-card-head">
            <div className="msg-card-title-row">
              {showUnread ? <span className="message-dot" aria-label="Unread" /> : null}
              {item.isPinned ? <span className="message-pin-pill">Pinned</span> : null}
              <h3 className="message-title-text">{item.title}</h3>
            </div>
            <span className="message-time">{formatMessageDate(item.createdAt)}</span>
          </div>

          <p className="message-summary">{item.body}</p>

          <div className="msg-card-foot">
            <span className="msg-card-status">
              {isAuthenticated ? (showUnread ? 'Unread · Swipe right' : 'Read') : 'Tap to view'}
            </span>

            <div className="msg-quick-actions" onClick={(event) => event.stopPropagation()}>
              {showUnread ? (
                <button
                  type="button"
                  className="msg-mini-btn msg-mini-btn--read"
                  title="Mark as read"
                  onClick={() => onQuickMarkRead(item)}
                >
                  <CheckIcon width={12} height={12} />
                  <span>Read</span>
                </button>
              ) : null}
              <button
                type="button"
                className="msg-mini-btn"
                title="Copy message"
                onClick={() => onCopy(item)}
              >
                <CopyIcon width={12} height={12} />
                <span>Copy</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Live announcement feed for News, Notice, and Marquee tabs with swipe-right actions,
 * detail modal, optimistic read tracking, and cursor pagination.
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
  const [openSwipeId, setOpenSwipeId] = useState<string | null>(null)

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

  async function markItemRead(item: MessageCenterItem) {
    if (!isAuthenticated || !accessToken || item.isRead) return

    // Optimistically mark item read and decrement badge immediately.
    setItems((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, isRead: true } : row)),
    )
    setSelected((prev) =>
      prev && prev.id === item.id ? { ...prev, isRead: true } : prev,
    )
    onMessageMarkedRead(type)

    try {
      await messageCenterApi.markAsRead(item.id, accessToken)
    } catch (err) {
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, isRead: false } : row)),
      )
      setSelected((prev) =>
        prev && prev.id === item.id ? { ...prev, isRead: false } : prev,
      )
      onUnreadRefresh()
      toast.error(extractErrorMessage(err, 'Could not mark message as read.'))
    }
  }

  async function handleQuickMarkRead(item: MessageCenterItem) {
    if (!isAuthenticated || !accessToken || item.isRead) return
    await markItemRead(item)
    toast.success('Marked as read')
  }

  async function handleCopyMessage(item: MessageCenterItem) {
    const ok = await copyToClipboard(`${item.title}\n${item.body}`)
    if (ok) toast.success('Announcement copied to clipboard')
    else toast.error('Could not copy announcement.')
  }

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
    setOpenSwipeId(null)
    setSelected(item)
    setIsLoadingDetail(true)

    if (isAuthenticated && accessToken && !item.isRead) {
      void markItemRead(item)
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
      setOpenSwipeId(null)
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
            {items.map((item) => (
              <SwipeableMessageRow
                key={item.id}
                item={item}
                type={type}
                isAuthenticated={isAuthenticated}
                isOpen={openSwipeId === item.id}
                onOpenChange={setOpenSwipeId}
                onOpenDetail={(target) => void handleOpenMessage(target)}
                onQuickMarkRead={(target) => void handleQuickMarkRead(target)}
                onCopy={(target) => void handleCopyMessage(target)}
              />
            ))}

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
              <p className="message-detail-text">{selected.body}</p>
              {isLoadingDetail ? (
                <p className="message-detail-sync">Syncing latest details...</p>
              ) : null}
              {selected.endsAt ? (
                <p className="message-detail-schedule">
                  Valid until {formatMessageDate(selected.endsAt)}
                </p>
              ) : null}
            </div>

            <div className="message-modal-foot message-modal-foot--split">
              <Button
                variant="secondary"
                onClick={() => void handleCopyMessage(selected)}
              >
                <CopyIcon width={14} height={14} />
                Copy
              </Button>
              <Button onClick={() => setSelected(null)}>Close</Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
