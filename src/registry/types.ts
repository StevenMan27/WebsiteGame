import type { ComponentType } from 'react';

export type Category = 'ruang' | 'alam' | 'pikiran' | 'refleks' | 'kata' | 'cerita' | 'kreasi' | 'refleksi';

export type ShellKind = 'studio' | 'immersive' | 'reader';

export type Priority = 'A' | 'B' | 'C';

export type Duration = 'quick' | 'medium' | 'long';

export interface ControlHint {
  action: string;
  keys: string[];
}

export interface GameMeta {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: Category;
  shell: ShellKind;
  priority: Priority;
  batch: number;
  cover: string;
  hero?: string;
  controls: ControlHint[];
  duration: Duration;
  hasAudio: boolean;
  supportsKeyboard: boolean;
  supportsTouch: boolean;
  addedAt: string;
  version: string;
}

export interface GameModule {
  meta: GameMeta;
  Component: ComponentType;
  load?: () => Promise<{ default: ComponentType }>;
}

export interface CategoryInfo {
  id: Category;
  label: string;
  blurb: string;
}
