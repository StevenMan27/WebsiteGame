import { useDeferredValue, useMemo, useState } from 'react';
import { GAMES_REGISTRY, sortGames } from '../registry/gamesRegistry';
import {
  CATEGORY_LABELS,
  type GameCategory,
  type GameRegistryEntry,
  type SortOption,
} from '../registry/types';
import { searchGames } from '../engine/fuzzySearch';
import { sanitizeUserText } from '../engine/security';
import { useAppContext } from './components/AppContext';
import { GameCard } from './components/GameCard';
import { HeroCarousel } from './components/HeroCarousel';
import {
  MoonIcon,
  MotionIcon,
  SearchIcon,
  StarIcon,
  SunIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './components/Icons';

const ALL_CATEGORIES: readonly (GameCategory | 'all')[] = [
  'all',
  'exploration',
  'experiment',
  'reflex',
  'puzzle',
  'physics',
  'sandbox',
  'marathon',
];

const SORT_OPTIONS: readonly SortOption[] = ['featured', 'id-asc', 'id-desc', 'title-asc'];

function isSortOption(value: string): value is SortOption {
  return (SORT_OPTIONS as readonly string[]).includes(value);
}

export function HubPage() {
  const {
    theme,
    toggleTheme,
    soundMuted,
    toggleSound,
    reducedMotion,
    toggleReducedMotion,
    favorites,
    isFavorite,
    toggleFavorite,
  } = useAppContext();

  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [selectedCategory, setSelectedCategory] = useState<GameCategory | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const searchResult = useMemo(
    () => searchGames(GAMES_REGISTRY, deferredQuery),
    [deferredQuery]
  );

  const filteredGames = useMemo<GameRegistryEntry[]>(() => {
    const hasQuery = deferredQuery.trim().length > 0;
    const base = hasQuery ? searchResult.matches.map((m) => m.entry) : [...GAMES_REGISTRY];
    const narrowed = base.filter((entry) => {
      if (selectedCategory !== 'all' && entry.meta.category !== selectedCategory) return false;
      if (favoritesOnly && !favorites.has(entry.meta.slug)) return false;
      return true;
    });
    if (hasQuery && sortBy === 'featured') return narrowed;
    return sortGames(narrowed, sortBy);
  }, [deferredQuery, searchResult, selectedCategory, favoritesOnly, favorites, sortBy]);

  const showHero = query.trim().length === 0 && selectedCategory === 'all' && !favoritesOnly;

  const handleResetFilters = (): void => {
    setQuery('');
    setSelectedCategory('all');
    setFavoritesOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Lewati ke daftar game
      </a>

      <header className="sticky top-0 z-30 bg-[var(--bg-canvas)]/90 backdrop-blur-md border-b border-[var(--border-strong)]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <img
              src="./favicon.svg"
              alt="Logo WebsiteGame"
              width={36}
              height={36}
              className="w-9 h-9 shrink-0 rounded-[10px]"
            />
            <div className="hidden sm:block leading-tight">
              <p className="font-display font-bold text-[15px] tracking-tight">WebsiteGame</p>
              <p className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                {GAMES_REGISTRY.length} game siap main
              </p>
            </div>
          </div>

          <label className="flex-1 max-w-md relative min-w-0">
            <span className="sr-only">Cari game</span>
            <SearchIcon className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(sanitizeUserText(e.target.value, 80))}
              placeholder="Cari game..."
              aria-label="Cari game"
              maxLength={80}
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] shadow-[var(--shadow-sm)]"
            />
          </label>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
              aria-pressed={!soundMuted}
              className="tactile-btn-flat min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              {soundMuted ? <VolumeOffIcon className="w-4 h-4" /> : <VolumeOnIcon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={toggleReducedMotion}
              aria-label={reducedMotion ? 'Aktifkan animasi' : 'Kurangi animasi'}
              aria-pressed={reducedMotion}
              className={`tactile-btn-flat min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full ${
                reducedMotion
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              <MotionIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
              aria-pressed={theme === 'dark'}
              className="tactile-btn-flat min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              {theme === 'dark' ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-5 space-y-6">
        <h1 className="sr-only">WebsiteGame: {GAMES_REGISTRY.length} game dan eksperimen web interaktif</h1>
        {showHero && (
          <HeroCarousel games={GAMES_REGISTRY} reducedMotion={reducedMotion} />
        )}

        <section aria-label="Filter kategori" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full pb-0.5">
            {ALL_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              const label = cat === 'all' ? 'Semua' : CATEGORY_LABELS[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={active}
                  className={`min-h-[44px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer touch-manipulation transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFavoritesOnly((prev) => !prev)}
              aria-pressed={favoritesOnly}
              className={`min-h-[44px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer touch-manipulation transition-colors ${
                favoritesOnly
                  ? 'bg-[var(--status-warning)] text-[var(--status-solid-ink)] border border-transparent'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)]'
              }`}
            >
              <StarIcon className="w-3.5 h-3.5" filled={favoritesOnly} />
              <span className="tabular-nums">Favorit ({favorites.size})</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => {
                if (isSortOption(e.target.value)) setSortBy(e.target.value);
              }}
              aria-label="Urutkan game"
              className="min-h-[44px] px-3 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              <option value="featured">Unggulan</option>
              <option value="id-asc">Nomor #</option>
              <option value="title-asc">A-Z</option>
            </select>
          </div>
        </section>

        <section aria-label="Daftar game">
          <p className="sr-only" role="status" aria-live="polite">
            Menampilkan {filteredGames.length} dari {GAMES_REGISTRY.length} game
          </p>
          {filteredGames.length === 0 ? (
            <div className="tactile-card p-8 text-center space-y-3">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Tidak ada game yang cocok.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="min-h-[44px] px-4 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredGames.map((entry) => (
                <GameCard
                  key={entry.meta.slug}
                  entry={entry}
                  isFavorite={isFavorite(entry.meta.slug)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
