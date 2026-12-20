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
          <h2 id="findus-modal-title" className="findus-title">
            <FindUsIcon
              width={22}
              height={22}
              className="findus-title-icon"
            />
            <span>Find us</span>
          </h2>

          <div className="findus-alert">
            <span className="findus-alert-check" aria-hidden="true">
              <CheckIcon width={11} height={11} />
            </span>
            <span>
              In case the website cannot be opened, please save our URL or email
              address to avoid losing your way home!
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
                <span>Save URL</span>
              </span>

              <button
                type="button"
                className="findus-copy-all"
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
              <p className="findus-empty-text">Loading official URLs...</p>
            ) : !hasAnyLinks ? (
              <p className="findus-empty-text">
                No official URLs have been added yet.
              </p>
            ) : (
              <>
                {officialDomains.length > 0 ? (
                  <>
                    <p className="findus-official-heading">Official website</p>
                    <div className="findus-official-list">
                      {officialDomains.map((item) => (
                        <span key={item.id} className="findus-official-domain">
                          {item.url}
                        </span>
                      ))}
                    </div>
                  </>
                ) : null}

                {mirrors.length > 0 ? (
                  <div className="findus-mirror-list">
                    {mirrors.map((item, index) => {
                      const isCopied = copiedKey === item.id
                      return (
                        <div key={item.id} className="findus-mirror-row">
                          <span className="findus-mirror-text">
                            <span className="findus-mirror-label">
                              {item.label || `Home URL${index + 1}`}
                            </span>
                            <span className="findus-mirror-url">{item.url}</span>
                          </span>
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
                      )
                    })}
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
