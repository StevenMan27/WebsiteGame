import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 51,
  slug: 'double-pendulum-chaos',
  title: 'Double Pendulum Chaos',
  tagline: 'Saksikan Butterfly Effect lewat dua pendulum ganda RK4 berbeda 0,01° sudut awal.',
  category: 'sandbox',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['pendulum', 'chaos', 'rk4', 'fisika', 'butterfly effect', 'simulasi', 'ayunan', 'sandbox'],
  controls: {
    desktop: [
      'Atur sudut awal, massa, panjang lengan, dan gravitasi (Bumi/Bulan/Jupiter).',
      'Toggle 1 vs 2 Pendulum untuk membandingkan penyimpangan 0,01 derajat.',
    ],
    mobile: [
      'Gunakan tombol Pause, Bersihkan Jejak, dan Reset di panel bawah.',
      'Geser slider parameter untuk bereksperimen dengan dinamika chaos.',
    ],
  },
  bestScoreLabel: 'Waktu Simulasi (dtk)',
};
