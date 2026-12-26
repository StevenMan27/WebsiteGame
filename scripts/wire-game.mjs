// Wires a finished game into src/registry/gamesRegistry.ts by appending its lazy loader.
// Usage: node scripts/wire-game.mjs <slug>
// entry(slug, name, tagline, description, category, shell, priority, batch,
//       duration, controls, options?, load?)
// Adds the loader as the final `load` argument, inserting `{}` for a missing
// options object. Idempotent.
import { readFile, writeFile } from 'node:fs/promises';
import { fromRoot } from './lib/assets.mjs';

const slug = process.argv[2];
if (!slug) {
  console.error('pemakaian: node scripts/wire-game.mjs <slug>');
  process.exit(1);
}

// Splits the arguments of `entry(...)` on top-level commas, respecting strings and nesting.
function splitArgs(text) {
  const args = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth += 1;
    else if (ch === ')' || ch === ']' || ch === '}') depth -= 1;
    else if (ch === ',' && depth === 0) {
      args.push(text.slice(start, i));
      start = i + 1;
    }
  }
  args.push(text.slice(start));
  return args;
}

const file = fromRoot('src/registry/gamesRegistry.ts');
const text = await readFile(file, 'utf8');
const lines = text.split(/\r?\n/);
const prefix = `  entry('${slug}',`;
const index = lines.findIndex((line) => line.startsWith(prefix));
if (index === -1) {
  console.error(`wire-game: entri untuk ${slug} tidak ditemukan`);
  process.exit(1);
}

const line = lines[index];
if (line.includes(`../games/${slug}/index.tsx`)) {
  console.log(`wire-game: ${slug} sudah terpasang`);
  process.exit(0);
}

// Isolate the arguments between `entry(` and the final `)`.
const open = line.indexOf('(');
const close = line.lastIndexOf(')');
if (open === -1 || close === -1 || close < open) {
  console.error(`wire-game: tidak bisa membaca panggilan entry untuk ${slug}`);
  process.exit(1);
}
const inner = line.slice(open + 1, close);
const args = splitArgs(inner).map((arg) => arg.trim());
// args: 0..9 fixed, 10 options, 11 load.
while (args.length < 11) args.push(args.length === 10 ? '{}' : '');
if (args.length === 11) args.push(`() => import('../games/${slug}/index.tsx')`);
else args[11] = `() => import('../games/${slug}/index.tsx')`;

lines[index] = `${line.slice(0, open + 1)}${args.join(', ')}${line.slice(close)}`;
await writeFile(file, lines.join('\n'), 'utf8');
console.log(`wire-game: ${slug} terpasang`);
