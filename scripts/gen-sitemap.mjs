// Writes dist/sitemap.xml and dist/robots.txt after a production build.
// Usage: node scripts/gen-sitemap.mjs
import { readFile, writeFile, access } from 'node:fs/promises';
import { fromRoot } from './lib/assets.mjs';

const SITE = (process.env.SITE_URL ?? 'https://stevenman27.github.io/Fragmen').replace(/\/$/, '');
const DIST = fromRoot('dist');

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

if (!(await exists(DIST))) {
  console.error('gen-sitemap: dist/ belum ada. Jalankan npm run build dulu.');
  process.exit(1);
}

const registry = await readFile(fromRoot('src/registry/gamesRegistry.ts'), 'utf8');
const slugs = [...registry.matchAll(/^\s*entry\('([^']+)'/gm)].map((match) => match[1]);
const categories = ['ruang', 'alam', 'pikiran', 'refleks', 'kata', 'cerita', 'kreasi', 'refleksi'];
const staticRoutes = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/arsip', priority: '0.8', changefreq: 'weekly' },
  { path: '/koleksi', priority: '0.7', changefreq: 'weekly' },
  { path: '/kamu', priority: '0.5', changefreq: 'monthly' },
  { path: '/papan', priority: '0.4', changefreq: 'daily' },
  { path: '/tentang', priority: '0.5', changefreq: 'monthly' },
  { path: '/tentang/kredit', priority: '0.4', changefreq: 'monthly' },
];

const today = new Date().toISOString().slice(0, 10);
const url = (route, priority, changefreq) => `  <url><loc>${SITE}${route}</loc><lastmod>${today}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;

const lines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...staticRoutes.map((route) => url(route.path, route.priority, route.changefreq)),
  ...categories.map((tag) => url(`/koleksi/${tag}`, '0.6', 'weekly')),
  ...slugs.map((slug) => url(`/g/${slug}`, '0.8', 'weekly')),
  '</urlset>',
  '',
];

await writeFile(`${DIST}/sitemap.xml`, lines.join('\n'), 'utf8');
await writeFile(
  `${DIST}/robots.txt`,
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
  'utf8',
);
console.log(`gen-sitemap: ${staticRoutes.length + categories.length + slugs.length} URL, ${SITE}`);
