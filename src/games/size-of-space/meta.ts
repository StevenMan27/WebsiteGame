import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 60,
  slug: 'size-of-space',
  title: 'The Size of Space',
  tagline: 'Perjalanan skala nyata dari Astronaut (1.8 m) hingga Observable Universe (93 miliar tahun cahaya).',
  category: 'exploration',
  duration: 'medium',
  immersive: true,
  supportsSaveExport: false,
  featuredOrder: 1,
  keywords: ['space', 'angkasa', 'ukuran', 'skala', 'planet', 'bintang', 'galaksi', 'alam semesta', 'neal', 'cosmos'],
  controls: {
    desktop: [
      'Gunakan tombol Panah Kiri/Kanan atau A/D untuk berpindah objek kosmik secara halus.',
      'Tekan Spasi untuk memulai atau menjeda Auto-Tour (4.5 detik per objek).',
    ],
    mobile: [
      'Geser layar ke kiri/kanan atau ketuk panah navigasi dan Timeline 8 Era di bagian bawah.',
      'Gunakan tombol Auto-Tour untuk menjelajahi 56 objek kosmik secara otomatis.',
    ],
  },
  bestScoreLabel: 'Objek Dijelajahi',
};
