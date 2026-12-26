// Fetches Wikimedia Commons and NASA images as self-hosted WebP files.
// Input: src/data/commons-requests.json.
// Output: public/images/{covers,heroes,details}/*.webp and metadata in
// src/data/assets.manifest.json under "commons".
// Usage: node scripts/fetch-commons.mjs [--slug a,b] [--force] [--source commons|nasa] [--dry-run]
import { readFile } from 'node:fs/promises';
import {
  fromRoot,
  fetchBuffer,
  readJson,
  writeJson,
  writeWebp,
  sleep,
} from './lib/assets.mjs';
import { resolveCommonsFile, searchCommons, searchNasa } from './lib/commons-sources.mjs';
import { writeProceduralCover } from './lib/procedural-cover.mjs';

const args = process.argv.slice(2);
const force = args.includes('--force') || args.includes('--refresh-covers');
const dryRun = args.includes('--dry-run');
const sourceFilter = args.includes('--source') ? args[args.indexOf('--source') + 1] : null;
const proceduralCovers = args.includes('--procedural-cover');
const slugFilter = args.includes('--slug')
  ? (args[args.indexOf('--slug') + 1] ?? '').split(',').filter(Boolean)
  : [];

const requests = await readJson('src/data/commons-requests.json', []);
const registry = await registryMeta();
const manifest = await readJson('src/data/assets.manifest.json', { unsplash: {}, commons: {} });
if (!manifest.unsplash) manifest.unsplash = {};
if (!manifest.commons) manifest.commons = {};

// Registry metadata (name, category) without importing react.
async function registryMeta() {
  const text = await readFile(fromRoot('src/registry/gamesRegistry.ts'), 'utf8');
  const map = new Map();
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*entry\('([^']+)',\s*'([^']*)'/);
    if (!match) continue;
    const cat = line.match(/'(ruang|alam|pikiran|refleks|kata|cerita|kreasi|refleksi)',\s*'(?:studio|immersive|reader)'/);
    map.set(match[1], { name: match[2], category: cat ? cat[1] : 'refleksi' });
  }
  return map;
}

function outPath(req) {
  if (req.slot === 'cover') return `public/images/covers/${req.slug}.webp`;
  if (req.slot === 'hero') return `public/images/heroes/${req.slug}.webp`;
  return `public/images/details/${req.slug}-${req.key ?? req.slot}.webp`;
}

function usedSources() {
  const keys = new Set();
  for (const slots of Object.values(manifest.commons)) {
    for (const entry of Object.values(slots ?? {})) {
      if (entry?.origin) keys.add(entry.origin);
    }
  }
  return keys;
}

const todo = requests.filter((req) => {
  if (sourceFilter && req.source !== sourceFilter) return false;
  if (slugFilter.length > 0 && !slugFilter.includes(req.slug)) return false;
  return force || !manifest.commons[req.slug]?.[req.key ?? req.slot];
});

console.log(`fetch-commons: ${todo.length} permintaan tertunda, ${requests.length} total`);
if (dryRun) {
  for (const req of todo) console.log(`  ${req.source} ${req.slug}/${req.key} <- "${req.query}"`);
  process.exit(0);
}

let done = 0;
let failed = 0;
const fallbackQueue = [];

// Downloads the first usable candidate and returns the saved bytes plus metadata.
async function downloadFirst(candidates, req, out) {
  let lastError = null;
  for (const candidate of candidates) {
    try {
      const buffer = await fetchBuffer(candidate.url);
      const result = await writeWebp(buffer, { out, width: req.w, height: req.h });
      return { candidate, result };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError ?? new Error('semua kandidat gagal diunduh');
}

function slotEntry(req, saved) {
  return {
    source: req.source,
    query: req.query,
    file: outPath(req).replace(/^public\//, ''),
    width: saved.result.width,
    height: saved.result.height,
    bytes: saved.result.bytes,
    quality: saved.result.quality,
    alt: req.alt,
    title: saved.candidate.title,
    license: saved.candidate.license,
    artist: saved.candidate.artist,
    page: saved.candidate.page,
    origin: saved.candidate.url,
  };
}

for (const req of todo) {
  const ratio = req.w / req.h;
  const out = outPath(req);
  const used = usedSources();
  try {
    const found = req.file
      ? [await resolveCommonsFile(req.file)]
      : req.source === 'nasa'
        ? await searchNasa(req.query, ratio)
        : await searchCommons(req.query, ratio);
    const fresh = found.filter((candidate) => !used.has(candidate.url));
    const candidates = fresh.length > 0 ? fresh : found;
    if (candidates.length === 0) throw new Error('tidak ada kandidat dengan lisensi cocok');
    const saved = await downloadFirst(candidates, req, out);
    const slot = manifest.commons[req.slug] ?? {};
    slot[req.key] = slotEntry(req, saved);
    manifest.commons[req.slug] = slot;
    await writeJson('src/data/assets.manifest.json', manifest);
    done += 1;
    console.log(
      `OK ${req.slug}/${req.key} ${(saved.result.bytes / 1024).toFixed(1)} KB q${saved.result.quality} ${saved.candidate.license} | ${saved.candidate.title.slice(0, 50)}`,
    );
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${req.slug}/${req.key}: ${error.message}`);
    if (req.slot === 'cover' && proceduralCovers) fallbackQueue.push(req);
  }
  await sleep(400);
}

for (const req of fallbackQueue) {
  const meta = registry.get(req.slug);
  const slot = manifest.commons[req.slug] ?? {};
  slot[req.key] = await writeProceduralCover(req, meta);
  manifest.commons[req.slug] = slot;
  await writeJson('src/data/assets.manifest.json', manifest);
  console.log(`FALLBACK ${req.slug}/cover -> SVG prosedural`);
}

console.log(`fetch-commons: ${done} baru, ${failed} gagal`);
if (failed > 0) process.exit(2);
