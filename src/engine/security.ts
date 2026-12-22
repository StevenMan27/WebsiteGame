const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const STORAGE_PREFIX = 'pg70_';
const DEFAULT_CHECKSUM_SALT = 'pg70-integrity-v1';
const MAX_CANONICAL_DEPTH = 32;

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

export function sanitizeControlCharsOnly(input: string, maxLen: number): string {
  const limit = Math.max(0, Math.floor(maxLen));
  return input.replace(CONTROL_CHARS_RE, '').slice(0, limit);
}

export function sanitizeUserText(input: string, maxLen: number): string {
  const limit = Math.max(0, Math.floor(maxLen));
  return input.replace(CONTROL_CHARS_RE, '').trim().slice(0, limit);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function safeJsonParse<T>(raw: string): T | null {
  try {
    const parsed: unknown = JSON.parse(raw, (key, value: unknown) => {
      if (FORBIDDEN_KEYS.has(key)) {
        return undefined;
      }
      return value;
    });
    if (parsed === null || typeof parsed !== 'object') {
      return null;
    }
    return parsed as T;
  } catch {
    return null;
  }
}

export function clampFinite(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  const safeMin = Math.min(min, max);
  const safeMax = Math.max(min, max);
  return Math.min(safeMax, Math.max(safeMin, value));
}

function serializeCanonical(
  value: unknown,
  depth: number,
  seen: WeakSet<object>,
): string {
  if (depth > MAX_CANONICAL_DEPTH) {
    return '"[MAX_DEPTH]"';
  }
  if (value === null) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value !== 'object') return 'null';

  if (seen.has(value)) {
    return '"[CYCLE]"';
  }
  seen.add(value);

  try {
    if (Array.isArray(value)) {
      const items = value.map((item) => serializeCanonical(item, depth + 1, seen));
      return `[${items.join(',')}]`;
    }

    const record = value as Record<string, unknown>;
    const keys = Object.keys(record)
      .filter((key) => !FORBIDDEN_KEYS.has(key) && record[key] !== undefined)
      .sort();

    const entries = keys.map((key) => {
      const encoded = serializeCanonical(record[key], depth + 1, seen);
      return `${JSON.stringify(key)}:${encoded}`;
    });
    return `{${entries.join(',')}}`;
  } finally {
    seen.delete(value);
  }
}

export function canonicalizeJson(value: unknown): string {
  return serializeCanonical(value, 0, new WeakSet<object>());
}

function fnv1a32(input: string, seed: number): string {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

// Dual 32-bit FNV-1a bound to schemaVersion detects casual tampering across versions.
export function computeChecksum(
  payload: string,
  schemaVersion: number,
  salt = DEFAULT_CHECKSUM_SALT,
): string {
  const bound = `${salt}|v${String(schemaVersion)}|${payload}`;
  const high = fnv1a32(bound, 0x811c9dc5);
  const low = fnv1a32(bound, 0x9e3779b9);
  return `${high}${low}`;
}

export function hasSafeStoragePrefix(key: string): boolean {
  return key.startsWith(STORAGE_PREFIX) && key.length > STORAGE_PREFIX.length;
}
