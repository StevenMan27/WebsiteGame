export interface MineColors {
  cross: string;
  body: string;
  rim: string;
  highlight: string;
  explodedCross: string;
  explodedBody: string;
  explodedRim: string;
}

export interface FlagColors {
  pole: string;
  cloth: string;
  clothStroke: string;
}

export interface CellPalette {
  board: string;
  hidden: string;
  revealed: string;
  exploded: string;
  wrongFlag: string;
  wrongFlagText: string;
  numbers: Record<number, string>;
  fallbackNumber: string;
  mine: MineColors;
  flag: FlagColors;
}

const LIGHT_NUMBERS: Record<number, string> = {
  1: '#1D4ED8', 2: '#15803D', 3: '#B91C1C', 4: '#1E3A8A',
  5: '#991B1B', 6: '#0F766E', 7: '#0F172A', 8: '#334155',
};

const DARK_NUMBERS: Record<number, string> = {
  1: '#93C5FD', 2: '#86EFAC', 3: '#FCA5A5', 4: '#A5B4FC',
  5: '#FDBA74', 6: '#5EEAD4', 7: '#F1F5F9', 8: '#CBD5E1',
};

const LIGHT_PALETTE: CellPalette = {
  board: 'bg-[#CBD5E1]',
  hidden: 'border-slate-400/60 bg-[#E2E8F0] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#DBEAFE]',
  revealed: 'border-slate-300/70 bg-[#FFFFFF]',
  exploded: 'border-[#B91C1C] bg-[#B91C1C]',
  wrongFlag: 'border-[#FCA5A5] bg-[#FECACA]',
  wrongFlagText: 'text-[#991B1B]',
  numbers: LIGHT_NUMBERS,
  fallbackNumber: '#0F172A',
  mine: {
    cross: '#1E293B',
    body: '#0F172A',
    rim: '#334155',
    highlight: '#FFFFFF',
    explodedCross: '#FEF9C3',
    explodedBody: '#FEF08A',
    explodedRim: '#F59E0B',
  },
  flag: {
    pole: '#334155',
    cloth: '#EF4444',
    clothStroke: '#B91C1C',
  },
};

const DARK_PALETTE: CellPalette = {
  board: 'bg-[#0B1220]',
  hidden: 'border-slate-500/60 bg-[#334155] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#475569]',
  revealed: 'border-slate-700 bg-[#0F1B2D]',
  exploded: 'border-[#DC2626] bg-[#B91C1C]',
  wrongFlag: 'border-[#7F1D1D] bg-[#450A0A]',
  wrongFlagText: 'text-[#FCA5A5]',
  numbers: DARK_NUMBERS,
  fallbackNumber: '#F8FAFC',
  mine: {
    cross: '#E2E8F0',
    body: '#334155',
    rim: '#CBD5E1',
    highlight: '#FFFFFF',
    explodedCross: '#FEF9C3',
    explodedBody: '#FEF08A',
    explodedRim: '#F59E0B',
  },
  flag: {
    pole: '#E2E8F0',
    cloth: '#F87171',
    clothStroke: '#FCA5A5',
  },
};

export function getCellPalette(isDark: boolean): CellPalette {
  return isDark ? DARK_PALETTE : LIGHT_PALETTE;
}
