import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { CircleQuestionMark } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { formatNumber, formatPercent } from '../../engine/format';
import { useSound } from '../../engine/sound';
import { Board } from './Board';
import { Keyboard } from './Keyboard';
import {
  buildRows,
  keyStatesUpTo,
  loadGame,
  nextStats,
  randomAnswer,
  saveGame,
  scoreGuess,
} from './scoring';
import { MAX_GUESSES, WORD_LENGTH } from './types';
import type { GameStatus, KataSave, LetterState } from './types';
import { isValidWord } from './words';
import './kata.css';

type Action =
  | { type: 'letter'; letter: string }
  | { type: 'back' }
  | { type: 'submit' }
  | { type: 'newGame'; answer: string };

function reducer(state: KataSave, action: Action): KataSave {
  if (action.type === 'letter') {
    if (state.status !== 'playing' || state.current.length >= WORD_LENGTH) return state;
    return { ...state, current: state.current + action.letter };
  }
  if (action.type === 'back') {
    if (state.status !== 'playing' || state.current.length === 0) return state;
    return { ...state, current: state.current.slice(0, -1) };
  }
  if (action.type === 'submit') {
    const guess = state.current;
    if (state.status !== 'playing' || guess.length !== WORD_LENGTH || !isValidWord(guess)) return state;
    const guesses = [...state.guesses, guess];
    const status: GameStatus = guess === state.answer ? 'won' : guesses.length >= MAX_GUESSES ? 'lost' : 'playing';
    return { ...state, guesses, current: '', status, stats: nextStats(state.stats, status) };
  }
  return { answer: action.answer, guesses: [], current: '', status: 'playing', stats: state.stats };
}

const HELP_KEY = '?';
const REVEAL_MS = 800;

