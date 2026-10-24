import { useState } from 'react'
import { GridIcon, RefreshIcon } from '@/components/ui'
import { cn } from '@/utils'
import { PROMO_CATEGORIES, PROMO_EVENTS } from '../constants/promo.data'
import type { PromoCategoryId, PromoEventCard } from '../types/promo.types'

export interface PromoEventsTabProps {
  onSelectEvent: (event: PromoEventCard) => void
  onOpenHistory: () => void
  onRefresh: () => void
}

/**
 * Event promotion tab featuring a left filter sidebar and stylized banner cards.
 */
export function PromoEventsTab({
  onSelectEvent,
  onOpenHistory,
  onRefresh,
}: PromoEventsTabProps) {
  const [activeCategory, setActiveCategory] = useState<PromoCategoryId>('all')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const filteredEvents =
    activeCategory === 'all'
      ? PROMO_EVENTS
      : PROMO_EVENTS.filter((event) => event.category === activeCategory)

  function handleRefreshClick() {
    setIsRefreshing(true)
    onRefresh()
    window.setTimeout(() => setIsRefreshing(false), 650)
  }

  return (
    <div className="promo-events-layout">
      <aside className="promo-sidebar" aria-label="Promotion categories">
        {PROMO_CATEGORIES.map((category) => {
          const isActive = activeCategory === category.id
          return (
            <button
              key={category.id}
              type="button"
              className={cn(
                'promo-cat-btn',
                isActive && 'promo-cat-btn--active',
              )}
              aria-pressed={isActive}
              onClick={() => setActiveCategory(category.id)}
            >
              {category.id === 'all' ? <GridIcon width={18} height={18} /> : null}
              {category.id === 'wallet' ? (
                <span className="promo-wallet-mark" aria-hidden="true">
                  NO
                </span>
              ) : null}
              <span>{category.label}</span>
            </button>
          )
        })}

        <button
          type="button"
          className="promo-side-action"
          onClick={onOpenHistory}
        >
          History
        </button>

        <button
          type="button"
          className="promo-side-action"
          onClick={handleRefreshClick}
        >
          <RefreshIcon
            width={13}
            height={13}
            className={cn(isRefreshing && 'promo-refresh-spin')}
          />
          <span>Refresh rewards</span>
        </button>
      </aside>

      <div className="promo-cards-grid">
        {filteredEvents.map((event) => (
          <button
            key={event.id}
            type="button"
            className="promo-event-card"
            style={{ background: event.gradient }}
            onClick={() => onSelectEvent(event)}
          >
            {event.badgeCount ? (
              <span className="promo-event-badge">{event.badgeCount}</span>
            ) : null}
            <span className="promo-event-tag">{event.brandTag}</span>
            <h3 className="promo-event-title">{event.title}</h3>
            <p className="promo-event-sub">{event.subtitle}</p>
            <span
              className="promo-event-highlight"
              style={{ color: event.accentColor }}
            >
              {event.highlight}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
