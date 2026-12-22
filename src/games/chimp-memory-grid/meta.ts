import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 11,
  slug: 'chimp-memory-grid',
  title: 'Chimp Memory Test',
  tagline: 'Ingat urutan angka 1..N sebelum tertutup begitu angka 1 diklik, lalu kalahkan rekor simpanse Ayumu (9)!',
  category: 'reflex',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'memori',
    'memory',
    'chimp',
    'simpanse',
    'angka',
    'urutan',
    'grid',
    'otak',
  ],
  controls: {
    desktop: [
      'Klik angka 1 terlebih dahulu; semua angka lain langsung tertutup.',
      'Klik kotak tersisa secara berurutan 2 hingga N.',
    ],
    mobile: [
      'Grid otomatis berubah ke 5x8 agar tiap kotak mudah diketuk.',
      'Anda memiliki 3 nyawa sebelum permainan berakhir.',
    ],
  },
  bestScoreLabel: 'Max Angka',
};
