import type { SVGProps } from 'react'

export interface IconProps extends SVGProps<SVGSVGElement> {
  filled?: boolean
}

const baseProps: SVGProps<SVGSVGElement> = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export function HomeIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <path d="M12.71 2.29a1 1 0 0 0-1.42 0l-9 8.5A1 1 0 0 0 3 12.5h1.5V20a1.5 1.5 0 0 0 1.5 1.5h3.5a.5.5 0 0 0 .5-.5v-5.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V21a.5.5 0 0 0 .5.5H18A1.5 1.5 0 0 0 19.5 20v-7.5H21a1 1 0 0 0 .71-1.71l-9-8.5z" />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  )
}

export function GiftIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} {...props}>
        <path
          d="M7.5 8a2.5 2.5 0 1 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 1 1 0 5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        />
        <rect x="2.5" y="7.5" width="8.5" height="4.5" rx="1" fill="currentColor" stroke="none" />
        <rect x="13" y="7.5" width="8.5" height="4.5" rx="1" fill="currentColor" stroke="none" />
        <path d="M4 13.5h7V21H6a2 2 0 0 1-2-2v-5.5z" fill="currentColor" stroke="none" />
        <path d="M13 13.5h7V19a2 2 0 0 1-2 2h-5v-7.5z" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 1 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 1 1 0 5" />
    </svg>
  )
}

export function WalletIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <path d="M5 3a2 2 0 0 0-2 2v1h14V5a2 2 0 0 0-2-2H5z" />
        <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h14A2.5 2.5 0 0 1 21 8.5V10h-5.5a2.5 2.5 0 0 0 0 5H21v3.5A2.5 2.5 0 0 1 18.5 21h-14A2.5 2.5 0 0 1 2 18.5v-10A1.5 1.5 0 0 1 3 7.5z" />
        <path
          fillRule="evenodd"
          d="M15.5 11.2h5.5a1 1 0 0 1 1 1v.6a1 1 0 0 1-1 1h-5.5a1.3 1.3 0 0 1 0-2.6zm1.1 1.3a.65.65 0 1 0 0-.01z"
        />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
      <path d="M3 7h16a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h6" />
      <circle cx="16.5" cy="12" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function SupportIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} {...props}>
        <path d="M4 14v-2a8 8 0 0 1 16 0v2" strokeWidth={2.2} />
        <rect x="2.5" y="12.5" width="4.5" height="6.8" rx="1.8" fill="currentColor" stroke="none" />
        <rect x="17" y="12.5" width="4.5" height="6.8" rx="1.8" fill="currentColor" stroke="none" />
        <path d="M17.8 19a3 3 0 0 1-3 3H12" strokeWidth={2} />
        <circle cx="12" cy="22" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="13" width="3.5" height="6" rx="1.5" />
      <rect x="17.5" y="13" width="3.5" height="6" rx="1.5" />
      <path d="M17.5 19a3 3 0 0 1-3 3H12" />
    </svg>
  )
}

export function UserIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <circle cx="12" cy="8" r="4.25" />
        <path d="M4.2 20.5a7.8 7.8 0 0 1 15.6 0 .8.8 0 0 1-.8.8H5a.8.8 0 0 1-.8-.8z" />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </svg>
  )
}

export function WithdrawIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
      <circle cx="12" cy="12" r="2.75" />
      <path d="M6.5 9.5h.01M17.5 14.5h.01" />
    </svg>
  )
}

export function PiggyBankIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M19 11c0-3.3-3.1-6-7-6s-7 2.7-7 6c0 1.8.9 3.4 2.4 4.5L7 19h3l.5-1.5c.5.1 1 .1 1.5.1s1 0 1.5-.1L14 19h3l-.4-3.5c1.1-.8 1.9-2 2.2-3.3H21v-2h-2z" />
      <circle cx="9.5" cy="10.5" r="0.75" fill="currentColor" stroke="none" />
      <path d="M10.5 7.5h3" />
    </svg>
  )
}

export function FundIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
      <path d="M3 16c1.5-1 3.2-1 4.8.2L10 18h4l2.2-1.8c1.6-1.2 3.3-1.2 4.8-.2" />
      <path d="M3 16l2 4h14l2-4" />
    </svg>
  )
}

export function RecordsIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
      <path d="M9 10h6M9 14h4M15.5 14v4M13.5 16h4" />
    </svg>
  )
}

export function ManageCardIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M2.5 9.5h19" />
      <circle cx="16.5" cy="14.5" r="2.2" />
      <path d="M6.5 14.5h4" />
    </svg>
  )
}

