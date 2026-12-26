import type { Category, CategoryInfo } from './types';

export const CATEGORIES: readonly CategoryInfo[] = [
  { id: 'ruang', label: 'Ruang', blurb: 'Skala, orbit, dan jarak yang sulit dibayangkan.' },
  { id: 'alam', label: 'Alam & Fisika', blurb: 'Simulasi, gelombang, dan partikel yang hidup.' },
  { id: 'pikiran', label: 'Pikiran', blurb: 'Puzzle, logika, dan deduksi yang tenang.' },
  { id: 'refleks', label: 'Refleks', blurb: 'Kecepatan, akurasi, dan ingatan otot.' },
  { id: 'kata', label: 'Kata & Angka', blurb: 'Bahasa dan hitungan di bawah tekanan.' },
  { id: 'cerita', label: 'Cerita & Peran', blurb: 'Dunia kecil yang tumbuh dari pilihanmu.' },
  { id: 'kreasi', label: 'Kreasi & Incremental', blurb: 'Membangun, menambah, dan bermain-main.' },
  { id: 'refleksi', label: 'Refleksi', blurb: 'Data diri, kritik desain, dan pilihan kecil.' },
];

export function categoryLabel(id: Category): string {
  return CATEGORIES.find((category) => category.id === id)?.label ?? id;
}
