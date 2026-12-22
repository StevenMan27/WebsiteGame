export const EGG_SYMBOL = '🥚';
export const FIRE_SYMBOL = '🔥';
export const CHICK_SYMBOL = '🐣';
export const WORM_SYMBOL = '🐛';

export interface SponsorItem {
  id: string;
  name: string;
  accent: string;
  bg: string;
  tagline: string;
}

export const SPONSORS: readonly SponsorItem[] = [
  { id: 'kopi', name: 'KopiKinetik', accent: '#B45309', bg: '#FEF3C7', tagline: 'Energi Fokus' },
  { id: 'awan', name: 'AwanBiru', accent: '#1D4ED8', bg: '#DBEAFE', tagline: 'Awan Cepat' },
  { id: 'lensa', name: 'LensaNusa', accent: '#047857', bg: '#D1FAE5', tagline: 'Bidik Jernih' },
];

export type FlagPattern =
  | 'h2'
  | 'h3'
  | 'v3'
  | 'circle'
  | 'nordic'
  | 'diagonal'
  | 'cross';

export interface FlagItem {
  id: string;
  country: string;
  capital: string;
  aliases: readonly string[];
  pattern: FlagPattern;
  colors: readonly [string, string, string];
}

export const FLAGS: readonly FlagItem[] = [
  { id: 'id', country: 'Indonesia', capital: 'Jakarta', aliases: ['jakarta'], pattern: 'h2', colors: ['#DC2626', '#FFFFFF', '#DC2626'] },
  { id: 'jp', country: 'Jepang', capital: 'Tokyo', aliases: ['tokyo'], pattern: 'circle', colors: ['#FFFFFF', '#DC2626', '#FFFFFF'] },
  { id: 'fr', country: 'Prancis', capital: 'Paris', aliases: ['paris'], pattern: 'v3', colors: ['#1D4ED8', '#FFFFFF', '#DC2626'] },
  { id: 'de', country: 'Jerman', capital: 'Berlin', aliases: ['berlin'], pattern: 'h3', colors: ['#0F172A', '#DC2626', '#FACC15'] },
  { id: 'it', country: 'Italia', capital: 'Roma', aliases: ['roma', 'rome'], pattern: 'v3', colors: ['#16A34A', '#FFFFFF', '#DC2626'] },
  { id: 'nl', country: 'Belanda', capital: 'Amsterdam', aliases: ['amsterdam'], pattern: 'h3', colors: ['#DC2626', '#FFFFFF', '#1D4ED8'] },
  { id: 'se', country: 'Swedia', capital: 'Stockholm', aliases: ['stockholm'], pattern: 'nordic', colors: ['#1D4ED8', '#FACC15', '#1D4ED8'] },
  { id: 'ch', country: 'Swiss', capital: 'Bern', aliases: ['bern'], pattern: 'cross', colors: ['#DC2626', '#FFFFFF', '#DC2626'] },
  { id: 'be', country: 'Belgia', capital: 'Brussels', aliases: ['brussels', 'brussel'], pattern: 'v3', colors: ['#0F172A', '#FACC15', '#DC2626'] },
  { id: 'pl', country: 'Polandia', capital: 'Warsawa', aliases: ['warsawa', 'warsaw'], pattern: 'h2', colors: ['#FFFFFF', '#DC2626', '#FFFFFF'] },
  { id: 'at', country: 'Austria', capital: 'Wina', aliases: ['wina', 'vienna'], pattern: 'h3', colors: ['#DC2626', '#FFFFFF', '#DC2626'] },
  { id: 'ie', country: 'Irlandia', capital: 'Dublin', aliases: ['dublin'], pattern: 'v3', colors: ['#16A34A', '#FFFFFF', '#F97316'] },
];

export const CAPTCHA_CODES: readonly string[] = [
  'k9p4x',
  'm7q2r',
  'v3n8t',
  'h6w5d',
  'b4z9f',
  'g8c2y',
  'p5j7k',
  'r2x6m',
  't9d4n',
  'w3f8q',
];

export interface ColorTarget {
  name: string;
  hex: string;
}

export const COLOR_TARGETS: readonly ColorTarget[] = [
  { name: 'Biru Kobalt', hex: '#2563EB' },
  { name: 'Hijau Zamrud', hex: '#059669' },
  { name: 'Oranye Bara', hex: '#EA580C' },
  { name: 'Merah Karmin', hex: '#DC2626' },
  { name: 'Kuning Amber', hex: '#D97706' },
  { name: 'Toska Dalam', hex: '#0D9488' },
  { name: 'Indigo Malam', hex: '#4338CA' },
  { name: 'Slate Baja', hex: '#334155' },
];

export const MONTHS_ID_EN: readonly string[] = [
  'januari', 'februari', 'maret', 'april', 'mei', 'juni',
  'juli', 'agustus', 'september', 'oktober', 'november', 'desember',
  'january', 'february', 'march', 'may', 'june',
  'july', 'august', 'october', 'december',
];

export interface MoonPhaseInfo {
  nameId: string;
  nameEn: string;
  symbol: string;
  dayInCycle: number;
}

const MOON_PHASES: readonly { nameId: string; nameEn: string; symbol: string }[] = [
  { nameId: 'bulan baru', nameEn: 'new moon', symbol: '🌑' },
  { nameId: 'sabit awal', nameEn: 'waxing crescent', symbol: '🌒' },
  { nameId: 'kuartal awal', nameEn: 'first quarter', symbol: '🌓' },
  { nameId: 'cembung awal', nameEn: 'waxing gibbous', symbol: '🌔' },
  { nameId: 'purnama', nameEn: 'full moon', symbol: '🌕' },
  { nameId: 'cembung akhir', nameEn: 'waning gibbous', symbol: '🌖' },
  { nameId: 'kuartal akhir', nameEn: 'last quarter', symbol: '🌗' },
  { nameId: 'sabit akhir', nameEn: 'waning crescent', symbol: '🌘' },
];

const SYNODIC_MONTH_DAYS = 29.53058867;
// Known New Moon reference epoch: 2000-01-06 18:14 UTC.
const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

export function getCurrentMoonPhase(date: Date = new Date()): MoonPhaseInfo {
  const daysSince = (date.getTime() - KNOWN_NEW_MOON_MS) / 86_400_000;
  const wrapped = ((daysSince % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;
  const idx = Math.floor((wrapped / SYNODIC_MONTH_DAYS) * 8) % 8;
  const phase = MOON_PHASES[idx] ?? { nameId: 'bulan baru', nameEn: 'new moon', symbol: '🌑' };
  return {
    nameId: phase.nameId,
    nameEn: phase.nameEn,
    symbol: phase.symbol,
    dayInCycle: Math.round(wrapped * 10) / 10,
  };
}
