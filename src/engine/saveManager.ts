import type { SaveEnvelope } from '../registry/types';
import {
  canonicalizeJson,
  computeChecksum,
  isRecord,
  safeJsonParse,
} from './security';

export const MAX_SAVE_BYTES = 65536;
const MAX_FUTURE_SKEW_MS = 86_400_000;
const UTF8_ENCODER = new TextEncoder();

// Flat character-class pattern keeps Base64 validation strictly linear-time.
const BASE64_PATTERN = /^[A-Za-z0-9+/]*={0,2}$/;

export type ImportSaveResult<T> =
  | { ok: true; data: T; savedAt: number; bytes: number }
  | { ok: false; reason: string };

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    let chunk = '';
    for (let j = 0; j < slice.length; j += 1) {
      const byte = slice[j];
      if (byte !== undefined) {
        chunk += String.fromCharCode(byte);
      }
    }
    binary += chunk;
  }
  return btoa(binary);
}

function base64ToBytes(encoded: string): Uint8Array | null {
  if (encoded.length === 0 || encoded.length % 4 !== 0 || !BASE64_PATTERN.test(encoded)) {
    return null;
  }
  try {
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function checksumMatches(expected: string, actual: string): boolean {
  if (expected.length !== actual.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i += 1) {
    diff |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  }
  return diff === 0;
}

function buildChecksumPayload(gameSlug: string, data: unknown): string {
  return `${gameSlug}|${canonicalizeJson(data)}`;
}

export function createSaveEnvelope<T>(
  gameSlug: string,
  schemaVersion: number,
  data: T,
  savedAt: number = Date.now(),
): SaveEnvelope<T> {
  const payload = buildChecksumPayload(gameSlug, data);
  return {
    gameSlug,
    schemaVersion,
    savedAt,
    checksum: computeChecksum(payload, schemaVersion),
    data,
  };
}

export function exportSaveCode<T>(
  gameSlug: string,
  schemaVersion: number,
  data: T,
): string {
  const envelope = createSaveEnvelope(gameSlug, schemaVersion, data);
  const json = JSON.stringify(envelope);
  const bytes = UTF8_ENCODER.encode(json);
  return bytesToBase64(bytes);
}

export function estimateSaveBytes<T>(
  gameSlug: string,
  schemaVersion: number,
  data: T,
): number {
  const envelope = createSaveEnvelope(gameSlug, schemaVersion, data);
  const rawBytes = UTF8_ENCODER.encode(JSON.stringify(envelope)).byteLength;
  return rawBytes === 0 ? 0 : Math.ceil(rawBytes / 3) * 4;
}

export function importSaveCode<T>(
  rawCode: string,
  expectedSlug: string,
  expectedSchemaVersion: number,
  validate: (raw: unknown) => T | null,
): ImportSaveResult<T> {
  const trimmed = rawCode.trim();
  if (trimmed.length === 0) {
    return { ok: false, reason: 'Kode save masih kosong.' };
  }
  if (trimmed.length > MAX_SAVE_BYTES) {
    return { ok: false, reason: 'Ukuran kode save melebihi batas 64 KB.' };
  }

  const bytes = base64ToBytes(trimmed);
  if (!bytes) {
    return { ok: false, reason: 'Format Base64 tidak valid atau terpotong.' };
  }
  if (bytes.byteLength > MAX_SAVE_BYTES) {
    return { ok: false, reason: 'Data hasil decode melebihi batas 64 KB.' };
  }

  let jsonText: string;
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    jsonText = decoder.decode(bytes);
  } catch {
    return { ok: false, reason: 'Pengodean teks UTF-8 pada save rusak.' };
  }

  const parsed = safeJsonParse<unknown>(jsonText);
  if (!isRecord(parsed)) {
    return { ok: false, reason: 'Struktur JSON save tidak dapat dibaca.' };
  }

  if (parsed['gameSlug'] !== expectedSlug) {
    return { ok: false, reason: 'Kode save ini berasal dari game lain.' };
  }
  if (parsed['schemaVersion'] !== expectedSchemaVersion) {
    return { ok: false, reason: 'Versi skema save tidak cocok dengan versi saat ini.' };
  }
  const savedAt = parsed['savedAt'];
  const checksum = parsed['checksum'];
  if (
    typeof savedAt !== 'number' ||
    !Number.isFinite(savedAt) ||
    savedAt < 0 ||
    savedAt > Date.now() + MAX_FUTURE_SKEW_MS
  ) {
    return { ok: false, reason: 'Timestamp simpanan tidak valid.' };
  }
  if (typeof checksum !== 'string' || checksum.length === 0) {
    return { ok: false, reason: 'Checksum integritas save tidak ditemukan.' };
  }

  const rawData = parsed['data'];
  const expectedChecksum = computeChecksum(
    buildChecksumPayload(expectedSlug, rawData),
    expectedSchemaVersion,
  );
  if (!checksumMatches(expectedChecksum, checksum)) {
    return { ok: false, reason: 'Checksum tidak cocok. Kode save mungkin telah diubah atau rusak.' };
  }

  const validated = validate(rawData);
  if (validated === null) {
    return { ok: false, reason: 'Isi data save gagal melewati validasi skema game.' };
  }

  return {
    ok: true,
    data: validated,
    savedAt,
    bytes: trimmed.length,
  };
}
