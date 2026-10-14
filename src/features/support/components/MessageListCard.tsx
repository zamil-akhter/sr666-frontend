import type { MessageItem } from '../types/support.types'

export interface MessageListCardProps {
  title: string
  items: readonly MessageItem[]
}

/**
 * Displays feed entries for News, Notice, and Marquee tabs.
 */
export function MessageListCard({ title, items }: MessageListCardProps) {
  return (
    <section className="support-card" aria-label={title}>
      <div className="support-card-head">
        <span className="support-section-tab">{title}</span>
      </div>

      <div className="message-list">
        {items.map((item) => (
          <article key={item.id} className="message-row">
            <div className="message-row-head">
              <h3 className="message-title">
                {item.unread ? (
                  <span className="message-dot" aria-label="Unread" />
                ) : null}
                <span>{item.title}</span>
              </h3>
              <span className="message-time">{item.timestamp}</span>
            </div>
            <p className="message-summary">{item.summary}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
