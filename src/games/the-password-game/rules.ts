import { isLeapYear } from '../../engine/mathUtils';
import {
  CHICK_SYMBOL,
  EGG_SYMBOL,
  FIRE_SYMBOL,
  MONTHS_ID_EN,
  SPONSORS,
  WORM_SYMBOL,
  type ColorTarget,
  type FlagItem,
  type MoonPhaseInfo,
} from './data';

export interface RuleContext {
  captcha: string;
  color: ColorTarget;
  flag: FlagItem;
  moon: MoonPhaseInfo;
  timeHHMM: string;
  chickHatched: boolean;
}

export interface RuleResult {
  id: number;
  title: string;
  description: string;
  passed: boolean;
  detail?: string;
}

const ROMAN_VALUES: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
};

const SPECIAL_SET = new Set('!@#$%^&*()_+-=[]{}|;:\'",.<>?/`~\\');

export function countCodePoints(text: string): number {
  return Array.from(text).length;
}

export function countSymbol(text: string, symbol: string): number {
  let count = 0;
  for (const ch of text) {
    if (ch === symbol) count += 1;
  }
  return count;
}

export function sumDigits(text: string): number {
  let total = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 48 && code <= 57) total += code - 48;
  }
  return total;
}

export function hasDigit(text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 48 && code <= 57) return true;
  }
  return false;
}

export function hasUppercase(text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 65 && code <= 90) return true;
  }
  return false;
}

export function hasSpecialChar(text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charAt(i);
    if (SPECIAL_SET.has(ch)) return true;
  }
  return false;
}

function parseRomanGroup(group: string): number {
  let total = 0;
  for (let i = 0; i < group.length; i += 1) {
    const curr = ROMAN_VALUES[group.charAt(i)] ?? 0;
    const next = i + 1 < group.length ? (ROMAN_VALUES[group.charAt(i + 1)] ?? 0) : 0;
    if (curr < next) total -= curr;
    else total += curr;
  }
  return total;
}

export function extractRomanGroups(text: string): readonly number[] {
  const groups: number[] = [];
  let buf = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charAt(i);
    if (ROMAN_VALUES[ch] !== undefined) {
      buf += ch;
    } else if (buf.length > 0) {
      groups.push(parseRomanGroup(buf));
      buf = '';
    }
  }
  if (buf.length > 0) groups.push(parseRomanGroup(buf));
  return groups;
}

export function romanProduct(text: string): number {
  const groups = extractRomanGroups(text);
  if (groups.length === 0) return 0;
  let product = 1;
  for (const val of groups) {
    if (val <= 0) return 0;
    product *= val;
    if (product > 1_000_000) return product;
  }
  return product;
}

export function hasLeapYear(text: string): boolean {
  let buf = '';
  const checkBuf = (): boolean => {
    if (buf.length === 4) {
      const yr = Number(buf);
      if (Number.isInteger(yr) && yr >= 1000 && yr <= 9999 && isLeapYear(yr)) {
        return true;
      }
    }
    return false;
  };
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 48 && code <= 57) {
      buf += text.charAt(i);
    } else {
      if (checkBuf()) return true;
      buf = '';
    }
  }
  return checkBuf();
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}

export function formatTimeHHMM(date: Date = new Date()): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function spreadFireStep(password: string): { next: string; burnedEgg: boolean } {
  const chars = Array.from(password);
  const fireIdx = chars.lastIndexOf(FIRE_SYMBOL);
  if (fireIdx < 0) return { next: password, burnedEgg: false };

  let targetIdx = fireIdx - 1;
  while (targetIdx >= 0 && chars[targetIdx] === FIRE_SYMBOL) {
    targetIdx -= 1;
  }
  if (targetIdx < 0) return { next: chars.join(''), burnedEgg: false };

  const target = chars[targetIdx];
  const burnedEgg = target === EGG_SYMBOL || target === CHICK_SYMBOL;
  chars[targetIdx] = FIRE_SYMBOL;
  return { next: chars.join(''), burnedEgg };
}

export function consumeOneWorm(password: string): { next: string; starved: boolean } {
  const chars = Array.from(password);
  const idx = chars.indexOf(WORM_SYMBOL);
  if (idx < 0) return { next: password, starved: true };
  chars.splice(idx, 1);
  return { next: chars.join(''), starved: false };
}

