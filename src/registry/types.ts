import type { ComponentType } from 'react';

export type GameCategory =
  | 'exploration'
  | 'experiment'
  | 'reflex'
  | 'puzzle'
  | 'physics'
  | 'sandbox'
  | 'marathon';

export type GameDuration = 'quick' | 'medium' | 'endless' | 'marathon';

export type ThemeMode = 'light' | 'dark';

export type SortOption = 'featured' | 'id-asc' | 'id-desc' | 'title-asc';

export interface GameControls {
  desktop: readonly string[];
  mobile: readonly string[];
}

export interface GameMeta {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  category: GameCategory;
  duration: GameDuration;
  immersive: boolean;
  supportsSaveExport: boolean;
  featuredOrder?: number;
  keywords: readonly string[];
  controls: GameControls;
  bestScoreLabel?: string;
}

export interface GameRegistryEntry {
  meta: GameMeta;
  bannerUrl: string;
  load: () => Promise<{ default: ComponentType }>;
}

export interface SaveEnvelope<T> {
  gameSlug: string;
  schemaVersion: number;
  savedAt: number;
  checksum: string;
  data: T;
}

export const CATEGORY_LABELS: Record<GameCategory, string> = {
  exploration: 'Eksplorasi',
  experiment: 'Eksperimen',
  reflex: 'Refleks',
  puzzle: 'Puzzle',
  physics: 'Fisika',
  sandbox: 'Sandbox',
  marathon: 'Marathon',
};

export const DURATION_LABELS: Record<GameDuration, string> = {
  quick: 'Quick',
  medium: 'Medium',
  endless: 'Endless',
  marathon: 'Marathon',
};

export const GAME_CATEGORIES: readonly GameCategory[] = [
  'exploration',
  'experiment',
  'reflex',
  'puzzle',
  'physics',
  'sandbox',
  'marathon',
];

export const GAME_DURATIONS: readonly GameDuration[] = [
  'quick',
  'medium',
  'endless',
  'marathon',
];
