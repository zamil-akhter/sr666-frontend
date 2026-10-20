import { useEffect, useState } from 'react'
import type { AppRoutePath } from '@/constants'
import { cn } from '@/utils'
import { HOME_BANNERS } from '../constants/home.data'

export interface HomeBannerCarouselProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Auto-advancing promotional banner carousel with manual dot indicators.
 */
export function HomeBannerCarousel({ onNavigate }: HomeBannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HOME_BANNERS.length)
    }, 4500)

    return () => {
      window.clearInterval(timer)
    }
  }, [])

  const slide = HOME_BANNERS[activeIndex]

  return (
    <section className="home-carousel" aria-label="Featured promotions">
      <div className="home-banner" style={{ background: slide.gradient }}>
        <div className="home-banner-content">
          <span className="home-banner-eyebrow">{slide.eyebrow}</span>
          <h2 className="home-banner-title">{slide.title}</h2>
          <span className="home-banner-highlight">{slide.highlight}</span>
          <button
            type="button"
            className="home-banner-cta"
            onClick={() => onNavigate(slide.targetRoute)}
          >
            {slide.ctaLabel}
          </button>
        </div>

        {slide.badgeCount ? (
          <span className="home-banner-badge">{slide.badgeCount}</span>
        ) : null}
      </div>

      <div className="home-carousel-dots" role="tablist" aria-label="Banner slides">
        {HOME_BANNERS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Show slide ${index + 1}: ${item.title}`}
            className={cn(
              'home-carousel-dot',
              index === activeIndex && 'home-carousel-dot--active',
            )}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>
    </section>
  )
}
