import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 38,
  slug: 'nonogram-matrix',
  title: 'Nonogram Matrix',
  tagline: 'Pecahkan 25 teka-teki logika piksel (5x5 & 10x10) untuk mengungkap gambar tersembunyi.',
  category: 'puzzle',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['nonogram', 'picross', 'grid', 'piksel', 'logika', 'angka', 'matriks', 'puzzle'],
  controls: {
    desktop: [
      'Klik kiri atau seret untuk mengisi kotak; klik kanan untuk menandai Silang (X).',
      'Gunakan toggle Mode Isi / Mode X kapan saja.',
    ],
    mobile: [
      'Pilih Mode Isi atau Mode X, lalu ketuk atau geser jari di papan.',
      'Petunjuk baris dan kolom meredup otomatis saat sudah terpenuhi.',
    ],
  },
  bestScoreLabel: 'Puzzle Selesai',
};
