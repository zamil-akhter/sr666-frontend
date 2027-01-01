import { useState } from 'react'
import { toast } from 'react-toastify'
import { ChevronLeftIcon, SupportIcon } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { cn } from '@/utils'
import {
  MARQUEE_ITEMS,
  MESSAGE_CENTER_TABS,
  NEWS_ITEMS,
  NOTICE_ITEMS,
} from '../constants/support.data'
import type {
  MessageCenterTabId,
  SupportChannel,
} from '../types/support.types'
import { HelpCenterCard } from './HelpCenterCard'
import { MessageListCard } from './MessageListCard'
import { OtherSupportCard } from './OtherSupportCard'
import { RewardFeedbackTab } from './RewardFeedbackTab'
import './Support.css'

export interface SupportViewProps {
  onNavigate: (path: AppRoutePath) => void
}

function getInitialSupportTab(): MessageCenterTabId {
  if (typeof window === 'undefined') return 'support'
  const requested = new URLSearchParams(window.location.search).get('tab')
  const matched = MESSAGE_CENTER_TABS.find((tab) => tab.id === requested)
  return matched ? matched.id : 'support'
}

/**
 * Responsive Message Center screen matching the mobile screenshot and adapting to desktop.
 */
export function SupportView({ onNavigate }: SupportViewProps) {
  const [activeTab, setActiveTab] = useState<MessageCenterTabId>(getInitialSupportTab)

  function handleContact(channel: SupportChannel) {
    window.open(channel.url, '_blank', 'noopener,noreferrer')
    toast.info(`Opening ${channel.nickname} in a new tab.`)
  }

  function handleCopy(channel: SupportChannel, success: boolean) {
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
              {tab.badge ? (
                <span className="support-tab-badge">{tab.badge}</span>
              ) : null}
            </button>
          )
        })}
      </div>

      {activeTab === 'support' ? (
        <div className="support-grid">
          <OtherSupportCard onContact={handleContact} onCopy={handleCopy} />
          <HelpCenterCard />
        </div>
      ) : null}

      {activeTab === 'news' ? (
        <MessageListCard title="News" items={NEWS_ITEMS} />
      ) : null}

      {activeTab === 'notice' ? (
        <MessageListCard title="Notice" items={NOTICE_ITEMS} />
      ) : null}

      {activeTab === 'marquee' ? (
        <MessageListCard title="Marquee" items={MARQUEE_ITEMS} />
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
