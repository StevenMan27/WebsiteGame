import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { clamp } from '../../engine/math';
import { drawArt, drawStars, makeImage, makeStars, paintHorizon } from './art';
import { useCanvasSize } from './engine';
import { LAST, SCALE } from './scaleData';

const BASE_RADIUS = 0.3;
const TWEEN_MIN = 0.42;
const TWEEN_MAX = 0.9;
const STAR_COUNT = 280;
const REDUCED_STARS = 120;
const STAR_LAYERS = 6;
const STAR_SEED = 20261226;

interface Tween {
  from: number;
  to: number;
  start: number;
  dur: number;
}

interface Scene {
  width: number;
  height: number;
  dpr: number;
  current: number;
  target: number;
  tween: Tween | null;
  reduced: boolean;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function drawObject(ctx: CanvasRenderingContext2D, s: Scene, shown: number, k: number, incoming: boolean, radius: number, photo: HTMLImageElement | null): void {
  const obj = SCALE[shown];
  if (!obj) return;
  // presence: 1 while the stop sits in the middle, 0 halfway to its neighbour.
  // Incoming objects scale 0.92 to 1, outgoing ones 1 to 1.08, both fading over 0.24 to 0.32 s of travel.
  const eased = easeInOut(Math.max(0, 1 - Math.abs(k)));
  const presence = clamp(1 - Math.abs(k) * 2, 0, 1);
  const scale = s.reduced ? 1 : incoming ? 0.92 + 0.08 * eased : 1 + 0.08 * (1 - eased);
  ctx.save();
  ctx.globalAlpha = s.reduced ? 1 : presence;
  ctx.translate(s.width / 2, s.height * 0.46);
  ctx.scale(scale, scale);
  drawArt(ctx, obj.art, radius, photo);
  ctx.restore();
}

function drawFrame(s: Scene, stars: Float32Array, photo: HTMLImageElement | null, ctx: CanvasRenderingContext2D): void {
  const { width: w, height: h } = s;
  if (w <= 0 || h <= 0) return;
  ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
  const shown = clamp(Math.round(s.current), 0, LAST);
  const obj = SCALE[shown];
  if (!obj) return;
  paintHorizon(ctx, obj.art, w, h);
  drawStars(ctx, stars, Math.log10(obj.sizeM) * STAR_LAYERS, w, h, s.reduced);
  const k = clamp(s.current - shown, -1, 1);
  const incoming = s.tween ? shown === s.tween.to : true;
  drawObject(ctx, s, shown, k, incoming, Math.min(w, h) * BASE_RADIUS, photo);
}

// Drives the whole canvas from one RAF loop: glides between stops, then paints the current object.
export function useScaleCanvas(canvasRef: RefObject<HTMLCanvasElement | null>, index: number, reduced: boolean): void {
  const scene = useRef<Scene>({
    width: 0,
    height: 0,
    dpr: 1,
    current: index,
    target: index,
    tween: null,
    reduced,
  });
  const stars = useRef<Float32Array>(makeStars(reduced ? REDUCED_STARS : STAR_COUNT, STAR_SEED));
  const photo = useRef<HTMLImageElement | null>(null);

  useCanvasSize(canvasRef, (width, height, dpr) => {
    const s = scene.current;
    s.width = width;
    s.height = height;
    s.dpr = dpr;
  });

  useEffect(() => {
    const s = scene.current;
    s.reduced = reduced;
    stars.current = makeStars(reduced ? REDUCED_STARS : STAR_COUNT, STAR_SEED);
    if (reduced && s.tween) {
      s.current = s.target;
      s.tween = null;
    }
  }, [reduced]);

  useEffect(() => {
    const s = scene.current;
    if (index === s.target) return;
    s.target = index;
    if (s.reduced) {
      s.current = index;
      s.tween = null;
      return;
    }
    const from = s.current;
    const distance = Math.max(1, Math.abs(index - from));
    const dur = clamp(TWEEN_MIN + 0.1 * (distance - 1), TWEEN_MIN, TWEEN_MAX);
    s.tween = { from, to: index, start: performance.now(), dur: dur * 1000 };
  }, [index]);

  useEffect(() => {
    const base = import.meta.env.BASE_URL ?? '/';
    const img = makeImage(`${base.replace(/\/$/, '')}/images/covers/size-of-space.webp`);
    photo.current = img;
    return () => {
      if (img) img.onload = null;
      photo.current = null;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const s = scene.current;
      if (s.tween) {
        const t = clamp((now - s.tween.start) / s.tween.dur, 0, 1);
        s.current = s.tween.from + (s.tween.to - s.tween.from) * easeInOut(t);
        if (t >= 1) {
          s.current = s.tween.to;
          s.tween = null;
        }
      }
      drawFrame(s, stars.current, photo.current, ctx);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [canvasRef]);
}