export function InviteIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <circle cx="9" cy="8" r="3.8" />
        <path d="M2.6 19.8a6.4 6.4 0 0 1 12.8 0 .7.7 0 0 1-.7.7H3.3a.7.7 0 0 1-.7-.7z" />
        <path d="M16 8.5l5.4-2.2a.6.6 0 0 1 .8.55v6.3a.6.6 0 0 1-.8.55L16 11.5z" />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 19.5a6 6 0 0 1 12 0" />
      <path d="M16 9l5-2v6l-5-2z" />
    </svg>
  )
}

export function ProfileEditIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="9.5" cy="8" r="3.5" />
      <path d="M3 19.5a6.5 6.5 0 0 1 9.5-5.7" />
      <path d="M15.5 17.5l4-4 1.8 1.8-4 4-2.3.5z" />
    </svg>
  )
}

export function ShieldCheckIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M12 3l7.5 3v5.5c0 4.6-3.1 8.5-7.5 9.5-4.4-1-7.5-4.9-7.5-9.5V6L12 3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  )
}

export function FindUsIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21" />
      <path d="M8 12V9.5h2V12M11.5 12V8.5h1.5V12" />
    </svg>
  )
}

export function GlobeIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  )
}

export function FaqIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.9c0 1.6-2.3 2.1-2.3 3.6" />
      <circle cx="12" cy="17.25" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function FeedbackIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="3" y="4" width="16" height="16" rx="2" />
      <path d="M9 15l9.5-9.5a1.4 1.4 0 0 1 2 2L11 17l-3 .8z" />
    </svg>
  )
}

export function DeviceIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="2.5" y="4.5" width="13" height="9.5" rx="1.5" />
      <path d="M6.5 17.5h5M9 14v3.5" />
      <rect x="16" y="9" width="5.5" height="9.5" rx="1" />
      <path d="M18.75 16.5h.01" />
    </svg>
  )
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
    </svg>
  )
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.5 12h-2M21.5 12h-2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
    </svg>
  )
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  )
}

export function LockIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

export function EyeIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
    </svg>
  )
}

export function EyeOffIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M3 3l18 18" />
      <path d="M10.6 5.7A10.7 10.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17.2 17.2 0 0 1-3 3.9" />
      <path d="M6.4 6.5C4 8.2 2.5 12 2.5 12s3.5 6.5 9.5 6.5a9.4 9.4 0 0 0 4.4-1.1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function CodeBadgeIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 9.5v5M12 11a1.5 1.5 0 0 1 3 0c0 1.2-2.5 1.8-3 3.5h3" />
    </svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...baseProps} strokeWidth={2.6} {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

export function GoogleIcon(props: IconProps) {
  return (
    <svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="#4285F4"
        d="M21.8 12.23c0-.71-.06-1.4-.18-2.05H12v3.88h5.5a4.7 4.7 0 0 1-2.04 3.09v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.48z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.56c-.91.61-2.08.98-3.45.98-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A10 10 0 0 0 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M6.3 13.75a5.98 5.98 0 0 1 0-3.82V7.29H2.89a10 10 0 0 0 0 9.1l3.41-2.64z"
      />
      <path
        fill="#EA4335"
        d="M12 5.73c1.5 0 2.84.51 3.9 1.53l2.93-2.93C17.05 2.68 14.74 1.68 12 1.68a10 10 0 0 0-9.11 5.61l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2z"
      />
    </svg>
  )
}

export function ChatBubbleIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <circle cx="8.5" cy="11.5" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="12" cy="11.5" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="11.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.8-3.8" />
    </svg>
  )
}

export function WhatsAppIcon(props: IconProps) {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="11" fill="#25D366" />
      <path
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.55"
        strokeLinejoin="round"
        strokeLinecap="round"
        d="M12.2 5.5a6.1 6.1 0 0 0-5.32 9.08L5.8 18l3.55-.93A6.1 6.1 0 1 0 12.2 5.5z"
      />
      <path
        fill="#FFFFFF"
        transform="translate(12.2 11.6) scale(0.52) translate(-12 -12)"
        d="M17.4 14.3c-.3-.15-1.7-.84-1.96-.94-.26-.1-.45-.15-.64.15-.19.29-.74.94-.91 1.13-.17.19-.34.22-.63.07-.3-.15-1.24-.46-2.36-1.46-.87-.78-1.46-1.74-1.63-2.03-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.19.05-.36-.02-.51-.07-.15-.64-1.55-.88-2.12-.23-.56-.47-.48-.64-.49h-.55c-.19 0-.5.07-.76.36-.26.29-1 1-1 2.43s1.02 2.82 1.16 3.01c.15.19 2.01 3.07 4.88 4.3.68.29 1.21.47 1.62.6.68.22 1.3.19 1.79.11.55-.08 1.7-.69 1.94-1.36.24-.67.24-1.24.17-1.36-.07-.12-.26-.19-.55-.34z"
      />
    </svg>
  )
}

