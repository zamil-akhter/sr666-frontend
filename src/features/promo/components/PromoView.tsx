import { useState } from 'react'
import { ChevronLeftIcon } from '@/components/ui'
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

/**
 * Responsive Promotions screen with scrollable tabs, event sidebar rail, and reward views.
 */
export function PromoView({ onNavigate }: PromoViewProps) {
  const [activeTab, setActiveTab] = useState<PromoTabId>('event')
  const [notice, setNotice] = useState<string | null>(null)

  function handleSelectEvent(event: PromoEventCard) {
    setNotice(`${event.title} (${event.highlight}) — details coming soon.`)
  }

  return (
    <div className="promo-page">
      <div className="promo-header-bar">
        <button
          type="button"
          className="promo-back-btn"
          aria-label="Go back to Home"
          onClick={() => onNavigate(ROUTES.HOME)}
        >
          <ChevronLeftIcon width={18} height={18} />
        </button>

        <div className="promo-tabs" role="tablist" aria-label="Promotion tabs">
          {PROMO_TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={cn(
                  'promo-tab',
                  isActive && 'promo-tab--active',
                )}
                onClick={() => {
                  setActiveTab(tab.id)
                  setNotice(null)
                }}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {notice ? (
        <div className="promo-notice" role="status">
          {notice}
        </div>
      ) : null}

      {activeTab === 'event' ? (
        <PromoEventsTab
          onSelectEvent={handleSelectEvent}
          onOpenHistory={() => {
            setActiveTab('history')
            setNotice(null)
          }}
          onRefresh={() => setNotice('Rewards refreshed (demo mode).')}
        />
      ) : (
        <PromoSubTabs
          activeTab={activeTab}
          onNavigate={onNavigate}
          onNotify={setNotice}
        />
      )}
    </div>
  )
}
