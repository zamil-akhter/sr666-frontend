import { useEffect, useMemo, useState } from 'react'
import type { ComponentType } from 'react'
import {
  ChevronRightIcon,
  CloseIcon,
  FaqIcon,
  GamepadIcon,
  SearchIcon,
  WalletIcon,
  WithdrawIcon,
} from '@/components/ui'
import type { IconProps } from '@/components/ui'
import { useDebounce } from '@/hooks'
import { cn } from '@/utils'
import { faqApi } from '../api/faq.api'
import { FAQ_CATEGORIES, FAQ_ITEMS } from '../constants/support.data'
import { FaqCategoryEnum } from '../types/support.types'
import type { ApiFaqItem, FaqCategoryId, FaqItem } from '../types/support.types'

const API_CATEGORY_TO_TAB: Record<FaqCategoryEnum, FaqCategoryId> = {
  [FaqCategoryEnum.OTHER]: 'other',
  [FaqCategoryEnum.CASHOUT]: 'cashout',
  [FaqCategoryEnum.RELOAD]: 'reload',
  [FaqCategoryEnum.GAME]: 'game',
}

const CATEGORY_ICONS: Record<FaqCategoryId, ComponentType<IconProps>> = {
  other: FaqIcon,
  cashout: WithdrawIcon,
  reload: WalletIcon,
  game: GamepadIcon,
}

/**
 * Searchable FAQ section with category filter pills and expandable answers.
 */
export function HelpCenterCard() {
  const [activeCategory, setActiveCategory] = useState<FaqCategoryId>('other')
  const [query, setQuery] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [adminFaqs, setAdminFaqs] = useState<ApiFaqItem[]>([])
  const [isLoadingFaqs, setIsLoadingFaqs] = useState(true)
  const debouncedQuery = useDebounce(query.trim().toLowerCase(), 150)

  useEffect(() => {
    let cancelled = false
    faqApi
      .listFaqs()
      .then((res) => {
        if (cancelled) return
        setAdminFaqs(res.data?.items ?? [])
      })
      .catch(() => {
        // Keep built-in frontend FAQs available even if the API is unreachable.
      })
      .finally(() => {
        if (!cancelled) setIsLoadingFaqs(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const allFaqs = useMemo<FaqItem[]>(() => {
    const addedFaqs: FaqItem[] = [...adminFaqs]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((item) => ({
        id: `api:${item.id}`,
        categoryId: API_CATEGORY_TO_TAB[item.category] ?? 'other',
        question: item.question,
        answer: item.answer,
      }))
    return [...FAQ_ITEMS, ...addedFaqs]
  }, [adminFaqs])

  const filteredFaqs = useMemo(() => {
    return allFaqs.filter((item) => {
      const matchesCategory = debouncedQuery
        ? true
        : item.categoryId === activeCategory
      if (!matchesCategory) return false
      if (!debouncedQuery) return true
      return (
        item.question.toLowerCase().includes(debouncedQuery) ||
        item.answer.toLowerCase().includes(debouncedQuery)
      )
    })
  }, [activeCategory, allFaqs, debouncedQuery])

  return (
    <section className="support-card" aria-label="Help Center">
      <div className="help-card-body">
        <div className="help-header">
          <div className="help-title-row">
            <h2 className="help-title">Help Center</h2>
            {debouncedQuery ? (
              <span className="help-result-badge" aria-live="polite">
                {filteredFaqs.length}{' '}
                {filteredFaqs.length === 1 ? 'result' : 'results'}
              </span>
            ) : null}
          </div>

          <div className={cn('help-search', query && 'help-search--filled')}>
            <span className="help-search-icon-wrap" aria-hidden="true">
              <SearchIcon width={17} height={17} className="help-search-icon" />
            </span>
            <input
              type="search"
              className="help-search-input"
              placeholder="Enter your question..."
              aria-label="Search help center questions"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? (
              <button
                type="button"
                className="help-search-clear"
                aria-label="Clear search"
                onClick={() => setQuery('')}
              >
                <CloseIcon width={13} height={13} />
              </button>
            ) : null}
          </div>
        </div>

        <div className="help-categories" role="tablist" aria-label="FAQ categories">
          {FAQ_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.id]
            const isActive = !debouncedQuery && activeCategory === category.id

            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={cn(
                  'help-category-pill',
                  isActive && 'help-category-pill--active',
                )}
                onClick={() => {
                  setActiveCategory(category.id)
                  setQuery('')
                  setExpandedId(null)
                }}
              >
                <Icon width={16} height={16} />
                <span>{category.label}</span>
              </button>
            )
          })}
        </div>

        <div className="help-faq-list">
          {filteredFaqs.length === 0 ? (
            <div className="help-empty">
              <p className="help-empty-text">
                No matching questions found for &ldquo;{query}&rdquo;.
              </p>
              <button
                type="button"
                className="help-empty-reset"
                onClick={() => setQuery('')}
              >
                Clear search
              </button>
            </div>
          ) : (
            filteredFaqs.map((item, index) => {
              const isOpen = expandedId === item.id

              return (
                <div key={item.id} className="help-faq-item">
                  <button
                    type="button"
                    className="help-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setExpandedId((prev) => (prev === item.id ? null : item.id))
                    }
                  >
                    <span>
                      {index + 1}. {item.question}
                    </span>
                    <ChevronRightIcon
                      width={18}
                      height={18}
                      className={cn(
                        'help-faq-chevron',
                        isOpen && 'help-faq-chevron--open',
                      )}
                    />
                  </button>
                  {isOpen ? (
                    <p className="help-faq-answer">{item.answer}</p>
                  ) : null}
                </div>
              )
            })
          )}

          {isLoadingFaqs ? (
            [1, 2].map((n) => (
              <div key={`faq-sk-${n}`} className="help-faq-item help-faq-skeleton" aria-hidden="true">
                <span className="sk sk-line sk-line--md" style={{ width: n === 1 ? '74%' : '58%' }} />
                <span className="sk sk-circle" style={{ width: 18, height: 18 }} />
              </div>
            ))
          ) : null}
        </div>
      </div>
    </section>
  )
}
