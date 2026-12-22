import { useDeferredValue, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GAMES_REGISTRY, sortGames } from '../registry/gamesRegistry';
import type { GameCategory, GameDuration, GameRegistryEntry, SortOption } from '../registry/types';
import { searchGames } from '../engine/fuzzySearch';
import { useAppContext } from './components/AppContext';
import { CategoryFilterBar } from './components/CategoryFilterBar';
import { FuzzySearchBar } from './components/FuzzySearchBar';
import { GameCard } from './components/GameCard';
import { MoonIcon, MotionIcon, SunIcon, VolumeOffIcon, VolumeOnIcon } from './components/Icons';

export function HubPage() {
  const navigate = useNavigate();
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
  const [selectedDuration, setSelectedDuration] = useState<GameDuration | 'all'>('all');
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
      if (selectedDuration !== 'all' && entry.meta.duration !== selectedDuration) return false;
      if (favoritesOnly && !favorites.has(entry.meta.slug)) return false;
      return true;
    });

    if (hasQuery && sortBy === 'featured') {
      return narrowed;
    }
    return sortGames(narrowed, sortBy);
  }, [deferredQuery, searchResult, selectedCategory, selectedDuration, favoritesOnly, favorites, sortBy]);

  const hasActiveFilter =
    query.trim().length > 0 ||
    selectedCategory !== 'all' ||
    selectedDuration !== 'all' ||
    favoritesOnly;

  const handleResetFilters = (): void => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedDuration('all');
    setFavoritesOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Lewati ke daftar game
      </a>

      <header className="sticky top-0 z-30 bg-[var(--bg-surface)] border-b-2 border-[var(--border-strong)]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="./favicon.svg"
              alt="Logo WebsiteGame Playground"
              width={36}
              height={36}
              className="w-9 h-9 shrink-0 rounded-[var(--radius-control)] border-2 border-[var(--border-strong)]"
            />
            <div className="min-w-0">
              <p className="font-display font-bold text-base sm:text-lg leading-none truncate">
                WebsiteGame Playground
              </p>
              <p className="font-mono text-xs text-[var(--text-secondary)] mt-1 tabular-nums truncate">
                {GAMES_REGISTRY.length} / 70 game siap dimainkan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
              aria-pressed={!soundMuted}
              title={soundMuted ? 'Suara mati' : 'Suara aktif'}
              className="tactile-btn-flat min-w-[44px] min-h-[44px] flex items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              {soundMuted ? (
                <VolumeOffIcon className="w-4 h-4 text-[var(--status-danger)]" />
              ) : (
                <VolumeOnIcon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleReducedMotion}
              aria-label={reducedMotion ? 'Aktifkan animasi penuh' : 'Kurangi animasi'}
              aria-pressed={reducedMotion}
              title={reducedMotion ? 'Motion dikurangi' : 'Motion normal'}
              className={`tactile-btn-flat min-w-[44px] min-h-[44px] flex items-center justify-center ${
                reducedMotion
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              <MotionIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
              className="tactile-btn-flat min-w-[44px] min-h-[44px] flex items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              {theme === 'dark' ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        <section className="space-y-4">
          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
              Katalog 70 Game &amp; Eksperimen Interaktif
            </h1>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-[68ch]">
              Seluruh game berjalan langsung di browser tanpa server eksternal, lengkap dengan audio
              sintesis Web Audio, kontrol Desktop dan Mobile, serta penyimpanan progres lokal.
            </p>
          </div>

          <div className="max-w-2xl">
            <FuzzySearchBar
              value={query}
              onChange={setQuery}
              searchResult={searchResult}
              onSelectGame={(entry) => navigate(`/play/${entry.meta.slug}`)}
            />
          </div>
        </section>

        <section aria-label="Filter dan daftar game" className="space-y-5">
          <CategoryFilterBar
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedDuration={selectedDuration}
            onSelectDuration={setSelectedDuration}
            favoritesOnly={favoritesOnly}
            onToggleFavoritesOnly={() => setFavoritesOnly((prev) => !prev)}
            favoriteCount={favorites.size}
            sortBy={sortBy}
            onChangeSort={setSortBy}
            visibleCount={filteredGames.length}
            totalCount={GAMES_REGISTRY.length}
          />

          {GAMES_REGISTRY.length === 0 ? (
            <div className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-6 sm:p-8 space-y-2">
              <h2 className="text-xl font-bold">Pondasi Hub Siap</h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-[65ch] leading-relaxed">
                Seluruh mesin inti, keamanan client-side, pencarian fuzzy, dan shell permainan sudah
                aktif. Game pertama (#01 Progress of Time) akan tampil di sini segera setelah
                pendaftaran selesai.
              </p>
            </div>
          ) : filteredGames.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-6">
              {filteredGames.map((entry) => (
                <GameCard
                  key={entry.meta.slug}
                  entry={entry}
                  isFavorite={isFavorite(entry.meta.slug)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-6 space-y-3">
                <h2 className="text-lg font-bold">Tidak ada hasil yang cocok persis</h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Coba ubah kata kunci, kurangi filter kategori/durasi, atau tampilkan seluruh game.
                </p>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="tactile-btn min-h-[44px] px-4 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
                  >
                    Reset Semua Filter
                  </button>
                )}
              </div>

              {searchResult.fallbackSuggestions.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-base font-bold">4 Rekomendasi Terdekat</h3>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-6">
                    {searchResult.fallbackSuggestions.slice(0, 4).map((entry) => (
                      <GameCard
                        key={entry.meta.slug}
                        entry={entry}
                        isFavorite={isFavorite(entry.meta.slug)}
                        onToggleFavorite={toggleFavorite}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-10 border-t-2 border-[var(--border-strong)] bg-[var(--bg-surface)]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <span className="font-semibold">WebsiteGame Playground</span>
          <span className="font-mono tabular-nums">100% Client-Side • Zero Backend</span>
        </div>
      </footer>
    </div>
  );
}
