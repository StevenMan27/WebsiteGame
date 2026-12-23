import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import type { ThemeMode } from '../../registry/types';
import {
  prefersHighContrast,
  prefersReducedTransparency,
  prefersSystemReducedMotion,
} from '../../engine/motionPresets';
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
  reducedTransparency: boolean;
  highContrast: boolean;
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
  const [reducedTransparency, setReducedTransparency] = useState<boolean>(prefersReducedTransparency);
  const [highContrast, setHighContrast] = useState<boolean>(prefersHighContrast);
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
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0B1120' : '#F8FAFC');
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
  }, [reducedMotion]);

  useEffect(() => {
    const root = document.documentElement;
    if (reducedTransparency) {
      root.setAttribute('data-reduced-transparency', 'true');
    } else {
      root.removeAttribute('data-reduced-transparency');
    }
    if (highContrast) {
      root.setAttribute('data-contrast', 'more');
    } else {
      root.removeAttribute('data-contrast');
    }
  }, [reducedTransparency, highContrast]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const transMq = window.matchMedia('(prefers-reduced-transparency: reduce)');
    const contrastMq = window.matchMedia('(prefers-contrast: more)');

    const onMotionChange = (event: MediaQueryListEvent) => {
      if (readStorageRaw(REDUCED_MOTION_KEY) === null) {
        setReducedMotion(event.matches);
      }
    };
    const onTransChange = (event: MediaQueryListEvent) => setReducedTransparency(event.matches);
    const onContrastChange = (event: MediaQueryListEvent) => setHighContrast(event.matches);

    motionMq.addEventListener('change', onMotionChange);
    transMq.addEventListener('change', onTransChange);
    contrastMq.addEventListener('change', onContrastChange);
    return () => {
      motionMq.removeEventListener('change', onMotionChange);
      transMq.removeEventListener('change', onTransChange);
      contrastMq.removeEventListener('change', onContrastChange);
    };
  }, []);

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
    setReducedMotion((prev) => {
      const next = !prev;
      writeStorageRaw(REDUCED_MOTION_KEY, next ? '1' : '0');
      return next;
    });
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
      reducedTransparency,
      highContrast,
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
      reducedTransparency,
      highContrast,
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
