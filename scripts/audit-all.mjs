// Rangkaian audit Fragmen: gitleaks -> trivy -> semgrep -> knip -> tsc -> build.
// Berhenti di kegagalan pertama. Jalankan: npm run audit:all
import { spawnSync } from 'node:child_process';

const isWin = process.platform === 'win32';
const shell = isWin ? true : false;

const steps = [
  { name: 'gitleaks', cmd: 'gitleaks', args: ['git', '--no-banner', '--redact', '.'] },
  { name: 'trivy', cmd: 'trivy', args: ['fs', '--scanners', 'vuln,secret,misconfig', '--quiet', '.'] },
  {
    name: 'semgrep',
    cmd: 'semgrep',
    args: ['scan', '--config', 'p/typescript', '--config', 'p/react', '--config', 'p/owasp-top-ten', '--metrics=off', '--error', '--quiet', 'src'],
  },
  { name: 'knip', cmd: 'npx', args: ['knip', '--no-progress'] },
  { name: 'tsc', cmd: 'npx', args: ['tsc', '--noEmit'] },
  { name: 'build', cmd: 'npm', args: ['run', 'build'] },
];

for (const step of steps) {
  process.stdout.write(`\n[audit] ${step.name}: ${step.cmd} ${step.args.join(' ')}\n`);
  const started = Date.now();
  const result = spawnSync(step.cmd, step.args, { stdio: 'inherit', shell });
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  if (result.error) {
    console.error(`[audit] ${step.name} gagal dijalankan: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`[audit] ${step.name} gagal (exit ${result.status}, ${seconds}s). Audit dihentikan.`);
    process.exit(result.status ?? 1);
  }
  process.stdout.write(`[audit] ${step.name} lulus (${seconds}s)\n`);
}

process.stdout.write('\n[audit] semua langkah lulus\n');
