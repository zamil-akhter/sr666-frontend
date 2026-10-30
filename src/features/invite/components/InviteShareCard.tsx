import { useRef, useState } from 'react'
import {
  CheckIcon,
  CopyIcon,
  FacebookIcon,
  InstagramIcon,
  InviteIcon,
  WhatsAppIcon,
} from '@/components/ui'
import { cn, copyToClipboard } from '@/utils'
import { REFERRAL_DOMAINS } from '../constants/invite.data'

export interface InviteShareCardProps {
  onNotify: (message: string) => void
}

/**
 * Referral QR code card with domain switcher, copy button, and social share shortcuts.
 */
export function InviteShareCard({ onNotify }: InviteShareCardProps) {
  const [selectedUrl, setSelectedUrl] = useState<string>(REFERRAL_DOMAINS[0])
  const [copied, setCopied] = useState(false)
  const qrSvgRef = useRef<SVGSVGElement | null>(null)

  async function copyLink(message = 'Referral link copied to clipboard.') {
    const success = await copyToClipboard(selectedUrl)
    if (success) {
      setCopied(true)
      onNotify(message)
      window.setTimeout(() => setCopied(false), 1800)
    } else {
      onNotify('Could not copy referral link. Please try again.')
    }
  }

  function handleSaveQr() {
    const svgEl = qrSvgRef.current
    if (!svgEl) return
    const serialized = new XMLSerializer().serializeToString(svgEl)
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'sr666-invite-qr.svg'
    anchor.click()
    URL.revokeObjectURL(url)
    onNotify('QR image downloaded.')
  }

  async function handleNativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join SR666',
          text: 'Join SR666 and earn starter bonuses!',
          url: selectedUrl,
        })
        return
      } catch {
        // User dismissed share dialog or share failed; fall back silently.
      }
    }
    await copyLink('Share link copied to clipboard.')
  }

  function handleSocialShare(platform: 'whatsapp' | 'facebook' | 'instagram') {
    const encoded = encodeURIComponent(selectedUrl)
    if (platform === 'whatsapp') {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`Join SR666: ${selectedUrl}`)}`,
        '_blank',
        'noopener,noreferrer',
      )
      return
    }
    if (platform === 'facebook') {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
        '_blank',
        'noopener,noreferrer',
      )
      return
    }
    void copyLink('Referral link copied — paste it into your Instagram bio or story.')
  }

  return (
    <section className="invite-card" aria-label="QR code and referral link">
      <div className="invite-share-grid">
        <div className="invite-qr-box">
          <svg
            ref={qrSvgRef}
            width={88}
            height={88}
            viewBox="0 0 29 29"
            role="img"
            aria-label="SR666 referral QR code"
          >
            <rect width="29" height="29" fill="#ffffff" />
            {/* Corner finder squares */}
            <path
              fill="#0a2623"
              fillRule="evenodd"
              d="M1 1h7v7H1V1zm1 1v5h5V2H2zm1 1h3v3H3V3zM21 1h7v7h-7V1zm1 1v5h5V2h-5zm1 1h3v3h-3V3zM1 21h7v7H1v-7zm1 1v5h5v-5H2zm1 1h3v3H3v-3z"
            />
            {/* Deterministic decorative matrix modules */}
            <path
              fill="#0a2623"
              d="M10 1h2v2h-2zm4 0h1v3h-1zm3 1h2v1h-2zm-7 3h3v1h-3zm5 1h2v2h-2zm4 1h1v2h-1zM1 10h2v2H1zm4 0h1v3H5zm3 1h2v2H8zm4-1h2v1h-2zm4 1h3v2h-3zm5-1h2v3h-2zm4 1h2v1h-2zM2 14h2v2H2zm5 0h2v2H7zm4-1h3v3h-3zm5 1h1v2h-1zm3 0h3v2h-3zm5 1h2v2h-2zM1 18h3v1H1zm5 0h2v2H6zm4-1h2v2h-2zm4 1h2v2h-2zm4-1h2v1h-2zm3 1h3v2h-3zm4 0h2v1h-2zM10 21h1v3h-1zm3 0h2v2h-2zm4 0h2v3h-2zm4 1h2v1h-2zm4-1h2v3h-2zM10 26h2v2h-2zm4-1h2v3h-2zm4 1h3v2h-3zm5-1h2v2h-2z"
            />
          </svg>
          <button
            type="button"
            className="invite-save-btn"
            onClick={handleSaveQr}
          >
            Save Image
          </button>
        </div>

        <div className="invite-share-right">
          <div className="invite-link-bar">
            <select
              className="invite-domain-select"
              aria-label="Select referral domain"
              value={selectedUrl}
              onChange={(event) => setSelectedUrl(event.target.value)}
            >
              {REFERRAL_DOMAINS.map((url) => (
                <option key={url} value={url}>
                  {url}
                </option>
              ))}
            </select>

            <button
              type="button"
              className={cn(
                'invite-copy-btn',
                copied && 'invite-copy-btn--copied',
              )}
              aria-label={copied ? 'Copied' : 'Copy referral link'}
              onClick={() => void copyLink()}
            >
              {copied ? (
                <CheckIcon width={15} height={15} />
              ) : (
                <CopyIcon width={15} height={15} />
              )}
            </button>
          </div>

          <div className="invite-social-grid">
            <button
              type="button"
              className="invite-social-btn"
              onClick={() => void handleNativeShare()}
            >
              <span className="invite-share-icon-circle">
                <InviteIcon width={18} height={18} />
              </span>
              <span>Share</span>
            </button>

            <button
              type="button"
              className="invite-social-btn"
              onClick={() => handleSocialShare('whatsapp')}
            >
              <WhatsAppIcon width={36} height={36} />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              className="invite-social-btn"
              onClick={() => handleSocialShare('facebook')}
            >
              <FacebookIcon width={36} height={36} />
              <span>Facebook</span>
            </button>

            <button
              type="button"
              className="invite-social-btn"
              onClick={() => handleSocialShare('instagram')}
            >
              <InstagramIcon width={36} height={36} />
              <span>Instagram</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
