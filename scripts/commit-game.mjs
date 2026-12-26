// Commits one finished game plus ONLY its own registry loader line.
// Usage: node scripts/commit-game.mjs <slug> "<Nama game>"
//
// Gate before committing (all must pass, nothing is filtered out):
//   1. tsc --noEmit clean for the WHOLE repo. A half-written sibling folder would
//      make tsc stop at parse errors and hide semantic errors elsewhere, so this
//      script refuses to run while any other game folder is unfinished.
//   2. check-slop on the game folder and the registry.
//   3. Production build succeeds.
// If the gate fails the wiring is reverted and nothing is committed.
import { execSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fromRoot } from './lib/assets.mjs';

const slug = process.argv[2];
const name = process.argv[3] ?? slug;
if (!slug) {
  console.error('pemakaian: node scripts/commit-game.mjs <slug> "<Nama game>"');
  process.exit(1);
}
const root = fromRoot('.');
const dir = fromRoot('src/games', slug);
if (!existsSync(dir)) {
  console.error(`commit-game: folder src/games/${slug} tidak ada`);
  process.exit(1);
}

const run = (cmd) => execSync(cmd, { cwd: root, stdio: 'pipe' }).toString().trim();
const output = (cmd) => {
  try {
    return { ok: true, text: execSync(cmd, { cwd: root, stdio: 'pipe' }).toString() };
  } catch (error) {
    return { ok: false, text: String(error.stdout ?? '') + String(error.stderr ?? '') };
  }
};

const dirty = run('git status --porcelain -- src/registry/gamesRegistry.ts');
if (dirty) {
  console.error('commit-game: gamesRegistry.ts punya perubahan belum di-commit; bersihkan dulu.');
  process.exit(1);
}

// The gate below typechecks the working tree, but only this game's folder is committed.
// So any other change in the tree could mask a failure in the commit itself: refuse to run.
const changed = run('git status --porcelain')
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => line.slice(3).trim())
  .filter((path) => !path.startsWith(`src/games/${slug}/`) && path !== `src/games/${slug}`);
if (changed.length > 0) {
  console.error('commit-game: ada perubahan di luar folder game ini; commit dulu supaya gate menguji isi commit:');
  for (const path of changed) console.error(`  ${path}`);
  process.exit(1);
}

// Only finished game folders (wired with a loader) may sit uncommitted.
const wired = new Set(
  run('git grep -h -o "games/[a-z0-9-]*/index" -- src/registry/gamesRegistry.ts')
    .split(/\r?\n/)
    .map((line) => line.replace(/^games\//, '').replace(/\/index$/, '')),
);
const pending = readdirSync(fromRoot('src/games'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== slug && !wired.has(entry.name))
  .map((entry) => entry.name);
if (pending.length > 0) {
  console.error(`commit-game: folder game belum selesai di tree: ${pending.join(', ')}`);
  console.error('commit-game: selesaikan atau keluarkan dulu sebelum commit, supaya tsc bisa dipercaya.');
  process.exit(1);
}

run(`node scripts/wire-game.mjs ${slug}`);
const steps = [
  ['typecheck', 'npx tsc --noEmit'],
  ['slop game', `node scripts/check-slop.mjs src/games/${slug}`],
  ['slop registry', 'node scripts/check-slop.mjs src/registry'],
  ['build', 'npm run build'],
];
let failure = null;
for (const [label, cmd] of steps) {
  const result = output(cmd);
  if (!result.ok) {
    failure = `${label}:\n${result.text.trim()}`;
    break;
  }
  console.log(`gate ${label}: lulus`);
}
if (failure) {
  console.error('commit-game: gate gagal, membatalkan wiring');
  run('git checkout -- src/registry/gamesRegistry.ts');
  console.error(failure.slice(0, 2400));
  process.exit(1);
}

run(`git add -- src/games/${slug} src/registry/gamesRegistry.ts`);
const msg = `feat(${slug}): rewrite ${name} v2`;
run(`git -c user.name=StevenMan27 -c user.email=stevenman27@users.noreply.github.com commit -q -m "${msg}"`);
const pushed = output('git push -q origin HEAD');
if (!pushed.ok) {
  console.error('commit-game: push gagal, cek HEAD vs origin');
}
const head = run('git rev-parse HEAD');
const origin = run('git rev-parse origin/phase-0-foundation');
console.log(`${msg} -> ${head.slice(0, 7)} ${head === origin ? 'sinkron' : 'BELUM SINKRON'}`);
if (head !== origin) process.exit(1);
