import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ScreenShake } from '../../engine/juice';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { ControlBar } from './ControlBar';
import { HudBar } from './HudBar';
import { LanderOverlay } from './LanderOverlay';
import { LANDER_LEVELS, WORLD_H, WORLD_W } from './levels';
import { SAFE_ANGLE_DEG, SAFE_VX, SAFE_VY, createLander, stepLander } from './physics';
import type { LanderState } from './physics';
import { useThrusterAudio } from './useThrusterAudio';

const SLUG = 'zero-g-lander';
const INITIAL_LEVEL = LANDER_LEVELS[0]!;

export default function ZeroGLander() {
  const { reducedMotion, soundMuted } = useAppContext();
  const sound = useSound();
  const { canvasRef, metrics, getContext, clear } = useCanvas();
  const { stopThrusterAudio, setThrusterAudio } = useThrusterAudio(soundMuted);

  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'landed' | 'crash'>('ready');
  const [msg, setMsg] = useState<string>('');
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [hud, setHud] = useState({ vx: 0, vy: 0, angle: 0, fuel: 100 });
  const [announcement, setAnnouncement] = useState<string>(
    `Level ${INITIAL_LEVEL.id} ${INITIAL_LEVEL.name}.`,
  );
  const lowFuelRef = useRef<boolean>(false);

  const level = LANDER_LEVELS[levelIdx] ?? INITIAL_LEVEL;
  const stateRef = useRef<LanderState>(createLander(level));
  const inputRef = useRef({ left: false, right: false, thrust: false });
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const shakeRef = useRef<ScreenShake>(new ScreenShake());
  const hudTimerRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      poolRef.current.clear();
    };
  }, []);

  const loadLevel = useCallback((idx: number, autoStart: boolean) => {
    const lv = LANDER_LEVELS[idx] ?? INITIAL_LEVEL;
    setLevelIdx(idx);
    stateRef.current = createLander(lv);
    inputRef.current = { left: false, right: false, thrust: false };
    poolRef.current.clear();
    stopThrusterAudio();
    lowFuelRef.current = false;
    setMsg('');
    setHud({ vx: lv.spawn.vx, vy: 0, angle: 0, fuel: lv.fuel });
    setAnnouncement(`Level ${lv.id} ${lv.name}.`);
    setPhase(autoStart ? 'playing' : 'ready');
  }, [stopThrusterAudio]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent): void => {
      if (e.target instanceof HTMLElement) {
        const tag = e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'SELECT') return;
      }
      const left = e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A';
      const right = e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D';
      const thrust = e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W';
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp') e.preventDefault();
      if (left) inputRef.current.left = true;
      if (right) inputRef.current.right = true;
      if (thrust) inputRef.current.thrust = true;
    };
    const onUp = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') inputRef.current.thrust = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useGameLoop((dt) => {
    const ctx = getContext();
    if (!ctx || metrics.width === 0) return;
    const st = stateRef.current;

    if (phase === 'playing') {
      const res = stepLander(st, level, dt, inputRef.current);
      setThrusterAudio(st.thrusting);
      if (st.thrusting && !reducedMotion) {
        const rad = (st.angleDeg * Math.PI) / 180;
        poolRef.current.smokeTrail(
          st.x - Math.sin(rad) * 16,
          st.y + Math.cos(rad) * 16,
          -Math.sin(rad) * 45 + (Math.random() - 0.5) * 20,
          Math.cos(rad) * 45,
          '#FACC15',
        );
      }
      if (res.outcome === 'landed') {
        stopThrusterAudio();
        const pts = Math.round(100 + st.fuel * 5);
        const nextTotal = score + pts;
        setScore(nextTotal);
        updateBestScore(SLUG, nextTotal);
        setBestScore(readBestScore(SLUG)?.value ?? nextTotal);
        setMsg(`${res.reason} (+${pts} poin)`);
        setAnnouncement(`Berhasil mendarat. ${res.reason} Tambah ${pts} poin.`);
        lowFuelRef.current = false;
        setPhase('landed');
        if (!reducedMotion) poolRef.current.confettiBurst(st.x, st.y, 24);
        sound.milestone();
      } else if (res.outcome === 'crash') {
        stopThrusterAudio();
        setMsg(res.reason);
        setAnnouncement(`Modul hancur. ${res.reason}`);
        lowFuelRef.current = false;
        setPhase('crash');
        if (!reducedMotion) {
          poolRef.current.sparkImpact(st.x, st.y, '#EF4444', 28);
          shakeRef.current.trigger(7, 0.28);
        }
        sound.explosion();
      }
      hudTimerRef.current += dt;
      if (hudTimerRef.current >= 0.08) {
        hudTimerRef.current = 0;
        setHud({ vx: st.vx, vy: st.vy, angle: st.angleDeg, fuel: Math.round(st.fuel) });
        if (st.fuel <= 20 && st.fuel > 0 && !lowFuelRef.current) {
          lowFuelRef.current = true;
          setAnnouncement('Bahan bakar menipis.');
        }
      }
    } else {
      stopThrusterAudio();
    }

    const shake = reducedMotion ? { x: 0, y: 0 } : shakeRef.current.update(dt);
    clear();
    ctx.save();
    ctx.scale(metrics.width / WORLD_W, metrics.height / WORLD_H);
    ctx.translate(shake.x, shake.y);

    // Stars
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 32; i++) ctx.fillRect((i * 173 + 29) % WORLD_W, (i * 97 + 17) % 280, 2, 2);

    // Asteroid terrain
    ctx.beginPath();
    level.terrain.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.lineTo(WORLD_W, WORLD_H);
    ctx.lineTo(0, WORLD_H);
    ctx.closePath();
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Flat green landing pad
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(level.pad.x1, level.pad.y);
    ctx.lineTo(level.pad.x2, level.pad.y);
    ctx.stroke();

    // Lander module
    if (phase !== 'crash') {
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.rotate((st.angleDeg * Math.PI) / 180);
      if (st.thrusting) {
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.moveTo(-6, 12);
        ctx.lineTo(0, 26 + Math.random() * 10);
        ctx.lineTo(6, 12);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-9, 8); ctx.lineTo(-14, 16);
      ctx.moveTo(9, 8); ctx.lineTo(14, 16);
      ctx.stroke();
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(-10, -2, 20, 12);
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.arc(0, -6, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    poolRef.current.update(dt);
    poolRef.current.render(ctx);
    ctx.restore();
  });

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-4">
      <HudBar
        levelId={level.id}
        levelName={level.name}
        levelCount={LANDER_LEVELS.length}
        hud={hud}
        bestScore={bestScore}
        safeVy={SAFE_VY}
        safeVx={SAFE_VX}
        safeAngle={SAFE_ANGLE_DEG}
        announcement={announcement}
      />

      <div className="relative overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#070B14] shadow-[var(--shadow-md)]" style={{ aspectRatio: `${WORLD_W} / ${WORLD_H}` }}>
        <img
          src="./images/space/earth.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-6 w-20 sm:w-28 aspect-square rounded-full object-cover mix-blend-screen opacity-50"
          style={{ maskImage: 'radial-gradient(circle, #000 66%, transparent 99%)', WebkitMaskImage: 'radial-gradient(circle, #000 66%, transparent 99%)' }}
        />
        <canvas ref={canvasRef} role="img" className="relative z-10 block h-full w-full touch-none select-none opacity-95" aria-label="Arena pendaratan asteroid: modul antariksa di atas kontur asteroid dengan landasan hijau" />
        {phase !== 'playing' && (
          <LanderOverlay
            phase={phase}
            levelId={level.id}
            levelName={level.name}
            isLastLevel={levelIdx + 1 >= LANDER_LEVELS.length}
            msg={msg}
            onAction={() => {
              if (phase === 'landed') loadLevel((levelIdx + 1) % LANDER_LEVELS.length, true);
              else loadLevel(levelIdx, true);
            }}
          />
        )}
      </div>

      <ControlBar inputRef={inputRef} />
    </div>
  );
}
