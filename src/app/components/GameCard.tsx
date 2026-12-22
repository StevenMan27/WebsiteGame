import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CATEGORY_LABELS,
  DURATION_LABELS,
  type GameRegistryEntry,
} from '../../registry/types';
import { readBestScore } from '../../engine/useStorage';
import { StarIcon, TrophyIcon } from './Icons';

interface GameCardProps {
  entry: GameRegistryEntry;
  isFavorite: boolean;
  onToggleFavorite: (slug: string) => void;
}

export function GameCard({ entry, isFavorite, onToggleFavorite }: GameCardProps) {
  const { meta, bannerUrl } = entry;
  const isFeatured = meta.featuredOrder === 1;
  const best = useMemo(() => readBestScore(meta.slug), [meta.slug]);

  return (
    <article className="tactile-card group flex flex-col overflow-hidden min-w-0">
      <Link
        to={`/play/${meta.slug}`}
        className="block relative aspect-video w-full overflow-hidden border-b-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] focus-visible:outline-offset-[-3px]"
      >
        <img
          src={bannerUrl}
          alt={`Ilustrasi game ${meta.title}`}
          width={400}
          height={225}
          loading={isFeatured ? 'eager' : 'lazy'}
          fetchPriority={isFeatured ? 'high' : 'auto'}
          className="w-full h-full object-cover block"
        />
        <span
          className={`absolute top-2.5 left-2.5 px-2 py-0.5 text-xs font-mono font-bold rounded-[var(--radius-badge)] border-2 border-[#0F172A] tabular-nums ${
            isFeatured
              ? 'bg-[#F59E0B] text-[#0F172A]'
              : 'bg-[#FFFFFF] text-[#0F172A]'
          }`}
        >
          {isFeatured ? 'FEATURED #1' : `#${String(meta.id).padStart(2, '0')}`}
        </span>
      </Link>

      <div className="flex flex-col flex-1 p-4 gap-2.5 min-w-0">
        <div className="flex items-start justify-between gap-2 min-w-0">
          <Link
            to={`/play/${meta.slug}`}
            className="text-lg font-bold leading-snug text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors min-w-0 break-words"
          >
            {meta.title}
          </Link>
          <button
            type="button"
            aria-label={
              isFavorite
                ? `Hapus ${meta.title} dari favorit`
                : `Simpan ${meta.title} ke favorit`
            }
            aria-pressed={isFavorite}
            onClick={() => onToggleFavorite(meta.slug)}
            className={`shrink-0 -mt-1 -mr-1 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-[var(--radius-control)] border-2 transition-colors ${
              isFavorite
                ? 'border-[var(--border-strong)] bg-[var(--status-warning)] text-[#0F172A]'
                : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            <StarIcon className="w-5 h-5" filled={isFavorite} />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-2 min-h-[2.75em]">
          {meta.tagline}
        </p>

        <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bg-subtle)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2 py-0.5 text-xs font-semibold rounded-[var(--radius-badge)] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] whitespace-nowrap">
              {CATEGORY_LABELS[meta.category]}
            </span>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-[var(--radius-badge)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] whitespace-nowrap">
              {DURATION_LABELS[meta.duration]}
            </span>
          </div>

          {best !== null && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-mono font-bold rounded-[var(--radius-badge)] bg-[var(--bg-subtle)] text-[var(--status-success)] tabular-nums whitespace-nowrap"
              title={meta.bestScoreLabel ?? 'Rekor terbaik'}
            >
              <TrophyIcon className="w-3.5 h-3.5" />
              <span>{best.label ?? best.value}</span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
