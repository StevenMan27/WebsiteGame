import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSound } from '../../engine/sound';
import { BASE_IDS, CATALOG, FAILS_BEFORE_HINT, MAX_BOARD_ITEMS, combine, freshSave, hintFor, itemName, loadProgress, saveProgress } from './catalog';
import type { CampurSave } from './catalog';

export interface Banner {
  kind: 'new' | 'known' | 'none' | 'same' | 'full' | 'info';
  text: string;
  nonce: number;
}
export interface LastResult {
  id: string;
  isNew: boolean;
  nonce: number;
}
export interface CampurGame {
  discovered: ReadonlySet<string>;
  board: string[];
  slots: [string | null, string | null];
  attempts: number;
  fails: number;
  hint: string | null;
  banner: Banner | null;
  lastResult: LastResult | null;
  inSlot: (id: string) => 0 | 1 | -1;
  toggleItem: (id: string) => void;
  setSlot: (index: 0 | 1, id: string) => void;
  clearSlot: (index: 0 | 1) => void;
  combineSlots: () => void;
  // Combines two explicit items and reports whether it cooked a real result.
  mixItems: (a: string, b: string) => boolean;
  addBoard: (id: string) => void;
  removeBoard: (index: number) => void;
  reset: () => void;
  shuffleBoard: () => void;
}

function startBoard(): string[] {
  return [...BASE_IDS];
}

function initState(save: CampurSave): { board: string[]; discovered: Set<string>; attempts: number } {
  const discovered = new Set(save.discovered);
  const extras = Array.from(discovered).filter((id) => !BASE_IDS.includes(id)).slice(0, 8);
  return { board: [...BASE_IDS, ...extras], discovered, attempts: save.attempts };
}

