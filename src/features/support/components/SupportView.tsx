import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { ChevronLeftIcon, DeferredSection, SupportIcon } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { useAuth } from '@/features/auth'
import { cn } from '@/utils'
import { messageCenterApi } from '../api/messageCenter.api'
import { MESSAGE_CENTER_TABS } from '../constants/support.data'
import { MessageCenterTypeEnum } from '../types/support.types'
import type {
  MessageCenterTabId,
  MessageCenterUnreadCounts,
  SupportChannelItem,
} from '../types/support.types'
import { HelpCenterCard } from './HelpCenterCard'
import { MessageListCard } from './MessageListCard'
import { OtherSupportCard } from './OtherSupportCard'
import { RewardFeedbackTab } from './RewardFeedbackTab'
import './Support.css'

export interface SupportViewProps {
  onNavigate: (path: AppRoutePath) => void
}

const EMPTY_UNREAD: MessageCenterUnreadCounts = {
  total: 0,
  byType: {
    [MessageCenterTypeEnum.NEWS]: 0,
    [MessageCenterTypeEnum.NOTICE]: 0,
    [MessageCenterTypeEnum.MARQUEE]: 0,
  },
}

const TAB_TO_MESSAGE_TYPE: Partial<Record<MessageCenterTabId, MessageCenterTypeEnum>> = {
  news: MessageCenterTypeEnum.NEWS,
  notice: MessageCenterTypeEnum.NOTICE,
  marquee: MessageCenterTypeEnum.MARQUEE,
}

function getInitialSupportTab(): MessageCenterTabId {
  if (typeof window === 'undefined') return 'support'
  const requested = new URLSearchParams(window.location.search).get('tab')
  const matched = MESSAGE_CENTER_TABS.find((tab) => tab.id === requested)
  return matched ? matched.id : 'support'
}

/**
 * Responsive Message Center screen with clean single-source unread tab badges,
 * swipeable read/unread announcements, and Support/Feedback views.
 */
