import { useState } from 'react';
import type { DragEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SPRING_BOUNCY, TRANSITION_FAST, resolveTransition } from '../../engine/motionPresets';
import { ELEMENT_MAP } from './data';
import type { DiscoveryRecord, SmartHint } from './logic';
import { CategoryIcon } from './ElementTile';

export interface CombineFeedback {
  kind: 'new' | 'repeat' | 'fail';
  a: string;
  b: string;
  outputs: readonly string[];
  stamp: number;
}

interface WorkbenchPanelProps {
  slotA: string | null;
  discoveredCount: number;
  totalCount: number;
  craftableCount: number;
  activeHint: SmartHint | null;
  feedback: CombineFeedback | null;
  recent: readonly DiscoveryRecord[];
  confirmReset: boolean;
  reducedMotion: boolean;
  onClearSlotA: () => void;
  onDropElement: (id: string) => void;
  onHint: () => void;
  onCombinePair: (a: string, b: string) => void;
}

export function WorkbenchPanel({
  slotA,
  discoveredCount,
  totalCount,
  craftableCount,
  activeHint,
  feedback,
  recent,
  confirmReset,
  reducedMotion,
  onClearSlotA,
  onDropElement,
  onHint,
  onCombinePair,
}: WorkbenchPanelProps) {
  const [dragOver, setDragOver] = useState(false);

  const slotAEl = slotA ? ELEMENT_MAP.get(slotA) : null;
  const hintAEl = activeHint ? ELEMENT_MAP.get(activeHint.a) : null;
  const hintBEl = activeHint ? ELEMENT_MAP.get(activeHint.b) : null;
  const isComplete = discoveredCount >= totalCount;

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setDragOver(false);
    const id = event.dataTransfer.getData('text/plain');
    if (id) onDropElement(id);
  };

  return (
    <section aria-label="Meja Alkimia" className="tactile-card p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold leading-tight">Meja Alkimia</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Tarik ke sini atau ketuk 2 elemen berturut-turut.
          </p>
        </div>
        <button
          type="button"
          onClick={onHint}
          disabled={craftableCount === 0}
          className="tactile-btn min-h-[44px] touch-manipulation px-3 text-xs font-bold bg-[var(--accent)] text-[var(--accent-ink)] whitespace-nowrap"
        >
          Hint ({craftableCount})
        </button>
      </div>

      <div className="h-2.5 w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] overflow-hidden">
        <div
          className="h-full bg-[var(--accent)] transition-transform duration-300 ease-[var(--ease-out-expo)] origin-left"
          style={{ transform: `scaleX(${discoveredCount / totalCount})` }}
        />
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`min-h-[126px] rounded-[10px] border border-dashed p-3 flex flex-col items-center justify-center gap-2 text-center transition-colors duration-200 ease-[var(--ease-out-expo)] ${
          dragOver
            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
            : 'border-[var(--border-strong)] bg-[var(--bg-subtle)]'
        }`}
      >
        {slotAEl ? (
          <div className="w-full flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onClearSlotA}
              className="tactile-btn-flat min-h-[44px] touch-manipulation px-3 py-2 flex items-center gap-2 bg-[var(--bg-surface)] text-sm font-bold"
              title="Ketuk untuk melepas"
            >
              <CategoryIcon category={slotAEl.category} className="w-4 h-4" />
              <span>{slotAEl.name}</span>
            </button>
            <span className="font-mono font-bold text-lg text-[var(--text-secondary)]">+</span>
            <span className="min-h-[44px] px-3 py-2 rounded-[8px] border border-dashed border-[var(--border-strong)] text-xs font-semibold text-[var(--text-secondary)] flex items-center">
              Pilih ke-2
            </span>
          </div>
        ) : (
          <p className="text-xs sm:text-sm font-semibold text-[var(--text-secondary)]">
            Lepas elemen di sini atau ketuk elemen pertama dari koleksi.
          </p>
        )}
      </div>

      <AnimatePresence mode="wait">
        {feedback && (
          <motion.div
            key={feedback.stamp}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : feedback.kind === 'fail'
                  ? { x: 0 }
                  : { opacity: 0, scale: 0.92 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : feedback.kind === 'fail'
                  ? { x: [0, -7, 7, -5, 5, 0] }
                  : { opacity: 1, scale: 1 }
            }
            exit={{ opacity: 0 }}
            transition={resolveTransition(
              feedback.kind === 'new' ? SPRING_BOUNCY : TRANSITION_FAST,
              reducedMotion,
            )}
            role="status"
            aria-live="polite"
            className={`rounded-[10px] border border-[var(--border-strong)] p-3 text-xs sm:text-sm font-semibold ${
              feedback.kind === 'new'
                ? 'bg-[#DCFCE7] text-[#14532D]'
                : feedback.kind === 'repeat'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]'
                  : 'bg-[#FEE2E2] text-[#7F1D1D]'
            }`}
          >
            {feedback.kind === 'new' && (
              <p className="font-bold">
                Penemuan Baru!{' '}
                {feedback.outputs.map((id) => ELEMENT_MAP.get(id)?.name ?? id).join(' & ')}
              </p>
            )}
            {feedback.kind === 'repeat' && (
              <p>
                Sudah dimiliki:{' '}
                {feedback.outputs.map((id) => ELEMENT_MAP.get(id)?.name ?? id).join(' & ')}
              </p>
            )}
            {feedback.kind === 'fail' && (
              <p>
                {ELEMENT_MAP.get(feedback.a)?.name} + {ELEMENT_MAP.get(feedback.b)?.name} belum
                bereaksi.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {hintAEl && hintBEl && (
        <div className="rounded-[8px] border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] p-2.5 text-xs font-semibold flex items-center justify-between gap-2">
          <span>
            Hint: coba <strong>{hintAEl.name}</strong> + <strong>{hintBEl.name}</strong>
          </span>
          <button
            type="button"
            onClick={() => onCombinePair(hintAEl.id, hintBEl.id)}
            className="tactile-btn-flat min-h-[44px] touch-manipulation px-2.5 bg-[var(--bg-surface)] text-[var(--text-primary)] font-bold whitespace-nowrap"
          >
            Gabung
          </button>
        </div>
      )}

      {confirmReset && (
        <p className="text-xs font-bold text-[var(--status-danger)] text-center">
          Klik tombol Reset di atas sekali lagi untuk kembali ke 4 elemen dasar.
        </p>
      )}

      {isComplete && (
        <div className="rounded-[10px] border border-[var(--border-strong)] bg-[#FEF9C3] text-[#713F12] p-3 text-center text-xs font-bold">
          Koleksi lengkap {totalCount}/{totalCount}! Semua elemen berhasil ditemukan.
        </div>
      )}

      {recent.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Penemuan Terakhir
          </h3>
          <ul className="flex flex-col gap-1 text-xs font-mono">
            {recent.slice(0, 5).map((rec, idx) => (
              <li
                key={`${rec.at}-${idx}`}
                className="flex items-center justify-between gap-2 px-2 py-1 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-strong)]"
              >
                <span className="truncate">
                  {ELEMENT_MAP.get(rec.a)?.name} + {ELEMENT_MAP.get(rec.b)?.name}
                </span>
                <span className="font-bold text-[var(--accent)] shrink-0">
                  {rec.outputs.map((id) => ELEMENT_MAP.get(id)?.name ?? id).join(', ')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
