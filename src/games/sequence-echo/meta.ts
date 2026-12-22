import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 12,
  slug: 'sequence-echo',
  title: 'Sequence Echo',
  tagline: 'Ikuti urutan kilau warna dan nada pentatonik yang makin panjang serta cepat.',
  category: 'reflex',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'simon',
    'echo',
    'urutan',
    'nada',
    'musik',
    'memori',
    'sequence',
    'pad',
  ],
  controls: {
    desktop: [
      'Klik pad atau tekan tombol 1-4 / QWAS (mode 4 pad) atau 1-6 (mode 6 pad).',
      'Tunggu sistem selesai memutar urutan sebelum mengulangnya.',
    ],
    mobile: [
      'Ketuk pad besar sesuai urutan kilau warna dan nada.',
      'Pilih mode 4 Pad klasik atau 6 Pad untuk tantangan ekstra.',
    ],
  },
  bestScoreLabel: 'Best Urutan',
};
