// Commits one finished game plus ONLY its own registry loader line.
// Usage: node scripts/commit-game.mjs <slug> "<Nama game>"
// Assumes src/games/<slug>/ already exists and src/registry/gamesRegistry.ts is clean
// (no loader for this slug yet). Other pending loaders must already be committed.
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fromRoot } from './lib/assets.mjs';

const slug = process.argv[2];
const name = process.argv[3] ?? slug;
if (!slug) {
  console.error('pemakaian: node scripts/commit-game.mjs <slug> "<Nama game>"');
  process.exit(1);
}
const dir = fromRoot('src/games', slug);
if (!existsSync(dir)) {
  console.error(`commit-game: folder src/games/${slug} tidak ada`);
  process.exit(1);
}

const run = (cmd) => execSync(cmd, { cwd: fromRoot('.'), stdio: 'pipe' }).toString().trim();
const status = run('git status --porcelain -- src/registry/gamesRegistry.ts');
if (status) {
  console.error('commit-game: gamesRegistry.ts punya perubahan belum di-commit; bersihkan dulu.');
  process.exit(1);
}

run(`node scripts/wire-game.mjs ${slug}`);
try {
  let tscOut = '';
  try {
    tscOut = execSync('npx tsc --noEmit', { cwd: fromRoot('.'), stdio: 'pipe' }).toString();
  } catch (error) {
    tscOut = String(error.stdout ?? '') + String(error.stderr ?? '');
  }
  // Other agents may be mid-write in their own folders; only this game must be clean.
  const mine = tscOut
    .split(/\r?\n/)
    .filter((line) => line.includes(`src/games/${slug}/`) || line.includes('src/registry/gamesRegistry.ts'));
  if (mine.length > 0) throw new Error(mine.join('\n'));
  run(`node scripts/check-slop.mjs src/games/${slug}`);
  run(`node scripts/check-slop.mjs src/registry`);
} catch (error) {
  console.error('commit-game: gate gagal, membatalkan wiring');
  run('git checkout -- src/registry/gamesRegistry.ts');
  console.error(String(error.stdout ?? error.message).slice(0, 1600));
  process.exit(1);
}

run(`git add -- src/games/${slug} src/registry/gamesRegistry.ts`);
const msg = `feat(${slug}): rewrite ${name} v2`;
run(`git -c user.name=StevenMan27 -c user.email=stevenman27@users.noreply.github.com commit -q -m "${msg}"`);
try {
  execSync('git push -q origin HEAD', { cwd: fromRoot('.'), stdio: 'pipe' });
} catch {
  console.error('commit-game: push gagal atau peringatan; cek HEAD vs origin');
}
const head = run('git rev-parse HEAD');
const origin = run('git rev-parse origin/phase-0-foundation');
console.log(`${msg} -> ${head.slice(0, 7)} ${head === origin ? 'sinkron' : 'BELUM SINKRON'}`);
