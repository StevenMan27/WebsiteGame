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
        className="block relative aspect-video w-full overflow-hidden bg-[var(--bg-subtle)] focus-visible:outline-offset-[-3px]"
      >
        <img
          src={bannerUrl}
          alt={`Ilustrasi game ${meta.title}`}
          width={400}
          height={225}
          loading={isFeatured ? 'eager' : 'lazy'}
          fetchPriority={isFeatured ? 'high' : 'auto'}
          className="w-full h-full object-cover block transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {best !== null && (
          <span
            className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono font-bold rounded-full bg-[#0F172A]/80 text-[#4ADE80] tabular-nums backdrop-blur-sm"
            title={meta.bestScoreLabel ?? 'Rekor terbaik'}
          >
            <TrophyIcon className="w-3 h-3" />
            <span>{best.label ?? best.value}</span>
          </span>
        )}
      </Link>

      <div className="px-3.5 py-3 flex items-center justify-between gap-2 min-w-0">
        <Link to={`/play/${meta.slug}`} className="min-w-0 flex-1">
          <h3 className="text-sm font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
            {meta.title}
          </h3>
          <p className="text-xs font-medium text-[var(--text-secondary)] truncate mt-0.5">
            {CATEGORY_LABELS[meta.category]} · {DURATION_LABELS[meta.duration]}
          </p>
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
          className={`shrink-0 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full transition-colors ${
            isFavorite
              ? 'bg-[#FEF3C7] text-[#B45309]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
        >
          <StarIcon className="w-4 h-4" filled={isFavorite} />
        </button>
      </div>
    </article>
  );
}
