import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { isRecord, isStringArray } from '../../engine/save';
import { readStorageJson, removeStorage, writeStorageJson } from '../../engine/storage';

interface SaveState {
  favorites: string[];
  played: string[];
  best: Record<string, number>;
}

interface SaveContextValue extends SaveState {
  isFavorite: (slug: string) => boolean;
  toggleFavorite: (slug: string) => boolean;
  markPlayed: (slug: string) => void;
  getBest: (slug: string) => number | null;
  setBest: (slug: string, score: number) => boolean;
  clearAll: () => void;
}

const EMPTY: SaveState = { favorites: [], played: [], best: {} };

const KEYS = {
  favorites: 'save.favorites',
  played: 'save.played',
  best: 'save.best',
} as const;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_LIST = 200;
const MAX_SCORE = 1_000_000_000_000;

function slugList(value: unknown): string[] {
  if (!isStringArray(value, MAX_LIST)) return [];
  return Array.from(new Set(value.filter((item) => SLUG_RE.test(item))));
}

function scoreMap(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const out: Record<string, number> = {};
  for (const key of Object.keys(value)) {
    if (!SLUG_RE.test(key)) continue;
    const score = value[key];
    if (typeof score !== 'number' || !Number.isFinite(score) || score < 0) continue;
    out[key] = Math.min(MAX_SCORE, Math.floor(score));
  }
  return out;
}

function loadState(): SaveState {
  return {
    favorites: slugList(readStorageJson(KEYS.favorites)),
    played: slugList(readStorageJson(KEYS.played)),
    best: scoreMap(readStorageJson(KEYS.best)),
  };
}

const SaveContext = createContext<SaveContextValue | null>(null);

export function SaveProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SaveState>(loadState);

  const isFavorite = useCallback((slug: string) => state.favorites.includes(slug), [state.favorites]);

  const toggleFavorite = useCallback((slug: string): boolean => {
    if (!SLUG_RE.test(slug)) return false;
    let next = false;
    setState((current) => {
      const exists = current.favorites.includes(slug);
      next = !exists;
      const favorites = exists
        ? current.favorites.filter((item) => item !== slug)
        : [...current.favorites, slug].slice(-MAX_LIST);
      writeStorageJson(KEYS.favorites, favorites);
      return { ...current, favorites };
    });
    return next;
  }, []);

  const markPlayed = useCallback((slug: string) => {
    if (!SLUG_RE.test(slug)) return;
    setState((current) => {
      if (current.played[0] === slug) return current;
      const played = [slug, ...current.played.filter((item) => item !== slug)].slice(0, 40);
      writeStorageJson(KEYS.played, played);
      return { ...current, played };
    });
  }, []);

  const getBest = useCallback((slug: string): number | null => {
    const value = state.best[slug];
    return typeof value === 'number' ? value : null;
  }, [state.best]);

  const setBest = useCallback((slug: string, score: number): boolean => {
    if (!SLUG_RE.test(slug) || !Number.isFinite(score) || score < 0) return false;
    const safe = Math.min(MAX_SCORE, Math.floor(score));
    let improved = false;
    setState((current) => {
      const prev = current.best[slug];
      if (typeof prev === 'number' && prev >= safe) return current;
      improved = true;
      const best = { ...current.best, [slug]: safe };
      writeStorageJson(KEYS.best, best);
      return { ...current, best };
    });
    return improved;
  }, []);

  const clearAll = useCallback(() => {
    removeStorage(KEYS.favorites);
    removeStorage(KEYS.played);
    removeStorage(KEYS.best);
    setState(EMPTY);
  }, []);

  const value = useMemo<SaveContextValue>(
    () => ({ ...state, isFavorite, toggleFavorite, markPlayed, getBest, setBest, clearAll }),
    [state, isFavorite, toggleFavorite, markPlayed, getBest, setBest, clearAll],
  );

  return <SaveContext.Provider value={value}>{children}</SaveContext.Provider>;
}

export function useSave(): SaveContextValue {
  const ctx = useContext(SaveContext);
  if (!ctx) throw new Error('useSave must be used inside SaveProvider');
  return ctx;
}
