import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 49,
  slug: 'space-elevator',
  title: 'Space Elevator',
  tagline: 'Naik lift kaca dari 0 km menuju Garis Karman, ISS, orbit GPS, hingga 100.000 km.',
  category: 'exploration',
  duration: 'medium',
  immersive: true,
  supportsSaveExport: false,
  keywords: ['lift', 'elevator', 'luar angkasa', 'space', 'iss', 'atmosfer', 'karman', 'neal'],
  controls: {
    desktop: [
      'Gunakan kontrol kecepatan (Turun, Pause, 1x, 10x, 100x) atau geser slider ketinggian.',
      'Suara angin atmosfer memudar dan hening total di atas 100 km (ruang hampa).',
    ],
    mobile: [
      'Ketuk tombol kecepatan di panel bawah untuk naik atau turun.',
      'Amati perubahan warna langit dari biru hingga hitam kosmik.',
    ],
  },
  bestScoreLabel: 'Ketinggian Maks (km)',
};
