import { STATE_LABEL, TILE_COLOR } from './WordGrid';
import type { LetterState } from './logic';

const KB_ROWS: readonly (readonly string[])[] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

function keyLabel(key: string, st: LetterState | undefined): string {
  if (key === 'BACK') return 'Hapus huruf';
  if (key === 'ENTER') return 'Kirim tebakan';
  return st ? `${key}, ${STATE_LABEL[st]}` : key;
}

interface KeyboardProps {
  readonly keyStates: Record<string, LetterState>;
  readonly onPress: (key: string) => void;
  readonly disabled: boolean;
}

export default function Keyboard({ keyStates, onPress, disabled }: KeyboardProps) {
  return (
    <div className="space-y-1.5 pt-1">
      {KB_ROWS.map((row, ri) => (
        <div key={ri} className="flex justify-center gap-1" role="group" aria-label={`Baris huruf ${ri + 1}`}>
          {row.map((key) => {
            const st = keyStates[key];
            const wide = key === 'ENTER' || key === 'BACK';
            const statusStyle = st === 'correct'
              ? 'underline decoration-2 underline-offset-2'
              : st === 'present'
                ? 'border-dashed'
                : '';
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => onPress(key)}
                aria-label={keyLabel(key, st)}
                className={`h-12 touch-manipulation rounded-lg border font-mono text-xs font-bold shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-100 ease-[var(--ease-out-expo)] active:scale-[0.95] disabled:opacity-60 ${
                  wide ? 'px-2.5 sm:px-3.5' : 'flex-1 max-w-[38px]'
                } ${st ? `${TILE_COLOR[st]} ${statusStyle}` : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'}`}
              >
                {key === 'BACK' ? (
                  <span aria-hidden="true">&#9003;</span>
                ) : (
                  key
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
