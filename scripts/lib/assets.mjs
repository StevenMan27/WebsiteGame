// Shared helpers for the asset pipeline. No dependencies beyond sharp and node builtins.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const USER_AGENT = 'FragmenAssetBot/2.0 (+https://github.com/StevenMan27/Fragmen)';
export const MAX_BYTES = 180 * 1024;

export function fromRoot(...parts) {
  return path.join(root, ...parts);
}

// Minimal .env reader so the build never needs the dotenv package.
export async function loadEnv() {
  const file = fromRoot('.env');
  if (!existsSync(file)) return {};
  const text = await readFile(file, 'utf8');
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

export async function readJson(rel, fallback) {
  const file = fromRoot(rel);
  if (!existsSync(file)) return fallback;
  return JSON.parse(await readFile(file, 'utf8'));
}

export async function writeJson(rel, value) {
  const file = fromRoot(rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

export async function fetchJson(url, options = {}, attempts = 3) {
  let lastError = new Error(`GET ${url} gagal`);
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const res = await fetch(url, {
        ...options,
        headers: { 'User-Agent': USER_AGENT, ...(options.headers ?? {}) },
      });
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`HTTP ${res.status}`);
      }
      if (!res.ok) {
        const body = (await res.text()).slice(0, 160);
        throw new Error(`HTTP ${res.status} ${body}`);
      }
      return await res.json();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await sleep(1200 * attempt);
    }
  }
  throw lastError;
}

export async function fetchBuffer(url, options = {}, attempts = 3) {
  let lastError = new Error(`GET ${url} gagal`);
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const res = await fetch(url, {
        ...options,
        headers: { 'User-Agent': USER_AGENT, ...(options.headers ?? {}) },
      });
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await sleep(1200 * attempt);
    }
  }
  throw lastError;
}

// Writes a small self-hosted SVG texture (used when a WebP cannot be made).
export async function writeSvg(out, svg) {
  const file = fromRoot(out);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, svg, 'utf8');
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Crops to the exact target box and steps quality (then size) down until the file fits.
export async function writeWebp(buffer, { out, width, height, maxBytes = MAX_BYTES }) {
  const file = fromRoot(out);
  await mkdir(path.dirname(file), { recursive: true });
  const meta = await sharp(buffer, { failOn: 'error' }).metadata();
  if (!meta.width || !meta.height) throw new Error('gambar tidak punya dimensi');
  let scale = 1;
  for (let round = 0; round < 4; round += 1) {
    const targetW = Math.max(320, Math.round(width * scale));
    const targetH = Math.max(180, Math.round(height * scale));
    for (const quality of [72, 68, 64, 60, 56, 52, 46, 40]) {
      const data = await sharp(buffer)
        .rotate()
        .resize({ width: targetW, height: targetH, fit: 'cover', position: 'attention' })
        .webp({ quality, effort: 5 })
        .toBuffer();
      if (data.byteLength <= maxBytes) {
        await writeFile(file, data);
        return { bytes: data.byteLength, quality, width: targetW, height: targetH };
      }
    }
    scale *= 0.75;
  }
  throw new Error('tidak bisa dikompresi di bawah batas');
}

export function stripHtml(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const ALLOWED_LICENSE = /^(cc0|cc[- ]zero|public domain|pd|cc by(?:[- ]sa)?(?: \d\.\d)?$|cc by(?:[- ]sa)?[- ]\d\.\d)/i;
const BLOCKED_LICENSE = /nc|nd|non[- ]?commercial|no[- ]?deriv/i;

export function licenseOk(value) {
  const text = stripHtml(value);
  if (!text) return false;
  if (BLOCKED_LICENSE.test(text)) return false;
  return ALLOWED_LICENSE.test(text);
}

// Commons titles that are almost always diagrams, maps or logos rather than photos.
const REJECT_TITLE =
  /(map|peta|diagram|logo|coat of arms|flag|chart|graph|schema|icon|clipart|drawing|sketch|scan|stamp|poster|cover|text|font|svg|pdf|poster)/i;

export function titleOk(title) {
  return typeof title === 'string' && !REJECT_TITLE.test(title);
}

export function aspectScore(width, height, targetRatio) {
  if (!width || !height) return 0;
  const ratio = width / height;
  const delta = Math.abs(ratio - targetRatio);
  return Math.max(0, 1 - delta / Math.max(targetRatio, 1));
}

export function creditsPath(kind, slug) {
  return kind === 'unsplash' ? `unsplash:${slug}` : `commons:${slug}`;
}
