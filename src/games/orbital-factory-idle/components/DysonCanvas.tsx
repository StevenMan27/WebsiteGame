import { useEffect, useRef } from 'react';
import { seededRandom } from '../../../engine/mathUtils';

interface DysonCanvasProps {
  era: number;
  swarmCount: number;
  totalMachines: number;
  efficiency: number;
  reducedMotion: boolean;
}

interface OrbitNode {
  radiusFactor: number;
  angle: number;
  speed: number;
  tilt: number;
  size: number;
  color: string;
}

const MAX_NODES = 120;

function createOrbitNodes(): readonly OrbitNode[] {
  const rand = seededRandom(61_2026);
  const colors = ['#38BDF8', '#FACC15', '#22D3EE', '#F97316', '#E2E8F0'];
  return Array.from({ length: MAX_NODES }, (_, i) => {
    const ring = i % 4;
    return {
      radiusFactor: 0.24 + ring * 0.08 + rand() * 0.035,
      angle: rand() * Math.PI * 2,
      speed: (ring % 2 === 0 ? 1 : -1) * (0.28 + (3 - ring) * 0.14 + rand() * 0.12),
      tilt: 0.34 + rand() * 0.38,
      size: 2.2 + rand() * 2.1,
      color: colors[i % colors.length] ?? '#38BDF8',
    };
  });
}

const ORBIT_NODES = createOrbitNodes();

export function DysonCanvas({
  era,
  swarmCount,
  totalMachines,
  efficiency,
  reducedMotion,
}: DysonCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ era, swarmCount, totalMachines, efficiency, reducedMotion });
  propsRef.current = { era, swarmCount, totalMachines, efficiency, reducedMotion };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 320;
    let height = 210;
    const syncSize = (): void => {
      const rect = container.getBoundingClientRect();
      width = Math.max(220, Math.floor(rect.width));
      height = Math.max(160, Math.floor(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    let simTime = 0;
    let last = performance.now();
    let rafId = 0;
    let disposed = false;

    const render = (now: number): void => {
      rafId = 0;
      if (disposed || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const p = propsRef.current;
      if (!p.reducedMotion) {
        simTime += dt * (0.4 + p.efficiency * 0.6);
      }

      const cx = width * 0.5;
      const cy = height * 0.5;
      const minDim = Math.min(width, height);

      ctx.fillStyle = '#05070E';
      ctx.fillRect(0, 0, width, height);

      // Subtle guide rings based on unlocked era
      for (let ring = 0; ring < Math.min(4, p.era); ring += 1) {
        const rx = minDim * (0.25 + ring * 0.08);
        const ry = rx * (0.42 + ring * 0.05);
        ctx.strokeStyle = ring === 3 ? 'rgba(250, 204, 21, 0.35)' : 'rgba(56, 189, 248, 0.24)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, ring * 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }

      const activeNodes = Math.min(
        MAX_NODES,
        Math.max(4, Math.floor(p.totalMachines * 0.8 + p.swarmCount * 0.45 + p.era * 5)),
      );

      // Back satellites
      for (let i = 0; i < activeNodes; i += 1) {
        const n = ORBIT_NODES[i];
        if (!n) continue;
        const a = n.angle + simTime * n.speed;
        const syRaw = Math.sin(a);
        if (syRaw >= 0) continue;
        const rx = minDim * n.radiusFactor;
        const ry = rx * n.tilt;
        ctx.fillStyle = n.color;
        ctx.globalAlpha = 0.55;
        ctx.fillRect(cx + Math.cos(a) * rx - n.size * 0.5, cy + syRaw * ry - n.size * 0.5, n.size, n.size);
      }

      // Golden Sun glow + body
      ctx.globalAlpha = 1;
      const sunR = minDim * 0.145;
      const glow = ctx.createRadialGradient(cx, cy, sunR * 0.4, cx, cy, sunR * 2.3);
      glow.addColorStop(0, '#FEF08A');
      glow.addColorStop(0.45, 'rgba(245, 158, 11, 0.55)');
      glow.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, sunR * 2.3, 0, Math.PI * 2);
      ctx.fill();

      const body = ctx.createRadialGradient(cx - sunR * 0.28, cy - sunR * 0.28, sunR * 0.1, cx, cy, sunR);
      body.addColorStop(0, '#FFFBEB');
      body.addColorStop(0.55, '#FACC15');
      body.addColorStop(1, '#D97706');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, sunR, 0, Math.PI * 2);
      ctx.fill();

      // Front satellites
      for (let i = 0; i < activeNodes; i += 1) {
        const n = ORBIT_NODES[i];
        if (!n) continue;
        const a = n.angle + simTime * n.speed;
        const syRaw = Math.sin(a);
        if (syRaw < 0) continue;
        const rx = minDim * n.radiusFactor;
        const ry = rx * n.tilt;
        ctx.fillStyle = n.color;
        ctx.globalAlpha = 0.95;
        ctx.fillRect(cx + Math.cos(a) * rx - n.size * 0.5, cy + syRaw * ry - n.size * 0.5, n.size, n.size);
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    const start = (): void => {
      if (rafId === 0 && !disposed && !document.hidden) {
        last = performance.now();
        rafId = window.requestAnimationFrame(render);
      }
    };
    const stop = (): void => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    const onVisibilityChange = (): void => {
      if (document.hidden) stop();
      else start();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    start();
    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stop();
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-[190px] sm:h-[220px] rounded-[10px] border border-[var(--border-strong)] overflow-hidden bg-[#05070E]">
      <canvas ref={canvasRef} className="w-full h-full block" role="img" aria-label="Visualisasi orbit Dyson Swarm" />
      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between font-mono text-[11px] font-bold text-[#E0F2FE] pointer-events-none">
        <span className="px-2 py-0.5 rounded bg-[#05070E]/75 border border-[#38BDF8]/40">
          ERA {era}/5
        </span>
        <span className="px-2 py-0.5 rounded bg-[#05070E]/75 border border-[#FACC15]/40 text-[#FEF08A] tabular-nums">
          Dyson: {Math.floor(swarmCount)} · Efisiensi {Math.round(efficiency * 100)}%
        </span>
      </div>
    </div>
  );
}
