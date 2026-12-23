import { useEffect, useState } from 'react';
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
  const [best, setBest] = useState(() => readBestScore(meta.slug));

  useEffect(() => {
    setBest(readBestScore(meta.slug));
    const refresh = () => {
      if (!document.hidden) setBest(readBestScore(meta.slug));
    };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [meta.slug]);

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
          decoding={isFeatured ? 'sync' : 'async'}
          fetchPriority={isFeatured ? 'high' : 'auto'}
          className="w-full h-full object-cover block transition-transform duration-300 ease-[var(--ease-out-expo)] motion-reduce:transform-none motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
        />
        {best !== null && (
          <span
            className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono font-bold rounded-full bg-[#0F172A]/90 text-[#4ADE80] tabular-nums"
            title={meta.bestScoreLabel ?? 'Rekor terbaik'}
          >
            <TrophyIcon className="w-3 h-3" />
            <span>{best.label ?? best.value}</span>
          </span>
        )}
      </Link>

      <div className="px-3.5 py-3 flex items-center justify-between gap-2 min-w-0">
        <Link to={`/play/${meta.slug}`} className="min-w-0 flex-1">
          <h3 className="text-sm font-bold leading-snug text-[var(--text-primary)] transition-colors truncate [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[var(--accent)]">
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
          className={`shrink-0 min-w-[44px] min-h-[44px] touch-manipulation flex items-center justify-center rounded-full transition-colors ${
            isFavorite
              ? 'bg-[var(--status-warning)] text-[var(--status-solid-ink)]'
              : 'text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]'
          }`}
        >
          <StarIcon className="w-4 h-4" filled={isFavorite} />
        </button>
      </div>
    </article>
  );
}