export function SupportView({ onNavigate }: SupportViewProps) {
  const { accessToken, isAuthenticated } = useAuth()
  const [activeTab, setActiveTab] = useState<MessageCenterTabId>(getInitialSupportTab)
  const [unreadCounts, setUnreadCounts] = useState<MessageCenterUnreadCounts>(EMPTY_UNREAD)
  const hasLoadedUnreadRef = useRef(false)

  const refreshUnreadCounts = useCallback(() => {
    if (!isAuthenticated || !accessToken) return
    messageCenterApi
      .getUnreadCount(accessToken)
      .then((res) => {
        if (res.data) {
          hasLoadedUnreadRef.current = true
          setUnreadCounts(res.data)
        }
      })
      .catch(() => {
        // Leave badge counts untouched on transient error.
      })
  }, [isAuthenticated, accessToken])

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      return
    }
    let cancelled = false
    messageCenterApi
      .getUnreadCount(accessToken)
      .then((res) => {
        if (cancelled || !res.data) return
        hasLoadedUnreadRef.current = true
        setUnreadCounts(res.data)
      })
      .catch(() => {
        // Leave badge counts untouched if transient error occurs.
      })
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, accessToken])

  const effectiveUnreadCounts = isAuthenticated ? unreadCounts : EMPTY_UNREAD

  useEffect(() => {
    if (!hasLoadedUnreadRef.current) return
    window.dispatchEvent(
      new CustomEvent('sr666:unread-count-change', {
        detail: { total: effectiveUnreadCounts.total },
      }),
    )
  }, [effectiveUnreadCounts.total])

  const handleMessageMarkedRead = useCallback((type: MessageCenterTypeEnum) => {
    hasLoadedUnreadRef.current = true
    setUnreadCounts((prev) => ({
      total: Math.max(0, prev.total - 1),
      byType: {
        ...prev.byType,
        [type]: Math.max(0, (prev.byType[type] ?? 0) - 1),
      },
    }))
  }, [])

  const handleMessageMarkedUnread = useCallback((type: MessageCenterTypeEnum) => {
    hasLoadedUnreadRef.current = true
    setUnreadCounts((prev) => ({
      total: prev.total + 1,
      byType: {
        ...prev.byType,
        [type]: (prev.byType[type] ?? 0) + 1,
      },
    }))
  }, [])

  const handleAllMarkedRead = useCallback((type: MessageCenterTypeEnum) => {
    hasLoadedUnreadRef.current = true
    setUnreadCounts((prev) => {
      const cleared = prev.byType[type] ?? 0
      return {
        total: Math.max(0, prev.total - cleared),
        byType: {
          ...prev.byType,
          [type]: 0,
        },
      }
    })
  }, [])

  function getTabBadge(tabId: MessageCenterTabId): number | undefined {
    const mapped = TAB_TO_MESSAGE_TYPE[tabId]
    if (!mapped) return undefined
    const count = effectiveUnreadCounts.byType[mapped] ?? 0
    return count > 0 ? count : undefined
  }

  function handleContact(channel: SupportChannelItem) {
    const trimmed = channel.url.trim()
    const href = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    window.open(href, '_blank', 'noopener,noreferrer')
    toast.info(`Opening ${channel.nickname} in a new tab.`)
  }

  function handleCopy(channel: SupportChannelItem, success: boolean) {
    if (success) {
      toast.success(`Copied "${channel.handle}" to clipboard.`)
    } else {
      toast.error(`Could not copy "${channel.handle}". Please try again.`)
    }
  }

  return (
    <div className="support-page">
      <div className="support-mobile-bar">
        <button
          type="button"
          className="support-back-btn"
          aria-label="Go back to Home"
          onClick={() => onNavigate(ROUTES.HOME)}
        >
          <ChevronLeftIcon width={20} height={20} />
        </button>
        <h1 className="support-mobile-title">Message Center</h1>
      </div>

      <h1 className="support-desktop-title">Message Center</h1>

      <div className="support-tabs" role="tablist" aria-label="Message Center tabs">
        {MESSAGE_CENTER_TABS.map((tab) => {
          const isActive = activeTab === tab.id
          const badge = getTabBadge(tab.id)
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={cn(
                'support-tab',
                isActive && 'support-tab--active',
              )}
              onClick={() => {
                setActiveTab(tab.id)
                const nextUrl =
                  tab.id === 'support'
                    ? ROUTES.SUPPORT
                    : `${ROUTES.SUPPORT}?tab=${tab.id}`
                window.history.replaceState(null, '', nextUrl)
              }}
            >
              <span>{tab.label}</span>
              {badge ? (
                <span
                  className={cn(
                    'support-tab-badge',
                    !isActive && 'support-tab-badge--pulse',
                  )}
                  aria-label={`${badge} unread`}
                >
                  {badge > 99 ? '99+' : badge}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      {activeTab === 'support' ? (
        <div className="support-grid">
          <OtherSupportCard onContact={handleContact} onCopy={handleCopy} />
          <DeferredSection minHeight={340} rootMargin="240px 0px">
            <HelpCenterCard />
          </DeferredSection>
        </div>
      ) : null}

      {activeTab === 'news' ? (
        <MessageListCard
          key="news"
          title="News"
          type={MessageCenterTypeEnum.NEWS}
          unreadCount={effectiveUnreadCounts.byType[MessageCenterTypeEnum.NEWS]}
          onMessageMarkedRead={handleMessageMarkedRead}
          onMessageMarkedUnread={handleMessageMarkedUnread}
          onAllMarkedRead={handleAllMarkedRead}
          onUnreadRefresh={refreshUnreadCounts}
        />
      ) : null}

      {activeTab === 'notice' ? (
        <MessageListCard
          key="notice"
          title="Notice"
          type={MessageCenterTypeEnum.NOTICE}
          unreadCount={effectiveUnreadCounts.byType[MessageCenterTypeEnum.NOTICE]}
          onMessageMarkedRead={handleMessageMarkedRead}
          onMessageMarkedUnread={handleMessageMarkedUnread}
          onAllMarkedRead={handleAllMarkedRead}
          onUnreadRefresh={refreshUnreadCounts}
        />
      ) : null}

      {activeTab === 'marquee' ? (
        <MessageListCard
          key="marquee"
          title="Marquee"
          type={MessageCenterTypeEnum.MARQUEE}
          unreadCount={effectiveUnreadCounts.byType[MessageCenterTypeEnum.MARQUEE]}
          onMessageMarkedRead={handleMessageMarkedRead}
          onMessageMarkedUnread={handleMessageMarkedUnread}
          onAllMarkedRead={handleAllMarkedRead}
          onUnreadRefresh={refreshUnreadCounts}
        />
      ) : null}

      {activeTab === 'feedback' ? <RewardFeedbackTab /> : null}

      <button
        type="button"
        className="support-floating-btn"
        aria-label="Open Online Support"
        onClick={() =>
          toast.info('Online Support live chat will be connected soon.')
        }
      >
        <span className="support-floating-circle">
          <SupportIcon width={24} height={24} />
        </span>
        <span className="support-floating-label">Online Support</span>
      </button>
    </div>
  )
}
