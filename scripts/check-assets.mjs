// Verifies the asset pipeline output against the Fase 1 gate.
// Usage: node scripts/check-assets.mjs
import { readdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fromRoot, readJson, MAX_BYTES } from './lib/assets.mjs';

const manifest = await readJson('src/data/assets.manifest.json', { unsplash: {}, commons: {} });
const credits = await readJson('src/data/credits.json', null);
const requests = await readJson('src/data/asset-requests.json', []);
const commonsRequests = await readJson('src/data/commons-requests.json', []);
const registryText = await readFile(fromRoot('src/registry/gamesRegistry.ts'), 'utf8');
const slugs = [...registryText.matchAll(/^\s*entry\('([^']+)'/gm)].map((match) => match[1]);

const problems = [];
const warn = [];

function checkUnsplash() {
  const expected = requests.length;
  let count = 0;
  for (const req of requests) {
    const entry = manifest.unsplash?.[req.slug]?.[req.slot];
    if (!entry) {
      problems.push(`unsplash hilang: ${req.slug}/${req.slot}`);
      continue;
    }
    count += 1;
    if (!entry.url.includes('ixid=')) problems.push(`unsplash tanpa ixid: ${req.slug}/${req.slot}`);
    if (!entry.url.startsWith('https://images.unsplash.com/')) problems.push(`unsplash host salah: ${req.slug}/${req.slot}`);
    if (!entry.credit?.name || !entry.credit?.username) problems.push(`kredit unsplash kosong: ${req.slug}/${req.slot}`);
    if (!entry.credit?.profile?.includes('utm_source=fragmen')) problems.push(`profil tanpa utm: ${req.slug}/${req.slot}`);
    if (!entry.credit?.photo?.includes('utm_source=fragmen')) problems.push(`foto tanpa utm: ${req.slug}/${req.slot}`);
    if (!entry.credit?.downloadLocation) problems.push(`downloadLocation kosong: ${req.slug}/${req.slot}`);
  }
  return { expected, count };
}

async function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

async function checkCommons() {
  let count = 0;
  let totalBytes = 0;
  for (const req of commonsRequests) {
    const key = req.key ?? req.slot;
    const entry = manifest.commons?.[req.slug]?.[key];
    if (!entry) {
      problems.push(`commons hilang: ${req.slug}/${key}`);
      continue;
    }
    count += 1;
    const file = fromRoot('public', entry.file);
    if (!existsSync(file)) {
      problems.push(`file tidak ada: public/${entry.file}`);
      continue;
    }
    const size = (await stat(file)).size;
    totalBytes += size;
    if (size > MAX_BYTES) problems.push(`file > 180 KB: ${entry.file} (${(size / 1024).toFixed(1)} KB)`);
    if (!entry.license) problems.push(`lisensi kosong: ${req.slug}/${key}`);
    if (!entry.alt) problems.push(`alt kosong: ${req.slug}/${key}`);
  }
  const all = await walk(fromRoot('public/images'));
  const totalAll = (await Promise.all(all.map((file) => stat(file)))).reduce((sum, item) => sum + item.size, 0);
  return { expected: commonsRequests.length, count, totalBytes, fileCount: all.length, totalAll };
}

function checkCredits() {
  if (!credits) {
    problems.push('src/data/credits.json belum ada');
    return;
  }
  if (!Array.isArray(credits.unsplashGames) || !Array.isArray(credits.commonsGames)) {
    problems.push('credits.json tidak lengkap');
    return;
  }
  for (const game of credits.unsplashGames) {
    for (const image of game.images) {
      if (!image.credit?.downloadLocation) problems.push(`credits tanpa downloadLocation: ${game.slug}/${image.slot}`);
    }
  }
}

function checkCoverage() {
  const missingCover = [];
  for (const slug of slugs) {
    const hasUnsplash = Boolean(manifest.unsplash?.[slug]?.cover);
    const hasCommons = Boolean(manifest.commons?.[slug]?.cover);
    if (!hasUnsplash && !hasCommons) missingCover.push(slug);
  }
  if (missingCover.length > 0) {
    problems.push(`slug tanpa cover (${missingCover.length}): ${missingCover.join(', ')}`);
  }
}

const unsplash = checkUnsplash();
const commons = await checkCommons();
checkCredits();
checkCoverage();

console.log(`check-assets: registry ${slugs.length} slug`);
console.log(`  unsplash ${unsplash.count}/${unsplash.expected} entri`);
console.log(
  `  commons/nasa ${commons.count}/${commons.expected} entri, ${commons.fileCount} file, ${(commons.totalAll / 1024 / 1024).toFixed(2)} MB`,
);
if (warn.length > 0) {
  for (const line of warn) console.warn(`  peringatan: ${line}`);
}
if (problems.length > 0) {
  console.error(`check-assets: ${problems.length} masalah`);
  for (const line of problems.slice(0, 80)) console.error(`  ${line}`);
  process.exit(1);
}
console.log('check-assets: lulus');
