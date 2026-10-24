import { useMemo, useState } from "react";
import type { ComponentType } from "react";
import { BlockchainIcon, Button, CardsIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon, CrownIcon, DownloadIcon, FlameIcon, GiftIcon, InviteIcon, MailIcon, MegaphoneIcon, SlotIcon, TrophyIcon, WalletIcon, WheelIcon } from "@/components/ui";
import type { IconProps } from "@/components/ui";
import { env } from "@/config/env";
import { ROUTES } from "@/constants";
import type { AppRoutePath } from "@/constants";
import { useAuth } from "@/features/auth";
import { cn } from "@/utils";
import { HOME_ANNOUNCEMENT, HOME_CATEGORIES, HOME_GAMES, HOME_PARTNER_TILES, HOME_QUICK_LINKS } from "../constants/home.data";
import type { GameCategoryId, GameItem, HomeQuickLinkId } from "../types/home.types";
import { HomeBannerCarousel } from "./HomeBannerCarousel";
import { HomeGameCard } from "./HomeGameCard";
import "./Home.css";

const QUICK_LINK_ICONS: Record<HomeQuickLinkId, ComponentType<IconProps>> = {
  invitation: InviteIcon,
  newplayer: GiftIcon,
  deposit: WalletIcon,
  spins: WheelIcon,
  vip: CrownIcon,
};

const CATEGORY_ICONS: Record<GameCategoryId, ComponentType<IconProps>> = {
  hot: FlameIcon,
  slot: SlotIcon,
  blockchain: BlockchainIcon,
  cards: CardsIcon,
  sports: TrophyIcon,
};

export interface HomeViewProps {
  onNavigate: (path: AppRoutePath) => void;
}

/**
 * Responsive Home screen powered by static placeholder data ready for backend API integration.
 */
