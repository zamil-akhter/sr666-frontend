import { useState } from 'react'
import type { ComponentType } from 'react'
import {
  Button,
  ChatBubbleIcon,
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  FacebookIcon,
  InstagramIcon,
  TelegramIcon,
  WhatsAppIcon,
} from '@/components/ui'
import type { IconProps } from '@/components/ui'
import { cn, copyToClipboard } from '@/utils'
import { SUPPORT_CHANNELS } from '../constants/support.data'
import type { SupportChannel, SupportChannelId } from '../types/support.types'

const CHANNEL_ICONS: Record<SupportChannelId, ComponentType<IconProps>> = {
  whatsapp: WhatsAppIcon,
  facebook: FacebookIcon,
  telegram: TelegramIcon,
  instagram: InstagramIcon,
}

export interface OtherSupportCardProps {
  onContact: (channel: SupportChannel) => void
  onCopy: (channel: SupportChannel, success: boolean) => void
}

/**
 * Displays official social support channels with copy-to-clipboard handles.
 */
export function OtherSupportCard({ onContact, onCopy }: OtherSupportCardProps) {
  const [copiedId, setCopiedId] = useState<SupportChannelId | null>(null)

  async function handleCopy(channel: SupportChannel) {
    const success = await copyToClipboard(channel.handle)
    if (success) {
      setCopiedId(channel.id)
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === channel.id ? null : prev))
      }, 1800)
    }
    onCopy(channel, success)
  }

  return (
    <section className="support-card" aria-label="Other Support">
      <div className="support-card-head">
        <span className="support-section-tab">
          <span className="support-section-icon" aria-hidden="true">
            <ChatBubbleIcon width={17} height={17} />
          </span>
          <span>Other Support</span>
        </span>
        <span className="support-live-badge">
          <span className="support-live-dot" aria-hidden="true" />
          <span>Official</span>
        </span>
      </div>

      <div className="support-channel-list">
        {SUPPORT_CHANNELS.map((channel) => {
          const Icon = CHANNEL_ICONS[channel.id]
          const isCopied = copiedId === channel.id

          return (
            <div key={channel.id} className="support-channel-row">
              <div className="support-channel-top">
                <span className="support-channel-icon">
                  <Icon width={40} height={40} />
                </span>

                <div className="support-channel-meta">
                  <p className="support-channel-nickname">{channel.nickname}</p>
                  <p className="support-channel-time">
                    <span className="support-time-dot" aria-hidden="true" />
                    <span>Online: {channel.onlineTime}</span>
                  </p>
                </div>
              </div>

              <div className="support-channel-actions">
                <button
                  type="button"
                  className={cn(
                    'support-handle-chip',
                    isCopied && 'support-handle-chip--copied',
                  )}
                  aria-label={isCopied ? 'Copied' : `Copy ${channel.handle}`}
                  onClick={() => void handleCopy(channel)}
                >
                  <span className="support-channel-handle">
                    {isCopied ? 'Copied!' : channel.handle}
                  </span>
                  <span className="support-copy-icon" aria-hidden="true">
                    {isCopied ? (
                      <CheckIcon width={14} height={14} />
                    ) : (
                      <CopyIcon width={14} height={14} />
                    )}
                  </span>
                </button>

                <Button
                  className="support-contact-btn"
                  onClick={() => onContact(channel)}
                >
                  <span>Contact Now</span>
                  <ChevronRightIcon width={14} height={14} />
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
