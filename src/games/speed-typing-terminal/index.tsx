import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, ClipboardEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { damp } from '../../engine/juice';
import { useGameLoop } from '../../engine/useGameLoop';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { ResultsPanel } from './ResultsPanel';
import {
  DURATIONS,
  LANGS,
  buildStream,
  commitWord,
  computeResult,
  modeKey,
  newTracker,
  recordKey,
} from './logic';
import type { Duration, Lang, Result, Tracker } from './logic';

const SLUG = 'speed-typing-terminal';
type Phase = 'menu' | 'ready' | 'running' | 'done';
const LINE_H = 40;

const chip = (on: boolean): string =>
  `border-2 border-[var(--border)] px-4 py-2 font-mono font-bold tabular-nums shadow-[3px_3px_0px_var(--shadow)] active:translate-x-[1px] active:translate-y-[1px] ${
    on ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface)] text-[var(--ink)]'
  }`;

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

  const inputRef = useRef<HTMLInputElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeElRef = useRef<HTMLSpanElement | null>(null);
  const trackerRef = useRef<Tracker>(newTracker());
  const startRef = useRef<number>(0);
  const posRef = useRef({ x: 0, y: 0, sy: 0, init: false });
  const lastShownRef = useRef<number>(-1);

  const idx = committed.length;

  const finish = useCallback(() => {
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
  }, [duration, lang, sound]);

  const begin = useCallback(() => {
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
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, [lang, duration, sound]);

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
      if (phase === 'running') {
        const elapsed = (performance.now() - startRef.current) / 1000;
        const left = Math.max(0, Math.ceil(duration - elapsed));
        if (left !== lastShownRef.current) {
          lastShownRef.current = left;
          setTimeLeft(left);
        }
        if (elapsed >= duration) finish();
      }
    },
    { paused: phase === 'menu' || phase === 'done' }
  );

  useEffect(() => {
    if (phase === 'ready' || phase === 'running') inputRef.current?.focus();
  }, [phase]);

  const onChange = (e: ChangeEvent<HTMLInputElement>): void => {
    if (phase !== 'ready' && phase !== 'running') return;
    const v = e.target.value;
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
        sound.tone({ frequency: ok ? 900 : 180, durationSec: 0.025, volume: 0.03, type: 'square' });
      }
      trackerRef.current = t;
    }
    setTyped(v);
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>): void => e.preventDefault();

  const visible = useMemo(() => words.slice(0, idx + 90), [words, idx]);

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4">
      {phase === 'menu' && (
        <section className="space-y-5 border-2 border-[var(--border)] bg-[var(--surface)] p-5 shadow-[4px_4px_0px_var(--shadow)]">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Siapkan terminal</h2>
          <div>
            <p className="mb-2 text-sm text-[var(--muted)]">Bahasa</p>
            <div className="flex flex-wrap gap-3">
              {LANGS.map((l) => (
                <button key={l.id} type="button" aria-pressed={lang === l.id} onClick={() => setLang(l.id)} className={chip(lang === l.id)}>
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm text-[var(--muted)]">Durasi</p>
            <div className="flex flex-wrap gap-3">
              {DURATIONS.map((d) => (
                <button key={d} type="button" aria-pressed={duration === d} onClick={() => setDuration(d)} className={chip(duration === d)}>
                  {d}s
                </button>
              ))}
            </div>
          </div>
          <p className="font-mono text-sm tabular-nums text-[var(--ink)]">
            Best WPM: {(readBestScore(`${SLUG}-${modeKey(lang, duration)}`)?.value ?? 0).toFixed(1)}
          </p>
          <button type="button" onClick={begin} className="border-2 border-[var(--border)] bg-[var(--accent)] px-6 py-3 font-bold text-[var(--accent-ink)] shadow-[4px_4px_0px_var(--shadow)] hover:bg-[var(--accent-hover)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_var(--shadow)]">
            Mulai Mengetik
          </button>
        </section>
      )}

      {(phase === 'ready' || phase === 'running') && (
        <section className="space-y-3">
          <div className="flex items-center justify-between font-mono tabular-nums text-[var(--ink)]">
            <span className="text-sm text-[var(--muted)]">{phase === 'ready' ? 'Ketik huruf pertama untuk memulai' : 'Mengetik...'}</span>
            <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xl font-bold">{timeLeft}s</span>
          </div>
          <div
            className="relative cursor-text overflow-hidden border-2 border-[var(--border)] bg-[#0F172A] p-4 shadow-[4px_4px_0px_var(--shadow)]"
            style={{ height: LINE_H * 3 + 32 }}
            onClick={() => inputRef.current?.focus()}
          >
            <div className="relative h-full overflow-hidden">
              <div ref={scrollRef} className="relative font-mono text-xl leading-[40px] text-[#64748B] will-change-transform">
                <div ref={caretRef} aria-hidden className="pointer-events-none absolute left-0 top-0 h-[40px] w-[2px] bg-[#4ADE80]" />
                {visible.map((w, i) => {
                  const done = committed[i];
                  if (i < idx) {
                    return (
                      <span key={i} className={`mr-[1ch] inline-block ${done === w ? 'text-[#4ADE80]' : 'text-[#F87171] underline'}`}>
                        {w}
                      </span>
                    );
                  }
                  if (i === idx) {
                    const chars = Array.from(w);
                    const extra = typed.length > w.length ? typed.slice(w.length) : '';
                    return (
                      <span key={i} className="mr-[1ch] inline-block text-[#E2E8F0]">
                        {chars.map((c, ci) => {
                          const t = typed[ci];
                          const cls = t === undefined ? '' : t === c ? 'text-[#4ADE80]' : 'text-[#F87171]';
                          return (
                            <span key={ci} ref={ci === typed.length ? activeElRef : undefined} className={cls}>
                              {c}
                            </span>
                          );
                        })}
                        {extra.length > 0 && <span className="text-[#F87171]">{extra}</span>}
                        <span ref={typed.length >= w.length ? activeElRef : undefined} />
                      </span>
                    );
                  }
                  return (
                    <span key={i} className="mr-[1ch] inline-block">
                      {w}
                    </span>
                  );
                })}
              </div>
            </div>
            <input
              ref={inputRef}
              value={typed}
              onChange={onChange}
              onPaste={onPaste}
              onDrop={(e) => e.preventDefault()}
              aria-label="Area mengetik"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="absolute -left-[9999px] top-0 h-px w-px opacity-0"
            />
          </div>
          <button type="button" onClick={() => setPhase('menu')} className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-sm font-bold text-[var(--ink)]">
            Batal
          </button>
        </section>
      )}

      {phase === 'done' && result && (
        <ResultsPanel result={result} best={best} isNewBest={isNewBest} onRetry={begin} onMenu={() => setPhase('menu')} />
      )}
    </div>
  );
}
