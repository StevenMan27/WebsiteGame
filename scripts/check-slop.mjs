// Anti-slop lint for Fragmen: forbids banned patterns and file-length violations.
// Usage: node scripts/check-slop.mjs [targetDir]
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.resolve(root, process.argv[2] ?? 'src');
const MAX_LINES = 300;
const ALLOW_LONG = new Set([
  'src/registry/gamesRegistry.ts',
  'src/data/asset-requests.json',
  'src/data/commons-requests.json',
  'src/data/assets.manifest.json',
  'src/data/assetMap.json',
  'src/data/credits.json',
]);

const RULES = [
  { id: 'no-any', test: /:\s*any\b|as\s+any\b|<any>/, hint: 'gunakan tipe konkret, bukan any' },
  { id: 'no-ts-ignore', test: /@ts-(ignore|expect-error)/, hint: 'perbaiki tipenya, jangan diabaikan' },
  { id: 'no-dangerous-html', test: /dangerouslySetInnerHTML|innerHTML|outerHTML|document\.write/, hint: 'render lewat React' },
  { id: 'no-eval', test: /\beval\s*\(|new Function\s*\(/, hint: 'tidak ada eval' },
  { id: 'no-transition-all', test: /transition-all/, hint: 'sebut properti yang dianimasikan' },
  { id: 'no-tailwind-dark', test: /\bdark:[a-z[]/, hint: 'pakai [data-theme="dark"]' },
  { id: 'no-border-2', test: /\bborder-[24]\b/, hint: 'garis maksimal 1.5px lewat token' },
  { id: 'no-em-dash', test: /[\u2014\u2013]/, hint: 'tanpa em dash atau en dash di teks' },
  { id: 'no-google-fonts', test: /fonts\.googleapis\.com|fonts\.gstatic\.com/, hint: 'font self-host' },
  { id: 'no-non-null', test: /[A-Za-z0-9_)\]]!\.(?!\.)/, hint: 'hindari non-null assertion' },
  { id: 'no-gradients', test: /linear-gradient|radial-gradient|bg-clip-text/, hint: 'latar solid atau token' },
  { id: 'no-offscale-radius', test: /border-radius:\s*(4|6|10|14|20|24|28|32)px/, hint: 'radius hanya 8, 12, 16, 9999' },
];

const CODE_EXT = new Set(['.ts', '.tsx', '.css', '.mjs', '.js', '.json', '.html']);

async function collect(dir) {
  const out = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await collect(full)));
    else out.push(full);
  }
  return out;
}

const files = existsSync(target) ? await collect(target) : [];
const findings = [];

for (const file of files) {
  const rel = path.relative(root, file).replace(/\\/g, '/');
  if (!CODE_EXT.has(path.extname(file))) continue;
  if (rel.startsWith('Skill/') || rel.startsWith('docs/')) continue;
  const text = await readFile(file, 'utf8');
  const lines = text.split(/\r?\n/);
  if (!ALLOW_LONG.has(rel) && lines.length > MAX_LINES) {
    findings.push(`${rel}: ${lines.length} baris (maks ${MAX_LINES})`);
  }
  // The linter itself stores every banned pattern as a literal; do not scan it.
  if (rel === 'scripts/check-slop.mjs') continue;
  lines.forEach((line, index) => {
    for (const rule of RULES) {
      if (rule.test.test(line)) {
        findings.push(`${rel}:${index + 1} [${rule.id}] ${rule.hint}`);
      }
    }
  });
}

if (findings.length > 0) {
  console.error(`check-slop: ${findings.length} temuan di ${path.relative(root, target) || '.'}`);
  for (const line of findings.slice(0, 120)) console.error(`  ${line}`);
  process.exit(1);
}
console.log(`check-slop: bersih (${files.length} file diperiksa)`);
