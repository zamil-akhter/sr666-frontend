import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import {
  ArchiveIcon,
  Button,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  InboxIcon,
  MailIcon,
  MailOpenIcon,
  MegaphoneIcon,
  MoreVerticalIcon,
  PinIcon,
  TrashIcon,
  UnarchiveIcon,
} from '@/components/ui'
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

type FeedViewMode = 'inbox' | 'archived'

const RIGHT_TRAY_WIDTH = 152
const LEFT_TRAY_WIDTH = 136
const LEFT_TRAY_COMPACT_WIDTH = 72
const OPEN_THRESHOLD = 46
const MAX_OVERDRAG = 18
const LONG_PRESS_MS = 550
const MOVE_CANCEL_PX = 8

function applyBidirectionalRubberBand(
  value: number,
  allowLeft: boolean,
  leftMaxWidth: number,
): number {
  if (value > 0) {
    if (value <= RIGHT_TRAY_WIDTH) return value
    return RIGHT_TRAY_WIDTH + Math.min(MAX_OVERDRAG, (value - RIGHT_TRAY_WIDTH) * 0.25)
  }
  if (!allowLeft) return 0
  const abs = Math.abs(value)
  if (abs <= leftMaxWidth) return value
  return -(leftMaxWidth + Math.min(MAX_OVERDRAG, (abs - leftMaxWidth) * 0.25))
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

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/**
 * Gently scrolls the window so `element` sits comfortably in view,
 * using a controlled cubic easing curve rather than a fast native jump.
 */
function smoothScrollToElement(element: HTMLElement): () => void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const rect = element.getBoundingClientRect()
  const headerOffset = 96
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  )
  const targetY = Math.min(maxScroll, Math.max(0, window.scrollY + rect.top - headerOffset))
  const startY = window.scrollY
  const delta = targetY - startY

  if (prefersReduced || Math.abs(delta) < 6) {
    window.scrollTo(0, targetY)
    return () => undefined
  }

  // Visible, unhurried scroll duration scaled by distance (700ms–1900ms).
  const duration = Math.min(1900, Math.max(700, Math.abs(delta) * 0.95))
  const startTime = performance.now()
  let rafId = 0
  let cancelled = false

  function cancel() {
    cancelled = true
    if (rafId) window.cancelAnimationFrame(rafId)
    cleanupListeners()
  }

  function cleanupListeners() {
    window.removeEventListener('wheel', cancel)
    window.removeEventListener('touchstart', cancel)
    window.removeEventListener('keydown', cancel)
  }

  window.addEventListener('wheel', cancel, { passive: true, once: true })
  window.addEventListener('touchstart', cancel, { passive: true, once: true })
  window.addEventListener('keydown', cancel, { passive: true, once: true })

  function step(now: number) {
    if (cancelled) return
    const elapsed = now - startTime
    const progress = Math.min(1, elapsed / duration)
    const eased = easeInOutCubic(progress)
    window.scrollTo(0, startY + delta * eased)
    if (progress < 1) {
      rafId = window.requestAnimationFrame(step)
    } else {
      cleanupListeners()
    }
  }

  rafId = window.requestAnimationFrame(step)
  return cancel
}

function MessageTypeIcon({
  type,
  isRead = false,
}: {
  type: MessageCenterTypeEnum
  isRead?: boolean
}) {
  if (type === MessageCenterTypeEnum.MARQUEE) {
    return <MegaphoneIcon width={18} height={18} filled={!isRead} />
  }
  return isRead ? (
    <MailOpenIcon width={18} height={18} />
  ) : (
    <MailIcon width={18} height={18} filled />
  )
}

interface SwipeableMessageRowProps {
  item: MessageCenterItem
  type: MessageCenterTypeEnum
  nowMs: number
  isAuthenticated: boolean
  isArchivedView: boolean
  isHighlighted: boolean
  openSide: 'left' | 'right' | null
  onOpenChange: (id: string | null, side: 'left' | 'right' | null) => void
  onOpenDetail: (item: MessageCenterItem) => void
  onToggleRead: (item: MessageCenterItem) => void
  onCopy: (item: MessageCenterItem) => void
  onToggleArchive: (item: MessageCenterItem) => void
  onRequestDelete: (item: MessageCenterItem) => void
}

