import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import { cn } from '@/utils'
import { PROMO_TABS } from '../constants/promo.data'
import type { PromoEventCard, PromoTabId } from '../types/promo.types'
import { PromoEventsTab } from './PromoEventsTab'
import { PromoSubTabs } from './PromoSubTabs'
import './Promo.css'

export interface PromoViewProps {
  onNavigate: (path: AppRoutePath) => void
}

function getInitialPromoTab(): PromoTabId {
  if (typeof window === 'undefined') return 'event'
  const requested = new URLSearchParams(window.location.search).get('tab')
  const matched = PROMO_TABS.find((tab) => tab.id === requested)
  return matched ? matched.id : 'event'
}

/**
 * Responsive Promotions screen with scrollable tabs, event sidebar rail, and reward views.
 */
export function PromoView({ onNavigate }: PromoViewProps) {
  const [activeTab, setActiveTab] = useState<PromoTabId>(getInitialPromoTab)
  const activeTabRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    })
  }, [activeTab])

  function selectTab(nextTab: PromoTabId) {
    setActiveTab(nextTab)
    const nextUrl =
      nextTab === 'event' ? ROUTES.PROMO : `${ROUTES.PROMO}?tab=${nextTab}`
    window.history.replaceState(null, '', nextUrl)
  }

  function notify(message: string) {
    toast.info(message)
  }

  function handleSelectEvent(event: PromoEventCard) {
    toast.info(`${event.title} (${event.highlight}) — details coming soon.`)
  }

  return (
    <div className="promo-page">
      <div className="promo-header-bar">
        <button
          type="button"
          className="brand-home-btn promo-brand-btn"
          aria-label="Go to SR666 Home"
          onClick={() => onNavigate(ROUTES.HOME)}
        >
          SR666
        </button>

        <div className="promo-tabs" role="tablist" aria-label="Promotion tabs">
          {PROMO_TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                ref={isActive ? activeTabRef : undefined}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={cn(
                  'promo-tab',
                  isActive && 'promo-tab--active',
                )}
                onClick={() => selectTab(tab.id)}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {activeTab === 'event' ? (
        <PromoEventsTab
          onSelectEvent={handleSelectEvent}
          onOpenHistory={() => selectTab('history')}
          onRefresh={() => toast.info('Rewards refreshed (demo mode).')}
        />
      ) : (
        <PromoSubTabs
          activeTab={activeTab}
          onNavigate={onNavigate}
          onNotify={notify}
        />
      )}
    </div>
  )
}
