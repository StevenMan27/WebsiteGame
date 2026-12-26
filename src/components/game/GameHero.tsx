import { useState } from 'react';
import { useGameAsset } from '../../lib/useGameAsset';
import { assetSrc, creditHref, creditLabel } from '../../lib/assets';
import type { GameMeta } from '../../registry/types';

interface GameHeroProps {
  meta: GameMeta;
}

// Wide banner at the top of a studio game: hero photo when one exists, cover otherwise.
export function GameHero({ meta }: GameHeroProps) {
  const asset = useGameAsset(meta, 'hero');
  const [failed, setFailed] = useState(false);
  if (!asset || failed) return null;
  const label = creditLabel(asset);
  const href = creditHref(asset);
  return (
    <figure className="game-hero" data-cat={meta.category}>
      <img
        src={assetSrc(asset, 'hero')}
        alt={asset.alt}
        width={1920}
        height={823}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
      {label && href ? (
        <figcaption className="game-hero-credit">
          <a href={href} target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        </figcaption>
      ) : null}
    </figure>
  );
}
