// Denyut: ketuk empat lajur tepat saat nada mencapai garis. Pengendali alur dan layar ada di sini.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Pause } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useApp } from '../../app/providers/AppProvider';
import { useCanvas } from '../../engine/canvas';
import { useGameLoop } from '../../engine/loop';
import { useKeyboard } from '../../engine/input';
import { formatNumber, formatPercent } from '../../engine/format';
import { useSound } from '../../engine/sound';
import { createTrackState, playCountdownTick, playFinishSound, playHitSound, playUiClick, pumpTrack, seekTrack } from './audio';
import type { TrackState } from './audio';
import {
  accuracyOf,
  advanceMisses,
  betterRecord,
  createRuntime,
  hitLane,
  isFinished,
  isNewBest,
  loadBest,
  pauseRun,
  resolvedCount,
  resumeRun,
  saveBest,
  songTime,
  startRun,
  summarize,
} from './engine';
import { createScene, decayScene, drawScene, HelpModal, HudBar, idlePulse, LaneButtons, laneFromOffset, Overlay, pulse } from './Lanes';
import type { Scene } from './Lanes';
import { getSong, SONGS } from './songs';
import { COUNTDOWN_MS, EMPTY_HUD, KEY_MAP, KEY_TO_LANE } from './types';
import type { BestMap, Hud, Lane, Phase, ResultSummary, Runtime, Song, SongId } from './types';
import './rhythm.css';

type Judge = { text: string; kind: 'perfect' | 'good' | 'miss' };

