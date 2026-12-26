import type { ArtId } from './scaleData';

type Ctx = CanvasRenderingContext2D;
type Painter = (ctx: Ctx, r: number) => void;
type P = readonly [number, number];
type C = string;

const TAU = Math.PI * 2;
const MONO = '"JetBrains Mono Variable", ui-monospace, monospace';
const DISPLAY = '"Space Grotesk Variable", ui-sans-serif, sans-serif';

function circle(ctx: Ctx, r: number): void { ctx.beginPath(); ctx.arc(0, 0, Math.max(0.5, r), 0, TAU); }
function dot(ctx: Ctx, x: number, y: number, r: number, color: C): void {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, TAU); ctx.fill();
}
function path(ctx: Ctx, pts: readonly P[]): void {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
}
function poly(ctx: Ctx, pts: readonly P[], color: C): void { path(ctx, pts); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); }
function stroke(ctx: Ctx, pts: readonly P[], color: C, w: number, dash?: readonly number[]): void {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, w); ctx.setLineDash(dash ? [...dash] : []); path(ctx, pts);
  ctx.stroke(); ctx.restore();
}
function ring(r: number, n = 48): P[] {
  return Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r] as const);
}
// Fake gaussian light without gradients: stacked translucent discs.
function glow(ctx: Ctx, x: number, y: number, r: number, rgb: C, a: number): void {
  for (let i = 10; i >= 1; i -= 1) {
    ctx.fillStyle = `rgb(${rgb} / ${(a * 0.1).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, (r * i) / 10, 0, TAU); ctx.fill();
  }
}
function sphere(ctx: Ctx, r: number, color: C, rim: C): void {
  dot(ctx, 0, 0, r, color); circle(ctx, r); ctx.lineWidth = Math.max(1, r * 0.02); ctx.strokeStyle = rim; ctx.stroke();
  glow(ctx, -r * 0.32, -r * 0.32, r * 0.16, '255 255 255', 0.5);
}
function label(ctx: Ctx, text: C, x: number, y: number, size: number, color: C): void {
  ctx.font = `500 ${Math.max(9, size)}px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = color; ctx.fillText(text, x, y);
}

const drawDust: Painter = (ctx, r) => {
  const blobs = [[-0.3, -0.2, 0.4, '#8A6A4A'], [0.25, -0.35, 0.3, '#C9A97E'], [0.05, 0.3, 0.32, '#6B523A'], [0.4, 0.25, 0.18, '#B08968']] as const;
  for (const [x, y, s, c] of blobs) dot(ctx, r * x, r * y, r * s, c);
  for (let i = 0; i < 10; i += 1) dot(ctx, Math.cos(i * 2.1) * r * 0.45, Math.sin(i * 1.7) * r * 0.45, r * 0.03, '#F0D9B5');
};
const drawHair: Painter = (ctx, r) => {
  ctx.lineCap = 'round';
  for (const [dx, c, w] of [[-0.08, '#B08968', 0.1], [-0.02, '#E3C4A1', 0.035]] as const) {
    ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, r * w); ctx.beginPath(); ctx.moveTo(r * dx, -r);
    ctx.bezierCurveTo(r * 0.2, -r * 0.3, -r * 0.2, r * 0.3, r * (dx + 0.16), r); ctx.stroke();
  }
};
const drawSand: Painter = (ctx, r) => {
  dot(ctx, 0, 0, r, '#C2A878'); ctx.save(); circle(ctx, r); ctx.clip();
  poly(ctx, [[-r, -r * 0.2], [r * 0.3, -r * 0.5], [r, r * 0.1], [r, r], [-r, r]], 'rgb(255 255 255 / 0.16)');
  ctx.restore(); circle(ctx, r); ctx.lineWidth = Math.max(1, r * 0.03); ctx.strokeStyle = 'rgb(0 0 0 / 0.3)'; ctx.stroke();
};
const drawAnt: Painter = (ctx, r) => {
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (const [x0, y0, x1, y1] of [[-0.3, 0.05, 0.45, 0.45], [0, 0.1, 0.15, 0.5], [0.2, 0.05, 0.4, 0.45]] as const) stroke(ctx, [[r * x0, r * y0], [r * x1 * side, r * y1]], '#5E4632', r * 0.03);
    ctx.strokeStyle = '#5E4632'; ctx.lineWidth = Math.max(1, r * 0.03); ctx.beginPath(); ctx.moveTo(r * 0.55, -r * 0.12);
    ctx.quadraticCurveTo(r * 0.85 * side, -r * 0.4, r * 0.95 * side, -r * 0.16); ctx.stroke();
  }
  for (const [x, y, s] of [[-0.45, 0.05, 0.3], [-0.1, 0, 0.16], [0.25, 0, 0.2], [0.58, -0.06, 0.14]] as const) dot(ctx, r * x, r * y, r * s, '#A9805B');
  dot(ctx, r * 0.62, -r * 0.09, r * 0.03, '#1C1410');
};
const drawRice: Painter = (ctx, r) => {
  ctx.save(); ctx.rotate(-0.5); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.3, r * 0.95, 0, 0, TAU);
  ctx.fillStyle = '#E8DDB5'; ctx.fill(); ctx.lineWidth = Math.max(1, r * 0.02); ctx.strokeStyle = '#B7A77E'; ctx.stroke();
  stroke(ctx, [[0, -r * 0.85], [0, r * 0.85]], 'rgb(255 255 255 / 0.55)', r * 0.02); ctx.restore();
};
const drawCoin: Painter = (ctx, r) => {
  dot(ctx, 0, 0, r, '#F5C451'); ctx.save(); ctx.beginPath(); ctx.rect(0, -r * 1.2, r * 1.2, r * 2.4); ctx.clip();
  dot(ctx, 0, 0, r, '#D9A441'); ctx.restore(); ctx.font = `600 ${Math.max(10, r * 0.62)}px ${DISPLAY}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgb(0 0 0 / 0.35)'; ctx.fillText('R', 0, r * 0.03);
  ctx.fillStyle = '#7C5A12'; ctx.fillText('R', 0, 0);
};
const drawBall: Painter = (ctx, r) => {
  const R = r * 0.42; sphere(ctx, R, '#F5F1EA', '#CBD5E1');
  for (let k = 0; k < 5; k += 1) { const a = (k * TAU) / 5 - Math.PI / 2; stroke(ctx, [[0, 0], [Math.cos(a) * R, Math.sin(a) * R]], 'rgb(28 25 23 / 0.6)', r * 0.015); }
  dot(ctx, 0, 0, R * 0.17, '#1C1917');
};
const drawHuman: Painter = (ctx, r) => {
  dot(ctx, 0, -r * 0.72, r * 0.12, '#7DB4D8'); ctx.fillStyle = '#7DB4D8';
  ctx.beginPath(); ctx.roundRect(-r * 0.1, -r * 0.58, r * 0.2, r * 0.55, r * 0.08); ctx.fill(); ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    stroke(ctx, [[r * 0.07 * s, -r * 0.5], [r * 0.24 * s, -r * 0.16]], '#7DB4D8', r * 0.07);
    stroke(ctx, [[r * 0.04 * s, -r * 0.06], [r * 0.13 * s, r * 0.47]], '#7DB4D8', r * 0.07);
  }
};
const drawTree: Painter = (ctx, r) => {
  ctx.fillStyle = '#7A5A3A'; ctx.fillRect(-r * 0.06, r * 0.05, r * 0.12, r * 0.85);
  stroke(ctx, [[0, r * 0.3], [-r * 0.18, r * 0.1]], '#7A5A3A', r * 0.03); stroke(ctx, [[0, r * 0.2], [r * 0.18, 0]], '#7A5A3A', r * 0.03);
  for (const [x, y, s] of [[0, -0.35, 0.42], [-0.22, -0.1, 0.3], [0.22, -0.12, 0.3], [0, 0.02, 0.28]] as const) dot(ctx, r * x, r * y, r * s, '#5FA777');
  glow(ctx, r * 0.12, -r * 0.25, r * 0.2, '255 255 255', 0.25);
};
const drawIss: Painter = (ctx, r) => {
  stroke(ctx, [[-r, 0], [r, 0]], '#CBD5E1', r * 0.02); stroke(ctx, [[0, -r * 0.9], [0, r * 0.9]], '#CBD5E1', r * 0.02);
  ctx.fillStyle = '#2A3B63'; for (const s of [-1, 1]) for (let i = 0; i < 4; i += 1) ctx.fillRect(r * 0.15 * s, -r * 0.85 + i * r * 0.45, r * 0.8 * s, r * 0.32);
  ctx.fillStyle = '#E2E8F0'; ctx.fillRect(-r * 0.2, -r * 0.06, r * 0.4, r * 0.12); ctx.fillStyle = '#0B1020';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(-r * 0.16 + i * r * 0.08, -r * 0.03, r * 0.03, r * 0.06);
};
const drawStadium: Painter = (ctx, r) => {
  ctx.save(); ctx.scale(1, 0.56); dot(ctx, 0, 0, r * 0.9, '#CBD5E1'); dot(ctx, 0, 0, r * 0.64, '#7CC79A');
  ctx.strokeStyle = 'rgb(255 255 255 / 0.75)'; ctx.lineWidth = Math.max(1, r * 0.015);
  ctx.strokeRect(-r * 0.34, -r * 0.22, r * 0.68, r * 0.44); stroke(ctx, [[0, -r * 0.22], [0, r * 0.22]], 'rgb(255 255 255 / 0.75)', r * 0.015); ctx.restore();
};
const drawTower: Painter = (ctx, r) => {
  const H = r * 1.7, W = r * 0.16;
  poly(ctx, [[-W, H / 2], [-W * 0.22, -H / 2], [W * 0.22, -H / 2], [W, H / 2]], '#A5B4FC');
  ctx.fillStyle = 'rgb(255 255 255 / 0.45)'; ctx.fillRect(-W * 0.3, -H * 0.42, W * 0.6, H * 0.3);
  stroke(ctx, [[0, -H / 2], [0, -H * 0.72]], '#C7D2FE', r * 0.012);
};
const drawMountain: Painter = (ctx, r) => {
  poly(ctx, [[-r, r * 0.7], [-r * 0.3, -r * 0.55], [-r * 0.1, -r * 0.3], [r * 0.12, -r * 0.72], [r, r * 0.7]], '#9C8A72');
  poly(ctx, [[r * 0.12, -r * 0.72], [r * 0.3, -r * 0.45], [r * 0.18, -r * 0.5], [r * 0.06, -r * 0.38], [-r * 0.02, -r * 0.5]], '#F5F1EA');
};
const drawCity: Painter = (ctx, r) => {
  const hs = [0.5, 0.8, 0.35, 1, 0.6, 0.9, 0.45, 0.7, 0.55, 0.85, 0.4]; const step = (r * 1.7) / hs.length;
  hs.forEach((h, i) => {
    const bw = step * 0.78, bh = h * r * 1.1, x = -r * 0.85 + i * step;
    ctx.fillStyle = i % 2 === 0 ? '#334155' : '#475569'; ctx.fillRect(x, r * 0.85 - bh, bw, bh); ctx.fillStyle = '#FDE68A';
    for (let k = 0; k < 3; k += 1) if ((i + k) % 3 === 0) ctx.fillRect(x + bw * 0.3, r * 0.85 - bh + (k + 0.5) * (bh / 4), bw * 0.4, bh / 12);
  });
};
const drawIsland: Painter = (ctx, r) => {
  ctx.fillStyle = '#3F7A58'; ctx.beginPath(); ctx.moveTo(-r, -r * 0.1);
  ctx.bezierCurveTo(-r * 0.5, -r * 0.35, -r * 0.1, -r * 0.1, r * 0.2, -r * 0.25);
  ctx.bezierCurveTo(r * 0.6, -r * 0.4, r * 0.8, r * 0.1, r, r * 0.15); ctx.lineTo(r, r * 0.35);
  ctx.bezierCurveTo(r * 0.5, r * 0.2, 0, r * 0.45, -r * 0.5, r * 0.25); ctx.bezierCurveTo(-r * 0.8, r * 0.15, -r * 0.9, r * 0.3, -r, r * 0.3); ctx.fill();
  for (let i = 0; i < 4; i += 1) dot(ctx, -r * 0.5 + i * r * 0.3, -r * 0.05 + (i % 2) * r * 0.1, r * 0.025, '#F5F1EA');
};
const drawMap: Painter = (ctx, r) => {
  for (const [x, y, s] of [[-0.75, -0.1, 0.2], [-0.45, -0.2, 0.12], [-0.15, -0.05, 0.15], [0.1, -0.15, 0.1], [0.35, 0.05, 0.18], [0.62, -0.2, 0.12], [0.75, 0.25, 0.08]] as const) dot(ctx, r * x, r * y, r * s, '#7CC79A');
  const pts: P[] = Array.from({ length: 21 }, (_, i) => { const t = i / 20, u = 1 - t; return [r * (u * u * -0.8 + 2 * u * t * -0.3 + t * t * 0.8), r * (u * u * 0.1 + 2 * u * t * 0.35 + t * t * 0.15)] as const; });
  stroke(ctx, pts, 'rgb(125 211 252 / 0.6)', r * 0.02, [r * 0.04, r * 0.04]);
};
const drawJupiter: Painter = (ctx, r) => {
  const R = r * 0.78; sphere(ctx, R, '#D9A066', '#F0C795'); ctx.save(); circle(ctx, R); ctx.clip();
  ctx.fillStyle = 'rgb(120 70 40 / 0.45)';
  for (let i = -3; i <= 3; i += 1) { ctx.beginPath(); ctx.ellipse(0, (i / 3.4) * R, R, R * 0.07, 0, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(r * 0.32, r * 0.2, R * 0.2, R * 0.1, 0, 0, TAU); ctx.fillStyle = '#B45309'; ctx.fill(); ctx.restore();
};
const drawSaturn: Painter = (ctx, r) => {
  const arc = (from: number, to: number, c: C) => {
    ctx.save(); ctx.rotate(-0.35); ctx.scale(1, 0.32); ctx.beginPath(); ctx.arc(0, 0, r * 0.9, from, to);
    ctx.lineWidth = r * 0.16; ctx.strokeStyle = c; ctx.stroke(); ctx.restore();
  };
  arc(Math.PI, TAU, 'rgb(232 200 138 / 0.85)'); sphere(ctx, r * 0.5, '#E8C88A', '#F6E2B4');
  ctx.fillStyle = 'rgb(160 120 60 / 0.4)'; ctx.fillRect(-r * 0.5, -r * 0.05, r, r * 0.12); arc(0, Math.PI, '#E8C88A');
};
const drawMoon: Painter = (ctx, r) => {
  sphere(ctx, r * 0.22, '#C7C9D1', '#E7E9EE'); stroke(ctx, ring(r * 0.86), 'rgb(255 255 255 / 0.35)', r * 0.01, [r * 0.04, r * 0.05]);
  dot(ctx, -r * 0.86, 0, r * 0.03, '#3B82F6'); label(ctx, 'Bumi', -r * 0.86, r * 0.12, r * 0.05, '#C7D2FE'); label(ctx, 'Bulan', r * 0.22, -r * 0.3, r * 0.05, '#C7C9D1');
};
const drawSun: Painter = (ctx, r) => {
  glow(ctx, 0, 0, r * 0.9, '252 211 77', 0.35); sphere(ctx, r * 0.55, '#FCD34D', '#FDE68A');
  for (let i = 0; i < 7; i += 1) dot(ctx, Math.cos(i * 2.4) * r * 0.3, Math.sin(i * 2.4) * r * 0.3, r * 0.05, 'rgb(251 146 60 / 0.6)');
};
const drawOrbit: Painter = (ctx, r) => {
  glow(ctx, 0, 0, r * 0.45, '252 211 77', 0.5); sphere(ctx, r * 0.1, '#FCD34D', '#FDE68A');
  stroke(ctx, ring(r * 0.85), 'rgb(125 180 216 / 0.8)', r * 0.012, [r * 0.03, r * 0.03]);
  for (let i = 0; i < 12; i += 1) dot(ctx, Math.cos((i / 12) * TAU) * r * 0.85, Math.sin((i / 12) * TAU) * r * 0.85, r * 0.03, '#7DB4D8');
};
const drawSolar: Painter = (ctx, r) => {
  glow(ctx, 0, 0, r * 0.3, '252 211 77', 0.6); sphere(ctx, r * 0.08, '#FCD34D', '#FDE68A');
  const ps = [0.22, 0.32, 0.42, 0.55, 0.78, 0.86, 0.93], cs = ['#9C8A72', '#E8C88A', '#3B82F6', '#D97706', '#D9A066', '#E8C88A', '#60A5FA'];
  ps.forEach((p, i) => { stroke(ctx, ring(r * p, 40), 'rgb(224 231 255 / 0.25)', 1); dot(ctx, Math.cos(i * 1.7) * r * p, Math.sin(i * 1.7) * r * p, r * 0.02, cs[i] ?? '#E0E7FF'); });
  stroke(ctx, ring(r * 0.97), 'rgb(224 231 255 / 0.55)', r * 0.01, [r * 0.02, r * 0.03]);
};
const drawLightyear: Painter = (ctx, r) => {
  const a = r * 0.15, b = r * 0.95; glow(ctx, 0, -b, r * 0.12, '252 211 77', 0.7); dot(ctx, 0, -b, r * 0.025, '#FDE68A'); dot(ctx, 0, b, r * 0.02, '#FDE68A');
  for (const s of [-1, 1]) { const pts: P[] = Array.from({ length: 17 }, (_, i) => { const k = -1 + i / 8; return [s * a * ((1 + k * k) / 2), k * b] as const; }); stroke(ctx, pts, 'rgb(253 230 138 / 0.45)', r * 0.012); }
  label(ctx, '9,46 triliun km', 0, r * 0.06, r * 0.055, '#C7D2FE');
};
const drawProxima: Painter = (ctx, r) => {
  glow(ctx, 0, 0, r * 0.2, '244 114 182', 0.6); dot(ctx, 0, 0, r * 0.03, '#F9A8D4');
  stroke(ctx, [[r * 0.05, 0], [r * 0.82, 0]], 'rgb(255 255 255 / 0.35)', r * 0.008, [r * 0.02, r * 0.04]);
  glow(ctx, r * 0.88, 0, r * 0.1, '255 255 255', 0.5); dot(ctx, r * 0.88, 0, r * 0.015, '#FFFFFF');
  label(ctx, '4,24 tahun cahaya', 0, r * 0.18, r * 0.05, '#FBCFE8');
};
const drawNebula: Painter = (ctx, r) => {
  const clouds = [[-0.2, -0.1, 0.5, '244 114 182'], [0.25, 0.15, 0.4, '167 139 250'], [0, 0.3, 0.3, '251 146 60']] as const;
  for (const [x, y, s, c] of clouds) glow(ctx, r * x, r * y, r * s, c, 0.3);
  dot(ctx, -r * 0.15, -r * 0.25, r * 0.025, '#FFFFFF'); dot(ctx, r * 0.3, -r * 0.05, r * 0.02, '#FDE68A'); dot(ctx, -r * 0.05, r * 0.1, r * 0.018, '#FFFFFF');
};
const galaxyShape = (tilt: number, color: C): Painter => (ctx, r) => {
  ctx.save(); ctx.rotate(tilt); ctx.scale(1, 0.38); glow(ctx, 0, 0, r * 0.9, '165 180 252', 0.5);
  for (let i = 0; i < 5; i += 1) {
    const pts: P[] = Array.from({ length: 27 }, (_, j) => { const t = j * 0.1, rr = r * (0.08 + t * 0.32), ang = t + (i * TAU) / 5; return [Math.cos(ang) * rr, Math.sin(ang) * rr] as const; });
    stroke(ctx, pts, color, r * 0.02);
  }
  glow(ctx, 0, 0, r * 0.22, '255 255 255', 0.6); ctx.restore();
};
const drawCluster: Painter = (ctx, r) => {
  [0.1, 0.5, 0.9, 0.3, 0.7, 0.2, 0.6, 0.4, 0.8, 0.15, 0.55, 0.85].forEach((s, i) => {
    const ang = i * 2.3, d = r * (0.2 + s * 0.7), x = Math.cos(ang) * d, y = Math.sin(ang) * d;
    glow(ctx, x, y, r * 0.08, '167 139 250', 0.4); ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1, 0.4);
    dot(ctx, 0, 0, r * 0.05, 'rgb(199 210 254 / 0.85)'); ctx.restore();
  });
};
const drawUniverse: Painter = (ctx, r) => {
  dot(ctx, 0, 0, r * 0.99, 'rgb(99 102 241 / 0.16)');
  [0.95, 0.6, 0.3, 0.8, 0.45, 0.15, 0.7, 0.35, 0.9, 0.55, 0.2, 0.75].forEach((s, i) => {
    const ang = i * 1.9, d = r * (0.15 + s * 0.8), x = Math.cos(ang) * d, y = Math.sin(ang) * d;
    glow(ctx, x, y, r * 0.06, '255 255 255', 0.45); dot(ctx, x, y, r * (0.03 + s * 0.05), 'rgb(15 15 45 / 0.55)');
  });
  stroke(ctx, ring(r * 0.99, 64), 'rgb(224 231 255 / 0.6)', r * 0.01);
};
const drawEarthFallback: Painter = (ctx, r) => {
  sphere(ctx, r * 0.98, '#1D4ED8', '#60A5FA');
  for (let i = 0; i < 6; i += 1) dot(ctx, Math.cos(i * 1.3) * r * 0.5, Math.sin(i * 2.1) * r * 0.5, r * 0.12, '#22C55E');
};

export const PAINTERS: Record<ArtId, Painter> = {
  dust: drawDust, hair: drawHair, sand: drawSand, ant: drawAnt, rice: drawRice, coin: drawCoin,
  ball: drawBall, human: drawHuman, tree: drawTree, iss: drawIss, stadium: drawStadium, tower: drawTower,
  mountain: drawMountain, city: drawCity, island: drawIsland, map: drawMap, earth: drawEarthFallback,
  jupiter: drawJupiter, saturn: drawSaturn, moon: drawMoon, sun: drawSun, orbit: drawOrbit, solar: drawSolar,
  lightyear: drawLightyear, proxima: drawProxima, nebula: drawNebula,
  galaxy: galaxyShape(-0.4, 'rgb(199 210 254 / 0.75)'), spiral: galaxyShape(0.6, 'rgb(165 180 252 / 0.7)'),
  cluster: drawCluster, universe: drawUniverse,
};
