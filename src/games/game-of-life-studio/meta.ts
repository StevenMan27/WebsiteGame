import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 46,
  slug: 'game-of-life-studio',
  title: "Conway's Game of Life",
  tagline: 'Simulasi cellular automata 80x50 ber-age shading dengan 6 pola klasik ikonik.',
  category: 'sandbox',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['conway', 'life', 'cellular', 'automata', 'glider', 'simulasi', 'grid', 'sandbox'],
  controls: {
    desktop: [
      'Klik atau seret mouse di grid 80x50 untuk menghidupkan atau menghapus sel.',
      'Pilih salah satu dari 6 preset, lalu tekan Play atau Step +1.',
    ],
    mobile: [
      'Geser jari di grid untuk menggambar pola sel hidup.',
      'Atur kecepatan 1–30 gen/detik dan toggle Wrap-Around (Torus).',
    ],
  },
  bestScoreLabel: 'Generasi Tercapai',
};
