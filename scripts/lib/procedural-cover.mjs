// Procedural SVG covers, used only when no licensed photo can be fetched.
import { readFile } from 'node:fs/promises';
import { fromRoot, writeSvg } from './assets.mjs';

const PALETTE = {
  ruang: ['#e0e7ff', '#4f46e5', '#1e1b4b'],
  alam: ['#dcfce7', '#15803d', '#052e16'],
  pikiran: ['#f3e8ff', '#7e22ce', '#3b0764'],
  refleks: ['#ffedd5', '#c74308', '#431407'],
  kata: ['#e0f2fe', '#0369a1', '#082f49'],
  cerita: ['#fee2e2', '#b91c1c', '#450a0a'],
  kreasi: ['#fef3c7', '#b45309', '#451a03'],
  refleksi: ['#f5f5f4', '#57534e', '#1c1917'],
};

function proceduralSvg(req, meta) {
  const [soft, cat, ink] = PALETTE[meta?.category ?? 'refleksi'] ?? PALETTE.refleksi;
  const seed = [...req.slug].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const cx = 180 + (seed % 260);
  const cy = 120 + (seed % 160);
  const name = (meta?.name ?? req.slug).replace(/[<>&]/g, '');
  const dots = [];
  for (let i = 0; i < 14; i += 1) {
    const x = ((seed * (i + 3) * 37) % 1160) + 20;
    const y = ((seed * (i + 5) * 53) % 640) + 20;
    const r = 4 + ((seed + i * 7) % 10);
    dots.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${cat}" opacity="0.16"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" role="img">
  <rect width="1200" height="675" fill="${soft}"/>
  <g stroke="${cat}" stroke-width="2" fill="none" opacity="0.45">
    <circle cx="${cx}" cy="${cy}" r="120"/><circle cx="${cx}" cy="${cy}" r="180"/><circle cx="${cx}" cy="${cy}" r="240"/>
  </g>
  <circle cx="${cx}" cy="${cy}" r="52" fill="${cat}"/>
  ${dots.join('\n  ')}
  <text x="64" y="560" font-family="system-ui, sans-serif" font-size="64" font-weight="700" fill="${ink}">${name}</text>
  <text x="66" y="606" font-family="ui-monospace, monospace" font-size="24" fill="${cat}">${req.slug}</text>
</svg>`;
}

// Writes the procedural cover and returns its manifest entry.
export async function writeProceduralCover(req, meta) {
  const out = `public/images/covers/${req.slug}.svg`;
  await writeSvg(out, proceduralSvg(req, meta));
  const bytes = (await readFile(fromRoot(out))).byteLength;
  return {
    source: 'procedural',
    query: req.query,
    file: out.replace(/^public\//, ''),
    width: 1200,
    height: 675,
    bytes,
    quality: null,
    alt: req.alt,
    title: `Sampul prosedural ${meta?.name ?? req.slug}`,
    license: 'Dibuat dengan kode (Fragmen)',
    artist: 'Fragmen',
    page: null,
    origin: null,
  };
}
