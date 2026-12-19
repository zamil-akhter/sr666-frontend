import type { DepositMethodIconKey } from '../types/deposit.types'

interface DepositMethodBadgeProps {
  iconKey: DepositMethodIconKey
}

/**
 * Compact branded badge icon for each supported payment channel.
 */
export function DepositMethodBadge({ iconKey }: DepositMethodBadgeProps) {
  switch (iconKey) {
    case 'no-wallet':
      return (
        <span className="deposit-method-logo deposit-method-logo--nowallet" aria-hidden="true">
          NO
        </span>
      )
    case 'jazzcash':
    case 'jazzcash-scan':
      return (
        <span className="deposit-method-logo deposit-method-logo--jazzcash" aria-hidden="true">
          {iconKey === 'jazzcash-scan' ? 'QR' : 'JC'}
        </span>
      )
    case 'easypaisa':
      return (
        <span className="deposit-method-logo deposit-method-logo--easypaisa" aria-hidden="true">
          EP
        </span>
      )
    case 'usdt':
      return (
        <span className="deposit-method-logo deposit-method-logo--usdt" aria-hidden="true">
          ₮
        </span>
      )
    case 'btc':
      return (
        <span className="deposit-method-logo deposit-method-logo--btc" aria-hidden="true">
          ₿
        </span>
      )
    case 'eth':
      return (
        <span className="deposit-method-logo deposit-method-logo--eth" aria-hidden="true">
          Ξ
        </span>
      )
  }
}