export function FacebookIcon(props: IconProps) {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="11" fill="#1877F2" />
      <path
        fill="#FFFFFF"
        d="M13.5 19v-6.2h2.1l.32-2.45H13.5V8.78c0-.71.2-1.19 1.22-1.19h1.3V5.4c-.23-.03-1-.1-1.9-.1-1.88 0-3.17 1.15-3.17 3.26v1.82H8.82v2.45h2.13V19h2.55z"
      />
    </svg>
  )
}

export function TelegramIcon(props: IconProps) {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="11" fill="#229ED9" />
      <path
        fill="#FFFFFF"
        d="M17.3 7.4L5.8 11.83c-.78.31-.78.75-.14.95l2.95.92 6.83-4.31c.32-.2.62-.09.38.12l-5.53 4.99-.2 3.04c.3 0 .43-.14.6-.3l1.43-1.39 2.98 2.2c.55.3.94.15 1.08-.5l1.95-9.2c.2-.8-.3-1.17-.83-.95z"
      />
    </svg>
  )
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="ig-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="50%" stopColor="#DD2A7B" />
          <stop offset="100%" stopColor="#8134AF" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill="url(#ig-gradient)" />
      <rect
        x="7"
        y="7"
        width="10"
        height="10"
        rx="3"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
      <circle
        cx="12"
        cy="12"
        r="2.4"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
      <circle cx="15.2" cy="8.8" r="0.7" fill="#FFFFFF" />
    </svg>
  )
}

export function GamepadIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="2.5" y="6.5" width="19" height="11" rx="5.5" />
      <path d="M7.5 10v4M5.5 12h4" />
      <circle cx="15.5" cy="10.8" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="17.8" cy="13.2" r="0.85" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function FlameIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <path d="M12.3 2.2a.6.6 0 0 0-1 .2C10.1 4.6 9.5 6.8 9.9 9a2.8 2.8 0 0 1-1.3-2 .5.5 0 0 0-.9-.2C6.4 8.5 5.6 10.6 5.6 12.7a6.4 6.4 0 0 0 12.8 0c0-4.7-3.4-7.7-6.1-10.5zm-.3 16.4a2.8 2.8 0 0 1-2.8-2.8c0-1.1.5-2.1 1.3-2.9.2 1 .8 1.5 1.4 1.6-.2-1.4.4-2.7 1.3-3.6 1 1.1 1.7 2.5 1.7 4.2a2.9 2.9 0 0 1-2.9 3.5z" />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <path d="M12 2.5c2.2 2.6 5.5 5.4 5.5 9.8a5.5 5.5 0 1 1-11 0c0-2.1 1-4.1 2.2-5.6.1 1.5.9 2.6 2 2.9-.5-2.6.2-5 1.3-7.1z" />
    </svg>
  )
}

export function MegaphoneIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} {...props}>
        <path
          d="M3.5 10.2v3.6a1.4 1.4 0 0 0 1.4 1.4h1.9l3.8 4.1a.8.8 0 0 0 1.4-.5V5.2a.8.8 0 0 0-1.4-.5L6.8 8.8H4.9a1.4 1.4 0 0 0-1.4 1.4z"
          fill="currentColor"
          stroke="none"
        />
        <path d="M15.8 9.2a3.8 3.8 0 0 1 0 5.6" strokeWidth={2} />
        <path d="M18.6 6.8a7.2 7.2 0 0 1 0 10.4" strokeWidth={2} />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <path d="M4 10v4a1 1 0 0 0 1 1h2l3.5 4h2V6H10.5L7 10H5a1 1 0 0 0-1 1z" />
      <path d="M16 9.5a3.5 3.5 0 0 1 0 5" />
      <path d="M18.5 7a7 7 0 0 1 0 10" />
    </svg>
  )
}

