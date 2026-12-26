// Contrast check for Meja Kerja tokens, per 11_QA.md section 3.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const css = await readFile(path.join(root, 'src', 'styles', 'tokens.css'), 'utf8');

function parseBlock(pattern) {
  const match = css.match(pattern);
  if (!match) return {};
  const vars = {};
  for (const line of match[1].split(';')) {
    const m = line.match(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})/);
    if (m) vars[m[1]] = m[2];
  }
  return vars;
}

function collectCategories() {
  const out = { light: {}, dark: {} };
  for (const line of css.split(/\r?\n/)) {
    const m = line.match(/^(?:\[data-theme='dark'\])?\[data-cat='([a-z]+)'\]\s*\{[^}]*--cat:\s*(#[0-9a-fA-F]{6})/);
    if (!m) continue;
    const mode = line.startsWith("[data-theme='dark']") ? 'dark' : 'light';
    out[mode][m[1]] = m[2];
  }
  return out;
}

const palettes = {
  light: { '#FFFFFF': '#FFFFFF', ...parseBlock(/:root\s*\{([^}]+)\}/) },
  dark: { '#FFFFFF': '#FFFFFF', ...parseBlock(/\[data-theme='dark'\]\s*\{([^}]+)\}/) },
};
const cats = collectCategories();

function luminance(hex) {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);
  const linear = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const [r, g, b] = linear;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const pairs = [
  ['--ink-1', '--paper-0', 'light', 7],
  ['--ink-1', '--paper-1', 'light', 7],
  ['--ink-2', '--paper-1', 'light', 4.5],
  ['--ink-3', '--paper-1', 'light', 4.5],
  ['--accent', '--paper-1', 'light', 4.5],
  ['--accent-ink', '--paper-1', 'light', 4.5],
  ['#FFFFFF', '--accent', 'light', 4.5],
  ['--ink-1', '--paper-1', 'dark', 7],
  ['--ink-2', '--paper-1', 'dark', 4.5],
  ['--ink-3', '--paper-1', 'dark', 4.5],
  ['--accent', '--paper-1', 'dark', 4.5],
  ['--accent-ink', '--paper-1', 'dark', 4.5],
];

const checks = pairs.map(([fg, bg, mode, min]) => ({
  label: `${fg} di ${bg}`,
  mode,
  min,
  fgHex: palettes[mode][fg],
  bgHex: palettes[mode][bg],
}));

for (const mode of ['light', 'dark']) {
  for (const [name, hex] of Object.entries(cats[mode])) {
    checks.push({
      label: `--cat ${name} di --paper-1`,
      mode,
      min: 4.5,
      fgHex: hex,
      bgHex: palettes[mode]['--paper-1'],
    });
  }
}

let failed = 0;
for (const check of checks) {
  if (!check.fgHex || !check.bgHex) {
    console.error(`check-contrast: token tidak ditemukan (${check.mode}) ${check.label}`);
    failed += 1;
    continue;
  }
  const value = ratio(check.fgHex, check.bgHex);
  const ok = value >= check.min;
  if (!ok) failed += 1;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${check.mode.padEnd(5)} ${check.label}: ${value.toFixed(2)} (min ${check.min})`);
}

if (failed > 0) {
  console.error(`check-contrast: ${failed} pasangan gagal`);
  process.exit(1);
}
console.log(`check-contrast: semua lulus (${checks.length} pasangan)`);
