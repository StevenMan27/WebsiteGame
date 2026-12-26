import { Delete, CornerDownLeft } from 'lucide-react';
import type { LetterState } from './types';

type KeyState = LetterState | undefined;

const KEY_ROWS: readonly (readonly string[])[] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

const STATE_WORD: Record<LetterState, string> = {
  correct: 'posisi benar',
  present: 'salah posisi',
  absent: 'tidak ada di kata',
};

function keyLabel(key: string, state: KeyState): string {
  if (key === 'ENTER') return 'Kirim tebakan';
  if (key === 'BACK') return 'Hapus huruf terakhir';
  return state ? `Huruf ${key}, ${STATE_WORD[state]}` : `Huruf ${key}`;
}

interface KeyboardProps {
  keyStates: Readonly<Record<string, LetterState>>;
  onLetter: (letter: string) => void;
  onEnter: () => void;
  onBackspace: () => void;
  disabled: boolean;
}

export function Keyboard({ keyStates, onLetter, onEnter, onBackspace, disabled }: KeyboardProps) {
  return (
    <div className="kata-keys" role="group" aria-label="Keyboard virtual" aria-disabled={disabled}>
      {KEY_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="kata-keys-row" role="group" aria-label={`Baris tombol ${rowIndex + 1}`}>
          {row.map((key) => {
            const isEnter = key === 'ENTER';
            const isBack = key === 'BACK';
            if (isEnter || isBack) {
              return (
                <button
                  key={key}
                  type="button"
                  className={`kata-key kata-key-wide${isEnter ? ' is-enter' : ''}`}
                  aria-label={keyLabel(key, undefined)}
                  disabled={disabled}
                  onClick={isEnter ? onEnter : onBackspace}
                >
                  {isEnter ? <CornerDownLeft size={16} aria-hidden="true" /> : <Delete size={16} aria-hidden="true" />}
                  <span className="kata-key-word" aria-hidden="true">{isEnter ? 'Kirim' : 'Hapus'}</span>
                </button>
              );
            }
            const state = keyStates[key];
            return (
              <button
                key={key}
                type="button"
                className={state ? `kata-key is-${state}` : 'kata-key'}
                aria-label={keyLabel(key, state)}
                disabled={disabled}
                onClick={() => onLetter(key)}
              >
                {key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
