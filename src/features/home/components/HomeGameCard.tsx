import { HeartIcon } from '@/components/ui'
import { cn } from '@/utils'
import type { GameItem } from '../types/home.types'

export interface HomeGameCardProps {
  game: GameItem
  isFavorite: boolean
  onToggleFavorite: (gameId: string) => void
  onSelect: (game: GameItem) => void
}

/**
 * Displays a stylized game tile with provider badge and favorite toggle.
 */
export function HomeGameCard({
  game,
  isFavorite,
  onToggleFavorite,
  onSelect,
}: HomeGameCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      className="home-game-card"
      style={{ background: game.gradient }}
      aria-label={`Play ${game.title} by ${game.provider}`}
      onClick={() => onSelect(game)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(game)
        }
      }}
    >
      <div className="home-game-top">
        <span className="home-game-provider">{game.provider}</span>
        <button
          type="button"
          className={cn(
            'home-game-fav',
            isFavorite && 'home-game-fav--active',
          )}
          aria-label={
            isFavorite
              ? `Remove ${game.title} from favorites`
              : `Add ${game.title} to favorites`
          }
          aria-pressed={isFavorite}
          onClick={(event) => {
            event.stopPropagation()
            onToggleFavorite(game.id)
          }}
        >
          <HeartIcon width={14} height={14} filled={isFavorite} />
        </button>
      </div>

      <span className="home-game-art" aria-hidden="true">
        {game.accentLabel ?? game.provider}
      </span>

      <p className="home-game-title">{game.title}</p>
    </div>
  )
}
