import { useRef } from 'react';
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

const SORT_VALUES: readonly SortOption[] = ['featured', 'id-asc', 'id-desc', 'title-asc'];

function isSortValue(value: string): value is SortOption {
  return (SORT_VALUES as readonly string[]).includes(value);
}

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
  const categoryRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const durationRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleTabKeyDown = <T extends string>(
    event: React.KeyboardEvent<HTMLButtonElement>,
    items: ReadonlyArray<{ id: T }>,
    currentIndex: number,
    refs: React.MutableRefObject<(HTMLButtonElement | null)[]>,
    onSelect: (id: T) => void,
  ): void => {
    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % items.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + items.length) % items.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = items.length - 1;
    else return;
    event.preventDefault();
    const target = items[nextIndex];
    if (target) onSelect(target.id);
    refs.current[nextIndex]?.focus();
  };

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
        role="group"
        aria-label="Filter kategori game"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {categoryItems.map((item, idx) => {
          const active = selectedCategory === item.id;
          return (
            <button
              key={item.id}
              ref={(el) => { categoryRefs.current[idx] = el; }}
              type="button"
              aria-pressed={active}
              onKeyDown={(e) => handleTabKeyDown(e, categoryItems, idx, categoryRefs, onSelectCategory)}
              onClick={() => onSelectCategory(item.id)}
              className={`relative min-h-[44px] touch-manipulation px-3.5 text-sm font-semibold rounded-[var(--radius-control)] border border-[var(--border-strong)] whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {active && !reducedMotion && (
                <motion.span
                  layoutId="active-category-tab"
                  transition={spring}
                  className="absolute inset-0 -z-0 rounded-[var(--radius-control)] bg-[var(--accent)]"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div
          role="group"
          aria-label="Filter durasi game"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0"
        >
          {durationItems.map((item, idx) => {
            const active = selectedDuration === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => { durationRefs.current[idx] = el; }}
                type="button"
                aria-pressed={active}
                onKeyDown={(e) => handleTabKeyDown(e, durationItems, idx, durationRefs, onSelectDuration)}
                onClick={() => onSelectDuration(item.id)}
                className={`relative min-h-[44px] touch-manipulation px-3 text-xs font-semibold rounded-[var(--radius-badge)] border whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-soft-ink)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]'
                }`}
              >
                {active && !reducedMotion && (
                  <motion.span
                    layoutId="active-duration-tab"
                    transition={spring}
                    className="absolute inset-0 -z-0 rounded-[var(--radius-badge)] bg-[var(--accent-soft)]"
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
            className={`tactile-btn-flat inline-flex items-center gap-1.5 min-h-[44px] touch-manipulation px-3 text-xs font-semibold whitespace-nowrap ${
              favoritesOnly
                ? 'bg-[var(--status-warning)] text-[var(--status-solid-ink)]'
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
              onChange={(e) => {
                if (isSortValue(e.target.value)) onChangeSort(e.target.value);
              }}
              className="min-h-[44px] px-2.5 text-xs font-semibold rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              <option value="featured">Pilihan Utama</option>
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