export default function RhythmPulseTapper() {
  const { reducedMotion } = useApp();
  const sound = useSound();
  const [phase, setPhase] = useState<Phase>('idle');
  const [songId, setSongId] = useState<SongId>('fajar');
  const [hud, setHud] = useState<Hud>(EMPTY_HUD);
  const [countdown, setCountdown] = useState(3);
  const [judge, setJudge] = useState<Judge | null>(null);
  const [result, setResult] = useState<ResultSummary | null>(null);
  const [newBest, setNewBest] = useState(false);
  const [best, setBest] = useState<BestMap>(() => loadBest());
  const [announce, setAnnounce] = useState('Pilih lagu untuk mulai.');
  const [helpOpen, setHelpOpen] = useState(false);
  const phaseRef = useRef<Phase>('idle');
  const songRef = useRef<Song>(getSong('fajar'));
  const runtimeRef = useRef<Runtime>(createRuntime(songRef.current));
  const trackRef = useRef<TrackState>(createTrackState());
  const sceneRef = useRef<Scene>(createScene());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef(3);
  const syncRef = useRef(0);
  const comboRef = useRef(0);
  const flashTimer = useRef(0);
  const reducedRef = useRef(reducedMotion);
  const bestRef = useRef<BestMap>(best);
  reducedRef.current = reducedMotion;
  bestRef.current = best;

  const goPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  useCanvas(canvasRef, ({ width, height, dpr }) => {
    const scene = sceneRef.current;
    scene.width = width;
    scene.height = height;
    scene.dpr = dpr;
  });

  const flash = useCallback((text: string, kind: Judge['kind']) => {
    setJudge({ text, kind });
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setJudge(null), 520);
  }, []);

  // Selesai: simpan rekor per lagu, tampilkan ringkasan, bunyikan penutup.
  const finish = useCallback(() => {
    const summary = summarize(runtimeRef.current, songRef.current.id);
    const previous = bestRef.current[songRef.current.id];
    const nextBest: BestMap = { ...bestRef.current, [songRef.current.id]: betterRecord(previous, summary) };
    bestRef.current = nextBest;
    setBest(nextBest);
    saveBest(nextBest);
    setResult(summary);
    setNewBest(isNewBest(previous, summary));
    setHud({ score: summary.score, combo: 0, acc: summary.accuracy, progress: 1 });
    setAnnounce(`Selesai. Skor ${formatNumber(summary.score)}, akurasi ${formatPercent(summary.accuracy)}.`);
    playFinishSound(summary.accuracy >= 0.8);
    goPhase('done');
  }, [goPhase]);
  const finishRef = useRef(finish);
  finishRef.current = finish;

  const start = useCallback((id: SongId) => {
    sound.unlock();
    const nextSong = getSong(id);
    songRef.current = nextSong;
    runtimeRef.current = createRuntime(nextSong);
    trackRef.current = createTrackState();
    sceneRef.current.bursts = [];
    sceneRef.current.pulses.fill(0);
    setSongId(id);
    setHud(EMPTY_HUD);
    setResult(null);
    setNewBest(false);
    comboRef.current = 0;
    countRef.current = 3;
    setCountdown(3);
    startRun(runtimeRef.current, performance.now(), COUNTDOWN_MS);
    setAnnounce(`Hitung mundur. ${nextSong.title}, ${formatNumber(nextSong.bpm)} ketukan per menit.`);
    playCountdownTick(false);
    goPhase('countdown');
  }, [goPhase, sound]);

  // Satu tombol untuk jeda dan lanjut; lanjut selalu diawali hitung mundur tiga detik.
  const togglePause = useCallback((on: boolean) => {
    const current = phaseRef.current;
    if (on) {
      if (current !== 'playing' && current !== 'countdown') return;
      if (current === 'playing') pauseRun(runtimeRef.current, performance.now());
      setAnnounce('Jeda. Tekan Esc atau tombol lanjut untuk meneruskan.');
      goPhase('paused');
      playUiClick();
      return;
    }
    if (current !== 'paused') return;
    sound.unlock();
    resumeRun(runtimeRef.current, performance.now());
    seekTrack(trackRef.current, songRef.current, runtimeRef.current.fromMs);
    countRef.current = 3;
    setCountdown(3);
    setAnnounce('Hitung mundur tiga detik, lalu lagu menerus.');
    playCountdownTick(false);
    goPhase('countdown');
  }, [goPhase, sound]);

  const tap = useCallback((lane: Lane) => {
    const current = phaseRef.current;
    if (current !== 'playing' && current !== 'countdown') return;
    sound.unlock();
    const now = performance.now();
    if (current === 'countdown') {
      pulse(sceneRef.current, lane, 0.5, false, now);
      return;
    }
    const hit = hitLane(runtimeRef.current, lane, now);
    if (!hit) {
      pulse(sceneRef.current, lane, 0.18, false, now);
      return;
    }
    const perfect = hit.judgement === 'perfect';
    pulse(sceneRef.current, lane, perfect ? 1 : 0.72, perfect, now);
    playHitSound(hit.judgement);
    setHud((prev) => ({ ...prev, score: hit.score, combo: hit.combo }));
    flash(perfect ? 'Sempurna' : 'Bagus', hit.judgement);
    const before = comboRef.current;
    comboRef.current = hit.combo;
    if (hit.combo > before && hit.combo % 10 === 0) {
      setAnnounce(`Combo ${formatNumber(hit.combo)}, skor ${formatNumber(hit.score)}.`);
    }
  }, [flash, sound]);

  useKeyboard(KEY_MAP, (action, pressed) => {
    if (!pressed) return;
    const lane = KEY_TO_LANE[action];
    if (lane !== undefined) {
      tap(lane);
      return;
    }
    const current = phaseRef.current;
    if (action === 'pause') togglePause(current !== 'paused');
    else if (action === 'restart') start(songRef.current.id);
    else if (action === 'start' && (current === 'idle' || current === 'done')) start(songRef.current.id);
    else if (action === 'start' && current === 'paused') togglePause(false);
  }, { preventDefault: true, enabled: !helpOpen });

  // Tab pindah: jeda otomatis, tidak ada waktu yang bocor.
  useEffect(() => {
    const onHidden = () => {
      if (document.hidden) togglePause(true);
    };
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.clearTimeout(flashTimer.current);
    };
  }, [togglePause]);

  useGameLoop((dt, elapsed) => {
    const scene = sceneRef.current;
    const runtime = runtimeRef.current;
    const ctx = canvasRef.current?.getContext('2d') ?? null;
    const now = performance.now();
    const reduced = reducedRef.current;
    const current = phaseRef.current;
    decayScene(scene, dt);
    if (current === 'idle' || current === 'done') {
      idlePulse(scene, elapsed, reduced);
      drawScene(ctx, scene, null, 0, -1, reduced, 0);
      return;
    }
    if (current === 'paused') {
      drawScene(ctx, scene, runtime, runtime.pausedAtMs, -1, reduced, now);
      return;
    }
    if (current === 'countdown') {
      const left = runtime.startAt - now;
      const number = Math.max(1, Math.ceil(left / 1000));
      if (number !== countRef.current) {
        countRef.current = number;
        setCountdown(number);
        playCountdownTick(number === 1);
      }
      drawScene(ctx, scene, runtime, runtime.fromMs - left, Math.max(0, left), reduced, now);
      if (left <= 0) {
        setAnnounce('Mulai.');
        goPhase('playing');
      }
      return;
    }
    const songNow = songTime(runtime, now);
    pumpTrack(songRef.current, trackRef.current, songNow);
    const misses = advanceMisses(runtime, now);
    if (misses.length > 0) {
      misses.forEach((miss) => pulse(scene, miss.lane, 0.32, false, now));
      flash('Meleset', 'miss');
      playHitSound('miss');
      comboRef.current = 0;
      setHud((prev) => ({ ...prev, combo: 0 }));
    }
    drawScene(ctx, scene, runtime, songNow, -1, reduced, now);
    // React hanya disinkronkan tiap ~90 ms; gambar per frame tetap di kanvas.
    if (now - syncRef.current > 90) {
      syncRef.current = now;
      setHud({
        score: runtime.score,
        combo: runtime.combo,
        acc: accuracyOf(runtime.counts, Math.max(1, resolvedCount(runtime))),
        progress: Math.min(1, Math.max(0, songNow / runtime.durationMs)),
      });
    }
    if (isFinished(runtime) || songNow > runtime.durationMs) finishRef.current();
  }, { paused: phase === 'paused' });

  const onStageDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    const current = phaseRef.current;
    if (!stage || (current !== 'playing' && current !== 'countdown')) return;
    tap(laneFromOffset(sceneRef.current, event.clientX - stage.getBoundingClientRect().left));
  }, [tap]);

  const activeSong = getSong(songId);

  return (
    <div className="dy-root" data-cat="refleks" data-phase={phase} role="application" aria-label="Denyut, permainan irama empat lajur">
      <HudBar hud={hud} muted={sound.muted} onMute={sound.toggleMute} onHelp={() => setHelpOpen(true)} />
      <div ref={stageRef} className="dy-stage" onPointerDown={onStageDown}>
        <canvas ref={canvasRef} className="dy-canvas" aria-hidden="true" />
        <div className="dy-progress" aria-hidden="true"><span style={{ width: `${Math.round(hud.progress * 100)}%` }} /></div>
        {judge ? <p className={`dy-judge is-${judge.kind}`} aria-hidden="true">{judge.text}</p> : null}
        <p className="dy-song-tag" aria-hidden="true">{activeSong.title} / {activeSong.rank}</p>
        {phase !== 'playing' ? (
          <Overlay
            phase={phase}
            songs={SONGS}
            songId={songId}
            songTitle={activeSong.title}
            best={best}
            countdown={countdown}
            result={result}
            newBest={newBest}
            onStart={start}
            onResume={() => togglePause(false)}
            onIdle={() => goPhase('idle')}
          />
        ) : null}
        {phase === 'playing' || phase === 'countdown' ? (
          <Button variant="ghost" className="dy-pause" onClick={() => togglePause(true)} aria-label="Jeda permainan" aria-keyshortcuts="Escape" onPointerDown={(event) => event.stopPropagation()}>
            <Pause size={18} aria-hidden="true" />
          </Button>
        ) : null}
      </div>
      <LaneButtons onTap={tap} />
      <p className="sr-only" aria-live="polite" aria-atomic="true">{announce}</p>
      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
