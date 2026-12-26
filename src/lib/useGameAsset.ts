import { useEffect, useState } from 'react';
import type { GameMeta } from '../registry/types';
import { loadAssets, getAsset, type AssetRef, type AssetSlot } from './assets';

// Resolves a game's cover or hero asset lazily. Returns undefined while loading.
export function useGameAsset(meta: GameMeta, slot: AssetSlot = 'cover'): AssetRef | undefined {
  const [ref, setRef] = useState<AssetRef | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    void loadAssets().then((map) => {
      if (!alive) return;
      const entry = map[meta.slug];
      const next = getAsset(entry, slot);
      setRef(next ?? (entry?.cover && slot === 'hero' ? entry.cover : undefined));
    });
    return () => {
      alive = false;
    };
  }, [meta.slug, slot]);

  return ref;
}
