// Fetches Unsplash metadata for hotlinked covers and heroes.
// Input: src/data/asset-requests.json. Output: src/data/assets.manifest.json.
// Usage: node scripts/fetch-unsplash.mjs [--slug a,b] [--force] [--dry-run]
import { loadEnv, readJson, writeJson, fetchJson, sleep } from './lib/assets.mjs';

const HOST = 'https://api.unsplash.com';
const PER_PAGE = 10;
const MAX_REQUESTS_PER_RUN = 40;
const UTM = 'utm_source=fragmen&utm_medium=referral';

const args = process.argv.slice(2);
const force = args.includes('--force');
const dryRun = args.includes('--dry-run');
const slugFilter = args.includes('--slug')
  ? (args[args.indexOf('--slug') + 1] ?? '').split(',').filter(Boolean)
  : [];

const env = await loadEnv();
const key = env.UNSPLASH_KEY;
if (!key) {
  console.error('fetch-unsplash: UNSPLASH_KEY kosong. Isi .env lalu jalankan ulang.');
  process.exit(1);
}

const requests = await readJson('src/data/asset-requests.json', []);
const manifest = await readJson('src/data/assets.manifest.json', { unsplash: {}, commons: {} });
if (!manifest.unsplash) manifest.unsplash = {};
if (!manifest.commons) manifest.commons = {};

const withUtm = (url) => `${url}?${UTM}`;

function buildUrl(photo, w, h, q) {
  const raw = photo.urls?.raw ?? photo.urls?.full;
  if (!raw) throw new Error('foto tanpa url');
  const url = new URL(raw);
  url.searchParams.set('w', String(w));
  url.searchParams.set('h', String(h));
  url.searchParams.set('fit', 'crop');
  url.searchParams.set('crop', 'entropy');
  url.searchParams.set('auto', 'format');
  url.searchParams.set('q', String(q));
  url.searchParams.set('fm', 'webp');
  return url.toString();
}

function usedIds() {
  const ids = new Set();
  for (const slots of Object.values(manifest.unsplash)) {
    for (const entry of Object.values(slots ?? {})) {
      if (entry?.id) ids.add(entry.id);
    }
  }
  return ids;
}

async function search(query, avoid) {
  const url = new URL(`${HOST}/search/photos`);
  url.search = new URLSearchParams({
    query,
    orientation: 'landscape',
    per_page: String(PER_PAGE),
    content_filter: 'high',
  }).toString();
  const json = await fetchJson(url.toString(), {
    headers: { Authorization: `Client-ID ${key}`, 'Accept-Version': 'v1' },
  });
  const results = Array.isArray(json.results) ? json.results : [];
  const valid = results.filter((item) => item?.urls?.raw && item?.user?.name);
  const photo = valid.find((item) => !avoid.has(item.id)) ?? valid[0];
  if (!photo) throw new Error(`tidak ada hasil untuk "${query}"`);
  return photo;
}

function entryFor(req, photo) {
  return {
    source: 'unsplash',
    id: photo.id,
    query: req.query,
    width: req.w,
    height: req.h,
    url: buildUrl(photo, req.w, req.h, req.q ?? 72),
    alt: req.alt,
    description: typeof photo.alt_description === 'string' ? photo.alt_description : null,
    color: typeof photo.color === 'string' ? photo.color : null,
    credit: {
      name: photo.user.name,
      username: photo.user.username,
      profile: withUtm(photo.user.links.html),
      photo: withUtm(photo.links.html),
      downloadLocation: photo.links.download_location,
    },
  };
}

const todo = requests.filter((req) => {
  if (slugFilter.length > 0 && !slugFilter.includes(req.slug)) return false;
  if (force) return true;
  const existing = manifest.unsplash[req.slug]?.[req.slot];
  return !existing;
});

console.log(`fetch-unsplash: ${todo.length} permintaan tertunda, ${requests.length} total`);
if (dryRun) {
  for (const req of todo) console.log(`  ${req.slug}/${req.slot} <- "${req.query}"`);
  process.exit(0);
}
if (todo.length > MAX_REQUESTS_PER_RUN) {
  console.log(`fetch-unsplash: dibatasi ${MAX_REQUESTS_PER_RUN} permintaan per run. Jalankan ulang setelah selesai.`);
}

let done = 0;
let failed = 0;
for (const req of todo.slice(0, MAX_REQUESTS_PER_RUN)) {
  try {
    const photo = await search(req.query, usedIds());
    const slot = manifest.unsplash[req.slug] ?? {};
    slot[req.slot] = entryFor(req, photo);
    manifest.unsplash[req.slug] = slot;
    done += 1;
    console.log(`OK ${req.slug}/${req.slot} ${photo.id} by ${photo.user.name}`);
    await writeJson('src/data/assets.manifest.json', manifest);
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${req.slug}/${req.slot}: ${error.message}`);
  }
  await sleep(250);
}

console.log(`fetch-unsplash: ${done} baru, ${failed} gagal`);
if (failed > 0) process.exit(2);
