import type { PuzzleType } from './missions';

export interface HexMatrixPuzzle {
  kind: 'hex';
  grid: string[]; // 16 hex tokens
  target: string[]; // 3 tokens to pick in order
  picked: number[];
  maxMistakes: number;
  mistakes: number;
}

export interface SignalMatchPuzzle {
  kind: 'signal';
  targetFreq: number; // 10..90
  currentFreq: number;
  tolerance: number;
  attemptsLeft: number;
}

export interface PortSequencePuzzle {
  kind: 'port';
  ports: number[]; // 6 ports
  sequence: number[]; // 3-4 port numbers to click in order
  step: number;
  maxMistakes: number;
  mistakes: number;
}

export type ActivePuzzle = HexMatrixPuzzle | SignalMatchPuzzle | PortSequencePuzzle;

const HEX_TOKENS: readonly string[] = ['1C', '55', 'BD', 'E9', '7A', 'FF'];

function shuffleCopy<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    const swap = copy[j];
    if (tmp !== undefined && swap !== undefined) {
      copy[i] = swap;
      copy[j] = tmp;
    }
  }
  return copy;
}

export function createPuzzle(type: PuzzleType, difficulty: number, ramTier: number): ActivePuzzle {
  const extraTol = Math.min(4, Math.floor((ramTier - 1) * 0.8));

  if (type === 'hex') {
    const grid: string[] = Array.from({ length: 16 }, () => HEX_TOKENS[Math.floor(Math.random() * HEX_TOKENS.length)] ?? '1C');
    const targetLen = difficulty >= 5 ? 4 : 3;
    const indices = shuffleCopy([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).slice(0, targetLen);
    const target = indices.map((i) => grid[i] ?? '1C');
    return {
      kind: 'hex',
      grid,
      target,
      picked: [],
      maxMistakes: 2 + Math.floor(ramTier / 2),
      mistakes: 0,
    };
  }

  if (type === 'signal') {
    const targetFreq = 18 + Math.floor(Math.random() * 64);
    const startFreq = targetFreq < 50 ? 78 : 22;
    return {
      kind: 'signal',
      targetFreq,
      currentFreq: startFreq,
      tolerance: Math.max(4, 10 - difficulty + extraTol),
      attemptsLeft: 4 + Math.floor(ramTier / 2),
    };
  }

  const ports = shuffleCopy([22, 80, 443, 8080, 3306, 6379]);
  const seqLen = difficulty >= 4 ? 4 : 3;
  return {
    kind: 'port',
    ports,
    sequence: shuffleCopy(ports).slice(0, seqLen),
    step: 0,
    maxMistakes: 2 + Math.floor(ramTier / 2),
    mistakes: 0,
  };
}

export interface PuzzleStepResult {
  puzzle: ActivePuzzle;
  solved: boolean;
  failed: boolean;
  feedback: string;
}

export function pickHexCell(puzzle: HexMatrixPuzzle, cellIndex: number): PuzzleStepResult {
  if (puzzle.picked.includes(cellIndex)) {
    return { puzzle, solved: false, failed: false, feedback: 'Blok hex itu sudah dipilih.' };
  }
  const value = puzzle.grid[cellIndex];
  const expected = puzzle.target[puzzle.picked.length];
  if (value === expected) {
    const picked = [...puzzle.picked, cellIndex];
    const solved = picked.length >= puzzle.target.length;
    return {
      puzzle: { ...puzzle, picked },
      solved,
      failed: false,
      feedback: solved ? 'Urutan Hex cocok! Enkripsi terbuka.' : `Cocok (${value}). Lanjutkan token berikutnya.`,
    };
  }
  const mistakes = puzzle.mistakes + 1;
  const failed = mistakes >= puzzle.maxMistakes;
  return {
    puzzle: { ...puzzle, mistakes },
    solved: false,
    failed,
    feedback: failed ? 'Terlalu banyak salah! Sistem menolak akses.' : `Salah (${value ?? '?'}). Cari ${expected ?? '?'}.`,
  };
}

export function checkSignalLock(puzzle: SignalMatchPuzzle, value: number): PuzzleStepResult {
  const diff = Math.abs(value - puzzle.targetFreq);
  if (diff <= puzzle.tolerance) {
    return {
      puzzle: { ...puzzle, currentFreq: value },
      solved: true,
      failed: false,
      feedback: `Sinyal terkunci pada ${value} MHz (target ${puzzle.targetFreq} MHz)!`,
    };
  }
  const attemptsLeft = puzzle.attemptsLeft - 1;
  const failed = attemptsLeft <= 0;
  const hint = value < puzzle.targetFreq ? 'terlalu rendah (naikkan)' : 'terlalu tinggi (turunkan)';
  return {
    puzzle: { ...puzzle, currentFreq: value, attemptsLeft },
    solved: false,
    failed,
    feedback: failed ? 'Sinyal hilang! Coba crack ulang.' : `Frekuensi ${hint}. Sisa ${attemptsLeft} percobaan.`,
  };
}

export function pickPort(puzzle: PortSequencePuzzle, port: number): PuzzleStepResult {
  const expected = puzzle.sequence[puzzle.step];
  if (port === expected) {
    const step = puzzle.step + 1;
    const solved = step >= puzzle.sequence.length;
    return {
      puzzle: { ...puzzle, step },
      solved,
      failed: false,
      feedback: solved ? 'Semua port terbuka! Akses vault berhasil.' : `Port ${port} terbuka. Lanjut urutan berikutnya.`,
    };
  }
  const mistakes = puzzle.mistakes + 1;
  const failed = mistakes >= puzzle.maxMistakes;
  return {
    puzzle: { ...puzzle, mistakes },
    solved: false,
    failed,
    feedback: failed ? 'Urutan port salah! Firewall mengunci ulang.' : `Port ${port} bukan urutan saat ini.`,
  };
}
