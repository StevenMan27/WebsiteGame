// Anonymous visit counter backed by Abacus. No cookies, no identifiers.
import { ENV } from './env';

const SEEN_KEY = 'fragmen.seen';
const TIMEOUT_MS = 4000;

function isExcluded(): boolean {
  if (ENV.isDev) return true;
  if (navigator.doNotTrack === '1') return true;
  const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
  if (gpc === true) return true;
  if (/bot|crawl|spider|slurp/i.test(navigator.userAgent)) return true;
  if (document.hidden) return true;
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return true;
  return false;
}

function alreadySeen(key: string): boolean {
  try {
    const raw = sessionStorage.getItem(SEEN_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const set: string[] = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
    if (set.includes(key)) return true;
    set.push(key);
    sessionStorage.setItem(SEEN_KEY, JSON.stringify(set.slice(-120)));
    return false;
  } catch {
    return false;
  }
}

async function request(path: 'hit' | 'get', key: string): Promise<number | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const safeKey = encodeURIComponent(key).replace(/%2F/gi, '/');
    const res = await fetch(`${ENV.abacusHost}/${path}/${ENV.abacusNs}/${safeKey}`, {
      cache: 'no-store',
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    if (typeof json !== 'object' || json === null || !('value' in json)) return null;
    const value = (json as { value: unknown }).value;
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function hit(key: string): Promise<number | null> {
  if (isExcluded() || alreadySeen(key)) return null;
  return request('hit', key);
}
