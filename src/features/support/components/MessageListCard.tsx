import { useEffect, useRef, useState } from 'react'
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
  onMessageMarkedUnread: (type: MessageCenterTypeEnum) => void
  onAllMarkedRead: (type: MessageCenterTypeEnum) => void
  onUnreadRefresh: () => void
}

const ACTION_TRAY_WIDTH = 152
const OPEN_THRESHOLD = 52
const FULL_SWIPE_THRESHOLD = 128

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

function formatRelativeTime(nowMs: number, iso?: string): string {
  if (!iso) return 'Just now'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  const diffSec = Math.floor((nowMs - date.getTime()) / 1000)
  if (diffSec < 60) return 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 7) return `${diffDay}d ago`
  return date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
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
  nowMs: number
  isAuthenticated: boolean
  isOpen: boolean
  onOpenChange: (id: string | null) => void
  onOpenDetail: (item: MessageCenterItem) => void
  onToggleRead: (item: MessageCenterItem) => void
  onCopy: (item: MessageCenterItem) => void
}

function SwipeableMessageRow({
  item,
  type,
  nowMs,
  isAuthenticated,
  isOpen,
  onOpenChange,
  onOpenDetail,
  onToggleRead,
  onCopy,
}: SwipeableMessageRowProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [dragOffset, setDragOffset] = useState<number | null>(null)
  const justDraggedRef = useRef(false)
  const gestureRef = useRef<{
    startX: number
    startY: number
    baseOffset: number
    axis: 'undecided' | 'x' | 'y'
    currentOffset: number
  } | null>(null)

  // Keep latest callbacks in refs so native non-passive touch listeners never go stale.
  const latestRef = useRef({
    item,
    isAuthenticated,
    isOpen,
    onOpenChange,
    onToggleRead,
  })
  useEffect(() => {
    latestRef.current = { item, isAuthenticated, isOpen, onOpenChange, onToggleRead }
  })

  useEffect(() => {
    const el = cardRef.current
    if (!el) return

    function handleTouchStart(event: TouchEvent) {
      if (event.touches.length !== 1) return
      const touch = event.touches[0]
      gestureRef.current = {
        startX: touch.clientX,
        startY: touch.clientY,
        baseOffset: latestRef.current.isOpen ? ACTION_TRAY_WIDTH : 0,
        axis: 'undecided',
        currentOffset: latestRef.current.isOpen ? ACTION_TRAY_WIDTH : 0,
      }
    }

    function handleTouchMove(event: TouchEvent) {
      const g = gestureRef.current
      if (!g || event.touches.length !== 1) return
      const touch = event.touches[0]
      const dx = touch.clientX - g.startX
      const dy = touch.clientY - g.startY

      if (g.axis === 'undecided') {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
        if (Math.abs(dx) > Math.abs(dy) * 1.1) {
          g.axis = 'x'
        } else {
          g.axis = 'y'
          return
        }
      }

      if (g.axis !== 'x') return

      // Block vertical scroll only while actively swiping horizontally.
      if (event.cancelable) event.preventDefault()

      const next = Math.max(0, Math.min(g.baseOffset + dx, ACTION_TRAY_WIDTH + 32))
      g.currentOffset = next
      setDragOffset(next)
    }

    function finishTouch() {
      const g = gestureRef.current
      if (!g) return
      gestureRef.current = null

      if (g.axis !== 'x') {
        setDragOffset(null)
        return
      }

      justDraggedRef.current = true
      window.setTimeout(() => {
        justDraggedRef.current = false
      }, 120)

      const finalOffset = g.currentOffset
      setDragOffset(null)

      const { item: currItem, isAuthenticated: auth, onOpenChange: setOpen, onToggleRead: toggle } =
        latestRef.current

      if (finalOffset >= FULL_SWIPE_THRESHOLD && auth) {
        setOpen(null)
        toggle(currItem)
        return
      }

      if (finalOffset >= OPEN_THRESHOLD) {
        setOpen(currItem.id)
      } else {
        setOpen(null)
      }
    }

    el.addEventListener('touchstart', handleTouchStart, { passive: true })
    el.addEventListener('touchmove', handleTouchMove, { passive: false })
    el.addEventListener('touchend', finishTouch)
    el.addEventListener('touchcancel', finishTouch)

    return () => {
      el.removeEventListener('touchstart', handleTouchStart)
      el.removeEventListener('touchmove', handleTouchMove)
      el.removeEventListener('touchend', finishTouch)
      el.removeEventListener('touchcancel', finishTouch)
    }
  }, [])

  function handleMouseDown(event: React.MouseEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    const startX = event.clientX
    const startY = event.clientY
    const baseOffset = isOpen ? ACTION_TRAY_WIDTH : 0
    let axis: 'undecided' | 'x' | 'y' = 'undecided'
    let currentOffset = baseOffset

    function onMove(moveEvent: MouseEvent) {
      const dx = moveEvent.clientX - startX
      const dy = moveEvent.clientY - startY

      if (axis === 'undecided') {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
        axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      }

      if (axis !== 'x') return
      currentOffset = Math.max(0, Math.min(baseOffset + dx, ACTION_TRAY_WIDTH + 32))
      setDragOffset(currentOffset)
    }

    function onUp() {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)

      if (axis !== 'x') {
        setDragOffset(null)
        return
      }

      justDraggedRef.current = true
      window.setTimeout(() => {
        justDraggedRef.current = false
      }, 120)

      setDragOffset(null)
      if (currentOffset >= FULL_SWIPE_THRESHOLD && isAuthenticated) {
        onOpenChange(null)
        onToggleRead(item)
      } else if (currentOffset >= OPEN_THRESHOLD) {
        onOpenChange(item.id)
      } else {
        onOpenChange(null)
      }
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const showUnread = Boolean(isAuthenticated && !item.isRead)
  const translateX = dragOffset !== null ? dragOffset : isOpen ? ACTION_TRAY_WIDTH : 0
  const isDragging = dragOffset !== null
  const isFullSwipeReady = Boolean(isAuthenticated && dragOffset !== null && dragOffset >= FULL_SWIPE_THRESHOLD)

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
      {/* Revealed action tray on right-swipe */}
      <div className="msg-swipe-actions" aria-hidden={translateX === 0}>
        {isAuthenticated ? (
          <button
            type="button"
            className={cn(
              'msg-swipe-btn',
              showUnread ? 'msg-swipe-btn--read' : 'msg-swipe-btn--unread',
            )}
            onClick={(event) => {
              event.stopPropagation()
              onOpenChange(null)
              onToggleRead(item)
            }}
          >
            {showUnread ? <CheckIcon width={16} height={16} /> : <MailIcon width={15} height={15} />}
            <span>{showUnread ? 'Read' : 'Unread'}</span>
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
        ref={cardRef}
        role="button"
        tabIndex={0}
        className={cn(
          'msg-card',
          showUnread && 'msg-card--unread',
          isDragging && 'msg-card--dragging',
        )}
        style={{ transform: `translate3d(${translateX}px, 0, 0)` }}
        onMouseDown={handleMouseDown}
        onClick={handleCardClick}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onOpenDetail(item)
          }
        }}
      >
        <div
          className={cn(
            'msg-card-icon',
            item.isPinned && 'msg-card-icon--pinned',
            showUnread && !item.isPinned && 'msg-card-icon--unread',
          )}
        >
          <MessageTypeIcon type={type} />
        </div>

        <div className="msg-card-content">
          <div className="msg-card-head">
            <div className="msg-card-title-row">
              {showUnread ? <span className="message-dot" aria-label="Unread" /> : null}
              {item.isPinned ? <span className="message-pin-pill">Pinned</span> : null}
              <h3 className="message-title-text">{item.title}</h3>
            </div>
            <span className="message-time">{formatRelativeTime(nowMs, item.createdAt)}</span>
          </div>

          <p className="message-summary">{item.body}</p>

          <div className="msg-card-foot">
            <span className={cn('msg-card-status', showUnread && 'msg-card-status--unread')}>
              {isAuthenticated
                ? showUnread
                  ? 'New · Swipe right to read'
                  : 'Read · Swipe right to unread'
                : 'Tap to view details'}
            </span>

            <div className="msg-quick-actions" onClick={(event) => event.stopPropagation()}>
              {isAuthenticated ? (
                <button
                  type="button"
                  className={cn('msg-mini-btn', showUnread && 'msg-mini-btn--read')}
                  title={showUnread ? 'Mark as read' : 'Mark as unread'}
                  onClick={() => onToggleRead(item)}
                >
                  {showUnread ? <CheckIcon width={12} height={12} /> : <MailIcon width={12} height={12} />}
                  <span>{showUnread ? 'Read' : 'Unread'}</span>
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
 * Live announcement feed for News, Notice, and Marquee tabs with native-smooth
 * mobile swipe-right Read/Unread toggle, redesigned detail modal, and cursor pagination.
 */
export function MessageListCard({
  title,
  type,
  unreadCount,
  onMessageMarkedRead,
  onMessageMarkedUnread,
  onAllMarkedRead,
  onUnreadRefresh,
}: MessageListCardProps) {
  const { accessToken, isAuthenticated } = useAuth()
  const [items, setItems] = useState<MessageCenterItem[]>([])
  const [nowMs, setNowMs] = useState(() => Date.now())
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
        setNowMs(Date.now())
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

  async function setMessageReadState(item: MessageCenterItem, targetRead: boolean, showToast = false) {
    if (!isAuthenticated || !accessToken || item.isRead === targetRead) return

    setItems((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, isRead: targetRead } : row)),
    )
    setSelected((prev) =>
      prev && prev.id === item.id ? { ...prev, isRead: targetRead } : prev,
    )

    if (targetRead) {
      onMessageMarkedRead(type)
    } else {
      onMessageMarkedUnread(type)
    }

    try {
      if (targetRead) {
        await messageCenterApi.markAsRead(item.id, accessToken)
        if (showToast) toast.success('Marked as read')
      } else {
        await messageCenterApi.markAsUnread(item.id, accessToken)
        if (showToast) toast.info('Marked as unread')
      }
    } catch (err) {
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, isRead: !targetRead } : row)),
      )
      setSelected((prev) =>
        prev && prev.id === item.id ? { ...prev, isRead: !targetRead } : prev,
      )
      onUnreadRefresh()
      toast.error(
        extractErrorMessage(
          err,
          targetRead ? 'Could not mark message as read.' : 'Could not mark message as unread.',
        ),
      )
    }
  }

  function handleToggleRead(item: MessageCenterItem) {
    void setMessageReadState(item, !item.isRead, true)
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
      void setMessageReadState(item, true, false)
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
      // Keep already-loaded message details visible on refresh error.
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
          <div className="message-head-left">
            <span className="support-section-tab">{title}</span>
            {isAuthenticated && unreadCount > 0 ? (
              <span className="message-unread-meta">{unreadCount} unread</span>
            ) : null}
          </div>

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
            <div className="message-empty-icon" aria-hidden="true">
              <MessageTypeIcon type={type} />
            </div>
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
                nowMs={nowMs}
                isAuthenticated={isAuthenticated}
                isOpen={openSwipeId === item.id}
                onOpenChange={setOpenSwipeId}
                onOpenDetail={(target) => void handleOpenMessage(target)}
                onToggleRead={handleToggleRead}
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
            <div className="message-modal-accent" aria-hidden="true" />

            <div className="message-modal-head">
              <div className="message-modal-hero-row">
                <span className="message-modal-icon" aria-hidden="true">
                  <MessageTypeIcon type={selected.type} />
                </span>

                <div className="message-modal-meta">
                  <div className="message-modal-badges">
                    <span className="message-type-pill">{title}</span>
                    {selected.isPinned ? (
                      <span className="message-pin-pill">Pinned</span>
                    ) : null}
                    {isAuthenticated ? (
                      <span
                        className={cn(
                          'message-read-pill',
                          !selected.isRead && 'message-read-pill--unread',
                        )}
                      >
                        {selected.isRead ? 'Read' : 'Unread'}
                      </span>
                    ) : null}
                  </div>
                  <h3 id="message-detail-title" className="message-modal-title">
                    {selected.title}
                  </h3>
                  <span className="message-time">
                    Published {formatMessageDate(selected.createdAt)}
                  </span>
                </div>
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
              <div className="message-detail-surface">
                <p className="message-detail-text">{selected.body}</p>
              </div>

              {selected.endsAt ? (
                <div className="message-detail-schedule">
                  <span>Active until</span>
                  <strong>{formatMessageDate(selected.endsAt)}</strong>
                </div>
              ) : null}

              {isLoadingDetail ? (
                <p className="message-detail-sync">Refreshing latest details...</p>
              ) : null}
            </div>

            <div className="message-modal-foot message-modal-foot--split">
              <div className="message-modal-foot-left">
                {isAuthenticated ? (
                  <Button
                    variant="secondary"
                    onClick={() => handleToggleRead(selected)}
                  >
                    {selected.isRead ? (
                      <>
                        <MailIcon width={14} height={14} />
                        Unread
                      </>
                    ) : (
                      <>
                        <CheckIcon width={14} height={14} />
                        Read
                      </>
                    )}
                  </Button>
                ) : null}
                <Button
                  variant="secondary"
                  onClick={() => void handleCopyMessage(selected)}
                >
                  <CopyIcon width={14} height={14} />
                  Copy
                </Button>
              </div>

              <Button onClick={() => setSelected(null)}>Done</Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
