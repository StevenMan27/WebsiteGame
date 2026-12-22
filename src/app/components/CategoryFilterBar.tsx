import { motion } from 'framer-motion';
import {
  CATEGORY_LABELS,
  DURATION_LABELS,
  GAME_CATEGORIES,
  GAME_DURATIONS,
  type GameCategory,
  type GameDuration,
  type SortOption,
} from '../../registry/types';
import { resolveTransition, SPRING_SNAPPY } from '../../engine/motionPresets';
import { useAppContext } from './AppContext';
import { StarIcon } from './Icons';

interface CategoryFilterBarProps {
  selectedCategory: GameCategory | 'all';
  onSelectCategory: (next: GameCategory | 'all') => void;
  selectedDuration: GameDuration | 'all';
  onSelectDuration: (next: GameDuration | 'all') => void;
  favoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
  favoriteCount: number;
  sortBy: SortOption;
  onChangeSort: (next: SortOption) => void;
  visibleCount: number;
  totalCount: number;
}

export function CategoryFilterBar({
  selectedCategory,
  onSelectCategory,
  selectedDuration,
  onSelectDuration,
  favoritesOnly,
  onToggleFavoritesOnly,
  favoriteCount,
  sortBy,
  onChangeSort,
  visibleCount,
  totalCount,
}: CategoryFilterBarProps) {
  const { reducedMotion } = useAppContext();
  const spring = resolveTransition(SPRING_SNAPPY, reducedMotion);

  const categoryItems: Array<{ id: GameCategory | 'all'; label: string }> = [
    { id: 'all', label: 'Semua' },
    ...GAME_CATEGORIES.map((cat) => ({ id: cat, label: CATEGORY_LABELS[cat] })),
  ];

  const durationItems: Array<{ id: GameDuration | 'all'; label: string }> = [
    { id: 'all', label: 'Semua Durasi' },
    ...GAME_DURATIONS.map((dur) => ({ id: dur, label: DURATION_LABELS[dur] })),
  ];

  return (
    <div className="space-y-3">
      <div
        role="tablist"
        aria-label="Filter kategori game"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {categoryItems.map((item) => {
          const active = selectedCategory === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectCategory(item.id)}
              className={`relative min-h-[44px] px-3.5 text-sm font-semibold rounded-[var(--radius-control)] border-2 border-[var(--border-strong)] whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="active-category-tab"
                  transition={spring}
                  className="absolute inset-0 -z-0 rounded-[6px] bg-[var(--accent)]"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter durasi game"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0"
        >
          {durationItems.map((item) => {
            const active = selectedDuration === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectDuration(item.id)}
                className={`relative min-h-[38px] px-3 text-xs font-semibold rounded-[var(--radius-badge)] border border-[var(--border-strong)] whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[var(--accent-soft-ink)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-duration-tab"
                    transition={spring}
                    className="absolute inset-0 -z-0 rounded-[5px] bg-[var(--accent-soft)] border border-[var(--accent)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5">
          <button
            type="button"
            aria-pressed={favoritesOnly}
            onClick={onToggleFavoritesOnly}
            className={`tactile-btn-flat inline-flex items-center gap-1.5 min-h-[40px] px-3 text-xs font-semibold whitespace-nowrap ${
              favoritesOnly
                ? 'bg-[var(--status-warning)] text-[#0F172A]'
                : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            <StarIcon className="w-4 h-4" filled={favoritesOnly} />
            <span>Favorit</span>
            <span className="font-mono tabular-nums opacity-80">({favoriteCount})</span>
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="hub-sort-select" className="text-xs font-semibold text-[var(--text-secondary)] whitespace-nowrap">
              Urutkan
            </label>
            <select
              id="hub-sort-select"
              value={sortBy}
              onChange={(e) => onChangeSort(e.target.value as SortOption)}
              className="min-h-[40px] px-2.5 text-xs font-semibold rounded-[var(--radius-control)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              <option value="featured">Featured Default</option>
              <option value="id-asc">Ringan ke Berat (#01-#70)</option>
              <option value="id-desc">Berat ke Ringan (#70-#01)</option>
              <option value="title-asc">Judul A-Z</option>
            </select>
          </div>

          <p className="text-xs font-mono font-semibold text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
            Menampilkan {visibleCount} dari {totalCount} game
          </p>
        </div>
      </div>
    </div>
  );
}