export function evaluatePasswordRules(password: string, ctx: RuleContext): readonly RuleResult[] {
  const lower = password.toLowerCase();
  const len = countCodePoints(password);
  const digitSum = sumDigits(password);
  const romanGroups = extractRomanGroups(password);
  const romanProd = romanProduct(password);
  const fireCount = countSymbol(password, FIRE_SYMBOL);
  const eggCount = countSymbol(password, EGG_SYMBOL);
  const chickCount = countSymbol(password, CHICK_SYMBOL);
  const wormCount = countSymbol(password, WORM_SYMBOL);

  const hasMonth = MONTHS_ID_EN.some((m) => lower.includes(m));
  const hasSponsor = SPONSORS.some((s) => lower.includes(s.name.toLowerCase()));
  const hasMoon =
    password.includes(ctx.moon.symbol) ||
    lower.includes(ctx.moon.nameId) ||
    lower.includes(ctx.moon.nameEn);
  const hasCapital = ctx.flag.aliases.some((alias) => lower.includes(alias));

  return [
    { id: 1, title: 'Panjang Minimal', description: 'Password wajib memiliki minimal 5 karakter.', passed: len >= 5, detail: `${len}/5` },
    { id: 2, title: 'Angka', description: 'Harus mengandung minimal 1 digit angka (0–9).', passed: hasDigit(password) },
    { id: 3, title: 'Huruf Kapital', description: 'Harus mengandung minimal 1 huruf besar (A–Z).', passed: hasUppercase(password) },
    { id: 4, title: 'Simbol Spesial', description: 'Harus mengandung minimal 1 simbol spesial (!@#$%^&*...).', passed: hasSpecialChar(password) },
    { id: 5, title: 'Jumlah Digit = 25', description: 'Total penjumlahan seluruh digit angka wajib tepat 25.', passed: digitSum === 25, detail: `Total: ${digitSum}/25` },
    { id: 6, title: 'Nama Bulan', description: 'Sertakan nama bulan (ID/EN). Tips: huruf kecil agar tak terbaca angka Romawi.', passed: hasMonth },
    { id: 7, title: 'Angka Romawi', description: 'Harus mengandung minimal 1 angka Romawi kapital (I, V, X, L, C, D, M).', passed: romanGroups.length > 0 },
    { id: 8, title: 'Sponsor Resmi', description: 'Sebutkan salah satu sponsor: KopiKinetik, AwanBiru, atau LensaNusa.', passed: hasSponsor },
    { id: 9, title: 'Perkalian Romawi = 35', description: 'Hasil kali seluruh kelompok angka Romawi kapital wajib tepat 35 (mis. V dan VII).', passed: romanProd === 35, detail: `Hasil: ${romanProd}` },
    { id: 10, title: 'Teks CAPTCHA', description: `Ketik kode CAPTCHA sesi ini: ${ctx.captcha}`, passed: lower.includes(ctx.captcha.toLowerCase()) },
    { id: 11, title: 'Kode Warna HEX', description: `Sertakan kode warna persis untuk kotak ${ctx.color.name}: ${ctx.color.hex}`, passed: lower.includes(ctx.color.hex.toLowerCase()) },
    { id: 12, title: 'Fase Bulan Saat Ini', description: `Sertakan ikon atau nama fase bulan hari ini (${ctx.moon.symbol} / ${ctx.moon.nameId}).`, passed: hasMoon },
    { id: 13, title: 'Ibu Kota Bendera', description: `Sertakan nama ibu kota dari bendera ${ctx.flag.country} yang ditampilkan.`, passed: hasCapital },
    { id: 14, title: 'Tahun Kabisat', description: 'Sertakan 1 tahun kabisat valid 4 digit (contoh: 2024, 2028, 2000).', passed: hasLeapYear(password) },
    {
      id: 15,
      title: ctx.chickHatched ? 'Jaga Anak Ayam' : 'Jaga Telur',
      description: ctx.chickHatched
        ? `Anak ayam (${CHICK_SYMBOL}) sudah menetas — jangan sampai terhapus!`
        : `Masukkan dan jaga telur (${EGG_SYMBOL}) agar tidak terhapus atau terbakar!`,
      passed: ctx.chickHatched ? chickCount > 0 : eggCount > 0,
    },
    { id: 16, title: 'Padamkan Api', description: `Api (${FIRE_SYMBOL}) menyebar tiap 4 detik! Hapus seluruh api dari password.`, passed: fireCount === 0, detail: fireCount > 0 ? `${fireCount} api aktif` : 'Aman' },
    {
      id: 17,
      title: 'Beri Makan Anak Ayam',
      description: `Anak ayam (${CHICK_SYMBOL}) memakan 1 cacing (${WORM_SYMBOL}) tiap 18 detik. Jaga jumlah cacing antara 1 s.d. 3.`,
      passed: ctx.chickHatched && chickCount > 0 && wormCount >= 1 && wormCount <= 3,
      detail: `Cacing: ${wormCount}/1–3`,
    },
    { id: 18, title: 'Panjang Karakter', description: `Sertakan angka panjang password saat ini (${len}) di dalam password.`, passed: password.includes(String(len)), detail: `Panjang: ${len}` },
    { id: 19, title: 'Panjang Bilangan Prima', description: `Panjang password saat ini (${len}) wajib berupa bilangan prima.`, passed: isPrime(len), detail: isPrime(len) ? `${len} prima` : `${len} bukan prima` },
    { id: 20, title: 'Jam Lokal HH:MM', description: `Sertakan waktu lokal saat ini dalam format HH:MM (${ctx.timeHHMM}).`, passed: password.includes(ctx.timeHHMM) },
  ];
}
