import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import type { ThemeMode } from '../../registry/types';
import { prefersSystemReducedMotion } from '../../engine/motionPresets';
import { getGlobalSoundMuted, setGlobalSoundMuted } from '../../engine/useSound';
import {
  readStorageJson,
  readStorageRaw,
  writeStorageJson,
  writeStorageRaw,
} from '../../engine/useStorage';

const THEME_KEY = 'pg70_theme';
const REDUCED_MOTION_KEY = 'pg70_reduced_motion';
const FAVORITES_KEY = 'pg70_favorites';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  soundMuted: boolean;
  toggleSound: () => void;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  favorites: ReadonlySet<string>;
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function validateStringArray(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.length > 0 && item.length <= 64) {
      out.push(item);
    }
  }
  return out;
}

function readInitialTheme(): ThemeMode {
  const stored = readStorageRaw(THEME_KEY);
  return stored === 'dark' ? 'dark' : 'light';
}

function readInitialReducedMotion(): boolean {
  const stored = readStorageRaw(REDUCED_MOTION_KEY);
  if (stored === '1') return true;
  if (stored === '0') return false;
  return prefersSystemReducedMotion();
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [soundMuted, setSoundMuted] = useState<boolean>(getGlobalSoundMuted);
  const [reducedMotion, setReducedMotion] = useState<boolean>(readInitialReducedMotion);
  const [favoriteList, setFavoriteList] = useState<string[]>(() => {
    return readStorageJson<string[]>(FAVORITES_KEY, [], validateStringArray);
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    writeStorageRaw(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    if (reducedMotion) {
      root.setAttribute('data-reduced-motion', 'true');
    } else {
      root.removeAttribute('data-reduced-motion');
    }
    writeStorageRaw(REDUCED_MOTION_KEY, reducedMotion ? '1' : '0');
  }, [reducedMotion]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const toggleSound = useCallback(() => {
    setSoundMuted((prev) => {
      const next = !prev;
      setGlobalSoundMuted(next);
      return next;
    });
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setReducedMotion((prev) => !prev);
  }, []);

  const toggleFavorite = useCallback((slug: string) => {
    setFavoriteList((prev) => {
      const exists = prev.includes(slug);
      const next = exists ? prev.filter((item) => item !== slug) : [...prev, slug];
      writeStorageJson(FAVORITES_KEY, next);
      return next;
    });
  }, []);

  const favorites = useMemo(() => new Set(favoriteList), [favoriteList]);
  const isFavorite = useCallback((slug: string) => favorites.has(slug), [favorites]);

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      toggleTheme,
      soundMuted,
      toggleSound,
      reducedMotion,
      toggleReducedMotion,
      favorites,
      toggleFavorite,
      isFavorite,
    }),
    [
      theme,
      toggleTheme,
      soundMuted,
      toggleSound,
      reducedMotion,
      toggleReducedMotion,
      favorites,
      toggleFavorite,
      isFavorite,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
