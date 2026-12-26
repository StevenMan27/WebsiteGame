// Pixel renderer for the valley: sky, hills, farmhouse, plots, crops, animals.
// Everything is drawn at a 240x170 logical resolution and scaled by the canvas.
import { TAU } from '../../engine/math';
import { seasonOf } from './crops';
import { CANVAS_H, CANVAS_W, COLS, PLOT_LAYOUT, ROWS } from './crops';
import type { Crop, Plot, Season, Tool, ValleyState } from './crops';

export interface Palette {
  sky: string;
  skyLow: string;
  hillBack: string;
  hillFront: string;
  grass: string;
  soil: string;
  soilWet: string;
  houseWall: string;
  houseRoof: string;
}

const PALETTES: Record<Season, Palette> = {
  semi: { sky: '#a9d4f0', skyLow: '#e4f1f6', hillBack: '#7cb46a', hillFront: '#4f9150', grass: '#66a85a', soil: '#8a5a3b', soilWet: '#5e3a24', houseWall: '#e8d4a8', houseRoof: '#b4543c' },
  panas: { sky: '#f6d68c', skyLow: '#fbecc4', hillBack: '#c2a94f', hillFront: '#9a8235', grass: '#b3a247', soil: '#94613a', soilWet: '#663d22', houseWall: '#ecdbb0', houseRoof: '#a8402a' },
  gugur: { sky: '#e7b083', skyLow: '#f3d6b8', hillBack: '#b67a3e', hillFront: '#8c5228', grass: '#9d703a', soil: '#7c4d30', soilWet: '#52301c', houseWall: '#e6cba0', houseRoof: '#96422c' },
  dingin: { sky: '#c4d5e8', skyLow: '#eef4fa', hillBack: '#bcccdb', hillFront: '#8ea6bf', grass: '#e2ebf3', soil: '#5c4b44', soilWet: '#3b2f2b', houseWall: '#e9e2d4', houseRoof: '#7b3b2e' },
};

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
}

// 4x5 bitmap glyphs so the canvas can mark a tile without loading a font.
const GLYPHS: Record<string, string> = {
  '+': '0000 0100 1110 0100 0000',
};

function drawGlyphs(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string): void {
  let cursor = x;
  for (const char of text) {
    const glyph = GLYPHS[char];
    if (!glyph) {
      cursor += 2;
      continue;
    }
    glyph.split(' ').forEach((row, ry) => {
      for (let rx = 0; rx < 4; rx += 1) {
        if (row.charAt(rx) === '1') px(ctx, cursor + rx, y + ry, color);
      }
    });
    cursor += 5;
  }
}

export function drawSky(ctx: CanvasRenderingContext2D, pal: Palette, season: Season, t: number): void {
  rect(ctx, 0, 0, CANVAS_W, CANVAS_H, pal.skyLow);
  rect(ctx, 0, 0, CANVAS_W, 58, pal.sky);
  const sunX = 206;
  const sunY = season === 'dingin' ? 30 : 20;
  rect(ctx, sunX - 3, sunY - 5, 7, 11, season === 'panas' ? '#fff1b8' : '#fdf3d0');
  rect(ctx, sunX - 5, sunY - 3, 11, 7, season === 'panas' ? '#fff1b8' : '#fdf3d0');
  for (let i = 0; i < 3; i += 1) {
    const speed = 3 + i * 1.6;
    const cx = ((t * speed + i * 96) % (CANVAS_W + 60)) - 30;
    const cy = 26 + i * 15;
    const cloud = season === 'dingin' ? '#f4f8fc' : '#ffffff';
    rect(ctx, cx, cy, 26, 5, cloud);
    rect(ctx, cx + 6, cy - 3, 14, 4, cloud);
  }
}

