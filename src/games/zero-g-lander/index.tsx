import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { ScreenShake } from '../../engine/juice';
import { ParticlePool } from '../../engine/particles';
import { useCanvas } from '../../engine/useCanvas';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { LANDER_LEVELS, WORLD_H, WORLD_W } from './levels';
import { SAFE_ANGLE_DEG, SAFE_VX, SAFE_VY, createLander, stepLander } from './physics';
import type { LanderState } from './physics';

const SLUG = 'zero-g-lander';

export default function ZeroGLander() {
  const { reducedMotion, soundMuted } = useAppContext();
  const sound = useSound();
  const { canvasRef, metrics, getContext, clear } = useCanvas();

  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'landed' | 'crash'>('ready');
  const [msg, setMsg] = useState<string>('');
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [hud, setHud] = useState({ vx: 0, vy: 0, angle: 0, fuel: 100 });

  const level = LANDER_LEVELS[levelIdx] ?? LANDER_LEVELS[0]!;
  const stateRef = useRef<LanderState>(createLander(level));
  const inputRef = useRef({ left: false, right: false, thrust: false });
  const poolRef = useRef<ParticlePool>(new ParticlePool());
  const shakeRef = useRef<ScreenShake>(new ScreenShake());
  const hudTimerRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseGainRef = useRef<GainNode | null>(null);
  const noiseSrcRef = useRef<AudioBufferSourceNode | null>(null);

  const stopThrusterAudio = useCallback(() => {
    try {
      if (noiseGainRef.current && audioCtxRef.current) {
        noiseGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.02);
      }
    } catch { /* noop */ }
  }, []);

  const setThrusterAudio = useCallback((on: boolean) => {
    if (!on || soundMuted || typeof window === 'undefined') {
      stopThrusterAudio();
      return;
    }
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return;
    try {
      if (!audioCtxRef.current) {
        const ctx = new AudioCtor();
        const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 340;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start();
        audioCtxRef.current = ctx;
        noiseSrcRef.current = src;
        noiseGainRef.current = gain;
      }
      if (audioCtxRef.current.state === 'suspended') void audioCtxRef.current.resume();
      noiseGainRef.current?.gain.setTargetAtTime(0.055, audioCtxRef.current.currentTime, 0.03);
    } catch { /* noop */ }
  }, [soundMuted, stopThrusterAudio]);

  useEffect(() => {
    return () => {
      try { noiseSrcRef.current?.stop(); } catch { /* noop */ }
      try { noiseSrcRef.current?.disconnect(); } catch { /* noop */ }
      try { noiseGainRef.current?.disconnect(); } catch { /* noop */ }
      if (audioCtxRef.current) void audioCtxRef.current.close().catch(() => {});
      poolRef.current.clear();
    };
  }, []);

  const loadLevel = useCallback((idx: number, autoStart: boolean) => {
    const lv = LANDER_LEVELS[idx] ?? LANDER_LEVELS[0]!;
    setLevelIdx(idx);
    stateRef.current = createLander(lv);
    inputRef.current = { left: false, right: false, thrust: false };
    poolRef.current.clear();
    stopThrusterAudio();
    setMsg('');
    setHud({ vx: lv.spawn.vx, vy: 0, angle: 0, fuel: lv.fuel });
    setPhase(autoStart ? 'playing' : 'ready');
  }, [stopThrusterAudio]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = true;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        inputRef.current.thrust = true;
      }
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
        setPhase('landed');
        if (!reducedMotion) poolRef.current.confettiBurst(st.x, st.y, 24);
        sound.milestone();
      } else if (res.outcome === 'crash') {
        stopThrusterAudio();
        setMsg(res.reason);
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

  const bindBtn = (key: 'left' | 'right' | 'thrust') => ({
    onPointerDown: () => { inputRef.current[key] = true; },
    onPointerUp: () => { inputRef.current[key] = false; },
    onPointerLeave: () => { inputRef.current[key] = false; },
    onPointerCancel: () => { inputRef.current[key] = false; },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-4">
      <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums sm:grid-cols-5">
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-[var(--text-primary)]">Lv {level.id}/10 <strong>{level.name}</strong></div>
        <div className={`rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 ${Math.abs(hud.vy) < SAFE_VY ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>vy: {hud.vy.toFixed(1)}</div>
        <div className={`rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 ${Math.abs(hud.vx) < SAFE_VX ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>vx: {hud.vx.toFixed(1)}</div>
        <div className={`rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 ${Math.abs(hud.angle) < SAFE_ANGLE_DEG ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>Sudut: {Math.round(hud.angle)}°</div>
        <div className="flex items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-[var(--text-primary)]">
          <TrophyIcon className="h-3.5 w-3.5 text-[#EAB308]" /> BBM: {hud.fuel} | {bestScore}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#070B14] shadow-[var(--shadow-md)]" style={{ aspectRatio: `${WORLD_W} / ${WORLD_H}` }}>
        <img
          src="./images/space/earth.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-6 w-20 sm:w-28 aspect-square rounded-full object-cover mix-blend-screen opacity-50"
          style={{ maskImage: 'radial-gradient(circle, #000 66%, transparent 99%)', WebkitMaskImage: 'radial-gradient(circle, #000 66%, transparent 99%)' }}
        />
        <canvas ref={canvasRef} className="relative z-10 block h-full w-full touch-none select-none opacity-95" aria-label="Arena pendaratan asteroid" />
        {phase !== 'playing' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#070B14]/75 p-4 text-center text-white backdrop-blur-[2px]">
            <h2 className="font-display text-3xl font-extrabold">
              {phase === 'ready' ? `Level ${level.id}: ${level.name}` : phase === 'landed' ? 'Berhasil Mendarat!' : 'Modul Hancur!'}
            </h2>
            {msg && <p className="font-mono text-sm text-[#E2E8F0]">{msg}</p>}
            <button
              type="button"
              onClick={() => {
                if (phase === 'landed') loadLevel((levelIdx + 1) % LANDER_LEVELS.length, true);
                else loadLevel(levelIdx, true);
              }}
              className="flex items-center gap-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] px-6 py-2.5 font-bold text-white shadow-[0_8px_22px_rgba(37,99,235,0.4)] cursor-pointer transition-colors"
            >
              <ResetIcon className="h-4 w-4" />
              {phase === 'ready' ? 'Mulai Mendarat' : phase === 'landed' ? (levelIdx + 1 < LANDER_LEVELS.length ? 'Level Berikutnya' : 'Ulangi dari Level 1') : 'Coba Lagi'}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button type="button" {...bindBtn('left')} className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] py-3 font-mono text-sm font-extrabold text-[var(--text-primary)] shadow-[var(--shadow-sm)] cursor-pointer active:scale-[0.98]">Putar Kiri</button>
        <button type="button" {...bindBtn('thrust')} className="rounded-xl border border-[#D97706] bg-[#F59E0B] py-3 font-mono text-sm font-extrabold text-[#0F172A] shadow-[var(--shadow-sm)] cursor-pointer active:scale-[0.98]">Dorong</button>
        <button type="button" {...bindBtn('right')} className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] py-3 font-mono text-sm font-extrabold text-[var(--text-primary)] shadow-[var(--shadow-sm)] cursor-pointer active:scale-[0.98]">Putar Kanan</button>
      </div>
    </div>
  );
}
