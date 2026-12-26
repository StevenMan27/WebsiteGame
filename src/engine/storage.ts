// Safe localStorage helpers; every read is validated by the caller's guard.
const PREFIX = 'fragmen.';

function keyFor(key: string): string {
  return `${PREFIX}${key.replace(/[^a-zA-Z0-9._-]/g, '')}`;
}

export function readStorageRaw(key: string): string | null {
  try {
    return localStorage.getItem(keyFor(key));
  } catch {
    return null;
  }
}

export function writeStorageRaw(key: string, value: string): boolean {
  try {
    localStorage.setItem(keyFor(key), value);
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(keyFor(key));
  } catch {
    // Storage may be blocked (private mode); silently ignore.
  }
}

export function readStorageJson(key: string): unknown {
  const raw = readStorageRaw(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export function writeStorageJson(key: string, value: unknown): boolean {
  try {
    return writeStorageRaw(key, JSON.stringify(value));
  } catch {
    return false;
  }
}
