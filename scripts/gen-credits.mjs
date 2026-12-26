// Builds src/data/credits.json from assets.manifest.json plus registry metadata.
// Usage: node scripts/gen-credits.mjs
import { readFile } from 'node:fs/promises';
import { fromRoot, readJson, writeJson } from './lib/assets.mjs';

// The registry imports react, so parse its entry() lines instead of importing it.
async function readRegistryMeta() {
  const text = await readFile(fromRoot('src/registry/gamesRegistry.ts'), 'utf8');
  const map = new Map();
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*entry\('([^']+)',\s*'([^']*)'/);
    if (!match) continue;
    const cat = line.match(/'(ruang|alam|pikiran|refleks|kata|cerita|kreasi|refleksi)',\s*'(?:studio|immersive|reader)'/);
    map.set(match[1], { name: match[2], category: cat ? cat[1] : 'lain' });
  }
  return map;
}

const manifest = await readJson('src/data/assets.manifest.json', { unsplash: {}, commons: {} });
const metaBySlug = await readRegistryMeta();
const licenseCounts = new Map();
const games = [];

for (const slug of Object.keys(manifest.unsplash).sort()) {
  const meta = metaBySlug.get(slug);
  if (!meta) continue;
  const slots = manifest.unsplash[slug] ?? {};
  const images = Object.entries(slots).map(([slot, entry]) => ({
    slot,
    title: entry.description ?? entry.query,
    alt: entry.alt,
    credit: entry.credit,
    url: entry.url,
    id: entry.id,
  }));
  if (images.length === 0) continue;
  games.push({
    slug,
    name: meta.name,
    category: meta.category,
    cover: slots.cover ? { id: slots.cover.id, alt: slots.cover.alt, credit: slots.cover.credit } : null,
    hero: slots.hero ? { id: slots.hero.id, alt: slots.hero.alt, credit: slots.hero.credit } : null,
    images,
  });
}

const commonsGames = [];
for (const slug of Object.keys(manifest.commons).sort()) {
  const meta = metaBySlug.get(slug);
  if (!meta) continue;
  const slots = manifest.commons[slug] ?? {};
  const files = Object.entries(slots).map(([slot, entry]) => {
    licenseCounts.set(entry.license, (licenseCounts.get(entry.license) ?? 0) + 1);
    return {
      slot,
      file: entry.file,
      title: entry.title,
      artist: entry.artist,
      license: entry.license,
      source: entry.source,
      page: entry.page,
      alt: entry.alt,
      width: entry.width,
      height: entry.height,
    };
  });
  if (files.length === 0) continue;
  commonsGames.push({ slug, name: meta.name, category: meta.category, files });
}

const unsplashCredits = games.flatMap((game) => game.images.map((image) => image.credit.name));
const uniquePhotographers = [...new Set(unsplashCredits)].sort((a, b) => a.localeCompare(b, 'id'));

const credits = {
  generatedAt: new Date().toISOString(),
  license: {
    unsplash: 'Unsplash License',
    commons: 'CC0, Public domain, CC BY, atau CC BY-SA',
    nasa: 'Public domain (NASA)',
    procedural: 'Dibuat dengan kode di repo ini',
  },
  summary: {
    unsplashImages: games.reduce((sum, game) => sum + game.images.length, 0),
    unsplashPhotographers: uniquePhotographers.length,
    commonsFiles: commonsGames.reduce((sum, game) => sum + game.files.length, 0),
    commonsLicenses: Object.fromEntries([...licenseCounts.entries()].sort()),
  },
  photographers: uniquePhotographers,
  unsplashGames: games,
  commonsGames,
};

await writeJson('src/data/credits.json', credits);
console.log(
  `gen-credits: ${credits.summary.unsplashImages} foto Unsplash oleh ${uniquePhotographers.length} fotografer, ${credits.summary.commonsFiles} berkas Commons/NASA`,
);
