import { useMemo, useState } from 'react'
import {
  CrownIcon,
  GridIcon,
  RecordsIcon,
  RefreshIcon,
  WalletIcon,
} from '@/components/ui'
import { cn } from '@/utils'
import { PROMO_CATEGORIES, PROMO_EVENTS } from '../constants/promo.data'
import type { PromoCategoryId, PromoEventCard } from '../types/promo.types'

export interface PromoEventsTabProps {
  onSelectEvent: (event: PromoEventCard) => void
  onOpenHistory: () => void
  onRefresh: () => void
}

function renderCategoryIcon(categoryId: PromoCategoryId) {
  switch (categoryId) {
    case 'cooperate':
      return <CrownIcon width={16} height={16} />
    case 'wallet':
      return <WalletIcon width={16} height={16} />
    case 'all':
    default:
      return <GridIcon width={16} height={16} />
  }
}

/**
 * Event promotion tab featuring a structured category filter card and banner grid.
 */
export function PromoEventsTab({
  onSelectEvent,
  onOpenHistory,
  onRefresh,
}: PromoEventsTabProps) {
  const [activeCategory, setActiveCategory] = useState<PromoCategoryId>('all')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const categoryCounts = useMemo(() => {
    const counts: Record<PromoCategoryId, number> = {
      all: PROMO_EVENTS.length,
      cooperate: 0,
      wallet: 0,
    }
    for (const event of PROMO_EVENTS) {
      counts[event.category] += 1
    }
    return counts
  }, [])

  const activeCategoryLabel =
    PROMO_CATEGORIES.find((cat) => cat.id === activeCategory)?.label ?? 'All'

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
        <span className="promo-sidebar-heading">Categories</span>

        <div className="promo-cat-list" role="group" aria-label="Filter promotions">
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
                <span className="promo-cat-icon" aria-hidden="true">
                  {renderCategoryIcon(category.id)}
                </span>
                <span className="promo-cat-label">{category.label}</span>
                <span className="promo-cat-count" aria-hidden="true">
                  {categoryCounts[category.id]}
                </span>
              </button>
            )
          })}
        </div>

        <hr className="promo-side-divider" aria-hidden="true" />

        <span className="promo-sidebar-heading">Quick Actions</span>

        <div className="promo-side-actions">
          <button
            type="button"
            className="promo-side-action"
            onClick={onOpenHistory}
          >
            <RecordsIcon width={14} height={14} />
            <span>History</span>
          </button>

          <button
            type="button"
            className="promo-side-action"
            onClick={handleRefreshClick}
          >
            <RefreshIcon
              width={14}
              height={14}
              className={cn(isRefreshing && 'promo-refresh-spin')}
            />
            <span>Refresh</span>
          </button>
        </div>
      </aside>

      <div className="promo-events-main">
        <div className="promo-results-bar">
          <h2 className="promo-results-title">
            {activeCategory === 'all' ? 'All Promotions' : activeCategoryLabel}
          </h2>
          <span className="promo-results-count">
            {filteredEvents.length} {filteredEvents.length === 1 ? 'offer' : 'offers'}
          </span>
        </div>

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
    </div>
  )
}
