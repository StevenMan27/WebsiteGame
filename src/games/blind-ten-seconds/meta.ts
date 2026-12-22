import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 3,
  slug: 'blind-ten-seconds',
  title: '10-Second Blind Clock',
  tagline: 'Hentikan stopwatch tepat di 5, 10, atau 30 detik setelah angkanya menghilang tertutup kabut.',
  category: 'reflex',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'waktu',
    'clock',
    'stopwatch',
    '10 detik',
    'blind',
    'timing',
    'refleks',
    'akurasi',
    'milidetik',
  ],
  controls: {
    desktop: [
      'Pilih target 5s, 10s, atau 30s.',
      'Tekan Space atau klik tombol Mulai, lalu tekan lagi tepat di target.',
      'Angka memudar menjadi ??.??? saat melewati 30% durasi.',
    ],
    mobile: [
      'Pilih target 5s, 10s, atau 30s.',
      'Ketuk tombol besar Mulai / Stop tepat saat merasa mencapai target.',
    ],
  },
  bestScoreLabel: 'Best Delta',
};
