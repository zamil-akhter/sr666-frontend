import { useEffect, useMemo, useState } from "react";
import type { ComponentType } from "react";
import { toast } from "react-toastify";
import { BlockchainIcon, Button, CardsIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon, CrownIcon, DeferredSection, DownloadIcon, FishIcon, FlameIcon, GiftIcon, InviteIcon, LiveIcon, MailIcon, MegaphoneIcon, SlotIcon, TrophyIcon, WalletIcon, WheelIcon } from "@/components/ui";
import type { IconProps } from "@/components/ui";
import { env } from "@/config/env";
import { ROUTES } from "@/constants";
import type { AppRoutePath } from "@/constants";
import { useAuth } from "@/features/auth";
import { messageCenterApi, MessageCenterTypeEnum } from "@/features/support";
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
  live: LiveIcon,
  fishing: FishIcon,
};

export interface HomeViewProps {
  onNavigate: (path: AppRoutePath) => void;
}

/**
 * Responsive Home screen powered by static placeholder data ready for backend API integration.
 */
export function HomeView({ onNavigate }: HomeViewProps) {
  const { user, accessToken, isAuthenticated } = useAuth();
  const [showDownloadBar, setShowDownloadBar] = useState(true);
  const [activeCategory, setActiveCategory] = useState<GameCategoryId>("hot");
  const [showAllGames, setShowAllGames] = useState(false);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [hoveredQuickId, setHoveredQuickId] = useState<HomeQuickLinkId | null>(null);
  const [hoveredCategoryId, setHoveredCategoryId] = useState<GameCategoryId | null>(null);
  const [isMailHovered, setIsMailHovered] = useState(false);
  const [marqueeText, setMarqueeText] = useState<string>(HOME_ANNOUNCEMENT);
  const [unreadTotal, setUnreadTotal] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    messageCenterApi
      .listMessages({ type: MessageCenterTypeEnum.MARQUEE, limit: 5 }, accessToken ?? undefined)
      .then((res) => {
        if (cancelled) return;
        const items = res.data?.items ?? [];
        if (items.length > 0) {
          setMarqueeText(items.map((item) => item.body || item.title).join("   •   "));
        }
      })
      .catch(() => {
        // Keep static fallback announcement when backend is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      return;
    }
    let cancelled = false;
    messageCenterApi
      .getUnreadCount(accessToken)
      .then((res) => {
        if (cancelled || !res.data) return;
        setUnreadTotal(res.data.total ?? 0);
      })
      .catch(() => {
        // Ignore transient unread-count fetch errors on home.
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, accessToken]);

  const displayedUnreadCount = isAuthenticated ? unreadTotal : 0;
  const marqueeDurationSec = Math.max(40, Math.round(marqueeText.length * 0.14));

  const visibleSections = useMemo(() => {
    if (showAllGames) {
      return [
        {
          id: "hot" as GameCategoryId,
          label: "All Games",
          games: HOME_GAMES,
        },
      ];
    }

    if (activeCategory === "hot") {
      return HOME_CATEGORIES.map((category) => ({
        id: category.id,
        label: category.label,
        games: HOME_GAMES.filter((game) => game.category === category.id),
      }));
    }

    const selected = HOME_CATEGORIES.find((cat) => cat.id === activeCategory) ?? HOME_CATEGORIES[0];
    return [
      {
        id: selected.id,
        label: selected.label,
        games: HOME_GAMES.filter((game) => game.category === selected.id),
      },
    ];
  }, [activeCategory, showAllGames]);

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
    toast.info(`Launching ${game.title} (${game.provider}) — demo mode.`);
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
          <Button className="home-download-btn" onClick={() => toast.info("App download link will be available soon.")}>
            <DownloadIcon width={13} height={13} />
            Download
          </Button>
        </div>
      ) : null}

      <div className="home-mobile-header">
        <a
          href={ROUTES.HOME}
          className="home-mobile-brand"
          aria-label={`${env.appName} Home`}
          onClick={(event) => {
            event.preventDefault();
            onNavigate(ROUTES.HOME);
          }}
        >
          <span className="home-brand-mark" aria-hidden="true">
            SR666
          </span>
          <span>{env.appName}</span>
        </a>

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
          <button key={tile.id} type="button" className="home-partner-tile" style={{ background: tile.gradient }} onClick={() => toast.info(`Opening ${tile.label} (demo mode).`)}>
            <span className="home-partner-tag">{tile.tag}</span>
            <span>{tile.label}</span>
          </button>
        ))}
      </div>

      <div className="home-ticker">
        <MegaphoneIcon width={18} height={18} filled className="home-ticker-icon" />
        <div className="home-ticker-viewport">
          <span
            className="home-ticker-track"
            style={{ animationDuration: `${marqueeDurationSec}s` }}
          >
            {marqueeText}
          </span>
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
          {displayedUnreadCount > 0 ? (
            <span className="home-ticker-badge">{displayedUnreadCount}</span>
          ) : null}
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

      <div className="home-sections">
        {visibleSections.map((section, sectionIndex) => {
          const SectionIcon = CATEGORY_ICONS[section.id];
          const sectionNode = (
            <section className="home-section" aria-label={section.label}>
              <div className="home-section-head">
                <h2 className="home-section-title">
                  <SectionIcon width={20} height={20} filled style={{ color: "var(--color-primary-text)" }} />
                  <span>{section.label}</span>
                </h2>

                <div className="home-section-controls">
                  <button type="button" className="home-control-btn" aria-label="Previous category" onClick={() => cycleCategory(-1)}>
                    <ChevronLeftIcon width={15} height={15} />
                  </button>
                  <button
                    type="button"
                    className={cn("home-control-btn", (showAllGames || (activeCategory === section.id && section.id !== "hot")) && "home-control-btn--active")}
                    onClick={() => {
                      if (section.id === "hot") {
                        setShowAllGames((prev) => !prev);
                      } else {
                        setShowAllGames(false);
                        setActiveCategory((prev) => (prev === section.id ? "hot" : section.id));
                      }
                    }}
                  >
                    All
                  </button>
                  <button type="button" className="home-control-btn" aria-label="Next category" onClick={() => cycleCategory(1)}>
                    <ChevronRightIcon width={15} height={15} />
                  </button>
                </div>
              </div>

              <div className="home-game-grid">
                {section.games.map((game) => (
                  <HomeGameCard key={game.id} game={game} isFavorite={Boolean(favorites[game.id])} onToggleFavorite={handleToggleFavorite} onSelect={handleGameSelect} />
                ))}
              </div>
            </section>
          );

          // Render the first two game shelves immediately; defer lower shelves until scrolled near viewport.
          return sectionIndex < 2 ? (
            <div key={section.id}>{sectionNode}</div>
          ) : (
            <DeferredSection key={section.id} minHeight={260} rootMargin="240px 0px">
              {sectionNode}
            </DeferredSection>
          );
        })}
      </div>
    </div>
  );
}
