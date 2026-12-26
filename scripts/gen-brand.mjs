// Generates favicon PNG/ICO and the Open Graph image from brand SVG.
// Run: node scripts/gen-brand.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const mark = await readFile(path.join(pub, 'favicon.svg'));

// ICO container with PNG payloads: 6-byte header + 16-byte entries + image data.
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + 16 * images.length;
  for (const image of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(image.size >= 256 ? 0 : image.size, 0);
    entry.writeUInt8(image.size >= 256 ? 0 : image.size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(image.data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += image.data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

const png32 = await sharp(mark).resize(32, 32).png().toBuffer();
const png16 = await sharp(mark).resize(16, 16).png().toBuffer();

await writeFile(path.join(pub, 'favicon-32.png'), png32);
await writeFile(path.join(pub, 'apple-touch-icon.png'), await sharp(mark).resize(180, 180).png().toBuffer());
await writeFile(
  path.join(pub, 'favicon.ico'),
  buildIco([
    { size: 16, data: png16 },
    { size: 32, data: png32 },
  ]),
);

const ogSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#FAF7F2"/>
  <rect x="84" y="96" width="96" height="96" fill="#1C1917"/>
  <rect x="164" y="176" width="96" height="96" fill="#C2410C"/>
  <rect x="244" y="256" width="96" height="96" fill="none" stroke="#1C1917" stroke-width="5" stroke-dasharray="12 10"/>
  <text x="84" y="478" font-family="sans-serif" font-size="104" font-weight="700" letter-spacing="-3" fill="#1C1917">Potongan kecil,</text>
  <text x="84" y="578" font-family="sans-serif" font-size="104" font-weight="700" letter-spacing="-3" fill="#C2410C">rasa besar.</text>
  <text x="1116" y="578" text-anchor="end" font-family="monospace" font-size="28" fill="#78716C">71 game, tanpa iklan.</text>
</svg>`;

await sharp(Buffer.from(ogSvg)).png().toFile(path.join(pub, 'brand', 'og-fragmen.png'));

console.log('brand assets generated');
