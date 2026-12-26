import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { readStorageRaw, writeStorageRaw } from '../../engine/storage';
import { prefersHighContrast, prefersReducedMotionNow, prefersReducedTransparency } from '../../engine/perf';
import { useSound } from '../../engine/sound';

export type ThemeMode = 'light' | 'dark' | 'system';

interface AppContextValue {
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setTheme: (mode: ThemeMode) => void;
  cycleTheme: () => void;
  reducedMotion: boolean;
  setReducedMotion: (value: boolean) => void;
  highContrast: boolean;
  reducedTransparency: boolean;
  muted: boolean;
  toggleMute: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const THEME_KEY = 'theme';
const MOTION_KEY = 'reduced-motion';

function systemDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function readTheme(): ThemeMode {
  const raw = readStorageRaw(THEME_KEY);
  return raw === 'light' || raw === 'dark' || raw === 'system' ? raw : 'system';
}

function readMotion(): boolean | null {
  const raw = readStorageRaw(MOTION_KEY);
  if (raw === '1') return true;
  if (raw === '0') return false;
  return null;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => readTheme());
  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => systemDark());
  const [motionOverride, setMotionOverride] = useState<boolean | null>(() => readMotion());
  const [highContrast, setHighContrast] = useState(false);
  const [reducedTransparency, setReducedTransparency] = useState(false);
  const sound = useSound();

  const resolvedTheme: 'light' | 'dark' = theme === 'system' ? (systemIsDark ? 'dark' : 'light') : theme;
  const reducedMotion = motionOverride ?? prefersReducedMotionNow();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.dataset.reducedMotion = reducedMotion ? '1' : '0';
  }, [resolvedTheme, reducedMotion]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemIsDark(event.matches);
    mq.addEventListener('change', onChange);
    setSystemIsDark(mq.matches);
    const onContrast = () => {
      setHighContrast(prefersHighContrast());
      setReducedTransparency(prefersReducedTransparency());
    };
    const mqContrast = window.matchMedia('(prefers-contrast: more)');
    const mqTransparency = window.matchMedia('(prefers-reduced-transparency: reduce)');
    mqContrast.addEventListener('change', onContrast);
    mqTransparency.addEventListener('change', onContrast);
    onContrast();
    return () => {
      mq.removeEventListener('change', onChange);
      mqContrast.removeEventListener('change', onContrast);
      mqTransparency.removeEventListener('change', onContrast);
    };
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    writeStorageRaw(THEME_KEY, mode);
  }, []);

  const cycleTheme = useCallback(() => {
    // From system, jump to the opposite of what is currently shown so the click always changes the palette.
    const next: ThemeMode =
      theme === 'system' ? (resolvedTheme === 'light' ? 'dark' : 'light') : theme === 'light' ? 'dark' : 'system';
    setTheme(next);
  }, [theme, resolvedTheme, setTheme]);

  const setReducedMotion = useCallback((value: boolean) => {
    setMotionOverride(value);
    writeStorageRaw(MOTION_KEY, value ? '1' : '0');
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      cycleTheme,
      reducedMotion,
      setReducedMotion,
      highContrast,
      reducedTransparency,
      muted: sound.muted,
      toggleMute: sound.toggleMute,
    }),
    [theme, resolvedTheme, setTheme, cycleTheme, reducedMotion, setReducedMotion, highContrast, reducedTransparency, sound.muted, sound.toggleMute],
  );

  return (
    <AppContext.Provider value={value}>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>{children}</MotionConfig>
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
