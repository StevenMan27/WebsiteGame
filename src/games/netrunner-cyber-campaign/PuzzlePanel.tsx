import { useState } from 'react';
import { clampFinite } from '../../engine/security';
import {
  checkSignalLock,
  pickHexCell,
  pickPort,
  type ActivePuzzle,
  type PuzzleStepResult,
} from './hackingPuzzles';

interface PuzzlePanelProps {
  puzzle: ActivePuzzle;
  onUpdate: (next: ActivePuzzle) => void;
  onSolved: (msg: string) => void;
  onFailed: (msg: string) => void;
  onCancel: () => void;
}

const TITLE_BY_KIND: Record<ActivePuzzle['kind'], string> = {
  hex: 'HEX MATRIX',
  signal: 'SIGNAL MATCH',
  port: 'PORT SEQUENCE',
};

const BTN_TRANSITION = 'transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none';

export function PuzzlePanel({ puzzle, onUpdate, onSolved, onFailed, onCancel }: PuzzlePanelProps) {
  const [freq, setFreq] = useState(puzzle.kind === 'signal' ? puzzle.currentFreq : 50);
  const [hint, setHint] = useState('Selesaikan modul intrusi untuk membuka firewall.');

  const applyResult = (res: PuzzleStepResult): void => {
    setHint(res.feedback);
    onUpdate(res.puzzle);
    if (res.solved) onSolved(res.feedback);
    else if (res.failed) onFailed(res.feedback);
  };

  return (
    <div className="rounded-[12px] border border-[#0EA5E9] bg-[#020617] text-[#E2E8F0] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-sm font-extrabold text-[#67E8F9]">
          {TITLE_BY_KIND[puzzle.kind]}
        </span>
        <button
          type="button"
          onClick={onCancel}
          className={`min-h-[44px] min-w-[44px] touch-manipulation inline-flex items-center justify-center rounded-[6px] border border-[#475569] px-2.5 py-1 text-xs font-bold text-[#CBD5E1] cursor-pointer ${BTN_TRANSITION} [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#94A3B8]`}
        >
          Tutup
        </button>
      </div>

      <p role="status" aria-live="polite" className="text-xs font-mono text-[#94A3B8]">{hint}</p>

      {puzzle.kind === 'hex' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
            <span className="text-[#94A3B8]">Target:</span>
            {puzzle.target.map((tok, i) => (
              <span
                key={`${tok}-${i}`}
                className={`px-2 py-0.5 rounded border ${
                  i < puzzle.picked.length
                    ? 'border-[#10B981] bg-[#064E3B] text-[#A7F3D0]'
                    : i === puzzle.picked.length
                      ? 'border-[#FACC15] bg-[#422006] text-[#FEF08A]'
                      : 'border-[#334155] text-[#CBD5E1]'
                }`}
              >
                {tok}
              </span>
            ))}
            <span className="ml-auto text-[#FCA5A5]">Salah: {puzzle.mistakes}/{puzzle.maxMistakes}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {puzzle.grid.map((tok, idx) => {
              const picked = puzzle.picked.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={picked}
                  aria-pressed={picked}
                  onClick={() => applyResult(pickHexCell(puzzle, idx))}
                  className={`min-h-[44px] min-w-[44px] touch-manipulation inline-flex items-center justify-center rounded-[8px] border py-2.5 font-mono text-sm font-extrabold cursor-pointer ${BTN_TRANSITION} ${
                    picked
                      ? 'border-[#10B981] bg-[#064E3B] text-[#6EE7B7] opacity-70'
                      : 'border-[#334155] bg-[#0F172A] text-[#E0F2FE] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#38BDF8]'
                  }`}
                >
                  {tok}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {puzzle.kind === 'signal' && (
        <div className="flex flex-col gap-3">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#67E8F9]">Frekuensi: {freq} MHz</span>
            <span className="text-[#FCA5A5]">Sisa coba: {puzzle.attemptsLeft}</span>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            step={1}
            value={freq}
            onChange={(e) => setFreq(Math.round(clampFinite(Number(e.target.value), 10, 90, freq)))}
            aria-label="Frekuensi sinyal"
            aria-valuetext={`${freq} MHz`}
            className="w-full min-h-[44px] touch-manipulation accent-[#06B6D4]"
          />
          <button
            type="button"
            onClick={() => applyResult(checkSignalLock(puzzle, freq))}
            className={`min-h-[44px] touch-manipulation inline-flex items-center justify-center rounded-[8px] border border-[#38BDF8] bg-[#0284C7] px-4 py-2 text-xs font-extrabold text-white cursor-pointer ${BTN_TRANSITION} [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#0369A1]`}
          >
            Kunci Frekuensi
          </button>
        </div>
      )}

      {puzzle.kind === 'port' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
            <span className="text-[#94A3B8]">Urutan:</span>
            {puzzle.sequence.map((pt, i) => (
              <span
                key={`${pt}-${i}`}
                className={`px-2 py-0.5 rounded border ${
                  i < puzzle.step
                    ? 'border-[#10B981] bg-[#064E3B] text-[#A7F3D0]'
                    : i === puzzle.step
                      ? 'border-[#38BDF8] bg-[#082F49] text-[#BAE6FD]'
                      : 'border-[#334155] text-[#CBD5E1]'
                }`}
              >
                :{pt}
              </span>
            ))}
            <span className="ml-auto text-[#FCA5A5]">Salah: {puzzle.mistakes}/{puzzle.maxMistakes}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {puzzle.ports.map((pt) => (
              <button
                key={pt}
                type="button"
                onClick={() => applyResult(pickPort(puzzle, pt))}
                className={`min-h-[44px] min-w-[44px] touch-manipulation inline-flex items-center justify-center rounded-[8px] border border-[#334155] bg-[#0F172A] py-2.5 font-mono text-sm font-extrabold text-[#A7F3D0] cursor-pointer ${BTN_TRANSITION} [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#10B981]`}
              >
                :{pt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
