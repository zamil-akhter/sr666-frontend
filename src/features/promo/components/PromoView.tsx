import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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

interface IndicatorMetrics {
  left: number
  width: number
}

function getInitialPromoTab(): PromoTabId {
  if (typeof window === 'undefined') return 'event'
  const requested = new URLSearchParams(window.location.search).get('tab')
  const matched = PROMO_TABS.find((tab) => tab.id === requested)
  return matched ? matched.id : 'event'
}

/**
 * Responsive Promotions screen with elastic sliding tabs, category filters, and reward views.
 */
export function PromoView({ onNavigate }: PromoViewProps) {
  const [activeTab, setActiveTab] = useState<PromoTabId>(getInitialPromoTab)
  const tabsListRef = useRef<HTMLDivElement | null>(null)
  const tabButtonRefs = useRef<Partial<Record<PromoTabId, HTMLButtonElement | null>>>({})
  const indicatorRef = useRef<HTMLSpanElement | null>(null)
  const prevMetricsRef = useRef<IndicatorMetrics | null>(null)
  const indicatorAnimRef = useRef<Animation | null>(null)
  const activeTabRef = useRef<PromoTabId>(activeTab)

  useLayoutEffect(() => {
    activeTabRef.current = activeTab
    const activeButton = tabButtonRefs.current[activeTab]
    const indicator = indicatorRef.current
    if (!activeButton || !indicator) return

    const nextMetrics: IndicatorMetrics = {
      left: activeButton.offsetLeft,
      width: activeButton.offsetWidth,
    }

    const prevMetrics = prevMetricsRef.current
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    // Snap immediately on initial mount or when reduced motion is requested.
    if (!prevMetrics || prefersReducedMotion) {
      indicator.style.transform = `translateX(${nextMetrics.left}px)`
      indicator.style.width = `${nextMetrics.width}px`
      indicator.style.opacity = '1'
      prevMetricsRef.current = nextMetrics
      return
    }

    // If an animation is already running (rapid switching), sample its current visual geometry.
    let startLeft = prevMetrics.left
    let startWidth = prevMetrics.width
    const listRect = tabsListRef.current?.getBoundingClientRect()
    const scrollLeft = tabsListRef.current?.scrollLeft ?? 0

    if (indicatorAnimRef.current && listRect) {
      const currentRect = indicator.getBoundingClientRect()
      startLeft = currentRect.left - listRect.left + scrollLeft
      startWidth = currentRect.width
      indicatorAnimRef.current.cancel()
    }

    const startRight = startLeft + startWidth
    const nextRight = nextMetrics.left + nextMetrics.width
    const movingRight = nextMetrics.left >= startLeft

    // Lead edge shoots ahead while the trailing edge follows to create an elastic stretch.
    const midLeft = movingRight
      ? startLeft + (nextMetrics.left - startLeft) * 0.18
      : startLeft + (nextMetrics.left - startLeft) * 0.88
    const midRight = movingRight
      ? startRight + (nextRight - startRight) * 0.88
      : startRight + (nextRight - startRight) * 0.18
    const midWidth = Math.max(24, midRight - midLeft)

    // Keep final inline styles synced so the indicator stays put after animation completes.
    indicator.style.transform = `translateX(${nextMetrics.left}px)`
    indicator.style.width = `${nextMetrics.width}px`
    indicator.style.opacity = '1'

    if (typeof indicator.animate === 'function') {
      indicatorAnimRef.current = indicator.animate(
        [
          {
            transform: `translateX(${startLeft}px)`,
            width: `${startWidth}px`,
          },
          {
            transform: `translateX(${midLeft}px)`,
            width: `${midWidth}px`,
            offset: 0.38,
          },
          {
            transform: `translateX(${nextMetrics.left}px)`,
            width: `${nextMetrics.width}px`,
          },
        ],
        {
          duration: 420,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        },
      )
      indicatorAnimRef.current.onfinish = () => {
        indicatorAnimRef.current = null
      }
      indicatorAnimRef.current.oncancel = () => {
        indicatorAnimRef.current = null
      }
    }

    prevMetricsRef.current = nextMetrics
  }, [activeTab])

  useEffect(() => {
    const activeButton = tabButtonRefs.current[activeTab]
    activeButton?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    })
  }, [activeTab])

  useEffect(() => {
    const tabsEl = tabsListRef.current
    if (!tabsEl) return

    function syncIndicatorPosition() {
      if (indicatorAnimRef.current) return
      const btn = tabButtonRefs.current[activeTabRef.current]
      const indicator = indicatorRef.current
      if (!btn || !indicator) return
      const metrics: IndicatorMetrics = {
        left: btn.offsetLeft,
        width: btn.offsetWidth,
      }
      indicator.style.transform = `translateX(${metrics.left}px)`
      indicator.style.width = `${metrics.width}px`
      prevMetricsRef.current = metrics
    }

    const observer = new ResizeObserver(syncIndicatorPosition)
    observer.observe(tabsEl)
    window.addEventListener('resize', syncIndicatorPosition)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', syncIndicatorPosition)
      indicatorAnimRef.current?.cancel()
    }
  }, [])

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

        <div
          ref={tabsListRef}
          className="promo-tabs"
          role="tablist"
          aria-label="Promotion tabs"
        >
          <span
            ref={indicatorRef}
            className="promo-tab-indicator"
            aria-hidden="true"
          />

          {PROMO_TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                ref={(node) => {
                  tabButtonRefs.current[tab.id] = node
                }}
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

      <div key={activeTab} className="promo-content-stage">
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
    </div>
  )
}
