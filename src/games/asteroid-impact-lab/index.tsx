import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon } from '../../app/components/Icons';
import { EASE_OUT_EXPO, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { CITIES, WorldMapSvg } from './WorldMapSvg';
import { MATERIALS, calculateImpact, formatMegatons } from './physics';
import type { ImpactResult, MaterialId } from './physics';

const SLUG = 'asteroid-impact-lab';
const SHAKE_TRANSITION = { duration: 0.32, ease: EASE_OUT_EXPO };
const PILL_BASE =
  'min-h-[44px] touch-manipulation rounded-full border px-3 font-mono text-xs font-bold cursor-pointer transition-colors duration-200 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)]';
const MATERIAL_BASE =
  'min-h-[44px] touch-manipulation rounded-xl border text-xs font-bold cursor-pointer transition-colors duration-200 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)]';
const RANGE_CLASS = 'w-full min-h-[44px] touch-manipulation accent-[#2563EB] cursor-pointer';

function sliderToDiameter(t: number): number {
  // Logarithmic 10m .. 10,000m
  return Math.round(10 * Math.pow(1000, t / 100));
}

export default function AsteroidImpactLab() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [target, setTarget] = useState<{ x: number; y: number; name: string }>({ x: CITIES[0]!.x, y: CITIES[0]!.y, name: CITIES[0]!.name });
  const [materialId, setMaterialId] = useState<MaterialId>('stone');
  const [diamSlider, setDiamSlider] = useState<number>(42);
  const [velocity, setVelocity] = useState<number>(20);
  const [angle, setAngle] = useState<number>(45);
  const [result, setResult] = useState<ImpactResult | null>(null);
  const [launched, setLaunched] = useState<boolean>(false);
  const [shakeTick, setShakeTick] = useState<number>(0);
  const launchRef = useRef<number | null>(null);

  const diameterM = sliderToDiameter(diamSlider);

  useEffect(() => () => {
    if (launchRef.current !== null) window.clearTimeout(launchRef.current);
  }, []);

  const pickPoint = useCallback((x: number, y: number, cityName?: string) => {
    setTarget({ x, y, name: cityName ?? `Koordinat (${x}, ${y})` });
    setResult(null);
    setLaunched(false);
    sound.tone({ frequency: 520, durationSec: 0.03, volume: 0.025, type: 'triangle' });
  }, [sound]);

  const launch = useCallback(() => {
    const res = calculateImpact({
      materialId,
      diameterM,
      velocityKmS: velocity,
      angleDeg: angle,
    });
    setLaunched(true);
    setResult(res);
    setShakeTick((n) => n + 1);
    updateBestScore(SLUG, Math.round(res.megatonsTnt * 100) / 100);
    sound.explosion();
    sound.tone({ frequency: 90, endFrequency: 36, durationSec: 0.45, volume: 0.08, type: 'sine' });
    if (launchRef.current !== null) window.clearTimeout(launchRef.current);
    launchRef.current = window.setTimeout(() => setLaunched(false), 600);
  }, [angle, diameterM, materialId, sound, velocity]);

  const reset = (): void => {
    setResult(null);
    setLaunched(false);
    setMaterialId('stone');
    setDiamSlider(42);
    setVelocity(20);
    setAngle(45);
    sound.click();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4">
      <motion.div
        key={shakeTick}
        animate={shakeTick > 0 && !reducedMotion ? { x: [0, -6, 6, -4, 4, 0], y: [0, 3, -3, 2, 0] } : { x: 0, y: 0 }}
        transition={resolveTransition(SHAKE_TRANSITION, reducedMotion)}
      >
        <WorldMapSvg
          target={target}
          launched={launched}
          result={result}
          reducedMotion={reducedMotion}
          onPickPoint={pickPoint}
        />
      </motion.div>

      <div className="flex flex-wrap gap-1.5">
        {CITIES.map((city) => (
          <button
            key={city.id}
            type="button"
            aria-pressed={target.name === city.name}
            onClick={() => pickPoint(city.x, city.y, city.name)}
            className={`${PILL_BASE} ${
              target.name === city.name ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]' : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            {city.name}
          </button>
        ))}
      </div>

      <section className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-[var(--shadow-md)] md:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <img
                src="./images/space/bennu.jpg"
                alt="Asteroid Bennu (NASA OSIRIS-REx)"
                width={40}
                height={40}
                className="w-10 h-10 rounded-full object-cover bg-[#05070E] shrink-0"
              />
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">Parameter Asteroid</h3>
            </div>
            <span className="font-mono text-xs font-bold text-[var(--accent)]">{target.name}</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {MATERIALS.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={materialId === m.id}
                onClick={() => setMaterialId(m.id)}
                className={`${MATERIAL_BASE} ${
                  materialId === m.id ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]' : 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <label className="block space-y-1 font-mono text-xs text-[var(--ink)]">
            <div className="flex justify-between"><span>Diameter</span><strong>{diameterM >= 1000 ? `${(diameterM / 1000).toFixed(2)} km` : `${diameterM} m`}</strong></div>
            <input type="range" min={0} max={100} value={diamSlider} onChange={(e) => setDiamSlider(Number(e.target.value))} className={RANGE_CLASS} />
          </label>

          <label className="block space-y-1 font-mono text-xs text-[var(--ink)]">
            <div className="flex justify-between"><span>Kecepatan Masuk</span><strong>{velocity} km/s</strong></div>
            <input type="range" min={11} max={72} value={velocity} onChange={(e) => setVelocity(Number(e.target.value))} className={RANGE_CLASS} />
          </label>

          <label className="block space-y-1 font-mono text-xs text-[var(--ink)]">
            <div className="flex justify-between"><span>Sudut Masuk</span><strong>{angle}°</strong></div>
            <input type="range" min={15} max={90} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className={RANGE_CLASS} />
          </label>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={launch}
              className="min-h-[44px] touch-manipulation flex-1 border border-[var(--border)] bg-[#B91C1C] py-2.5 font-display text-base font-extrabold text-white shadow-[var(--shadow-md)] cursor-pointer transition-colors duration-200 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#991B1B]"
            >
              Luncurkan!
            </button>
            <button
              type="button"
              onClick={reset}
              aria-label="Atur ulang parameter"
              className="min-h-[44px] min-w-[44px] touch-manipulation inline-flex items-center justify-center border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)] cursor-pointer transition-colors duration-200 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
            >
              <ResetIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

          <div aria-live="polite" aria-atomic="true" className="space-y-2.5">
            <h3 className="font-display text-lg font-bold text-[var(--ink)]">Laporan Dampak</h3>
          {!result ? (
            <p className="border border-dashed border-[var(--border)]/40 bg-[var(--bg)] p-4 text-sm text-[var(--muted)]">
              Atur ukuran, kecepatan, dan material lalu tekan <strong>Luncurkan!</strong> untuk menghitung energi kinetik dan 4 cincin dampak.
            </p>
          ) : (
            <div className="space-y-2 font-mono text-xs tabular-nums">
              <div className="flex items-center justify-between border border-[var(--border)] bg-[#FEF2F2] px-3 py-2 text-[#991B1B]">
                <span className="font-extrabold">{result.severityLabel}</span>
                <strong>{formatMegatons(result.megatonsTnt)} TNT</strong>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--ink)]">
                  <div className="text-[10px] uppercase text-[var(--muted)]">Diameter Kawah</div>
                  <div className="text-base font-bold">{result.airburst ? 'Tidak ada (Airburst)' : `${result.craterKm.toFixed(2)} km`}</div>
                </div>
                <div className="border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--ink)]">
                  <div className="text-[10px] uppercase text-[var(--muted)]">Gempa (Mw)</div>
                  <div className="text-base font-bold">Mw {result.earthquakeMw.toFixed(1)}</div>
                </div>
                <div className="border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--ink)]">
                  <div className="text-[10px] uppercase text-[#DC2626]">Bola Api</div>
                  <div className="text-base font-bold">{result.fireballKm.toFixed(1)} km</div>
                </div>
                <div className="border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--ink)]">
                  <div className="text-[10px] uppercase text-[#EA580C]">Kejut 20 psi</div>
                  <div className="text-base font-bold">{result.shock20PsiKm.toFixed(1)} km</div>
                </div>
                <div className="col-span-2 border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--ink)]">
                  <div className="text-[10px] uppercase text-[#CA8A04]">Angin Badai 1 psi</div>
                  <div className="text-base font-bold">{result.wind1PsiKm.toFixed(1)} km</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
