// Re-encodes stray JPG/PNG files inside public/images to WebP at <= 180 KB.
// Usage: node scripts/optimize-images.mjs [--dry-run]
import { readdir, readFile, unlink, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fromRoot, writeWebp } from './lib/assets.mjs';

const dryRun = process.argv.includes('--dry-run');
const root = fromRoot('public/images');

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

if (!existsSync(root)) {
  console.log('optimize-images: public/images belum ada, tidak ada yang diproses');
  process.exit(0);
}

const files = (await walk(root)).filter((file) => /\.(jpe?g|png)$/i.test(file));
console.log(`optimize-images: ${files.length} berkas non-WebP`);

let converted = 0;
for (const file of files) {
  const out = file.replace(/\.(jpe?g|png)$/i, '.webp');
  const relative = path.relative(fromRoot('.'), out).replace(/\\/g, '/');
  if (dryRun) {
    console.log(`  akan dibuat: ${relative}`);
    continue;
  }
  const buffer = await readFile(file);
  const sourceSize = (await stat(file)).size;
  const result = await writeWebp(buffer, { out: path.relative(fromRoot('.'), out).replace(/\\/g, '/'), width: 1920, height: 1080 });
  await unlink(file);
  converted += 1;
  console.log(`OK ${relative} ${(sourceSize / 1024).toFixed(1)} -> ${(result.bytes / 1024).toFixed(1)} KB`);
}

if (!dryRun) console.log(`optimize-images: ${converted} berkas dikonversi ke WebP`);