export function drawHills(ctx: CanvasRenderingContext2D, pal: Palette, season: Season, t: number): void {
  ctx.fillStyle = pal.hillBack;
  ctx.beginPath();
  ctx.moveTo(0, 68);
  for (let x = 0; x <= CANVAS_W; x += 8) {
    ctx.lineTo(x, 50 + Math.round(Math.sin(x * 0.03 + 0.6) * 7));
  }
  ctx.lineTo(CANVAS_W, 70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.hillFront;
  ctx.beginPath();
  ctx.moveTo(0, 74);
  for (let x = 0; x <= CANVAS_W; x += 8) {
    ctx.lineTo(x, 60 + Math.round(Math.sin(x * 0.021 + 2.1) * 6));
  }
  ctx.lineTo(CANVAS_W, 76);
  ctx.closePath();
  ctx.fill();
  drawTree(ctx, 48, 74, season, t, 0);
  drawTree(ctx, 210, 76, season, t, 1.7);
  drawTree(ctx, 228, 70, season, t, 3.1);
  rect(ctx, 0, 70, CANVAS_W, CANVAS_H - 70, pal.grass);
  for (let x = 0; x < CANVAS_W; x += 3) {
    const y = 72 + ((x * 7) % 5);
    px(ctx, x, y, season === 'dingin' ? '#cfdbe7' : '#3f7a3c');
  }
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, season: Season, t: number, seed: number): void {
  rect(ctx, x - 1, y - 2, 3, 6, '#6b4a2e');
  const sway = Math.round(Math.sin(t * 0.9 + seed) * 0.8);
  const crown = season === 'dingin' ? '#dfe8f0' : season === 'gugur' ? '#c9722c' : season === 'panas' ? '#7f9b3a' : '#4f8a48';
  const shade = season === 'dingin' ? '#b9c7d6' : season === 'gugur' ? '#9c4f1f' : season === 'panas' ? '#647f2a' : '#3a6c39';
  rect(ctx, x - 4 + sway, y - 7, 9, 6, crown);
  rect(ctx, x - 2 + sway, y - 9, 5, 2, crown);
  rect(ctx, x - 4 + sway, y - 3, 9, 2, shade);
}

function drawHouse(ctx: CanvasRenderingContext2D, pal: Palette, t: number): void {
  const x = 4;
  const y = 58;
  rect(ctx, x, y + 8, 30, 20, pal.houseWall);
  rect(ctx, x, y + 26, 30, 2, '#9c8a6a');
  // Roof: two stepped rows plus a chimney with slow smoke.
  rect(ctx, x - 2, y + 6, 34, 4, pal.houseRoof);
  rect(ctx, x + 2, y + 2, 26, 4, pal.houseRoof);
  rect(ctx, x + 26, y - 3, 4, 5, '#8a7f76');
  const puff = Math.floor(t * 1.4) % 4;
  rect(ctx, x + 27, y - 5 - puff, 2, 2, `rgba(245, 245, 240, ${0.5 - puff * 0.1})`);
  rect(ctx, x + 6, y + 16, 6, 12, '#6b4a2e');
  rect(ctx, x + 16, y + 14, 9, 7, '#9ecbe0');
  rect(ctx, x + 16, y + 17, 9, 1, pal.houseWall);
  rect(ctx, x + 20, y + 14, 1, 7, pal.houseWall);
}

function drawFence(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, color: string): void {
  rect(ctx, x0, y, x1 - x0, 1, color);
  for (let x = x0; x <= x1; x += 4) rect(ctx, x, y - 3, 1, 6, color);
}

const SOIL_ROWS = 3;

function drawPlot(ctx: CanvasRenderingContext2D, pal: Palette, plot: Plot, sx: number, sy: number, w: number, h: number, selected: boolean, tool: Tool, t: number): void {
  const soil = plot.watered ? pal.soilWet : pal.soil;
  rect(ctx, sx, sy, w, h, soil);
  rect(ctx, sx, sy, w, 1, pal.soilWet);
  for (let r = 1; r < SOIL_ROWS; r += 1) {
    const ry = sy + Math.round((r / SOIL_ROWS) * h);
    rect(ctx, sx + 1, ry, w - 2, 1, plot.watered ? '#4a2c1b' : '#6f472c');
  }
  if (plot.watered && plot.stage < 3) {
    const glint = Math.floor(t * 2) % 2 === 0;
    if (glint) rect(ctx, sx + 3, sy + 2, 2, 1, '#9fc6d8');
  }
  const cx = sx + w / 2;
  const base = sy + h - 3;
  if (plot.dead) {
    rect(ctx, cx - 3, base - 5, 1, 5, '#8a6a3a');
    rect(ctx, cx + 2, base - 4, 1, 4, '#8a6a3a');
    rect(ctx, cx - 1, base - 3, 2, 1, '#6f4a24');
  } else if (plot.crop) {
    drawCrop(ctx, plot.crop, plot.stage, cx, base, t);
  }
  if (selected) {
    ctx.strokeStyle = '#fff6d8';
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(sx) - 0.5, Math.round(sy) - 0.5, Math.round(w) + 1, Math.round(h) + 1);
    if (tool === 'seed' || tool === 'harvest') drawGlyphs(ctx, '+', cx - 2, sy - 7, '#fff6d8');
  }
}