function SwipeableMessageRow({
  item,
  type,
  nowMs,
  isAuthenticated,
  isArchivedView,
  isHighlighted,
  openSide,
  onOpenChange,
  onOpenDetail,
  onToggleRead,
  onCopy,
  onToggleArchive,
  onRequestDelete,
}: SwipeableMessageRowProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [dragOffset, setDragOffset] = useState<number | null>(null)
  const [isPressing, setIsPressing] = useState(false)
  const justDraggedRef = useRef(false)
  const longPressFiredRef = useRef(false)
  const longPressTimerRef = useRef<number | null>(null)
  const gestureRef = useRef<{
    startX: number
    startY: number
    baseOffset: number
    axis: 'undecided' | 'x' | 'y'
    currentOffset: number
  } | null>(null)

  const clearLongPress = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
    setIsPressing(false)
  }, [])

  const canDelete = !item.isPinned
  const leftTrayWidth = canDelete ? LEFT_TRAY_WIDTH : LEFT_TRAY_COMPACT_WIDTH

  // Keep latest props in refs so native non-passive touch listeners never go stale.
  const latestRef = useRef({
    item,
    openSide,
    isAuthenticated,
    leftTrayWidth,
    onOpenChange,
    onRequestDelete,
    clearLongPress,
  })
  useEffect(() => {
    latestRef.current = {
      item,
      openSide,
      isAuthenticated,
      leftTrayWidth,
      onOpenChange,
      onRequestDelete,
      clearLongPress,
    }
  })

  useEffect(() => {
    const el = cardRef.current
    if (!el) return

    function getBaseOffset(side: 'left' | 'right' | null): number {
      if (side === 'right') return RIGHT_TRAY_WIDTH
      if (side === 'left') return -latestRef.current.leftTrayWidth
      return 0
    }

    function startLongPress() {
      const {
        isAuthenticated: authed,
        item: currItem,
        onRequestDelete: openDelete,
        clearLongPress: cancel,
      } = latestRef.current
      if (!authed || currItem.isPinned) return
      cancel()
      setIsPressing(true)
      longPressFiredRef.current = false
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTimerRef.current = null
        longPressFiredRef.current = true
        setIsPressing(false)
        setDragOffset(null)
        gestureRef.current = null
        latestRef.current.onOpenChange(null, null)
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(18)
        }
        openDelete(currItem)
      }, LONG_PRESS_MS)
    }

    function handleTouchStart(event: TouchEvent) {
      if (event.touches.length !== 1) return
      const touch = event.touches[0]
      const baseOffset = getBaseOffset(latestRef.current.openSide)
      gestureRef.current = {
        startX: touch.clientX,
        startY: touch.clientY,
        baseOffset,
        axis: 'undecided',
        currentOffset: baseOffset,
      }
      startLongPress()
    }

    function handleTouchMove(event: TouchEvent) {
      const g = gestureRef.current
      if (!g || event.touches.length !== 1) return
      const touch = event.touches[0]
      const dx = touch.clientX - g.startX
      const dy = touch.clientY - g.startY

      if (Math.abs(dx) > MOVE_CANCEL_PX || Math.abs(dy) > MOVE_CANCEL_PX) {
        latestRef.current.clearLongPress()
      }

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

      const next = applyBidirectionalRubberBand(
        g.baseOffset + dx,
        latestRef.current.isAuthenticated,
        latestRef.current.leftTrayWidth,
      )
      g.currentOffset = next
      setDragOffset(next)
    }

    function finishTouch() {
      latestRef.current.clearLongPress()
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
      }, 140)

      const finalOffset = g.currentOffset
      setDragOffset(null)

      const {
        item: currItem,
        isAuthenticated: authed,
        onOpenChange: setOpen,
      } = latestRef.current

      // Only reveal action buttons on swipe; never fire destructive APIs on release.
      if (finalOffset >= OPEN_THRESHOLD) {
        setOpen(currItem.id, 'right')
      } else if (authed && finalOffset <= -OPEN_THRESHOLD) {
        setOpen(currItem.id, 'left')
      } else {
        setOpen(null, null)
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
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current)
        longPressTimerRef.current = null
      }
    }
  }, [])

  function handleMouseDown(event: React.MouseEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    const target = event.target as HTMLElement | null
    if (target?.closest('.msg-quick-actions')) return

    const startX = event.clientX
    const startY = event.clientY
    const baseOffset =
      openSide === 'right' ? RIGHT_TRAY_WIDTH : openSide === 'left' ? -leftTrayWidth : 0
    let axis: 'undecided' | 'x' | 'y' = 'undecided'
    let currentOffset = baseOffset

    if (isAuthenticated && !item.isPinned) {
      clearLongPress()
      setIsPressing(true)
      longPressFiredRef.current = false
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTimerRef.current = null
        longPressFiredRef.current = true
        setIsPressing(false)
        setDragOffset(null)
        onOpenChange(null, null)
        window.removeEventListener('mousemove', onMove)
        window.removeEventListener('mouseup', onUp)
        onRequestDelete(item)
      }, LONG_PRESS_MS)
    }

    function onMove(moveEvent: MouseEvent) {
      const dx = moveEvent.clientX - startX
      const dy = moveEvent.clientY - startY

      if (Math.abs(dx) > MOVE_CANCEL_PX || Math.abs(dy) > MOVE_CANCEL_PX) {
        clearLongPress()
      }

      if (axis === 'undecided') {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
        axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      }

      if (axis !== 'x') return
      currentOffset = applyBidirectionalRubberBand(
        baseOffset + dx,
        isAuthenticated,
        leftTrayWidth,
      )
      setDragOffset(currentOffset)
    }

    function onUp() {
      clearLongPress()
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)

      if (axis !== 'x') {
        setDragOffset(null)
        return
      }

      justDraggedRef.current = true
      window.setTimeout(() => {
        justDraggedRef.current = false
      }, 140)

      setDragOffset(null)
      if (currentOffset >= OPEN_THRESHOLD) {
        onOpenChange(item.id, 'right')
      } else if (isAuthenticated && currentOffset <= -OPEN_THRESHOLD) {
        onOpenChange(item.id, 'left')
      } else {
        onOpenChange(null, null)
      }
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const showUnread = Boolean(isAuthenticated && !item.isRead)
  const settledOffset =
    openSide === 'right' ? RIGHT_TRAY_WIDTH : openSide === 'left' ? -leftTrayWidth : 0
  const translateX = dragOffset !== null ? dragOffset : settledOffset
  const isDragging = dragOffset !== null
  const showLeftTray = translateX > 0.5
  const showRightTray = translateX < -0.5
  const archiveLabel = isArchivedView ? 'Unarchive' : 'Archive'

  function handleCardClick() {
    if (longPressFiredRef.current) {
      longPressFiredRef.current = false
      return
    }
    if (dragOffset !== null || justDraggedRef.current) return
    if (openSide !== null) {
      onOpenChange(null, null)
      return
    }
    onOpenDetail(item)
  }

  return (
    <div
      className={cn(
        'msg-swipe-container',
        showUnread ? 'msg-swipe-container--unread' : isAuthenticated && 'msg-swipe-container--read',
      )}
      data-message-id={item.id}
    >
      {/* Revealed left tray on right-swipe: Read/Unread + Copy */}
      <div
        className={cn('msg-swipe-actions', showLeftTray && 'msg-swipe-actions--visible')}
        aria-hidden={!showLeftTray}
      >
        {isAuthenticated ? (
          <button
            type="button"
            className={cn(
              'msg-swipe-btn',
              showUnread ? 'msg-swipe-btn--read' : 'msg-swipe-btn--unread',
            )}
            onClick={(event) => {
              event.stopPropagation()
              onOpenChange(null, null)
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
              onOpenChange(null, null)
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
            onOpenChange(null, null)
            onCopy(item)
          }}
        >
          <CopyIcon width={15} height={15} />
          <span>Copy</span>
        </button>
      </div>

      {/* Revealed right tray on left-swipe: Archive/Unarchive always available; Delete hidden for pinned items */}
      {isAuthenticated ? (
        <div
          className={cn(
            'msg-swipe-actions msg-swipe-actions--right',
            !canDelete && 'msg-swipe-actions--single',
            showRightTray && 'msg-swipe-actions--visible',
          )}
          aria-hidden={!showRightTray}
        >
          <button
            type="button"
            className={cn(
              'msg-swipe-btn msg-swipe-btn--icon',
              isArchivedView ? 'msg-swipe-btn--unarchive' : 'msg-swipe-btn--archive',
            )}
            aria-label={archiveLabel}
            title={archiveLabel}
            onClick={(event) => {
              event.stopPropagation()
              onOpenChange(null, null)
              onToggleArchive(item)
            }}
          >
            {isArchivedView ? (
              <UnarchiveIcon width={20} height={20} />
            ) : (
              <ArchiveIcon width={20} height={20} />
            )}
          </button>

          {canDelete ? (
            <button
              type="button"
              className="msg-swipe-btn msg-swipe-btn--icon msg-swipe-btn--delete"
              aria-label="Delete message"
              title="Delete message"
              onClick={(event) => {
                event.stopPropagation()
                onOpenChange(null, null)
                onRequestDelete(item)
              }}
            >
              <TrashIcon width={20} height={20} />
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Foreground notification card */}
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        className={cn(
          'msg-card',
          showUnread ? 'msg-card--unread' : isAuthenticated && 'msg-card--read',
          isDragging && 'msg-card--dragging',
          isPressing && 'msg-card--pressing',
          isHighlighted && 'msg-card--jump-highlight',
        )}
        style={{ transform: `translate3d(${translateX}px, 0, 0)` }}
        onMouseDown={handleMouseDown}
        onClick={handleCardClick}
        onContextMenu={(event) => {
          if (isAuthenticated) event.preventDefault()
        }}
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
            showUnread ? 'msg-card-icon--unread' : isAuthenticated && 'msg-card-icon--read',
            item.isPinned && showUnread && 'msg-card-icon--pinned',
          )}
        >
          <MessageTypeIcon type={type} isRead={Boolean(isAuthenticated && item.isRead)} />
        </div>

        <div className="msg-card-content">
          <div className="msg-card-head">
            <div className="msg-card-title-row">
              {isArchivedView ? <span className="message-archived-pill">Archived</span> : null}
              <h3
                className={cn(
                  'message-title-text',
                  showUnread ? 'message-title-text--unread' : isAuthenticated && 'message-title-text--read',
                )}
              >
                {item.title}
              </h3>
            </div>
            <div className="msg-card-meta-right">
              {item.isPinned ? (
                <span className="msg-pin-icon" aria-label="Pinned" title="Pinned">
                  <PinIcon width={13} height={13} />
                </span>
              ) : null}
              <span className={cn('message-time', showUnread && 'message-time--unread')}>
                {formatRelativeTime(nowMs, item.createdAt)}
              </span>
            </div>
          </div>

          <p
            className={cn(
              'message-summary',
              showUnread ? 'message-summary--unread' : isAuthenticated && 'message-summary--read',
            )}
          >
            {item.body}
          </p>

          <div className="msg-card-foot msg-card-foot--actions-only">
            <div className="msg-quick-actions" onClick={(event) => event.stopPropagation()}>
              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    className={cn('msg-mini-btn', showUnread && 'msg-mini-btn--read')}
                    title={showUnread ? 'Mark as read' : 'Mark as unread'}
                    onClick={() => onToggleRead(item)}
                  >
                    {showUnread ? (
                      <CheckIcon width={12} height={12} />
                    ) : (
                      <MailIcon width={12} height={12} />
                    )}
                    <span>{showUnread ? 'Read' : 'Unread'}</span>
                  </button>
                  <button
                    type="button"
                    className="msg-mini-btn"
                    title={archiveLabel}
                    onClick={() => onToggleArchive(item)}
                  >
                    {isArchivedView ? (
                      <UnarchiveIcon width={12} height={12} />
                    ) : (
                      <ArchiveIcon width={12} height={12} />
                    )}
                    <span>{archiveLabel}</span>
                  </button>
                  {canDelete ? (
                    <button
                      type="button"
                      className="msg-mini-btn msg-mini-btn--danger"
                      title="Delete message"
                      onClick={() => onRequestDelete(item)}
                    >
                      <TrashIcon width={12} height={12} />
                      <span>Delete</span>
                    </button>
                  ) : null}
                </>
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
 * Live announcement feed for News, Notice, and Marquee tabs with infinite scroll,
 * smooth Inbox/Archived toggle, always-visible 3-dot menu, explicit swipe action buttons,
 * hold-to-delete, and centered detail modal.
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
  const [viewMode, setViewMode] = useState<FeedViewMode>('inbox')
  const [items, setItems] = useState<MessageCenterItem[]>([])
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [isMarkingAll, setIsMarkingAll] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [openSwipe, setOpenSwipe] = useState<{ id: string; side: 'left' | 'right' } | null>(
    null,
  )

  const [selected, setSelected] = useState<MessageCenterItem | null>(null)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<MessageCenterItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const menuWrapRef = useRef<HTMLDivElement | null>(null)
  const isLoadingMoreRef = useRef(false)
  const requestIdRef = useRef(0)
  const cancelScrollRef = useRef<(() => void) | null>(null)
  const highlightTimerRef = useRef<number | null>(null)

  const isArchivedView = isAuthenticated && viewMode === 'archived'

  useEffect(() => {
    const reqId = ++requestIdRef.current
    messageCenterApi
      .listMessages(
        {
          type,
          limit: 20,
          archived: isAuthenticated && viewMode === 'archived' ? true : undefined,
        },
        accessToken ?? undefined,
      )
      .then((res) => {
        if (requestIdRef.current !== reqId) return
        setItems(res.data?.items ?? [])
        setNowMs(Date.now())
        setNextCursor(res.data?.pagination.nextCursor ?? null)
        setHasNextPage(Boolean(res.data?.pagination.hasNextPage))
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (requestIdRef.current !== reqId) return
        toast.error(extractErrorMessage(err, `Failed to load ${title.toLowerCase()}.`))
        setItems([])
        setHasNextPage(false)
        setNextCursor(null)
        setIsLoading(false)
      })
  }, [type, accessToken, isAuthenticated, viewMode, title])

  const handleLoadMore = useCallback(async () => {
    if (!nextCursor || isLoadingMoreRef.current) return
    const reqId = requestIdRef.current
    isLoadingMoreRef.current = true
    setIsLoadingMore(true)
    try {
      const res = await messageCenterApi.listMessages(
        {
          type,
          cursor: nextCursor,
          limit: 20,
          archived: isArchivedView ? true : undefined,
        },
        accessToken ?? undefined,
      )
      if (requestIdRef.current !== reqId) return
      const incoming = res.data?.items ?? []
      setItems((prev) => {
        const seen = new Set(prev.map((row) => row.id))
        const unique = incoming.filter((row) => !seen.has(row.id))
        return [...prev, ...unique]
      })
      setNextCursor(res.data?.pagination.nextCursor ?? null)
      setHasNextPage(Boolean(res.data?.pagination.hasNextPage))
    } catch (err) {
      if (requestIdRef.current === reqId) {
        toast.error(extractErrorMessage(err, 'Failed to load more messages.'))
      }
    } finally {
      if (requestIdRef.current === reqId) {
        setIsLoadingMore(false)
      }
      isLoadingMoreRef.current = false
    }
  }, [nextCursor, type, isArchivedView, accessToken])

  useEffect(() => {
    const sentinel = loadMoreRef.current
    if (!sentinel || !hasNextPage || isLoading || isLoadingMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void handleLoadMore()
        }
      },
      { rootMargin: '180px 0px' },
    )
    observer.observe(sentinel)
    return () => {
      observer.disconnect()
    }
  }, [hasNextPage, isLoading, isLoadingMore, handleLoadMore])

  useEffect(() => {
    if (!isMenuOpen) return
    function handleOutside(event: MouseEvent | TouchEvent) {
      const target = event.target as Node | null
      if (menuWrapRef.current && target && !menuWrapRef.current.contains(target)) {
        setIsMenuOpen(false)
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside)
    window.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [isMenuOpen])

  useEffect(() => {
    if (!selected && !deleteTarget) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (deleteTarget && !isDeleting) {
        setDeleteTarget(null)
      } else if (selected) {
        setSelected(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selected, deleteTarget, isDeleting])

  const scrollToUnreadCard = useCallback((id: string) => {
    const node = document.querySelector<HTMLElement>(
      `[data-message-id="${CSS.escape(id)}"]`,
    )
    if (!node) return false

    cancelScrollRef.current?.()
    cancelScrollRef.current = smoothScrollToElement(node)

    setHighlightedId(id)
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current)
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedId(null)
      highlightTimerRef.current = null
    }, 2100)
    return true
  }, [])

  useEffect(() => {
    return () => {
      cancelScrollRef.current?.()
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current)
      }
    }
  }, [])

  async function handleJumpToFirstUnread() {
    if (!isAuthenticated || isArchivedView || isLoading) return
    setOpenSwipe(null)
    const existingUnread = items.find((row) => !row.isRead)
    if (existingUnread) {
      scrollToUnreadCard(existingUnread.id)
      return
    }

    if (!hasNextPage || !nextCursor || isLoadingMoreRef.current) {
      toast.info('All messages are already read.')
      return
    }

    // Sequentially load remaining pages until an unread message appears.
    const reqId = requestIdRef.current
    isLoadingMoreRef.current = true
    setIsLoadingMore(true)
    toast.info('Finding your first unread message...')
    let cursor: string | null = nextCursor
    let more: boolean = hasNextPage
    let foundId: string | null = null

    try {
      while (cursor && more && !foundId) {
        const res = await messageCenterApi.listMessages(
          { type, cursor, limit: 20 },
          accessToken ?? undefined,
        )
        if (requestIdRef.current !== reqId) return
        const incoming = res.data?.items ?? []
        cursor = res.data?.pagination.nextCursor ?? null
        more = Boolean(res.data?.pagination.hasNextPage)
        setItems((prev) => {
          const seen = new Set(prev.map((row) => row.id))
          const unique = incoming.filter((row) => !seen.has(row.id))
          return [...prev, ...unique]
        })
        setNextCursor(cursor)
        setHasNextPage(more)
        const match = incoming.find((row) => !row.isRead)
        if (match) {
          foundId = match.id
        }
      }

      if (foundId) {
        const targetId = foundId
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            scrollToUnreadCard(targetId)
          })
        })
      } else {
        toast.info('No unread messages found.')
      }
    } catch (err) {
      if (requestIdRef.current === reqId) {
        toast.error(extractErrorMessage(err, 'Failed to locate unread message.'))
      }
    } finally {
      if (requestIdRef.current === reqId) {
        setIsLoadingMore(false)
      }
      isLoadingMoreRef.current = false
    }
  }

  function handleViewModeChange(nextMode: FeedViewMode) {
    if (nextMode === viewMode) return
    setIsMenuOpen(false)
    setOpenSwipe(null)
    setHighlightedId(null)
    setItems([])
    setNextCursor(null)
    setHasNextPage(false)
    setIsLoading(true)
    setIsLoadingMore(false)
    isLoadingMoreRef.current = false
    setViewMode(nextMode)
  }

  function handleOpenChange(id: string | null, side: 'left' | 'right' | null) {
    if (!id || !side) {
      setOpenSwipe(null)
    } else {
      setOpenSwipe({ id, side })
    }
  }

  async function setMessageReadState(
    item: MessageCenterItem,
    targetRead: boolean,
    showToast = false,
  ) {
    if (!isAuthenticated || !accessToken || item.isRead === targetRead) return

    setItems((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, isRead: targetRead } : row)),
    )
    setSelected((prev) =>
      prev && prev.id === item.id ? { ...prev, isRead: targetRead } : prev,
    )

    if (!isArchivedView) {
      if (targetRead) {
        onMessageMarkedRead(type)
      } else {
        onMessageMarkedUnread(type)
      }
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

  async function handleToggleArchive(item: MessageCenterItem) {
    if (!isAuthenticated || !accessToken) return
    const archiving = !isArchivedView

    setItems((prev) => prev.filter((row) => row.id !== item.id))
    setSelected((prev) => (prev && prev.id === item.id ? null : prev))
    setOpenSwipe(null)

    if (!item.isRead) {
      if (archiving) onMessageMarkedRead(type)
      else onMessageMarkedUnread(type)
    }

    try {
      if (archiving) {
        await messageCenterApi.archiveMessage(item.id, accessToken)
        toast.success('Moved to Archived')
      } else {
        await messageCenterApi.unarchiveMessage(item.id, accessToken)
        toast.success('Restored to Inbox')
      }
      onUnreadRefresh()
    } catch (err) {
      setItems((prev) => [item, ...prev])
      onUnreadRefresh()
      toast.error(
        extractErrorMessage(
          err,
          archiving ? 'Could not archive message.' : 'Could not unarchive message.',
        ),
      )
    }
  }

  async function handleConfirmDelete() {
    if (!isAuthenticated || !accessToken || !deleteTarget || isDeleting) return
    const target = deleteTarget
    setIsDeleting(true)
    try {
      await messageCenterApi.deleteMessage(target.id, accessToken)
      setItems((prev) => prev.filter((row) => row.id !== target.id))
      setSelected((prev) => (prev && prev.id === target.id ? null : prev))
      setDeleteTarget(null)
      setOpenSwipe(null)
      if (!isArchivedView && !target.isRead) {
        onMessageMarkedRead(type)
      }
      onUnreadRefresh()
      toast.success('Message deleted')
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not delete message.'))
    } finally {
      setIsDeleting(false)
    }
  }

  async function handleCopyMessage(item: MessageCenterItem) {
    const ok = await copyToClipboard(`${item.title}\n${item.body}`)
    if (ok) toast.success('Announcement copied to clipboard')
    else toast.error('Could not copy announcement.')
  }

  async function handleOpenMessage(item: MessageCenterItem) {
    setOpenSwipe(null)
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
    if (!isAuthenticated || !accessToken || isMarkingAll || isArchivedView) return
    setIsMenuOpen(false)
    setIsMarkingAll(true)
    try {
      await messageCenterApi.markAllAsRead(accessToken, type)
      setItems((prev) => prev.map((row) => ({ ...row, isRead: true })))
      setOpenSwipe(null)
      onAllMarkedRead(type)
      toast.success(`All ${title.toLowerCase()} marked as read.`)
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not mark all messages read.'))
    } finally {
      setIsMarkingAll(false)
    }
  }

  const canMarkAllRead =
    isAuthenticated &&
    !isArchivedView &&
    (unreadCount > 0 || items.some((row) => !row.isRead))

  return (
    <>
      <section className="support-card support-card--messages" aria-label={title}>
        {isAuthenticated ? (
          <div className="support-card-head message-card-head">
            <div className="message-head-left">
              {!isArchivedView && unreadCount > 0 ? (
                <button
                  type="button"
                  className="message-unread-meta message-unread-meta--animate message-unread-meta--btn"
                  title="Jump to first unread message"
                  aria-label={`${unreadCount} unread — jump to first unread message`}
                  onClick={() => void handleJumpToFirstUnread()}
                >
                  {unreadCount} unread
                </button>
              ) : null}
            </div>

            <div className="message-head-right">
              <div
                className={cn(
                  'message-view-switch',
                  viewMode === 'archived' && 'message-view-switch--archived',
                )}
                role="group"
                aria-label="Message filter"
              >
                <span className="message-view-thumb" aria-hidden="true" />
                <button
                  type="button"
                  className={cn(
                    'message-view-btn',
                    viewMode === 'inbox' && 'message-view-btn--active',
                  )}
                  aria-pressed={viewMode === 'inbox'}
                  onClick={() => handleViewModeChange('inbox')}
                >
                  {viewMode !== 'inbox' ? <InboxIcon width={13} height={13} /> : null}
                  <span>Inbox</span>
                </button>
                <button
                  type="button"
                  className={cn(
                    'message-view-btn',
                    viewMode === 'archived' && 'message-view-btn--active',
                  )}
                  aria-pressed={viewMode === 'archived'}
                  onClick={() => handleViewModeChange('archived')}
                >
                  {viewMode !== 'archived' ? <ArchiveIcon width={13} height={13} /> : null}
                  <span>Archived</span>
                </button>
              </div>

              <div className="message-menu-wrap" ref={menuWrapRef}>
                <button
                  type="button"
                  className={cn(
                    'message-more-btn',
                    isMenuOpen && 'message-more-btn--open',
                  )}
                  aria-label="More message options"
                  aria-haspopup="menu"
                  aria-expanded={isMenuOpen}
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                >
                  <MoreVerticalIcon width={16} height={16} />
                </button>

                {isMenuOpen ? (
                  <div className="message-more-menu" role="menu">
                    <button
                      type="button"
                      role="menuitem"
                      className="message-more-item"
                      disabled={!canMarkAllRead || isMarkingAll}
                      onClick={() => void handleMarkAllRead()}
                    >
                      <CheckIcon width={14} height={14} />
                      <span>
                        {isMarkingAll
                          ? 'Updating...'
                          : isArchivedView
                            ? 'Mark all read (Inbox only)'
                            : canMarkAllRead
                              ? 'Mark all as read'
                              : 'All messages read'}
                      </span>
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {isLoading ? (
          <div className="message-list" aria-label="Loading messages" aria-busy="true">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="msg-skeleton-card" aria-hidden="true">
                <span className="sk sk-box msg-skeleton-icon" />
                <div className="msg-skeleton-body">
                  <div className="msg-skeleton-head">
                    <span className="sk sk-line sk-line--md" style={{ width: n % 2 === 0 ? '58%' : '72%' }} />
                    <span className="sk sk-line sk-line--xs" style={{ width: 46 }} />
                  </div>
                  <span className="sk sk-line sk-line--sm" style={{ width: '96%' }} />
                  <span className="sk sk-line sk-line--sm" style={{ width: n % 2 === 0 ? '68%' : '82%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="message-empty">
            <div className="message-empty-icon" aria-hidden="true">
              {isArchivedView ? (
                <ArchiveIcon width={22} height={22} />
              ) : (
                <MessageTypeIcon type={type} />
              )}
            </div>
            <p className="message-empty-title">
              {isArchivedView
                ? `No archived ${title.toLowerCase()}`
                : `No ${title.toLowerCase()} yet`}
            </p>
            <p className="message-empty-desc">
              {isArchivedView
                ? 'Swipe left on a message and tap Archive to keep it here.'
                : 'New announcements published by the team will appear here.'}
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
                isArchivedView={isArchivedView}
                isHighlighted={highlightedId === item.id}
                openSide={openSwipe?.id === item.id ? openSwipe.side : null}
                onOpenChange={handleOpenChange}
                onOpenDetail={(target) => void handleOpenMessage(target)}
                onToggleRead={handleToggleRead}
                onCopy={(target) => void handleCopyMessage(target)}
                onToggleArchive={(target) => void handleToggleArchive(target)}
                onRequestDelete={(target) => setDeleteTarget(target)}
              />
            ))}

            {hasNextPage ? (
              <div
                ref={loadMoreRef}
                className="message-inline-status"
                aria-live="polite"
                aria-busy={isLoadingMore}
              >
                <span className="message-inline-spinner" aria-hidden="true" />
                <span>
                  {isLoadingMore ? 'Loading more messages...' : 'Scroll for more messages'}
                </span>
              </div>
            ) : (
              <div className="message-inline-end" role="status">
                <CheckIcon width={14} height={14} />
                <span>
                  {isArchivedView
                    ? `All archived ${title.toLowerCase()} loaded`
                    : `You're all caught up — all ${title.toLowerCase()} loaded`}
                </span>
              </div>
            )}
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
              <div className="message-modal-top-row">
                <div className="message-modal-top-left">
                  <span className="message-modal-icon" aria-hidden="true">
                    <MessageTypeIcon
                      type={selected.type}
                      isRead={Boolean(isAuthenticated && selected.isRead)}
                    />
                  </span>

                  <div className="message-modal-badges">
                    <span className="message-modal-pill message-type-pill">{title}</span>
                    {selected.isPinned ? (
                      <span className="message-modal-pill message-pin-pill">
                        <PinIcon width={11} height={11} />
                        <span>Pinned</span>
                      </span>
                    ) : null}
                    {isArchivedView ? (
                      <span className="message-modal-pill message-archived-pill">
                        Archived
                      </span>
                    ) : null}
                    {isAuthenticated ? (
                      <span
                        className={cn(
                          'message-modal-pill message-read-pill',
                          !selected.isRead && 'message-read-pill--unread',
                        )}
                      >
                        {selected.isRead ? 'Read' : 'Unread'}
                      </span>
                    ) : null}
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

              <div className="message-modal-heading-block">
                <h3 id="message-detail-title" className="message-modal-title">
                  {selected.title}
                </h3>
                <span className="message-time">
                  Published {formatMessageDate(selected.createdAt)}
                </span>
              </div>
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

            <div className="message-modal-foot message-modal-actions">
              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    className={cn(
                      'message-action-btn',
                      !selected.isRead && 'message-action-btn--primary',
                    )}
                    onClick={() => handleToggleRead(selected)}
                  >
                    {selected.isRead ? (
                      <>
                        <MailIcon width={15} height={15} />
                        <span>Unread</span>
                      </>
                    ) : (
                      <>
                        <CheckIcon width={15} height={15} />
                        <span>Read</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className={cn(
                      'message-action-btn',
                      isArchivedView
                        ? 'message-action-btn--success'
                        : 'message-action-btn--info',
                    )}
                    onClick={() => void handleToggleArchive(selected)}
                  >
                    {isArchivedView ? (
                      <UnarchiveIcon width={15} height={15} />
                    ) : (
                      <ArchiveIcon width={15} height={15} />
                    )}
                    <span>{isArchivedView ? 'Unarchive' : 'Archive'}</span>
                  </button>
                </>
              ) : null}

              <button
                type="button"
                className="message-action-btn"
                onClick={() => void handleCopyMessage(selected)}
              >
                <CopyIcon width={15} height={15} />
                <span>Copy</span>
              </button>

              {isAuthenticated && !selected.isPinned ? (
                <button
                  type="button"
                  className="message-modal-danger-btn"
                  aria-label="Delete message"
                  title="Delete message"
                  onClick={() => setDeleteTarget(selected)}
                >
                  <TrashIcon width={16} height={16} />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div
          className="message-modal-overlay message-confirm-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="message-delete-title"
          onClick={() => {
            if (!isDeleting) setDeleteTarget(null)
          }}
        >
          <div
            className="message-modal-card message-confirm-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="message-confirm-body">
              <div className="message-confirm-icon" aria-hidden="true">
                <TrashIcon width={22} height={22} />
              </div>
              <h3 id="message-delete-title" className="message-confirm-title">
                Delete message?
              </h3>
              <p className="message-confirm-text">
                <strong>{deleteTarget.title}</strong> will be removed from your{' '}
                {isArchivedView ? 'archived list' : 'inbox'}.
              </p>
            </div>

            <div className="message-modal-foot message-confirm-foot">
              <Button
                variant="secondary"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <button
                type="button"
                className="message-confirm-delete-btn"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
              >
                <TrashIcon width={14} height={14} />
                <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