// Owns all Campur state: board, slots, save, hint counter, banner and sounds.
export function useCampur(): CampurGame {
  const [initial] = useState(loadProgress);
  const [boot] = useState(() => initState(initial));
  const [board, setBoard] = useState<string[]>(boot.board);
  const [discovered, setDiscovered] = useState<ReadonlySet<string>>(boot.discovered);
  const [attempts, setAttempts] = useState(boot.attempts);
  const [slots, setSlots] = useState<[string | null, string | null]>([null, null]);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [lastResult, setLastResult] = useState<LastResult | null>(null);
  const [fails, setFails] = useState(0);
  const failsRef = useRef(0);
  const nonceRef = useRef(0);

  const sound = useSound();
  const toneRef = useRef(sound.tone);
  const seqRef = useRef(sound.sequence);
  useEffect(() => {
    toneRef.current = sound.tone;
    seqRef.current = sound.sequence;
  }, [sound.tone, sound.sequence]);

  const stateRef = useRef({ board, discovered, attempts, slots });
  stateRef.current = { board, discovered, attempts, slots };

  const flash = useCallback((kind: Banner['kind'], text: string) => {
    nonceRef.current += 1;
    setBanner({ kind, text, nonce: nonceRef.current });
  }, []);

  const commit = useCallback((nextBoard: string[], nextDiscovered: ReadonlySet<string>, nextAttempts: number) => {
    setBoard(nextBoard);
    setDiscovered(nextDiscovered);
    setAttempts(nextAttempts);
    saveProgress({ discovered: Array.from(nextDiscovered), attempts: nextAttempts });
  }, []);

  const toggleItem = useCallback((id: string) => {
    const [a, b] = stateRef.current.slots;
    if (a === id) {
      setSlots([null, b]);
      return;
    }
    if (b === id) {
      setSlots([a, null]);
      return;
    }
    if (a === null) setSlots([id, b]);
    else if (b === null) setSlots([a, id]);
    else setSlots([a, id]);
    toneRef.current({ freq: 500, duration: 0.06, gain: 0.1, type: 'triangle' });
  }, []);

  const setSlot = useCallback((index: 0 | 1, id: string) => {
    setSlots((prev) => (index === 0 ? [id, prev[1]] : [prev[0], id]));
    toneRef.current({ freq: 540, duration: 0.06, gain: 0.1, type: 'triangle' });
  }, []);

  const clearSlot = useCallback((index: 0 | 1) => {
    setSlots((prev) => (index === 0 ? [null, prev[1]] : [prev[0], null]));
  }, []);

  const fail = useCallback((kind: 'same' | 'none', text: string) => {
    failsRef.current += 1;
    setFails(failsRef.current);
    flash(kind, text);
    // Two falling notes mark a failed mix.
    toneRef.current({ freq: 392, duration: 0.1, gain: 0.11, type: 'sine' });
    toneRef.current({ freq: 277.18, duration: 0.18, gain: 0.11, type: 'sine', delay: 0.1 });
    setSlots([null, null]);
    const s = stateRef.current;
    commit(s.board, s.discovered, s.attempts + 1);
  }, [commit, flash]);

  // Combines two explicit items. Used by the Campur button and by drag-drop mixes.
  const mixItems = useCallback((a: string, b: string): boolean => {
    const s = stateRef.current;
    const result = combine(a, b, s.discovered);
    if (result.status === 'same') {
      fail('same', 'Benda yang sama tidak bisa dicampur.');
      return false;
    }
    if (result.status === 'none' || !result.outId) {
      fail('none', 'Belum ada yang tahu hasilnya.');
      return false;
    }
    const outId = result.outId;
    const isNew = result.status === 'new';
    const nextDiscovered = new Set(s.discovered);
    nextDiscovered.add(outId);
    let nextBoard = s.board;
    let full = false;
    if (!nextBoard.includes(outId)) {
      if (nextBoard.length >= MAX_BOARD_ITEMS) full = true;
      else nextBoard = [...nextBoard, outId];
    }
    failsRef.current = 0;
    setFails(0);
    setSlots([null, null]);
    setLastResult((prev) => ({ id: outId, isNew, nonce: (prev?.nonce ?? 0) + 1 }));
    commit(nextBoard, nextDiscovered, s.attempts + 1);
    const line = `${itemName(a)} + ${itemName(b)} = ${itemName(outId)}`;
    if (full) {
      // Discovery is still saved to the collection; only the board is out of room.
      const tail = isNew ? 'Baru, masuk koleksi. Papan penuh, hapus satu benda dulu.' : 'Papan penuh, hapus satu benda dulu.';
      flash('full', `${line}. ${tail}`);
      if (isNew) seqRef.current([523.25, 659.25, 783.99], { duration: 0.28, gain: 0.1, gap: 0.07, type: 'triangle' });
    } else if (isNew) {
      flash('new', `${line}. Baru.`);
      seqRef.current([523.25, 659.25, 783.99], { duration: 0.28, gain: 0.1, gap: 0.07, type: 'triangle' });
    } else {
      flash('known', `${line}. Sudah ada.`);
      toneRef.current({ freq: 392, slideTo: 587.33, duration: 0.16, gain: 0.1, type: 'triangle' });
    }
    return true;
  }, [commit, fail, flash]);

  const combineSlots = useCallback(() => {
    const [a, b] = stateRef.current.slots;
    if (!a || !b) {
      flash('info', 'Pilih dua benda dulu: ketuk satu, lalu satu lagi.');
      return;
    }
    mixItems(a, b);
  }, [flash, mixItems]);

  const addBoard = useCallback((id: string) => {
    const s = stateRef.current;
    if (s.board.includes(id)) {
      flash('info', `${itemName(id)} sudah ada di papan.`);
      return;
    }
    if (s.board.length >= MAX_BOARD_ITEMS) {
      flash('full', 'Papan penuh. Hapus satu benda dulu.');
      return;
    }
    commit([...s.board, id], s.discovered, s.attempts);
    toneRef.current({ freq: 600, duration: 0.05, gain: 0.08, type: 'triangle' });
  }, [commit, flash]);

  const removeBoard = useCallback((index: number) => {
    const s = stateRef.current;
    const id = s.board[index];
    if (!id) return;
    const next = s.board.filter((_, i) => i !== index);
    setSlots((prev) => {
      if (prev[0] === id) return [null, prev[1]];
      if (prev[1] === id) return [prev[0], null];
      return prev;
    });
    commit(next, s.discovered, s.attempts);
  }, [commit]);

  const shuffleBoard = useCallback(() => {
    const next = [...stateRef.current.board];
    for (let i = next.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = next[i] ?? '';
      next[i] = next[j] ?? '';
      next[j] = tmp;
    }
    setBoard(next);
  }, []);

  const reset = useCallback(() => {
    const fresh = freshSave();
    failsRef.current = 0;
    setFails(0);
    setSlots([null, null]);
    setLastResult(null);
    setBanner(null);
    commit(startBoard(), new Set(fresh.discovered), fresh.attempts);
    flash('info', 'Mulai dari awal: empat benda dasar.');
  }, [commit, flash]);

  const inSlot = useCallback((id: string): 0 | 1 | -1 => {
    if (slots[0] === id) return 0;
    if (slots[1] === id) return 1;
    return -1;
  }, [slots]);

  const hint = useMemo(
    () => (fails >= FAILS_BEFORE_HINT ? hintFor(discovered) : null),
    [discovered, fails],
  );

  // Announce completion once when the whole catalog has been found.
  const announcedAll = useRef(false);
  useEffect(() => {
    if (!announcedAll.current && discovered.size >= CATALOG.items.length) {
      announcedAll.current = true;
      flash('new', 'Semua benda sudah ditemukan. Laboratorium lengkap.');
    }
  }, [discovered.size, flash]);

  return {
    discovered,
    board,
    slots,
    attempts,
    fails,
    hint,
    banner,
    lastResult,
    inSlot,
    toggleItem,
    setSlot,
    clearSlot,
    combineSlots,
    mixItems,
    addBoard,
    removeBoard,
    reset,
    shuffleBoard,
  };
}

// Global keys: / search, ? help, Enter mix, Delete reset. Ignored while typing or in a dialog.
export function useKeyboardShortcuts({
  onSearch,
  onHint,
  onCombine,
  onReset,
}: {
  onSearch: () => void;
  onHint: () => void;
  onCombine: () => void;
  onReset: () => void;
}): void {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const el = event.target;
      if (el instanceof HTMLElement && (el.closest('input') || el.closest('dialog'))) return;
      if (event.key === '/') {
        event.preventDefault();
        onSearch();
      } else if (event.key === '?') {
        event.preventDefault();
        onHint();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        onCombine();
      } else if (event.key === 'Delete') {
        event.preventDefault();
        onReset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSearch, onHint, onCombine, onReset]);
}