export default function KataLimaHuruf() {
  const [state, dispatch] = useReducer(reducer, null, loadGame);
  const [shake, setShake] = useState(false);
  const [toast, setToast] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);
  const [revealRow, setRevealRow] = useState(-1);
  const sound = useSound();
  const toneRef = useRef(sound.tone);
  const sequenceRef = useRef(sound.sequence);
  const roundRef = useRef(0);
  const revealTimer = useRef(0);
  const busyRef = useRef(-1);
  const finishedRef = useRef(false);
  busyRef.current = revealRow;
  finishedRef.current = state.status !== 'playing';

  useEffect(() => {
    toneRef.current = sound.tone;
    sequenceRef.current = sound.sequence;
  }, [sound.tone, sound.sequence]);

  useEffect(() => {
    saveGame(state);
  }, [state]);

  useEffect(() => () => window.clearTimeout(revealTimer.current), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const shakeRow = useCallback(() => {
    setShake(false);
    window.requestAnimationFrame(() => setShake(true));
    window.setTimeout(() => setShake(false), 320);
  }, []);

  const submit = useCallback(() => {
    if (state.status !== 'playing' || busyRef.current >= 0) return;
    if (state.current.length < WORD_LENGTH) {
      setToast(`Butuh ${WORD_LENGTH} huruf.`);
      shakeRow();
      toneRef.current({ freq: 160, duration: 0.14, type: 'square', gain: 0.08 });
      return;
    }
    if (!isValidWord(state.current)) {
      setToast('Kata itu belum ada di kamus.');
      shakeRow();
      toneRef.current({ freq: 160, duration: 0.14, type: 'square', gain: 0.08 });
      return;
    }
    const guess = state.current;
    const rowIndex = state.guesses.length;
    const states = scoreGuess(guess, state.answer);
    const solved = guess === state.answer;
    const last = rowIndex + 1 >= MAX_GUESSES;
    toneRef.current({ freq: 200, duration: 0.16, type: 'sine', gain: 0.2, slideTo: 140 });
    states.forEach((value: LetterState, index) => {
      toneRef.current({ freq: value === 'correct' ? 880 : value === 'present' ? 660 : 330, duration: 0.12, gain: 0.1, delay: 0.2 + index * 0.06 });
    });
    dispatch({ type: 'submit' });
    setRevealRow(rowIndex);
    revealTimer.current = window.setTimeout(() => {
      setRevealRow(-1);
      if (solved) sequenceRef.current([523, 659, 784, 1047], { duration: 0.2, type: 'triangle', gain: 0.16, gap: 0.11 });
      else if (last) sequenceRef.current([392, 311, 233], { duration: 0.24, type: 'sine', gain: 0.16, gap: 0.16 });
    }, REVEAL_MS);
  }, [shakeRow, state.answer, state.current, state.guesses.length, state.status]);

  const addLetter = useCallback((letter: string) => {
    if (finishedRef.current || busyRef.current >= 0) return;
    toneRef.current({ freq: 800, duration: 0.03, type: 'square', gain: 0.05 });
    dispatch({ type: 'letter', letter });
  }, []);

  const removeLetter = useCallback(() => {
    if (finishedRef.current || busyRef.current >= 0) return;
    toneRef.current({ freq: 480, duration: 0.03, type: 'square', gain: 0.05 });
    dispatch({ type: 'back' });
  }, []);

  const newGame = useCallback(() => {
    window.clearTimeout(revealTimer.current);
    setRevealRow(-1);
    roundRef.current += 1;
    dispatch({ type: 'newGame', answer: randomAnswer(roundRef.current, state.answer) });
    toneRef.current({ freq: 660, duration: 0.12, type: 'sine', gain: 0.12 });
  }, [state.answer]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target.closest('dialog')) return;
      const key = event.key;
      if (/^[a-zA-Z]$/.test(key)) {
        event.preventDefault();
        addLetter(key.toUpperCase());
      } else if (key === 'Backspace') {
        event.preventDefault();
        removeLetter();
      } else if (key === 'Enter') {
        event.preventDefault();
        submit();
      } else if (key === HELP_KEY) {
        event.preventDefault();
        setHelpOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [addLetter, removeLetter, submit]);

  const rows = useMemo(() => buildRows(state.guesses, state.answer), [state.guesses, state.answer]);
  const keyStates = useMemo(() => keyStatesUpTo(rows, rows.length), [rows]);
  const finished = state.status !== 'playing';
  const showResult = finished && revealRow < 0;
  const triesLeft = MAX_GUESSES - state.guesses.length;
  const winRate = state.stats.played > 0 ? formatPercent(state.stats.won / state.stats.played) : '0%';

  const statusLine = finished
    ? state.status === 'won'
      ? 'Kata tepat!'
      : 'Nyawa habis.'
    : triesLeft === 1
      ? 'Percobaan terakhir. Pilih kata dengan cermat.'
      : `${formatNumber(triesLeft)} nyawa tersisa.`;

  return (
    <div className="kata-root" data-cat="kata" role="application" aria-label="Kata, tebak kata lima huruf">
      <div className="kata-head">
        <p className="kata-kicker">Tantangan harian</p>
        <p className="kata-sub">Satu kata, lima huruf, enam nyawa.</p>
        <p className="kata-msg">{statusLine}</p>
      </div>

      <div className="kata-board-wrap">
        <Board guesses={state.guesses} rows={rows} current={state.current} status={state.status} answer={state.answer} shake={shake} revealRow={revealRow} />
        <ul className="kata-legend" aria-label="Arti tanda">
          <li className="kata-legend-item"><span className="kata-legend-swatch is-correct" aria-hidden="true">V</span>posisi benar</li>
          <li className="kata-legend-item"><span className="kata-legend-swatch is-present" aria-hidden="true">~</span>salah posisi</li>
          <li className="kata-legend-item"><span className="kata-legend-swatch is-absent" aria-hidden="true">x</span>tidak ada</li>
        </ul>
        {showResult ? (
          <div className="kata-overlay" role="status">
            <div className="kata-result">
              <p className="kata-result-title">{state.status === 'won' ? 'Kata tepat!' : 'Nyawa habis.'}</p>
              <p className="kata-result-sub">
                {state.status === 'won' ? `Ditemukan dalam ${formatNumber(state.guesses.length)} tebakan.` : 'Jawabannya adalah:'}
              </p>
              <p className="kata-answer">{state.answer}</p>
              <div className="kata-result-actions">
                <Button variant="primary" onClick={newGame}>Main lagi</Button>
                <Button variant="secondary" onClick={() => setHelpOpen(true)}>Cara bermain</Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <Keyboard keyStates={keyStates} onLetter={addLetter} onEnter={submit} onBackspace={removeLetter} disabled={finished || revealRow >= 0} />

      <dl className="kata-stats" aria-label="Statistik">
        <div className="kata-stat"><dt className="kata-stat-label">Dimainkan</dt><dd className="kata-stat-value">{formatNumber(state.stats.played)}</dd></div>
        <div className="kata-stat"><dt className="kata-stat-label">Menang</dt><dd className="kata-stat-value">{winRate}</dd></div>
        <div className="kata-stat"><dt className="kata-stat-label">Rentetan</dt><dd className="kata-stat-value">{formatNumber(state.stats.streak)}</dd></div>
        <div className="kata-stat"><dt className="kata-stat-label">Terbaik</dt><dd className="kata-stat-value">{formatNumber(state.stats.best)}</dd></div>
      </dl>

      {!finished && (
        <div className="kata-foot">
          <Button variant="ghost" onClick={() => setHelpOpen(true)} aria-label="Buka cara bermain">
            <CircleQuestionMark size={18} aria-hidden="true" />
            Bantuan
          </Button>
          <Button variant="secondary" onClick={newGame}>Main lagi</Button>
        </div>
      )}

      <Modal open={helpOpen} title="Cara bermain" onClose={() => setHelpOpen(false)}>
        <div className="kata-help">
          <p>Tebak satu kata Indonesia {WORD_LENGTH} huruf dalam {MAX_GUESSES} percobaan. Setiap huruf diwarnai dan diberi tanda kecil.</p>
          <ul className="kata-help-list">
            <li><span className="kata-legend-swatch is-correct" aria-hidden="true">V</span><span><strong>Hijau, centang:</strong> huruf ada dan posisinya benar.</span></li>
            <li><span className="kata-legend-swatch is-present" aria-hidden="true">~</span><span><strong>Kuning, panah:</strong> huruf ada di kata, tapi di posisi lain.</span></li>
            <li><span className="kata-legend-swatch is-absent" aria-hidden="true">x</span><span><strong>Abu, silang:</strong> huruf tidak ada, atau jumlahnya sudah habis.</span></li>
          </ul>
          <p>Enter mengirim, Backspace menghapus, ? membuka bantuan. Kata harus ada di kamus; kata asing akan bergetar dan tidak dihitung.</p>
        </div>
      </Modal>

      {toast ? <div className="kata-toast" role="alert">{toast}</div> : null}
    </div>
  );
}