export function HomeView({ onNavigate }: HomeViewProps) {
  const { user, isAuthenticated } = useAuth();
  const [showDownloadBar, setShowDownloadBar] = useState(true);
  const [activeCategory, setActiveCategory] = useState<GameCategoryId>("hot");
  const [showAllGames, setShowAllGames] = useState(false);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [hoveredQuickId, setHoveredQuickId] = useState<HomeQuickLinkId | null>(null);
  const [hoveredCategoryId, setHoveredCategoryId] = useState<GameCategoryId | null>(null);
  const [isMailHovered, setIsMailHovered] = useState(false);

  const visibleGames = useMemo(() => {
    if (showAllGames) return HOME_GAMES;
    return HOME_GAMES.filter((game) => game.category === activeCategory);
  }, [activeCategory, showAllGames]);

  const activeCategoryMeta = HOME_CATEGORIES.find((cat) => cat.id === activeCategory) ?? HOME_CATEGORIES[0];
  const ActiveCategoryIcon = CATEGORY_ICONS[activeCategoryMeta.id];

  function cycleCategory(direction: -1 | 1) {
    setShowAllGames(false);
    const currentIndex = HOME_CATEGORIES.findIndex((cat) => cat.id === activeCategory);
    const nextIndex = (currentIndex + direction + HOME_CATEGORIES.length) % HOME_CATEGORIES.length;
    setActiveCategory(HOME_CATEGORIES[nextIndex].id);
  }

  function handleToggleFavorite(gameId: string) {
    setFavorites((prev) => ({ ...prev, [gameId]: !prev[gameId] }));
  }

  function handleGameSelect(game: GameItem) {
    setNotice(`Launching ${game.title} (${game.provider}) — demo mode.`);
  }

  return (
    <div className="home-page">
      {showDownloadBar ? (
        <div className="home-download-bar">
          <button type="button" className="home-download-close" aria-label="Dismiss download banner" onClick={() => setShowDownloadBar(false)}>
            <CloseIcon width={14} height={14} />
          </button>
          <p className="home-download-text">
            Download the app to earn <strong>RS 6,666</strong>
          </p>
          <Button className="home-download-btn" onClick={() => setNotice("App download link will be available soon.")}>
            <DownloadIcon width={13} height={13} />
            Download
          </Button>
        </div>
      ) : null}

      <div className="home-mobile-header">
        <span className="home-mobile-brand">
          <span className="home-brand-mark" aria-hidden="true">
            SR
          </span>
          <span>{env.appName}</span>
        </span>

        {isAuthenticated && user ? (
          <Button variant="secondary" className="home-auth-btn" onClick={() => onNavigate(ROUTES.PROFILE)}>
            {user.name}
          </Button>
        ) : (
          <div className="home-auth-btns">
            <Button variant="secondary" className="home-auth-btn" onClick={() => onNavigate(ROUTES.LOGIN)}>
              Login
            </Button>
            <span className="home-register-wrap">
              <Button className="home-auth-btn" onClick={() => onNavigate(ROUTES.REGISTER)}>
                Register
              </Button>
              <span className="home-register-badge">10-666</span>
            </span>
          </div>
        )}
      </div>

      <div className="home-quick-strip" aria-label="Quick links">
        {HOME_QUICK_LINKS.map((link) => {
          const Icon = QUICK_LINK_ICONS[link.id];
          const isHovered = hoveredQuickId === link.id;
          return (
            <button
              key={link.id}
              type="button"
              className="home-quick-item"
              onMouseEnter={() => setHoveredQuickId(link.id)}
              onMouseLeave={() => setHoveredQuickId(null)}
              onFocus={() => setHoveredQuickId(link.id)}
              onBlur={() => setHoveredQuickId(null)}
              onClick={() => onNavigate(link.targetRoute)}
            >
              <span className="home-quick-icon">
                <Icon width={18} height={18} filled={isHovered} />
              </span>
              <span>{link.label}</span>
            </button>
          );
        })}
      </div>

      <HomeBannerCarousel onNavigate={onNavigate} />

      <div className="home-partner-strip" aria-label="Featured channels">
        {HOME_PARTNER_TILES.map((tile) => (
          <button key={tile.id} type="button" className="home-partner-tile" style={{ background: tile.gradient }} onClick={() => setNotice(`Opening ${tile.label} (demo mode).`)}>
            <span className="home-partner-tag">{tile.tag}</span>
            <span>{tile.label}</span>
          </button>
        ))}
      </div>

      <div className="home-ticker">
        <MegaphoneIcon width={18} height={18} filled className="home-ticker-icon" />
        <div className="home-ticker-viewport">
          <span className="home-ticker-track">{HOME_ANNOUNCEMENT}</span>
        </div>
        <button
          type="button"
          className="home-ticker-mail"
          aria-label="Open Message Center"
          onMouseEnter={() => setIsMailHovered(true)}
          onMouseLeave={() => setIsMailHovered(false)}
          onFocus={() => setIsMailHovered(true)}
          onBlur={() => setIsMailHovered(false)}
          onClick={() => onNavigate(ROUTES.SUPPORT)}
        >
          <MailIcon width={19} height={19} filled={isMailHovered} />
          <span className="home-ticker-badge">20</span>
        </button>
      </div>

      <div className="home-categories" role="tablist" aria-label="Game categories">
        {HOME_CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category.id];
          const isActive = !showAllGames && activeCategory === category.id;
          const isFilled = isActive || hoveredCategoryId === category.id;

          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={cn("home-category-btn", isActive && "home-category-btn--active")}
              onMouseEnter={() => setHoveredCategoryId(category.id)}
              onMouseLeave={() => setHoveredCategoryId(null)}
              onFocus={() => setHoveredCategoryId(category.id)}
              onBlur={() => setHoveredCategoryId(null)}
              onClick={() => {
                setShowAllGames(false);
                setActiveCategory(category.id);
              }}
            >
              <Icon width={22} height={22} filled={isFilled} />
              <span>{category.label}</span>
            </button>
          );
        })}
      </div>

      {notice ? (
        <div className="home-notice" role="status">
          {notice}
        </div>
      ) : null}

      <div className="home-section-head">
        <h2 className="home-section-title">
          <ActiveCategoryIcon width={20} height={20} filled style={{ color: "var(--color-primary)" }} />
          <span>{showAllGames ? "All Games" : activeCategoryMeta.label}</span>
        </h2>

        <div className="home-section-controls">
          <button type="button" className="home-control-btn" aria-label="Previous category" onClick={() => cycleCategory(-1)}>
            <ChevronLeftIcon width={15} height={15} />
          </button>
          <button type="button" className={cn("home-control-btn", showAllGames && "home-control-btn--active")} onClick={() => setShowAllGames((prev) => !prev)}>
            All
          </button>
          <button type="button" className="home-control-btn" aria-label="Next category" onClick={() => cycleCategory(1)}>
            <ChevronRightIcon width={15} height={15} />
          </button>
        </div>
      </div>

      <div className="home-game-grid">
        {visibleGames.map((game) => (
          <HomeGameCard key={game.id} game={game} isFavorite={Boolean(favorites[game.id])} onToggleFavorite={handleToggleFavorite} onSelect={handleGameSelect} />
        ))}
      </div>
    </div>
  );
}