export function HeartIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <path d="M12 20.4l-1.35-1.23C5.4 14.36 2 11.28 2 7.5A4.8 4.8 0 0 1 6.9 2.7c1.82 0 3.57.85 4.7 2.22h.8A6.1 6.1 0 0 1 17.1 2.7 4.8 4.8 0 0 1 22 7.5c0 3.78-3.4 6.86-8.65 11.68L12 20.4z" />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <path d="M12 20l-1.2-1.1C5.9 14.4 2.8 11.5 2.8 7.9a4.4 4.4 0 0 1 4.5-4.4c1.6 0 3.2.8 4.2 2.1h1a5.4 5.4 0 0 1 4.2-2.1 4.4 4.4 0 0 1 4.5 4.4c0 3.6-3.1 6.5-8 11L12 20z" />
    </svg>
  )
}

export function StarIcon({ filled = false, ...props }: IconProps) {
  return (
    <svg
      {...baseProps}
      fill={filled ? 'currentColor' : 'none'}
      {...props}
    >
      <path d="M12 3.2l2.65 5.37 5.93.86-4.29 4.18 1.01 5.91L12 16.73l-5.3 2.79 1.01-5.91-4.29-4.18 5.93-.86L12 3.2z" />
    </svg>
  )
}

export function SlotIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <path
          fillRule="evenodd"
          d="M4.5 5.5A2.5 2.5 0 0 0 2 8v8a2.5 2.5 0 0 0 2.5 2.5h15A2.5 2.5 0 0 0 22 16V8a2.5 2.5 0 0 0-2.5-2.5h-15zM8 7.8v8.4h1.3V7.8H8zm6.7 0v8.4H16V7.8h-1.3zm-10.2 2h2.7v1.1l-1 3.3H5l.9-3H4.5V9.8zm6.3 0h2.7v1.1l-1 3.3h-1.2l.9-3h-1.4V9.8zm6.2 0h2.7v1.1l-1 3.3h-1.2l.9-3H17V9.8z"
        />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
      <path d="M8.8 6v12M15.2 6v12" />
      <path d="M5 10.5h1.5l-.9 3M11.3 10.5h1.5l-.9 3M17.5 10.5H19l-.9 3" />
    </svg>
  )
}

export function BlockchainIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} {...props}>
        <path
          d="M12 2.6l6.4 3.7v7.4L12 17.4l-6.4-3.7V6.3L12 2.6z"
          fill="currentColor"
          stroke="none"
        />
        <path d="M6.2 6.6L12 10l5.8-3.4M12 10v7" stroke="var(--color-bg)" strokeWidth={1.6} />
        <path d="M12 17.2v3.8M5.8 13.7l-2.6 1.5M18.2 13.7l2.6 1.5" strokeWidth={2} />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <path d="M12 3l6 3.5v7L12 17l-6-3.5v-7L12 3z" />
      <path d="M12 17v4M6 13.5l-2.5 1.5M18 13.5l2.5 1.5" />
      <path d="M6 6.5L12 10l6-3.5M12 10v7" />
    </svg>
  )
}

export function CardsIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <path d="M5.4 6.5L3.3 7.2a1.6 1.6 0 0 0-1 2l3.4 10a1.6 1.6 0 0 0 1.4 1.1V8.4a3 3 0 0 1 .4-1.5l-2.1-.4z" />
        <path
          fillRule="evenodd"
          d="M9 3.6A2.2 2.2 0 0 0 6.8 5.8v12.4A2.2 2.2 0 0 0 9 20.4h8.4a2.2 2.2 0 0 0 2.2-2.2V5.8a2.2 2.2 0 0 0-2.2-2.2H9zm4.2 4.8l2.4 3.6-2.4 3.6-2.4-3.6 2.4-3.6z"
        />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <rect x="7" y="4" width="12" height="16" rx="2" />
      <path d="M5 7l-1.5.5a1.5 1.5 0 0 0-.9 1.9l3.3 9.7a1.5 1.5 0 0 0 1.4 1" />
      <path d="M13 9l1.8 2.8L13 14.5l-1.8-2.7L13 9z" />
    </svg>
  )
}

