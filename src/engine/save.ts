export interface SaveEnvelope<T> {
  v: number;
  checksum: string;
  data: T;
}

export function clampFinite(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  return Math.round(clampFinite(value, min, max, fallback));
}

function fnv1a(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function packSave<T>(data: T, version: number): string {
  const json = JSON.stringify(data);
  return JSON.stringify({ v: version, checksum: fnv1a(json), data } satisfies SaveEnvelope<T>);
}

export function unpackSave<T>(raw: string | null, version: number, guard: (x: unknown) => x is T): T | null {
  if (!raw || raw.length > 250_000) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const env = parsed as Partial<SaveEnvelope<unknown>>;
    if (env.v !== version || typeof env.checksum !== 'string') return null;
    const json = JSON.stringify(env.data);
    if (fnv1a(json) !== env.checksum) return null;
    return guard(env.data) ? env.data : null;
  } catch {
    return null;
  }
}

export function safeParse<T>(raw: string | null, guard: (x: unknown) => x is T): T | null {
  if (!raw || raw.length > 250_000) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return guard(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// Copies only whitelisted own keys, blocking prototype pollution.
export function safeAssign<T extends Record<string, unknown>>(target: T, patch: unknown): T {
  if (typeof patch !== 'object' || patch === null) return target;
  const allowed = new Set<unknown>(Object.keys(target));
  for (const key of Object.keys(patch as Record<string, unknown>)) {
    if (BLOCKED_KEYS.has(key) || !allowed.has(key)) continue;
    const current = target[key];
    const next = (patch as Record<string, unknown>)[key];
    if (typeof current === typeof next) {
      (target as Record<string, unknown>)[key] = next;
    }
  }
  return target;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isStringArray(value: unknown, maxItems = 200): value is string[] {
  return Array.isArray(value) && value.length <= maxItems && value.every((item) => typeof item === 'string');
}

export function isNumberArray(value: unknown, maxItems = 500): value is number[] {
  return Array.isArray(value) && value.length <= maxItems && value.every((item) => typeof item === 'number' && Number.isFinite(item));
}
