import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useCanvas } from '../../engine/canvas';
import { TAU } from '../../engine/math';

const STAR_COUNT = 40;
const GREY = 'rgb(253 251 247 /';

interface Star {
  x: number;
  y: number;
  r: number;
  a: number;
  phase: number;
  speed: number;
}

interface Scene {
  width: number;
  height: number;
  dpr: number;
  stars: Star[];
}

function makeStars(): Star[] {
  const out: Star[] = [];
  for (let i = 0; i < STAR_COUNT; i += 1) {
    out.push({
      x: Math.random(),
      y: Math.random(),
      r: 0.5 + Math.random() * 1.1,
      a: 0.25 + Math.random() * 0.45,
      phase: Math.random() * TAU,
      speed: 0.4 + Math.random() * 0.7,
    });
  }
  return out;
}

function paint(ctx: CanvasRenderingContext2D, scene: Scene, time: number, reduced: boolean): void {
  const { width, height, dpr } = scene;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  for (const star of scene.stars) {
    const pulse = reduced ? 1 : 0.65 + 0.35 * Math.sin(time * star.speed + star.phase);
    ctx.fillStyle = `${GREY}${(star.a * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x * width, star.y * height, star.r, 0, TAU);
    ctx.fill();
  }
}

// 40 faint stars behind the lab. Static when motion is reduced or the tab is hidden.
export function Starfield({ reduced, paused, canvasRef }: { reduced: boolean; paused: boolean; canvasRef: RefObject<HTMLCanvasElement | null> }) {
  const sceneRef = useRef<Scene>({ width: 0, height: 0, dpr: 1, stars: makeStars() });

  useCanvas(canvasRef, ({ width, height, dpr }) => {
    const scene = sceneRef.current;
    scene.width = width;
    scene.height = height;
    scene.dpr = dpr;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let start = performance.now();
    const draw = () => {
      const scene = sceneRef.current;
      if (scene.width <= 0 || scene.height <= 0) return;
      const t = reduced ? 0 : (performance.now() - start) / 1000;
      paint(ctx, scene, t, reduced);
    };
    draw();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (paused || document.hidden || reduced) return;
      draw();
    };
    if (!reduced) {
      start = performance.now();
      raf = requestAnimationFrame(loop);
    }
    const onVisible = () => {
      if (!document.hidden) {
        start = performance.now();
        draw();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [canvasRef, paused, reduced]);

  return <canvas ref={canvasRef} className="campur-stars" aria-hidden="true" />;
}
