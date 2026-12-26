import { Check, MoveHorizontal, X } from 'lucide-react';
import { MAX_GUESSES, WORD_LENGTH } from './types';
import type { GameStatus, LetterState, Row } from './types';

const STATE_LABEL: Record<LetterState, string> = {
  correct: 'posisi benar',
  present: 'salah posisi',
  absent: 'tidak ada',
};

const ICON_SIZE = 13;

function StateMark({ state }: { state: LetterState }) {
  if (state === 'correct') return <Check size={ICON_SIZE} strokeWidth={3} aria-hidden="true" />;
  if (state === 'present') return <MoveHorizontal size={ICON_SIZE} strokeWidth={3} aria-hidden="true" />;
  return <X size={ICON_SIZE} strokeWidth={3} aria-hidden="true" />;
}

interface TileProps {
  letter: string;
  state: LetterState;
  index: number;
  typed: boolean;
  flipping: boolean;
}

function Tile({ letter, state, index, typed, flipping }: TileProps) {
  const classes = ['kata-tile'];
  if (letter) classes.push('is-filled');
  if (typed) classes.push('is-typed');
  if (flipping) classes.push('is-flip', `is-flip-${state}`);
  else if (letter && !typed) classes.push(`is-${state}`);
  const label = letter
    ? `Huruf ${letter}, posisi ${index + 1}, ${typed ? 'belum dinilai' : STATE_LABEL[state]}`
    : `Kotak kosong, posisi ${index + 1}`;
  return (
    <span className={classes.join(' ')} role="img" aria-label={label}>
      <span className="kata-tile-letter" aria-hidden="true">{letter}</span>
      {letter && !typed ? (
        <span className="kata-tile-mark" aria-hidden="true"><StateMark state={state} /></span>
      ) : null}
    </span>
  );
}

// Kalimat jujur untuk pembaca layar: setiap huruf menyebut posisi dan statusnya.
export function describeGuess(guess: string, states: readonly LetterState[]): string {
  return guess
    .split('')
    .map((letter, index) => `${letter} ${STATE_LABEL[states[index] ?? 'absent']}`)
    .join(', ');
}

interface BoardProps {
  guesses: readonly string[];
  rows: readonly Row[];
  current: string;
  status: GameStatus;
  answer: string;
  shake: boolean;
  revealRow: number;
}

export function Board({ guesses, rows, current, status, answer, shake, revealRow }: BoardProps) {
  const last = guesses.length - 1;
  const lastGuess = guesses[last];
  const lastStates = last >= 0 ? rows[last] : undefined;
  const announcement =
    lastGuess && lastStates
      ? `Tebakan ${last + 1}: ${lastGuess}. ${describeGuess(lastGuess, lastStates.map((cell) => cell.state))}.`
      : `Belum ada tebakan. Kamu punya ${MAX_GUESSES} percobaan.`;

  return (
    <div className="kata-board-wrap">
      <div className={shake ? 'kata-board is-shaking' : 'kata-board'} role="group" aria-label="Papan tebakan, enam baris lima huruf">
        {Array.from({ length: MAX_GUESSES }, (_, rowIndex) => {
          const guess = guesses[rowIndex];
          const scored = rows[rowIndex];
          const typing = rowIndex === guesses.length && status === 'playing';
          const letters = guess ?? (typing ? current : '');
          const rowClasses = ['kata-row'];
          if (typing) rowClasses.push('is-active');
          if (guess === answer) rowClasses.push('is-solved');
          return (
            <div key={rowIndex} className={rowClasses.join(' ')} role="group" aria-label={`Baris ${rowIndex + 1}`}>
              {Array.from({ length: WORD_LENGTH }, (_, columnIndex) => {
                const letter = letters[columnIndex] ?? '';
                const state = scored?.[columnIndex]?.state ?? 'absent';
                return (
                  <Tile
                    key={columnIndex}
                    letter={letter}
                    state={state}
                    index={columnIndex}
                    typed={typing}
                    flipping={rowIndex === revealRow}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</p>
    </div>
  );
}
