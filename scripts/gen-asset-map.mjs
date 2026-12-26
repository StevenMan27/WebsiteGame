// Compacts assets.manifest.json into src/data/assetMap.json for the runtime.
// Unsplash URLs are stored as photo id + ixid so the client can request any size
// while keeping the mandatory ixid parameter.
// Usage: node scripts/gen-asset-map.mjs
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { readJson, writeJson, fromRoot } from './lib/assets.mjs';

const manifest = await readJson('src/data/assets.manifest.json', { unsplash: {}, commons: {} });

async function registryOrder() {
  const text = await readFile(fromRoot('src/registry/gamesRegistry.ts'), 'utf8');
  return [...text.matchAll(/^\s*entry\('([^']+)'/gm)].map((match) => match[1]);
}

function unsplashRef(entry, alt) {
  if (!entry?.url) return null;
  const url = new URL(entry.url);
  const photo = url.pathname.replace(/^\//, '');
  const ixid = url.searchParams.get('ixid');
  if (!photo || !ixid) return null;
  return {
    source: 'unsplash',
    photo,
    ixid,
    alt: alt ?? entry.alt ?? entry.query,
    color: entry.color ?? null,
    credit: {
      name: entry.credit.name,
      username: entry.credit.username,
      profile: entry.credit.profile,
      photo: entry.credit.photo,
      download: entry.credit.downloadLocation,
    },
  };
}

function localRef(entry, alt) {
  if (!entry?.file) return null;
  const ext = entry.file.split('.').pop() ?? '';
  return {
    source: 'local',
    src: entry.file,
    format: ext === 'svg' ? 'svg' : 'webp',
    width: entry.width,
    height: entry.height,
    alt: alt ?? entry.alt ?? entry.title,
    credit: {
      name: entry.artist,
      license: entry.license,
      page: entry.page ?? null,
      source: entry.source,
    },
  };
}

const order = await registryOrder();
const map = {};
const warnings = [];

for (const slug of order) {
  const unsplashSlots = manifest.unsplash?.[slug] ?? {};
  const localSlots = manifest.commons?.[slug] ?? {};
  const cover = unsplashRef(unsplashSlots.cover, unsplashSlots.cover?.alt) ?? localRef(localSlots.cover, localSlots.cover?.alt);
  const hero = unsplashRef(unsplashSlots.hero, unsplashSlots.hero?.alt) ?? localRef(localSlots.hero, localSlots.hero?.alt);
  if (!cover) {
    warnings.push(`tanpa cover: ${slug}`);
    continue;
  }
  const details = Object.entries(localSlots)
    .filter(([key]) => key.startsWith('detail-'))
    .map(([key, entry]) => ({ key: key.replace(/^detail-/, ''), ...localRef(entry, entry.alt) }))
    .filter((item) => item.src);
  map[slug] = { cover, ...(hero ? { hero } : {}), ...(details.length > 0 ? { details } : {}) };
}

await writeJson('src/data/assetMap.json', map);

const count = Object.keys(map).length;
const heroes = Object.values(map).filter((item) => item.hero).length;
const details = Object.values(map).reduce((sum, item) => sum + (item.details?.length ?? 0), 0);
console.log(`gen-asset-map: ${count}/${order.length} slug, ${heroes} hero, ${details} detail`);
if (warnings.length > 0) {
  for (const line of warnings) console.warn(`  ${line}`);
}

// Report orphan files in public/images so the folder stays tidy.
const referenced = new Set();
for (const item of Object.values(map)) {
  for (const slot of [item.cover, item.hero, ...(item.details ?? [])]) {
    if (slot?.source === 'local') referenced.add(slot.src);
  }
}
for (const dir of ['covers', 'heroes', 'details', 'textures']) {
  const folder = fromRoot('public/images', dir);
  if (!existsSync(folder)) continue;
  for (const file of await readdir(folder)) {
    if (!referenced.has(`images/${dir}/${file}`)) console.warn(`  orphan: images/${dir}/${file}`);
  }
}
