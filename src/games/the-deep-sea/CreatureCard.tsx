import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { formatNumber } from '../../engine/format';
import { assetSrc } from '../../lib/assets';
import { useGameAsset } from '../../lib/useGameAsset';
import type { AssetRef } from '../../lib/assets';
import type { GameMeta } from '../../registry/types';
import { artSize, drawCreature } from './creatureArt';
import type { SeaCreature, ZoneId } from './seaData';

const ZONE_LABEL: Record<ZoneId, string> = {
  permukaan: 'Permukaan',
  senja: 'Zona Senja',
  gelap: 'Zona Gelap',
  jurang: 'Zona Jurang',
  hadal: 'Zona Hadal',
  dasar: 'Dasar Palung',
};

// Small canvas that paints the same silhouette used in the descent.
function Silhouette({ creature }: { creature: SeaCreature }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 120;
    const h = 120;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const scale = 96 / artSize(creature.art);
    ctx.translate(w / 2, h / 2);
    ctx.scale(scale, scale);
    drawCreature(ctx, creature.art, 0, 0, 0.6, 1, true);
  }, [creature]);

  return <canvas ref={ref} className="sea-card-art" width={120} height={120} aria-hidden="true" />;
}

function Photo({ asset, creature }: { asset: AssetRef | undefined; creature: SeaCreature }) {
  if (!asset) return null;
  return (
    <img
      className="sea-card-photo"
      src={assetSrc(asset, 'cover')}
      alt={`${creature.name} pada kedalaman ${formatNumber(creature.depthM)} meter`}
      width={1200}
      height={675}
      loading="lazy"
      decoding="async"
    />
  );
}

interface CreatureCardProps {
  creature: SeaCreature;
  meta: GameMeta;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function CreatureCard({ creature, meta, index, total, onClose, onPrev, onNext }: CreatureCardProps) {
  const cover = useGameAsset(meta, 'cover');
  const hero = useGameAsset(meta, 'hero');
  const photo = creature.photo === 'cover' ? cover : creature.photo === 'hero' ? hero : undefined;

  return (
    <div className="sea-card" role="dialog" aria-modal="false" aria-labelledby="sea-card-title">
      <div className="sea-card-head">
        <span className="sea-card-count">
          {formatNumber(index + 1)} dari {formatNumber(total)}
        </span>
        <button type="button" className="sea-card-close" onClick={onClose} aria-label="Tutup kartu fakta">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      {photo ? <Photo asset={photo} creature={creature} /> : <Silhouette creature={creature} />}
      <h2 id="sea-card-title" className="sea-card-title">
        {creature.name}
      </h2>
      <p className="sea-card-depth num">
        <span className="sea-card-zone">{ZONE_LABEL[creature.zone]}</span>
        {formatNumber(creature.depthM)} m
      </p>
      <p className="sea-card-fact">{creature.fact}</p>
      <div className="sea-card-nav">
        <button type="button" className="sea-card-step" onClick={onPrev}>
          Sebelumnya
        </button>
        <button type="button" className="sea-card-step" onClick={onNext}>
          Berikutnya
        </button>
      </div>
    </div>
  );
}
