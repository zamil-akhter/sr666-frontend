import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  FindUsIcon,
  GiftIcon,
  GlobeIcon,
} from '@/components/ui'
import { cn, copyToClipboard } from '@/utils'
import { findUsApi } from '../api/findUs.api'
import type { FindUsLinkItem } from '../api/findUs.api'
import './FindUsModal.css'

export interface FindUsModalProps {
  onClose: () => void
}

function normalizeHref(raw: string): string {
  const trimmed = raw.trim()
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

/**
 * Displays official website domains, copyable mirror URLs loaded from GET /find-us,
 * and app download shortcuts.
 */
export function FindUsModal({ onClose }: FindUsModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [officialDomains, setOfficialDomains] = useState<FindUsLinkItem[]>([])
  const [mirrors, setMirrors] = useState<FindUsLinkItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  useEffect(() => {
    let cancelled = false
    findUsApi
      .getActiveLinks()
      .then((res) => {
        if (cancelled) return
        setOfficialDomains(res.data?.officialDomains ?? [])
        setMirrors(res.data?.mirrors ?? [])
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const message =
          err && typeof err === 'object' && 'message' in err
            ? String(err.message)
            : 'Failed to load official URLs.'
        toast.error(message)
        setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const hasAnyLinks = officialDomains.length > 0 || mirrors.length > 0

  async function copyText(key: string, text: string, message: string) {
    const success = await copyToClipboard(text)
    if (success) {
      setCopiedKey(key)
      toast.success(message)
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev))
      }, 1800)
    } else {
      toast.error('Could not copy to clipboard. Please try again.')
    }
  }

  function handleCopyAll() {
    if (!hasAnyLinks) {
      toast.info('No URLs available to copy yet.')
      return
    }
    const sections: string[] = []
    if (officialDomains.length > 0) {
      sections.push(
        'Official website:',
        ...officialDomains.map((item) => item.url),
      )
    }
    if (mirrors.length > 0) {
      if (sections.length > 0) sections.push('')
      sections.push(
        ...mirrors.map((item) =>
          item.label ? `${item.label}: ${item.url}` : item.url,
        ),
      )
    }
    void copyText(
      'all',
      sections.join('\n'),
      'All official URLs copied to clipboard.',
    )
  }

  return (
    <div
      className="findus-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="findus-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="findus-stack"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose()
          }
        }}
      >
        <div className="findus-card">
          <div className="findus-hero">
            <span className="findus-hero-icon" aria-hidden="true">
              <FindUsIcon width={22} height={22} />
            </span>
            <div className="findus-hero-copy">
              <h2 id="findus-modal-title" className="findus-title">
                Find us
              </h2>
              <p className="findus-subtitle">
                Save our official &amp; backup links for uninterrupted access
              </p>
            </div>
          </div>

          <div className="findus-alert">
            <span className="findus-alert-check" aria-hidden="true">
              <CheckIcon width={11} height={11} />
            </span>
            <span>
              In case a link cannot be opened on your network, switch to any
              verified backup mirror below!
            </span>
          </div>

          <section className="findus-box" aria-label="Save URL">
            <div className="findus-box-head">
              <span className="findus-box-title">
                <GlobeIcon
                  width={18}
                  height={18}
                  className="findus-title-icon"
                />
                <span>Verified Links</span>
              </span>

              <button
                type="button"
                className={cn(
                  'findus-copy-all',
                  copiedKey === 'all' && 'findus-copy-all--copied',
                )}
                disabled={isLoading || !hasAnyLinks}
                onClick={handleCopyAll}
              >
                {copiedKey === 'all' ? (
                  <CheckIcon width={13} height={13} />
                ) : (
                  <CopyIcon width={13} height={13} />
                )}
                <span>{copiedKey === 'all' ? 'Copied' : 'Copy all'}</span>
              </button>
            </div>

            {isLoading ? (
              <div className="findus-skeleton-group" aria-label="Loading official URLs" aria-busy="true">
                <div className="findus-group" aria-hidden="true">
                  <div className="findus-group-label">
                    <span className="sk sk-line sk-line--xs" style={{ width: 98 }} />
                    <span className="sk sk-pill" style={{ width: 54, height: 18 }} />
                  </div>
                  <div className="findus-official-list">
                    <span className="sk sk-pill" style={{ width: 176, height: 34 }} />
                    <span className="sk sk-pill" style={{ width: 152, height: 34 }} />
                  </div>
                </div>

                <div className="findus-group" aria-hidden="true">
                  <div className="findus-group-label">
                    <span className="sk sk-line sk-line--xs" style={{ width: 92 }} />
                    <span className="sk sk-pill" style={{ width: 28, height: 18 }} />
                  </div>
                  <div className="findus-mirror-list">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="findus-mirror-card">
                        <span className="sk sk-box" style={{ width: 28, height: 28 }} />
                        <div className="findus-mirror-body" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <span className="sk sk-line sk-line--xs" style={{ width: '36%' }} />
                          <span className="sk sk-line sk-line--sm" style={{ width: n === 2 ? '72%' : '84%' }} />
                        </div>
                        <span className="sk sk-box" style={{ width: 32, height: 32 }} />
                        <span className="sk sk-pill" style={{ width: 58, height: 32 }} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : !hasAnyLinks ? (
              <div className="findus-empty">
                <GlobeIcon width={28} height={28} className="findus-empty-icon" />
                <p className="findus-empty-text">
                  No official URLs have been added yet.
                </p>
              </div>
            ) : (
              <>
                {officialDomains.length > 0 ? (
                  <div className="findus-group">
                    <div className="findus-group-label">
                      <span>Official website</span>
                      <span className="findus-group-pill">Primary</span>
                    </div>
                    <div className="findus-official-list">
                      {officialDomains.map((item) => {
                        const isCopied = copiedKey === item.id
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={cn(
                              'findus-official-chip',
                              isCopied && 'findus-official-chip--copied',
                            )}
                            title={item.label || `Copy ${item.url}`}
                            onClick={() =>
                              void copyText(
                                item.id,
                                item.url,
                                `Copied "${item.url}" to clipboard.`,
                              )
                            }
                          >
                            <GlobeIcon width={14} height={14} />
                            <span className="findus-official-url">{item.url}</span>
                            <span className="findus-chip-action" aria-hidden="true">
                              {isCopied ? (
                                <CheckIcon width={12} height={12} />
                              ) : (
                                <CopyIcon width={12} height={12} />
                              )}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ) : null}

                {mirrors.length > 0 ? (
                  <div className="findus-group">
                    <div className="findus-group-label">
                      <span>Backup mirrors</span>
                      <span className="findus-group-pill findus-group-pill--mirror">
                        {mirrors.length}
                      </span>
                    </div>
                    <div className="findus-mirror-list">
                      {mirrors.map((item, index) => {
                        const isCopied = copiedKey === item.id
                        return (
                          <div key={item.id} className="findus-mirror-card">
                            <span className="findus-mirror-index" aria-hidden="true">
                              {String(index + 1).padStart(2, '0')}
                            </span>

                            <div className="findus-mirror-body">
                              <span className="findus-mirror-label">
                                {item.label || `Home URL${index + 1}`}
                              </span>
                              <span className="findus-mirror-url">{item.url}</span>
                            </div>

                            <div className="findus-mirror-actions">
                              <a
                                href={normalizeHref(item.url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="findus-open-btn"
                                aria-label={`Open ${item.url}`}
                              >
                                <svg
                                  width={13}
                                  height={13}
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="M15 3h6v6" />
                                  <path d="M10 14L21 3" />
                                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                </svg>
                              </a>
                              <button
                                type="button"
                                className={cn(
                                  'findus-copy-btn',
                                  isCopied && 'findus-copy-btn--copied',
                                )}
                                aria-label={
                                  isCopied ? 'Copied' : `Copy ${item.url}`
                                }
                                onClick={() =>
                                  void copyText(
                                    item.id,
                                    item.url,
                                    `Copied "${item.url}" to clipboard.`,
                                  )
                                }
                              >
                                {isCopied ? (
                                  <CheckIcon width={14} height={14} />
                                ) : (
                                  <CopyIcon width={14} height={14} />
                                )}
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </section>

          <section className="findus-box" aria-label="Download APP">
            <div className="findus-box-head">
              <span className="findus-box-title">
                <DownloadIcon
                  width={18}
                  height={18}
                  className="findus-title-icon"
                />
                <span>Download APP</span>
              </span>
            </div>

            <div className="findus-download-grid">
              <span className="findus-app-wrap">
                <span className="findus-hot-badge">Hot</span>
                <span className="findus-reward-badge">
                  <GiftIcon width={10} height={10} />
                  30-3,000
                </span>
                <button
                  type="button"
                  className="findus-app-btn findus-app-btn--primary"
                  onClick={() =>
                    toast.info('Quick APP download will be available soon.')
                  }
                >
                  <span>Quick APP(10Kb)</span>
                  <span className="findus-app-sub">
                    <CheckIcon width={11} height={11} />
                    Auto login
                  </span>
                </button>
              </span>

              <span className="findus-app-wrap">
                <span className="findus-reward-badge">
                  <GiftIcon width={10} height={10} />
                  30-3,000
                </span>
                <button
                  type="button"
                  className="findus-app-btn"
                  onClick={() =>
                    toast.info('Speed APP download will be available soon.')
                  }
                >
                  <span>Speed APP(6.5M)</span>
                  <span className="findus-app-sub">Full package</span>
                </button>
              </span>
            </div>
          </section>
        </div>

        <button
          type="button"
          className="findus-close"
          aria-label="Close Find us modal"
          onClick={onClose}
        >
          <CloseIcon width={20} height={20} />
        </button>
      </div>
    </div>
  )
}
