import {
  ChevronLeftIcon,
  FacebookIcon,
  InstagramIcon,
  TelegramIcon,
  WhatsAppIcon,
} from '@/components/ui'
import { env } from '@/config/env'
import { ROUTES } from '@/constants'
import type { AppRoutePath } from '@/constants'
import './AppFooter.css'

interface FooterLink {
  label: string
  path: AppRoutePath
}

interface FooterGroup {
  title: string
  links: readonly FooterLink[]
}

const FOOTER_GROUPS: readonly FooterGroup[] = [
  {
    title: 'Casino',
    links: [
      { label: 'Mission', path: ROUTES.PROMO },
      { label: 'Rebate', path: ROUTES.PROMO },
      { label: 'Unclaimed', path: ROUTES.PROMO },
      { label: 'VIP', path: ROUTES.PROFILE },
      { label: 'Invite', path: ROUTES.PROMO },
      { label: 'Event', path: ROUTES.PROMO },
      { label: 'Fund', path: ROUTES.PROFILE },
    ],
  },
  {
    title: 'Games',
    links: [
      { label: 'Hot', path: ROUTES.HOME },
      { label: 'Slot', path: ROUTES.HOME },
      { label: 'Blockchain', path: ROUTES.HOME },
      { label: 'Cards', path: ROUTES.HOME },
      { label: 'Sports', path: ROUTES.HOME },
      { label: 'Live', path: ROUTES.HOME },
      { label: 'Fishing', path: ROUTES.HOME },
      { label: 'Demo', path: ROUTES.LOGIN },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Online Support', path: ROUTES.SUPPORT },
      { label: 'Help Center', path: ROUTES.SUPPORT },
      { label: 'Reward Feedback', path: ROUTES.PROFILE },
    ],
  },
] as const

const SOCIAL_LINKS = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    url: 'https://whatsapp.com/channel/0029Vb96R4EFy72EnJPsDx0n',
    Icon: WhatsAppIcon,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    url: 'https://www.facebook.com/share/1HvhSzdjT8/',
    Icon: FacebookIcon,
  },
  {
    id: 'telegram',
    label: 'Telegram',
    url: 'https://t.me/developerzamil',
    Icon: TelegramIcon,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com/zamilakhter.ai/',
    Icon: InstagramIcon,
  },
] as const

export interface AppFooterProps {
  onNavigate: (path: AppRoutePath) => void
}

/**
 * Responsive site footer featuring quick category links, responsible gaming badge,
 * social channels, compliance note, and smooth scroll-to-top button.
 */
export function AppFooter({ onNavigate }: AppFooterProps) {
  const currentYear = new Date().getFullYear()

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-top">
          <div className="site-footer-brand-block">
            <span className="site-footer-brand">
              <span className="site-footer-brand-mark" aria-hidden="true">
                SR666
              </span>
              <span>{env.appName}</span>
            </span>
            <p className="site-footer-tagline">
              Modern multi-category gaming hub with 24/7 support, transparent
              records, and fast account controls.
            </p>
          </div>

          <div className="site-footer-columns">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title}>
                <h3 className="site-footer-heading">{group.title}</h3>
                <ul className="site-footer-list">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <button
                        type="button"
                        className="site-footer-link"
                        onClick={() => onNavigate(link.path)}
                      >
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="site-footer-trust">
          <div className="site-footer-meta-box">
            <div className="site-footer-meta-label">
              <span className="site-footer-meta-title">License Compliance</span>
              <span className="site-footer-meta-sub">
                Responsible gaming &amp; age verification
              </span>
            </div>
            <span className="site-footer-age-badge" aria-label="18 plus only">
              18+
            </span>
          </div>

          <div className="site-footer-meta-box">
            <div className="site-footer-meta-label">
              <span className="site-footer-meta-title">Contact us</span>
              <span className="site-footer-meta-sub">
                Official community channels
              </span>
            </div>
            <div className="site-footer-socials">
              {SOCIAL_LINKS.map(({ id, label, url, Icon }) => (
                <a
                  key={id}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="site-footer-social-link"
                  aria-label={label}
                >
                  <Icon width={34} height={34} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <p className="site-footer-disclaimer">
          {env.appName} provides an online entertainment experience covering
          slots, blockchain titles, live cards, fishing, lottery, and sports.
          Please play responsibly. Access is strictly limited to users aged 18
          and older, and all licensing details should be verified against your
          jurisdiction.
        </p>

        <div className="site-footer-bottom">
          <div className="site-footer-copyright">
            <span className="site-footer-copy-brand">{env.appName}</span>
            <span aria-hidden="true">|</span>
            <span>
              &copy; {currentYear} {env.appName}. All rights reserved.
            </span>
          </div>

          <button
            type="button"
            className="site-footer-top-btn"
            aria-label="Scroll back to top"
            onClick={scrollToTop}
          >
            <ChevronLeftIcon
              width={14}
              height={14}
              className="site-footer-top-icon"
            />
            <span>TOP</span>
          </button>
        </div>
      </div>
    </footer>
  )
}
