import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { GameModule } from '../../registry/types';
import { categoryLabel } from '../../registry/categories';
import { useSave } from '../../app/providers/SaveProvider';
import { useToast } from '../../app/providers/ToastProvider';
import { useGameAsset } from '../../lib/useGameAsset';
import { assetSrc, srcSet } from '../../lib/assets';

interface GameCardProps {
  game: GameModule;
  eager?: boolean;
}

export function GameCard({ game, eager = false }: GameCardProps) {
  const { meta } = game;
  const { isFavorite, toggleFavorite } = useSave();
  const { toast } = useToast();
  const [imageFailed, setImageFailed] = useState(false);
  const asset = useGameAsset(meta, 'cover');
  const favorite = isFavorite(meta.slug);

  return (
    <article className="card game-card" data-cat={meta.category}>
      <Link to={`/g/${meta.slug}`} className="game-card-link" aria-label={`Main ${meta.name}, ${meta.tagline}`}>
        <div className="card-media" aria-hidden="true">
          {imageFailed || !asset ? (
            <span className="card-media-fallback">{meta.name.slice(0, 2).toUpperCase()}</span>
          ) : (
            <img
              src={assetSrc(asset, 'cover')}
              srcSet={srcSet(asset)}
              sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw"
              alt=""
              width={1200}
              height={675}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              onError={() => setImageFailed(true)}
            />
          )}
        </div>
        <div className="card-body">
          <span className="card-tag">{categoryLabel(meta.category)}</span>
          <h3 className="card-title">{meta.name}</h3>
          <p className="card-desc">{meta.tagline}</p>
        </div>
      </Link>
      <button
        type="button"
        className="card-fav"
        aria-pressed={favorite}
        aria-label={favorite ? `Hapus ${meta.name} dari favorit` : `Simpan ${meta.name} ke favorit`}
        onClick={() => {
          const next = toggleFavorite(meta.slug);
          toast(next ? `${meta.name} disimpan ke favorit` : `${meta.name} dihapus dari favorit`);
        }}
      >
        <Heart size={16} aria-hidden="true" fill={favorite ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
}
