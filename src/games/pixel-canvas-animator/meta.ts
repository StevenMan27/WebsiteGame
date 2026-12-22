import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 45,
  slug: 'pixel-canvas-animator',
  title: 'Pixel Canvas Animator',
  tagline: 'Studio gambar piksel 16x16 & 32x32 dengan multi-frame, onion skin, dan export spritesheet.',
  category: 'sandbox',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['pixel', 'piksel', 'gambar', 'sprite', 'animasi', 'art', 'draw', 'kanvas'],
  controls: {
    desktop: [
      'Pilih alat (Pensil, Penghapus, Ember, Eyedropper), aktifkan Mirror X, lalu gambar di grid.',
      'Kelola hingga 12 frame animasi, aktifkan Onion Skin, dan ekspor Frame / Spritesheet PNG.',
    ],
    mobile: [
      'Geser jari langsung di atas grid untuk melukis piksel tanpa delay.',
      'Atur kecepatan FPS preview dan tambahkan frame baru di bawah kanvas.',
    ],
  },
  bestScoreLabel: 'Frame Dibuat',
};
