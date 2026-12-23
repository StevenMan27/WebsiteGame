import { useCallback, useEffect, useRef, useState } from 'react';
import { clampFinite, safeJsonParse } from './security';

export const STORAGE_NAMESPACE = 'pg70_';

const memoryFallback = new Map<string, string>();
const listeners = new Map<string, Set<() => void>>();

function namespacedKey(key: string): string {
  return key.startsWith(STORAGE_NAMESPACE) ? key : `${STORAGE_NAMESPACE}${key}`;
}

function notifyKey(fullKey: string): void {
  const subs = listeners.get(fullKey);
  if (!subs) return;
  for (const listener of subs) {
    listener();
  }
}

function subscribeKey(fullKey: string, listener: () => void): () => void {
  let subs = listeners.get(fullKey);
  if (!subs) {
    subs = new Set<() => void>();
    listeners.set(fullKey, subs);
  }
  subs.add(listener);
  return () => {
    const active = listeners.get(fullKey);
    if (!active) return;
    active.delete(listener);
    if (active.size === 0) {
      listeners.delete(fullKey);
    }
  };
}

function getLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readStorageRaw(key: string): string | null {
  const fullKey = namespacedKey(key);
  const store = getLocalStorage();
  if (store) {
    try {
      const value = store.getItem(fullKey);
      if (value !== null) {
        return value;
      }
    } catch {
      // Fall through to in-memory fallback when storage access is blocked.
    }
  }
  return memoryFallback.get(fullKey) ?? null;
}

export function writeStorageRaw(key: string, value: string): boolean {
  const fullKey = namespacedKey(key);
  memoryFallback.set(fullKey, value);
  let persisted = false;
  const store = getLocalStorage();
  if (store) {
    try {
      store.setItem(fullKey, value);
      persisted = true;
    } catch {
      // Keep value in memory so gameplay continues on QuotaExceededError or strict private mode.
    }
  }
  notifyKey(fullKey);
  return persisted;
}

export function removeStorageKey(key: string): void {
  const fullKey = namespacedKey(key);
  memoryFallback.delete(fullKey);
  const store = getLocalStorage();
  if (store) {
    try {
      store.removeItem(fullKey);
    } catch {
      // Ignore blocked storage removal errors.
    }
  }
  notifyKey(fullKey);
}

export function readStorageJson<T>(
  key: string,
  fallback: T,
  validate?: (raw: unknown) => T | null,
): T {
  const raw = readStorageRaw(key);
  if (raw === null) return fallback;

  if (raw === 'true' || raw === 'false' || raw === 'null' || raw.startsWith('"') || /^-?\d/.test(raw)) {
    try {
      const primitive: unknown = JSON.parse(raw);
      if (validate) {
        const checked = validate(primitive);
        return checked === null ? fallback : checked;
      }
      return primitive as T;
    } catch {
      return fallback;
    }
  }

  const parsed = safeJsonParse<unknown>(raw);
  if (parsed === null) return fallback;
  if (validate) {
    const checked = validate(parsed);
    return checked === null ? fallback : checked;
  }
  return parsed as T;
}

export function writeStorageJson<T>(key: string, value: T): boolean {
  try {
    return writeStorageRaw(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

export interface StoredBestScore {
  value: number;
  label?: string;
}

export function readBestScore(slug: string): StoredBestScore | null {
  const raw = readStorageRaw(`best_${slug}`);
  if (raw === null) return null;
  const parsed = safeJsonParse<unknown>(raw);
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const record = parsed as Record<string, unknown>;
    const val = clampFinite(record['value'], Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, NaN);
    if (!Number.isFinite(val)) return null;
    const label = typeof record['label'] === 'string' ? record['label'].slice(0, 32) : undefined;
    return label ? { value: val, label } : { value: val };
  }
  if (!/^-?\d+(?:\.\d+)?$/.test(raw)) return null;
  const numeric = clampFinite(Number(raw), Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, NaN);
  return Number.isFinite(numeric) ? { value: numeric } : null;
}

export function updateBestScore(
  slug: string,
  candidate: number,
  options: { mode?: 'higher' | 'lower'; label?: string } = {},
): boolean {
  if (!Number.isFinite(candidate)) return false;
  const mode = options.mode ?? 'higher';
  const current = readBestScore(slug);
  const isBetter =
    current === null || (mode === 'higher' ? candidate > current.value : candidate < current.value);
  if (!isBetter) return false;
  const payload: StoredBestScore = options.label
    ? { value: candidate, label: options.label.slice(0, 32) }
    : { value: candidate };
  writeStorageJson(`best_${slug}`, payload);
  return true;
}

export function useStorageState<T>(
  key: string,
  fallback: T,
  validate?: (raw: unknown) => T | null,
): [T, (next: T | ((prev: T) => T)) => void, () => void] {
  const fullKey = namespacedKey(key);
  const fallbackRef = useRef(fallback);
  const validateRef = useRef(validate);
  fallbackRef.current = fallback;
  validateRef.current = validate;

  const [value, setValue] = useState<T>(() => readStorageJson(fullKey, fallback, validate));

  useEffect(() => {
    const sync = (): void => {
      setValue(readStorageJson(fullKey, fallbackRef.current, validateRef.current));
    };
    const unsubscribe = subscribeKey(fullKey, sync);
    const onWindowStorage = (event: StorageEvent): void => {
      if (event.key === fullKey || event.key === null) {
        sync();
      }
    };
    window.addEventListener('storage', onWindowStorage);
    return () => {
      unsubscribe();
      window.removeEventListener('storage', onWindowStorage);
    };
  }, [fullKey]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (current: T) => T)(prev) : next;
        writeStorageJson(fullKey, resolved);
        return resolved;
      });
    },
    [fullKey],
  );

  const reset = useCallback(() => {
    removeStorageKey(fullKey);
    setValue(fallbackRef.current);
  }, [fullKey]);

  return [value, update, reset];
}
