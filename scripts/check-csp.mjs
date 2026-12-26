// Verifies the CSP in index.html (meta) matches public/staticwebapp.config.json (header).
// frame-ancestors only works as a header, so it is allowed to exist only in the Azure config.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseCsp(value) {
  const map = new Map();
  for (const part of value.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [name, ...sources] = trimmed.split(/\s+/);
    map.set(name, sources.sort().join(' '));
  }
  return map;
}

const html = await readFile(path.join(root, 'index.html'), 'utf8');
const metaMatch = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/);
if (!metaMatch) {
  console.error('check-csp: meta CSP tidak ditemukan di index.html');
  process.exit(1);
}
const config = JSON.parse(await readFile(path.join(root, 'public', 'staticwebapp.config.json'), 'utf8'));
const header = config?.globalHeaders?.['Content-Security-Policy'];
if (typeof header !== 'string') {
  console.error('check-csp: header CSP tidak ditemukan di staticwebapp.config.json');
  process.exit(1);
}

const metaMap = parseCsp(metaMatch[1]);
const headerMap = parseCsp(header);
// frame-ancestors is ignored in meta CSP by browsers, so it lives only in the Azure header.
if (headerMap.get('frame-ancestors') === "'none'") headerMap.delete('frame-ancestors');

const problems = [];
const allKeys = new Set([...metaMap.keys(), ...headerMap.keys()]);
for (const key of allKeys) {
  if (metaMap.get(key) !== headerMap.get(key)) {
    problems.push(`${key}: meta="${metaMap.get(key) ?? '(tidak ada)'}" header="${headerMap.get(key) ?? '(tidak ada)'}"`);
  }
}

if (problems.length > 0) {
  console.error('check-csp: CSP tidak sinkron');
  for (const line of problems) console.error(`  ${line}`);
  process.exit(1);
}
console.log(`check-csp: sinkron (${allKeys.size} direktif)`);
