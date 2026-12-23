import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, ClipboardEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { damp } from '../../engine/physics';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { MenuPanel } from './MenuPanel';
import { ResultsPanel } from './ResultsPanel';
import { WordStream } from './WordStream';
import {
  buildStream,
  commitWord,
  computeResult,
  modeKey,
  newTracker,
  recordKey,
  sanitizeTyped,
} from './logic';
import type { Duration, Lang, Result, Tracker } from './logic';

const SLUG = 'speed-typing-terminal';
type Phase = 'menu' | 'ready' | 'running' | 'done';
const LINE_H = 40;
const LEFT_ANNOUNCE = new Set<number>([10, 5, 3, 2, 1]);

export default function SpeedTypingTerminal() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();

  const [lang, setLang] = useState<Lang>('en');
  const [duration, setDuration] = useState<Duration>(30);
  const [phase, setPhase] = useState<Phase>('menu');
  const [words, setWords] = useState<string[]>([]);
  const [committed, setCommitted] = useState<string[]>([]);
  const [typed, setTyped] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [result, setResult] = useState<Result | null>(null);
  const [best, setBest] = useState<number>(0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const [announce, setAnnounce] = useState<string>('');

  const inputRef = useRef<HTMLInputElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeElRef = useRef<HTMLSpanElement | null>(null);
  const trackerRef = useRef<Tracker>(newTracker());
  const startRef = useRef<number>(0);
  const posRef = useRef({ x: 0, y: 0, sy: 0, init: false });
  const lastShownRef = useRef<number>(-1);
  const finishedRef = useRef<boolean>(false);
  const focusTimerRef = useRef<number | null>(null);

  const idx = committed.length;

  const clearFocusTimer = useCallback(() => {
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearFocusTimer();
    const res = computeResult(trackerRef.current, duration);
    const slug = `${SLUG}-${modeKey(lang, duration)}`;
    const isNew = updateBestScore(slug, res.wpm);
    updateBestScore(SLUG, res.wpm);
    setBest(readBestScore(slug)?.value ?? res.wpm);
    setIsNewBest(isNew);
    setResult(res);
    setPhase('done');
    if (isNew) sound.milestone();
    else sound.success();
  }, [duration, lang, sound, clearFocusTimer]);

  const begin = useCallback(() => {
    clearFocusTimer();
    finishedRef.current = false;
    trackerRef.current = newTracker();
    posRef.current.init = false;
    lastShownRef.current = -1;
    setWords(buildStream(lang));
    setCommitted([]);
    setTyped('');
    setResult(null);
    setTimeLeft(duration);
    setPhase('ready');
    sound.click();
    focusTimerRef.current = window.setTimeout(() => {
      focusTimerRef.current = null;
      inputRef.current?.focus();
    }, 0);
  }, [lang, duration, sound, clearFocusTimer]);

  const backToMenu = useCallback(() => {
    clearFocusTimer();
    finishedRef.current = true;
    setPhase('menu');
  }, [clearFocusTimer]);

  useGameLoop(
    (dt) => {
      const caret = caretRef.current;
      const scroller = scrollRef.current;
      const el = activeElRef.current;
      if (caret && scroller && el) {
        const p = posRef.current;
        const tx = el.offsetLeft;
        const ty = el.offsetTop;
        const tsy = Math.max(0, ty - LINE_H);
        if (!p.init || reducedMotion) {
          p.x = tx;
          p.y = ty;
          p.sy = tsy;
          p.init = true;
        } else {
          p.x = damp(p.x, tx, 24, dt);
          p.y = damp(p.y, ty, 24, dt);
          p.sy = damp(p.sy, tsy, 14, dt);
        }
        caret.style.transform = `translate(${p.x}px, ${p.y}px)`;
        scroller.style.transform = `translateY(${-p.sy}px)`;
      }
      if (phase === 'running' && !finishedRef.current) {
        const elapsed = (performance.now() - startRef.current) / 1000;
        const left = Math.max(0, Math.ceil(duration - elapsed));
        if (left !== lastShownRef.current) {
          lastShownRef.current = left;
          setTimeLeft(left);
          if (LEFT_ANNOUNCE.has(left)) setAnnounce(`Waktu tersisa ${left} detik.`);
        }
        if (elapsed >= duration) finish();
      }
    },
    { paused: phase === 'menu' || phase === 'done' }
  );

  useEffect(() => {
    if (phase === 'ready' || phase === 'running') inputRef.current?.focus();
  }, [phase]);

  useEffect(() => {
    if (phase === 'menu') setAnnounce(`Mode menu. Bahasa ${lang}, durasi ${duration} detik.`);
    else if (phase === 'ready') setAnnounce('Siap. Ketik huruf pertama untuk memulai.');
    else if (phase === 'done' && result) {
      setAnnounce(`Selesai. ${result.wpm} WPM, akurasi ${Math.round(result.accuracy)} persen.`);
    }
  }, [phase, lang, duration, result]);

  useEffect(() => clearFocusTimer, [clearFocusTimer]);

  const onChange = (e: ChangeEvent<HTMLInputElement>): void => {
    if (phase !== 'ready' && phase !== 'running') return;
    const v = sanitizeTyped(e.target.value);
    const target = words[idx] ?? '';
    const elapsed = phase === 'running' ? (performance.now() - startRef.current) / 1000 : 0;
    if (v.endsWith(' ')) {
      const w = v.trim();
      if (w.length === 0) return;
      if (phase === 'ready') {
        startRef.current = performance.now();
        setPhase('running');
      }
      trackerRef.current = commitWord(trackerRef.current, w, target);
      if (w === target) sound.tone({ frequency: 1100, durationSec: 0.03, volume: 0.03, type: 'square' });
      setCommitted((c) => [...c, w]);
      setTyped('');
      return;
    }
    if (v.length > 40) return;
    if (v.length > typed.length) {
      let t = trackerRef.current;
      let started = phase === 'running';
      for (let i = typed.length; i < v.length; i++) {
        if (!started) {
          startRef.current = performance.now();
          started = true;
          setPhase('running');
        }
        const ch = v.charAt(i);
        t = recordKey(t, ch, target[i], elapsed);
        const ok = ch === target[i];
        const jitter = 0.97 + Math.random() * 0.06;
        sound.tone({ frequency: (ok ? 900 : 180) * jitter, durationSec: 0.025, volume: 0.03, type: 'triangle' });
      }
      trackerRef.current = t;
    }
    setTyped(v);
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>): void => e.preventDefault();

  const visible = useMemo(() => words.slice(0, idx + 90), [words, idx]);
  const modeBest = readBestScore(`${SLUG}-${modeKey(lang, duration)}`)?.value ?? 0;

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4">
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announce}
      </p>

      {phase === 'menu' && (
        <MenuPanel
          lang={lang}
          duration={duration}
          best={modeBest}
          onLang={setLang}
          onDuration={setDuration}
          onBegin={begin}
        />
      )}

      {(phase === 'ready' || phase === 'running') && (
        <section className="space-y-3">
          <div className="flex items-center justify-between font-mono tabular-nums text-[var(--text-primary)]">
            <span className="text-sm text-[var(--text-secondary)]">{phase === 'ready' ? 'Ketik huruf pertama untuk memulai' : 'Mengetik...'}</span>
            <span className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1 text-xl font-bold shadow-[var(--shadow-sm)]">{timeLeft}s</span>
          </div>
          <div
            className="relative cursor-text overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#0F172A] p-5 shadow-[var(--shadow-md)]"
            style={{ height: LINE_H * 3 + 32 }}
            onClick={() => inputRef.current?.focus()}
          >
            <WordStream
              visible={visible}
              committed={committed}
              typed={typed}
              idx={idx}
              scrollRef={scrollRef}
              caretRef={caretRef}
              activeElRef={activeElRef}
            />
            <p id="typing-instructions" className="sr-only">
              Ketik kata yang disorot. Tekan spasi untuk pindah kata, Backspace untuk menghapus. Tekan tombol Batal untuk kembali ke menu.
            </p>
            <input
              ref={inputRef}
              value={typed}
              onChange={onChange}
              onPaste={onPaste}
              onDrop={(e) => e.preventDefault()}
              maxLength={40}
              aria-label="Area mengetik"
              aria-describedby="typing-instructions"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="absolute -left-[9999px] top-0 h-px w-px opacity-0"
            />
          </div>
          <button
            type="button"
            onClick={backToMenu}
            className="min-h-[44px] min-w-[44px] touch-manipulation rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
          >
            Batal
          </button>
        </section>
      )}

      {phase === 'done' && result && (
        <ResultsPanel result={result} best={best} isNewBest={isNewBest} onRetry={begin} onMenu={backToMenu} />
      )}
    </div>
  );
}
