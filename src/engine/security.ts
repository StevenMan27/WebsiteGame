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

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

// Pure synchronous SHA-256 over UTF-8 bytes for save integrity envelopes.
export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const prev15 = w[i - 15] ?? 0;
      const prev2 = w[i - 2] ?? 0;
      const s0 = rotr(prev15, 7) ^ rotr(prev15, 18) ^ (prev15 >>> 3);
      const s1 = rotr(prev2, 17) ^ rotr(prev2, 19) ^ (prev2 >>> 10);
      w[i] = ((w[i - 16] ?? 0) + s0 + (w[i - 7] ?? 0) + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = [h[0] ?? 0, h[1] ?? 0, h[2] ?? 0, h[3] ?? 0, h[4] ?? 0, h[5] ?? 0, h[6] ?? 0, h[7] ?? 0];
    for (let i = 0; i < 64; i += 1) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (hh + s1 + ch + (SHA256_K[i] ?? 0) + (w[i] ?? 0)) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    h[0] = ((h[0] ?? 0) + a) >>> 0;
    h[1] = ((h[1] ?? 0) + b) >>> 0;
    h[2] = ((h[2] ?? 0) + c) >>> 0;
    h[3] = ((h[3] ?? 0) + d) >>> 0;
    h[4] = ((h[4] ?? 0) + e) >>> 0;
    h[5] = ((h[5] ?? 0) + f) >>> 0;
    h[6] = ((h[6] ?? 0) + g) >>> 0;
    h[7] = ((h[7] ?? 0) + hh) >>> 0;
  }
  let out = '';
  for (let i = 0; i < 8; i += 1) {
    out += (h[i] ?? 0).toString(16).padStart(8, '0');
  }
  return out;
}

// SHA-256 bound to schemaVersion and salt detects tampering across versions.
export function computeChecksum(
  payload: string,
  schemaVersion: number,
  salt = DEFAULT_CHECKSUM_SALT,
): string {
  const bound = `${salt}|v${String(schemaVersion)}|${payload}`;
  return sha256Hex(bound).slice(0, 32);
}

export function hasSafeStoragePrefix(key: string): boolean {
  return key.startsWith(STORAGE_PREFIX) && key.length > STORAGE_PREFIX.length;
}
