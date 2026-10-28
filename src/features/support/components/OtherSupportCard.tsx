import { useState } from 'react'
import type { ComponentType } from 'react'
import {
  Button,
  ChatBubbleIcon,
  CheckIcon,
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
          <ChatBubbleIcon width={20} height={20} style={{ color: 'var(--color-primary)' }} />
          <span>Other Support</span>
        </span>
      </div>

      <div className="support-channel-list">
        {SUPPORT_CHANNELS.map((channel) => {
          const Icon = CHANNEL_ICONS[channel.id]
          const isCopied = copiedId === channel.id

          return (
            <div key={channel.id} className="support-channel-row">
              <span className="support-channel-icon">
                <Icon width={42} height={42} />
              </span>

              <div className="support-channel-info">
                <p className="support-channel-nickname">
                  Nickname: <strong>{channel.nickname}</strong>
                </p>

                <span className="support-channel-handle-row">
                  <span className="support-channel-handle">{channel.handle}</span>
                  <button
                    type="button"
                    className={cn(
                      'support-copy-btn',
                      isCopied && 'support-copy-btn--copied',
                    )}
                    aria-label={isCopied ? 'Copied' : `Copy ${channel.handle}`}
                    onClick={() => void handleCopy(channel)}
                  >
                    {isCopied ? (
                      <CheckIcon width={14} height={14} />
                    ) : (
                      <CopyIcon width={14} height={14} />
                    )}
                  </button>
                </span>

                <p className="support-channel-time">
                  Online time: {channel.onlineTime}
                </p>
              </div>

              <Button
                className="support-contact-btn"
                onClick={() => onContact(channel)}
              >
                Contact
                <br />
                Now
              </Button>
            </div>
          )
        })}
      </div>
    </section>
  )
}