function drawCrop(ctx: CanvasRenderingContext2D, crop: Crop, stage: number, cx: number, base: number, t: number): void {
  const sway = stage >= 2 ? Math.round(Math.sin(t * 1.6 + cx) * 0.7) : 0;
  if (stage === 0) {
    rect(ctx, cx - 1, base - 2, 2, 2, '#7a5232');
    rect(ctx, cx - 1, base - 3, 1, 1, '#9ac96a');
    return;
  }
  const green = '#4f9a3e';
  const dark = '#356e2b';
  const stemH = stage === 1 ? 3 : stage === 2 ? 6 : 8;
  rect(ctx, cx + sway, base - stemH, 1, stemH, dark);
  if (stage === 1) {
    rect(ctx, cx - 2 + sway, base - 3, 3, 1, green);
    rect(ctx, cx + 1 + sway, base - 4, 2, 1, green);
    return;
  }
  rect(ctx, cx - 3 + sway, base - stemH + 1, 4, 2, green);
  rect(ctx, cx + 1 + sway, base - stemH + 3, 4, 2, green);
  rect(ctx, cx - 2 + sway, base - stemH + 5, 3, 2, dark);
  if (stage < 3) return;
  // Ripe fruit: colour marks the crop, shape stays small and readable.
  const fruit: Record<Crop, string> = {
    carrot: '#e8823a', potato: '#c9a35e', tomato: '#d23b2e', corn: '#f2c531', pumpkin: '#e07a1f',
  };
  const color = fruit[crop];
  if (crop === 'carrot') rect(ctx, cx + sway, base - 2, 2, 3, color);
  else if (crop === 'corn') {
    rect(ctx, cx - 2 + sway, base - stemH + 1, 3, 6, color);
    rect(ctx, cx - 2 + sway, base - stemH + 1, 3, 1, '#c9a01f');
  } else {
    rect(ctx, cx - 2 + sway, base - 3, 4, 3, color);
    rect(ctx, cx - 2 + sway, base - 4, 4, 1, crop === 'tomato' ? '#e86a5a' : color);
  }
  rect(ctx, cx - 1 + sway, base - 5, 1, 1, dark);
}

function drawAnimal(ctx: CanvasRenderingContext2D, kind: 'chicken' | 'cow', x: number, y: number, phase: number): void {
  if (kind === 'chicken') {
    rect(ctx, x, y - 4, 5, 4, '#f4efe4');
    rect(ctx, x + 4, y - 6, 3, 3, '#f4efe4');
    px(ctx, x + 6, y - 7, '#d23b2e');
    px(ctx, x + 7, y - 5, '#e0a020');
    px(ctx, x + 4, y - 5, '#1c1917');
    px(ctx, x + 1, y, '#d9a520');
    px(ctx, x + 4, y, '#d9a520');
    return;
  }
  rect(ctx, x, y - 7, 10, 6, '#efe9e0');
  rect(ctx, x, y - 8, 10, 1, '#2b2b2b');
  rect(ctx, x - 3, y - 6, 3, 4, '#efe9e0');
  rect(ctx, x - 3, y - 6, 2, 1, '#2b2b2b');
  px(ctx, x - 4, y - 6, '#f0a0a8');
  for (const leg of [1, 4, 7]) {
    const lift = Math.floor(phase * 2 + leg) % 2 === 0 ? 1 : 0;
    rect(ctx, x + leg, y - lift, 1, 1 + lift, '#7a5a4a');
  }
  px(ctx, x - 2, y - 4, '#f0a0a8');
}

function drawYard(ctx: CanvasRenderingContext2D, state: ValleyState, t: number, fenceY: number): void {
  const ground = fenceY + 7;
  for (let i = 0; i < state.animals.chicken; i += 1) {
    const x = 6 + i * 5 + (Math.round(Math.sin(t + i) * 0.6) ? 1 : 0);
    drawAnimal(ctx, 'chicken', x, ground - (i % 2) * 2, t + i);
  }
  for (let i = 0; i < state.animals.cow; i += 1) {
    drawAnimal(ctx, 'cow', 196 + i * 15, ground - (i % 2) * 2, t * 0.5 + i);
  }
}

export function drawValley(ctx: CanvasRenderingContext2D, state: ValleyState, selected: number, tool: Tool, t: number, burst: number): void {
  const season = seasonOf(state.day);
  const pal = PALETTES[season.id];
  drawSky(ctx, pal, season.id, t);
  drawHills(ctx, pal, season.id, t);
  drawHouse(ctx, pal, t);
  const fenceY = PLOT_LAYOUT.y + ROWS * (PLOT_LAYOUT.cellH + PLOT_LAYOUT.gap) + 1;
  drawFence(ctx, 18, 222, fenceY, '#8a6a45');
  drawYard(ctx, state, t, fenceY);
  const { x, y, cell, cellH, gap } = PLOT_LAYOUT;
  state.plots.forEach((plot, index) => {
    const col = index % COLS;
    const row = Math.floor(index / COLS);
    const sx = x + col * (cell + gap);
    const sy = y + row * (cellH + gap);
    drawPlot(ctx, pal, plot, sx, sy, cell, cellH, index === selected, tool, t);
  });
  if (burst > 0) {
    const sx = x + (selected % COLS) * (cell + gap) + cell / 2;
    const sy = y + Math.floor(selected / COLS) * (cellH + gap) + cellH / 2;
    const spread = 4 + Math.round((1 - burst) * 12);
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * TAU;
      px(ctx, sx + Math.round(Math.cos(angle) * spread), sy + Math.round(Math.sin(angle) * spread * 0.6), '#f2c531');
    }
  }
}
