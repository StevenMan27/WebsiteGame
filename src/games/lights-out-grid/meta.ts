import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 15,
  slug: 'lights-out-grid',
  title: 'Lights Out Grid',
  tagline: 'Matikan seluruh lampu grid 3x3 hingga 6x6 dengan teka-teki XOR yang selalu punya solusi.',
  category: 'puzzle',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'lights out',
    'lampu',
    'grid',
    'logika',
    'xor',
    'puzzle',
    'saklar',
    'otak',
  ],
  controls: {
    desktop: [
      'Klik satu sel untuk membalik lampu tersebut dan 4 tetangga ortogonal.',
      'Gunakan tombol Hint kapan saja untuk menyorot 1 langkah solusi valid.',
    ],
    mobile: [
      'Ketuk kotak lampu hingga seluruh papan padam.',
      'Pilih ukuran papan 3x3, 4x4, 5x5, atau 6x6.',
    ],
  },
  bestScoreLabel: 'Selisih Optimal',
};
