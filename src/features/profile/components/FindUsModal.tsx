import { useEffect, useState } from 'react'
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
import './FindUsModal.css'

const OFFICIAL_DOMAINS = ['sr666.game', 'sr666.co', 'sr666.me'] as const

const MIRROR_URLS = [
  { id: 'url-1', label: 'Home URL1', url: 'www.sr666a.com' },
  { id: 'url-2', label: 'Home URL2', url: 'www.sr666b.com' },
  { id: 'url-3', label: 'Home URL3', url: 'www.sr666c.com' },
  { id: 'url-4', label: 'Home URL4', url: 'www.sr666d.com' },
] as const

export interface FindUsModalProps {
  onClose: () => void
}

/**
 * Displays backup official website domains, copyable mirror URLs, and app download shortcuts.
 */
export function FindUsModal({ onClose }: FindUsModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)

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

  async function copyText(key: string, text: string, message: string) {
    const success = await copyToClipboard(text)
    if (success) {
      setCopiedKey(key)
      setStatus(message)
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev))
      }, 1800)
    } else {
      setStatus('Could not copy to clipboard. Please try again.')
    }
  }

  function handleCopyAll() {
    const allUrls = [
      'Official website:',
      ...OFFICIAL_DOMAINS,
      '',
      ...MIRROR_URLS.map((item) => `${item.label}: ${item.url}`),
    ].join('\n')
    void copyText('all', allUrls, 'All official URLs copied to clipboard.')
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

            <p className="findus-official-heading">Official website</p>
            <div className="findus-official-list">
              {OFFICIAL_DOMAINS.map((domain) => (
                <span key={domain} className="findus-official-domain">
                  {domain}
                </span>
              ))}
            </div>

            <div className="findus-mirror-list">
              {MIRROR_URLS.map((item) => {
                const isCopied = copiedKey === item.id
                return (
                  <div key={item.id} className="findus-mirror-row">
                    <span className="findus-mirror-text">
                      <span className="findus-mirror-label">{item.label}</span>
                      <span className="findus-mirror-url">{item.url}</span>
                    </span>
                    <button
                      type="button"
                      className={cn(
                        'findus-copy-btn',
                        isCopied && 'findus-copy-btn--copied',
                      )}
                      aria-label={isCopied ? 'Copied' : `Copy ${item.url}`}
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
                    setStatus('Quick APP download will be available soon.')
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
                    setStatus('Speed APP download will be available soon.')
                  }
                >
                  <span>Speed APP(6.5M)</span>
                  <span className="findus-app-sub">Full package</span>
                </button>
              </span>
            </div>
          </section>

          {status ? (
            <p className="findus-status" role="status">
              {status}
            </p>
          ) : null}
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
