import { useCallback, useEffect, useState } from 'react'
import type { ComponentType } from 'react'
import { toast } from 'react-toastify'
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
import { supportChannelsApi } from '../api/supportChannels.api'
import { SupportPlatformEnum } from '../types/support.types'
import type { SupportChannelItem } from '../types/support.types'

const PLATFORM_ICONS: Record<SupportPlatformEnum, ComponentType<IconProps>> = {
  [SupportPlatformEnum.WHATSAPP]: WhatsAppIcon,
  [SupportPlatformEnum.TELEGRAM]: TelegramIcon,
  [SupportPlatformEnum.FACEBOOK]: FacebookIcon,
  [SupportPlatformEnum.INSTAGRAM]: InstagramIcon,
}

const PLATFORM_LABELS: Record<SupportPlatformEnum, string> = {
  [SupportPlatformEnum.WHATSAPP]: 'WhatsApp',
  [SupportPlatformEnum.TELEGRAM]: 'Telegram',
  [SupportPlatformEnum.FACEBOOK]: 'Facebook',
  [SupportPlatformEnum.INSTAGRAM]: 'Instagram',
}

export interface OtherSupportCardProps {
  onContact: (channel: SupportChannelItem) => void
  onCopy: (channel: SupportChannelItem, success: boolean) => void
}

/**
 * Displays active official social support channels fetched from GET /support-channels.
 */
export function OtherSupportCard({ onContact, onCopy }: OtherSupportCardProps) {
  const [channels, setChannels] = useState<SupportChannelItem[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const fetchChannels = useCallback(async (showToastOnError = false) => {
    setLoading(true)
    try {
      const res = await supportChannelsApi.listChannels()
      setChannels(res.data?.items ?? [])
    } catch (err) {
      setChannels([])
      if (showToastOnError) {
        toast.error(
          err instanceof Error
            ? err.message
            : 'Unable to load support channels right now.',
        )
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    supportChannelsApi
      .listChannels()
      .then((res) => {
        if (cancelled) return
        setChannels(res.data?.items ?? [])
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setChannels([])
        toast.error(
          err instanceof Error
            ? err.message
            : 'Unable to load support channels right now.',
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleCopy(channel: SupportChannelItem) {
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
          <span>Official</span>
        </span>
      </div>

      <div className="support-channel-list">
        {loading ? (
          [1, 2, 3].map((item) => (
            <div
              key={item}
              className="support-channel-row support-channel-skeleton"
              aria-hidden="true"
            >
              <div className="support-channel-top">
                <span className="sk sk-circle support-skeleton-circle" />
                <div className="support-channel-meta">
                  <div className="support-channel-title-row">
                    <span className="sk sk-line sk-line--md" style={{ width: '48%' }} />
                    <span className="sk sk-pill" style={{ width: 66, height: 19 }} />
                  </div>
                  <span className="sk sk-line sk-line--sm" style={{ width: '32%', marginTop: 4 }} />
                </div>
              </div>
              <div className="support-channel-actions">
                <span className="sk sk-pill support-skeleton-pill--wide" style={{ height: 36 }} />
                <span className="sk sk-pill support-skeleton-pill--btn" style={{ height: 36 }} />
              </div>
            </div>
          ))
        ) : channels.length === 0 ? (
          <div className="support-channel-empty">
            <p className="support-channel-empty-text">
              No official support channels are available right now.
            </p>
            <button
              type="button"
              className="help-empty-reset"
              onClick={() => void fetchChannels(true)}
            >
              Retry
            </button>
          </div>
        ) : (
          channels.map((channel) => {
            const Icon =
              PLATFORM_ICONS[channel.platform] ?? ChatBubbleIcon
            const platformLabel =
              PLATFORM_LABELS[channel.platform] ?? channel.platform
            const isCopied = copiedId === channel.id

            return (
              <div key={channel.id} className="support-channel-row">
                <div className="support-channel-top">
                  <span className="support-channel-icon">
                    <Icon width={40} height={40} />
                  </span>

                  <div className="support-channel-meta">
                    <div className="support-channel-title-row">
                      <p className="support-channel-nickname">
                        {channel.nickname}
                      </p>
                      <span className="support-platform-pill">
                        {platformLabel}
                      </span>
                    </div>
                    <p
                      className={cn(
                        'support-channel-time',
                        channel.isOnline
                          ? 'support-channel-time--online'
                          : 'support-channel-time--offline',
                      )}
                    >
                      <span
                        className={cn(
                          channel.isOnline
                            ? 'support-time-dot'
                            : 'support-offline-dot',
                        )}
                        aria-hidden="true"
                      />
                      <span>{channel.isOnline ? 'Online now' : 'Offline'}</span>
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
          })
        )}
      </div>
    </section>
  )
}