export function TrophyIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} {...props}>
        <path
          d="M6.5 3.5h11v5.2a5.5 5.5 0 0 1-11 0V3.5z"
          fill="currentColor"
          stroke="none"
        />
        <path d="M6.5 5.8H4.3A1.4 1.4 0 0 0 2.9 7.2 3.6 3.6 0 0 0 6.5 10.8" strokeWidth={1.9} />
        <path d="M17.5 5.8h2.2a1.4 1.4 0 0 1 1.4 1.4 3.6 3.6 0 0 1-3.6 3.6" strokeWidth={1.9} />
        <rect x="10.8" y="13.5" width="2.4" height="4.2" fill="currentColor" stroke="none" />
        <rect x="7.5" y="17.8" width="9" height="2.7" rx="1" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
      <path d="M7 6H4.5A1.5 1.5 0 0 0 3 7.5 3.5 3.5 0 0 0 6.5 11H7" />
      <path d="M17 6h2.5A1.5 1.5 0 0 1 21 7.5 3.5 3.5 0 0 1 17.5 11H17" />
      <path d="M12 14v4M8.5 20h7M10 18h4" />
    </svg>
  )
}

export function MailIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <path
          fillRule="evenodd"
          d="M4.5 5A2.5 2.5 0 0 0 2 7.5v9A2.5 2.5 0 0 0 4.5 19h15a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 19.5 5h-15zM4 7.8l8 5.2 8-5.2v-1.2l-8 5.2-8-5.2v1.2z"
        />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3.5 6.5L12 13l8.5-6.5" />
    </svg>
  )
}

export function DownloadIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5" />
      <path d="M4.5 19.5h15" />
    </svg>
  )
}

export function CrownIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <path d="M2.6 17.6L4.2 7.4a.6.6 0 0 1 1-.3l3.9 3.6 2.4-5.4a.55.55 0 0 1 1 0l2.4 5.4 3.9-3.6a.6.6 0 0 1 1 .3l1.6 10.2a.7.7 0 0 1-.7.8H3.3a.7.7 0 0 1-.7-.8z" />
        <rect x="4" y="19.3" width="16" height="2" rx="1" />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <path d="M3 18l1.5-10 4.5 4 3-6 3 6 4.5-4L21 18H3z" />
      <path d="M5 20h14" />
    </svg>
  )
}

export function WheelIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <path
          fillRule="evenodd"
          d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6zm1 2.1a7.8 7.8 0 0 1 6.7 6.7H14.5a2.6 2.6 0 0 0-1.5-1.5V4.3zm-2 0v5.2a2.6 2.6 0 0 0-1.5 1.5H4.3A7.8 7.8 0 0 1 11 4.3zm-6.7 8.7h5.2a2.6 2.6 0 0 0 1.5 1.5v5.2a7.8 7.8 0 0 1-6.7-6.7zm8.7 6.7v-5.2a2.6 2.6 0 0 0 1.5-1.5h5.2a7.8 7.8 0 0 1-6.7 6.7z"
        />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.2" />
      <path d="M12 3v6.8M12 14.2V21M3 12h6.8M14.2 12H21" />
    </svg>
  )
}

export function GridIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </svg>
  )
}

export function RefreshIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M20 11a8 8 0 1 0-2.34 5.66" />
      <path d="M20 4v7h-7" />
    </svg>
  )
}

export function LiveIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} {...props}>
        <rect x="2.5" y="5.5" width="13.5" height="13" rx="2.5" fill="currentColor" stroke="none" />
        <path d="M16.5 9.8l4.2-2.6a.7.7 0 0 1 1.05.6v8.4a.7.7 0 0 1-1.05.6l-4.2-2.6z" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <rect x="2.5" y="5.5" width="13.5" height="13" rx="2.5" />
      <path d="M16 10l5-3v10l-5-3" />
    </svg>
  )
}

export function FishIcon({ filled = false, ...props }: IconProps) {
  if (filled) {
    return (
      <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
        <path d="M18.2 12c-1.8 3.2-5 5-8.4 5-2 0-3.8-.7-5.2-1.8L2.2 17V7l2.4 1.8C6 7.7 7.8 7 9.8 7c3.4 0 6.6 1.8 8.4 5zm-3.6-.8a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />
      </svg>
    )
  }

  return (
    <svg {...baseProps} {...props}>
      <path d="M19 12c-1.8 3-4.8 4.8-8.2 4.8-1.9 0-3.7-.7-5-1.9L3 17V7l2.8 2.1C7.1 7.9 8.9 7.2 10.8 7.2 14.2 7.2 17.2 9 19 12z" />
      <circle cx="14.2" cy="11.4" r="0.85" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function LogoutIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M9 21H5.5A2.5 2.5 0 0 1 3 18.5v-13A2.5 2.5 0 0 1 5.5 3H9" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  )
}

export function KeyIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="8" cy="12" r="4.5" />
      <path d="M12.5 12H21M18 12v3M21 12v2.2" />
    </svg>
  )
}

