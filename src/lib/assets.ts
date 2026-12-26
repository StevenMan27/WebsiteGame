// Runtime asset helpers: Unsplash hotlinks, self-hosted covers, and attribution.
// The manifest is lazy-loaded so the first paint never waits on it.

interface UnsplashCredit {
  name: string;
  username: string;
  profile: string;
  photo: string;
  download: string;
}

interface LocalCredit {
  name: string;
  license: string;
  page: string | null;
  source: string;
}

interface UnsplashRef {
  source: 'unsplash';
  photo: string;
  ixid: string;
  alt: string;
  color: string | null;
  credit: UnsplashCredit;
}

interface LocalRef {
  source: 'local';
  src: string;
  format: 'webp' | 'svg';
  width: number;
  height: number;
  alt: string;
  credit: LocalCredit;
}

export type AssetRef = UnsplashRef | LocalRef;

interface DetailRef extends LocalRef {
  key: string;
}

interface AssetEntry {
  cover: AssetRef;
  hero?: AssetRef;
  details?: DetailRef[];
}

type AssetMap = Record<string, AssetEntry>;

export type AssetSlot = 'cover' | 'hero';

const SIZES = {
  cover: { w: 1200, h: 675, q: 72 },
  thumb: { w: 600, h: 338, q: 70 },
  hero: { w: 1920, h: 823, q: 70 },
  og: { w: 1200, h: 630, q: 75 },
} as const;

export type AssetSize = keyof typeof SIZES;

let pending: Promise<AssetMap> | null = null;
let loaded: AssetMap | null = null;

export function loadAssets(): Promise<AssetMap> {
  if (loaded) return Promise.resolve(loaded);
  if (!pending) {
    pending = import('../data/assetMap.json')
      .then((module) => {
        const map: unknown = module.default;
        loaded = isAssetMap(map) ? map : {};
        return loaded;
      })
      .catch(() => {
        loaded = {};
        return loaded;
      });
  }
  return pending;
}

function isAssetMap(value: unknown): value is AssetMap {
  return typeof value === 'object' && value !== null;
}

export function getAsset(entry: AssetEntry | undefined, slot: AssetSlot): AssetRef | undefined {
  if (!entry) return undefined;
  if (slot === 'cover') return entry.cover;
  return entry.hero ?? entry.cover;
}

// Builds a size-specific Unsplash URL, keeping ixid as the API guidelines require.
function unsplashUrl(ref: UnsplashRef, size: AssetSize = 'cover'): string {
  const { w, h, q } = SIZES[size];
  const params = new URLSearchParams({
    ixid: ref.ixid,
    w: String(w),
    h: String(h),
    fit: 'crop',
    crop: 'entropy',
    auto: 'format',
    q: String(q),
    fm: 'webp',
  });
  return `https://images.unsplash.com/${ref.photo}?${params.toString()}`;
}

function localUrl(ref: LocalRef): string {
  const base = import.meta.env.BASE_URL ?? '/';
  return `${base.replace(/\/$/, '')}/${ref.src.replace(/^\//, '')}`;
}

export function assetSrc(ref: AssetRef, size: AssetSize = 'cover'): string {
  return ref.source === 'unsplash' ? unsplashUrl(ref, size) : localUrl(ref);
}

export function srcSet(ref: AssetRef): string | undefined {
  if (ref.source !== 'unsplash') return undefined;
  return [unsplashUrl(ref, 'thumb'), unsplashUrl(ref, 'cover'), unsplashUrl(ref, 'hero')].join(', ');
}

// Credit line for a card overlay. Procedural art gets none.
export function creditLabel(ref: AssetRef): string | null {
  if (ref.source === 'unsplash') return `Foto: ${ref.credit.name} · Unsplash`;
  if (ref.credit.source === 'procedural') return null;
  return `${ref.credit.name} · ${ref.credit.license}`;
}

export function creditHref(ref: AssetRef): string | null {
  return ref.source === 'unsplash' ? ref.credit.profile : ref.credit.page;
}
