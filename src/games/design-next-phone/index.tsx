import { useCallback, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrashIcon } from '../../app/components/Icons';
import { formatUsd } from '../../engine/mathUtils';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { KeynoteModal } from './KeynoteModal';
import { PhoneCanvas } from './PhoneCanvas';
import { BODY_COLORS, BODY_SIZES, HARDWARE_PARTS } from './data';
import type { BodySizeId, HardwarePart, PhoneSide, PlacedPart } from './data';

const SLUG = 'design-next-phone';

export default function DesignNextPhone() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [sizeId, setSizeId] = useState<BodySizeId>('standard');
  const [colorHex, setColorHex] = useState<string>(BODY_COLORS[0]!.hex);
  const [side, setSide] = useState<PhoneSide>('back');
  const [parts, setParts] = useState<PlacedPart[]>([]);
  const [history, setHistory] = useState<PlacedPart[][]>([]);
  const [selectedUid, setSelectedUid] = useState<number | null>(null);
  const [showKeynote, setShowKeynote] = useState<boolean>(false);
  const nextUidRef = useRef<number>(1);

  const body = useMemo(() => BODY_SIZES.find((b) => b.id === sizeId) ?? BODY_SIZES[1]!, [sizeId]);
  const partMap = useMemo(() => new Map(HARDWARE_PARTS.map((p) => [p.id, p])), []);

  const totals = useMemo(() => {
    let price = body.basePrice;
    let weight = body.baseWeight;
    let battery = body.baseBattery;
    for (const p of parts) {
      const def = partMap.get(p.partId);
      if (!def) continue;
      price += def.price;
      weight += def.weight;
      battery += def.battery;
    }
    return { price, weight: Math.max(80, weight), battery: Math.max(500, battery) };
  }, [body, partMap, parts]);

  const addPart = useCallback((def: HardwarePart) => {
    setHistory((h) => [...h.slice(-20), parts]);
    const uid = nextUidRef.current++;
    const x = Math.round(Math.max(0, Math.min(body.width - def.w, (body.width - def.w) / 2)));
    const y = Math.round(Math.max(0, Math.min(body.height - def.h, 36 + (parts.length % 5) * 28)));
    setParts((prev) => [...prev, { uid, partId: def.id, side, x, y }]);
    setSelectedUid(uid);
    sound.tone({ frequency: 700, durationSec: 0.04, volume: 0.03, type: 'triangle' });
  }, [body.height, body.width, parts, side, sound]);

  const movePart = useCallback((uid: number, x: number, y: number) => {
    setParts((prev) => prev.map((p) => (p.uid === uid ? { ...p, x, y } : p)));
  }, []);

  const deleteSelected = useCallback(() => {
    if (selectedUid === null) return;
    setHistory((h) => [...h.slice(-20), parts]);
    setParts((prev) => prev.filter((p) => p.uid !== selectedUid));
    setSelectedUid(null);
    sound.click();
  }, [parts, selectedUid, sound]);

  const undo = useCallback(() => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    setParts(prev);
    setSelectedUid(null);
    sound.click();
  }, [history, sound]);

  const clearAll = useCallback(() => {
    if (parts.length === 0) return;
    setHistory((h) => [...h.slice(-20), parts]);
    setParts([]);
    setSelectedUid(null);
    sound.click();
  }, [parts, sound]);

  const flipSide = (): void => {
    setSide((s) => (s === 'back' ? 'front' : 'back'));
    setSelectedUid(null);
    sound.click();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4">
      <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
        <div className="border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]">
          <div className="text-[11px] uppercase text-[var(--muted)]">Harga Jual</div>
          <div className="text-xl font-bold text-[var(--accent)]">{formatUsd(totals.price)}</div>
        </div>
        <div className="border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]">
          <div className="text-[11px] uppercase text-[var(--muted)]">Berat</div>
          <div className="text-xl font-bold">{totals.weight} g</div>
        </div>
        <div className="border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]">
          <div className="text-[11px] uppercase text-[var(--muted)]">Baterai</div>
          <div className="text-xl font-bold">{totals.battery} mAh</div>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {parts.length} komponen terpasang. Harga jual {formatUsd(totals.price)}.
      </p>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {BODY_SIZES.map((b) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={sizeId === b.id}
                onClick={() => setSizeId(b.id)}
                className={`inline-flex min-h-[44px] touch-manipulation items-center justify-center border border-[var(--border)] px-3 py-1 text-xs font-bold ${
                  sizeId === b.id ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface)] text-[var(--ink)]'
                }`}
              >
                {b.label}
              </button>
            ))}
            <button
              type="button"
              onClick={flipSide}
              className="inline-flex min-h-[44px] touch-manipulation items-center justify-center border border-[var(--border)] bg-[#0F172A] px-3 py-1 text-xs font-bold text-white"
            >
              Balik: {side === 'back' ? 'Belakang' : 'Depan'}
            </button>
            <button
              type="button"
              disabled={history.length === 0}
              onClick={undo}
              className="inline-flex min-h-[44px] touch-manipulation items-center justify-center border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--ink)] disabled:opacity-40"
            >
              Undo
            </button>
            <button
              type="button"
              disabled={selectedUid === null}
              onClick={deleteSelected}
              aria-label="Hapus komponen terpilih"
              className="inline-flex min-h-[44px] touch-manipulation items-center justify-center gap-1 border border-[var(--border)] bg-[#FEE2E2] px-3 py-1 text-xs font-bold text-[#0F172A] disabled:opacity-40"
            >
              <TrashIcon className="h-3.5 w-3.5" /> Hapus
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex min-h-[44px] touch-manipulation items-center justify-center gap-1 border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--ink)]"
            >
              <ResetIcon className="h-3.5 w-3.5" /> Bersihkan
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase text-[var(--muted)]">Warna:</span>
            {BODY_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={`Warna ${c.label}`}
                aria-pressed={colorHex === c.hex}
                onClick={() => setColorHex(c.hex)}
                className={`h-11 w-11 min-h-[44px] min-w-[44px] touch-manipulation border ${
                  colorHex === c.hex ? 'border-[var(--accent)] ring-2 ring-[var(--border)]' : 'border-[var(--border)]'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          <PhoneCanvas
            body={body}
            colorHex={colorHex}
            side={side}
            parts={parts}
            selectedUid={selectedUid}
            reducedMotion={reducedMotion}
            onSelect={setSelectedUid}
            onMove={movePart}
          />

          <button
            type="button"
            disabled={parts.length === 0}
            onClick={() => {
              sound.milestone();
              setShowKeynote(true);
            }}
            className="min-h-[44px] w-full touch-manipulation border border-[var(--border)] bg-[var(--accent)] py-3 font-display text-lg font-extrabold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] disabled:opacity-40"
          >
            Keynote Launch ({parts.length} komponen)
          </button>
        </div>

        <section className="space-y-3 border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
          <h3 className="font-display text-lg font-bold text-[var(--ink)]">24 Komponen Perangkat Keras</h3>
          <div className="grid max-h-[520px] grid-cols-2 gap-2 overflow-y-auto pr-1">
            {HARDWARE_PARTS.map((def) => (
              <button
                key={def.id}
                type="button"
                onClick={() => addPart(def)}
                className="flex min-h-[44px] touch-manipulation flex-col items-start gap-1 border border-[var(--border)] bg-[var(--bg)] p-2.5 text-left transition-transform [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 active:translate-y-0"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="h-3 w-3 border border-[#0F172A]" style={{ backgroundColor: def.accent }} />
                  <span className="font-mono text-[11px] font-bold text-[var(--accent)]">+${def.price}</span>
                </div>
                <span className="text-xs font-bold text-[var(--ink)]">{def.label}</span>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  +{def.weight}g | {def.battery >= 0 ? `+${def.battery}` : def.battery} mAh
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {showKeynote && (
        <KeynoteModal
          price={totals.price}
          weight={totals.weight}
          battery={totals.battery}
          partCount={parts.length}
          partIds={parts.map((p) => p.partId)}
          colorHex={colorHex}
          reducedMotion={reducedMotion}
          onClose={() => setShowKeynote(false)}
          onLaunched={() => {
            updateBestScore(SLUG, totals.price);
            sound.success();
          }}
        />
      )}
    </div>
  );
}