export function ArchiveIcon(props: IconProps) {
  return (
    <svg {...baseProps} strokeWidth={1.9} {...props}>
      <rect x="2.75" y="4" width="18.5" height="4.5" rx="1.25" />
      <path d="M4.5 8.5V18.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8.5" />
      <path d="M12 11.5v5.5" />
      <path d="M9.5 14.5L12 17l2.5-2.5" />
    </svg>
  )
}

export function UnarchiveIcon(props: IconProps) {
  return (
    <svg {...baseProps} strokeWidth={1.9} {...props}>
      <rect x="2.75" y="4" width="18.5" height="4.5" rx="1.25" />
      <path d="M4.5 8.5V18.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8.5" />
      <path d="M12 17v-5.5" />
      <path d="M9.5 14l2.5-2.5 2.5 2.5" />
    </svg>
  )
}

export function InboxIcon(props: IconProps) {
  return (
    <svg {...baseProps} strokeWidth={1.9} {...props}>
      <path d="M3.5 13h4.2l1.6 2.5h5.4l1.6-2.5h4.2" />
      <path d="M5.4 5.5a2 2 0 0 1 1.9-1.5h9.4a2 2 0 0 1 1.9 1.5l1.9 7.5v5a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2v-5l1.9-7.5z" />
    </svg>
  )
}

export function MoreVerticalIcon(props: IconProps) {
  return (
    <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
      <circle cx="12" cy="5.5" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="12" cy="18.5" r="1.75" />
    </svg>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <svg {...baseProps} strokeWidth={1.9} {...props}>
      <path d="M3.75 6.5h16.5" />
      <path d="M8.75 6.5V4.75a1.5 1.5 0 0 1 1.5-1.5h3.5a1.5 1.5 0 0 1 1.5 1.5V6.5" />
      <path d="M6.25 6.5l.85 12.2a2 2 0 0 0 2 1.85h5.8a2 2 0 0 0 2-1.85l.85-12.2" />
      <path d="M10 11v5.25M14 11v5.25" />
    </svg>
  )
}

export function MailOpenIcon(props: IconProps) {
  return (
    <svg {...baseProps} strokeWidth={1.8} {...props}>
      <path d="M21 9.5v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8" />
      <path d="M3 9.5l8.1-5.15a1.7 1.7 0 0 1 1.8 0L21 9.5l-9 5.5-9-5.5z" />
    </svg>
  )
}

export function PinIcon(props: IconProps) {
  return (
    <svg {...baseProps} fill="currentColor" stroke="none" {...props}>
      <path d="M16.12 3.24a1 1 0 0 0-1.41 0l-1.55 1.55 6.05 6.05 1.55-1.55a1 1 0 0 0 0-1.41l-4.64-4.64zM12.1 5.85L7.9 10.05l-2.6-.47a1 1 0 0 0-.89.28l-.71.71a.8.8 0 0 0 0 1.13l4.1 4.1-4.15 4.15a.85.85 0 0 0 1.2 1.2L9 17l4.1 4.1a.8.8 0 0 0 1.13 0l.71-.71a1 1 0 0 0 .28-.89l-.47-2.6 4.2-4.2-6.85-6.85z" />
    </svg>
  )
}

export function GoogleAuthenticatorIcon(props: IconProps) {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="11" fill="#FFFFFF" />
      {/* 4-color asterisk pinwheel representing the Google Authenticator logo */}
      <rect x="10.2" y="4" width="3.6" height="8" rx="1.8" fill="#4285F4" />
      <rect x="10.2" y="12" width="3.6" height="8" rx="1.8" fill="#34A853" />
      <rect
        x="10.2"
        y="4"
        width="3.6"
        height="8"
        rx="1.8"
        fill="#EA4335"
        transform="rotate(60 12 12)"
      />
      <rect
        x="10.2"
        y="12"
        width="3.6"
        height="8"
        rx="1.8"
        fill="#FBBC05"
        transform="rotate(60 12 12)"
      />
      <rect
        x="10.2"
        y="4"
        width="3.6"
        height="8"
        rx="1.8"
        fill="#FBBC05"
        transform="rotate(120 12 12)"
      />
      <rect
        x="10.2"
        y="12"
        width="3.6"
        height="8"
        rx="1.8"
        fill="#4285F4"
        transform="rotate(120 12 12)"
      />
      <circle cx="12" cy="12" r="1.9" fill="#FFFFFF" />
    </svg>
  )
}
