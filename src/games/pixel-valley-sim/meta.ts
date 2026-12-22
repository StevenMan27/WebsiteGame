import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 67,
  slug: 'pixel-valley-sim',
  title: 'Pixel Valley Farming Sim',
  tagline: 'Kelola kebun 12×10 melintasi 4 musim, beternak, memancing, 18 quest NPC, dan 40 koleksi museum desa.',
  category: 'marathon',
  duration: 'marathon',
  immersive: false,
  supportsSaveExport: true,
  keywords: ['farming', 'kebun', 'panen', 'desa', 'stardew', 'mancing', 'musim', 'marathon'],
  controls: {
    desktop: [
      'Pilih alat/benih lalu klik petak kebun 12×10 untuk mencangkul, menanam, menyiram, atau memanen.',
      'Gunakan tombol Mancing, Ternak, Museum, dan Save di header untuk ekspor/impor Base64.',
    ],
    mobile: [
      'Ketuk petak kebun langsung; hujan otomatis menyiram dan sprinkler menyiram tiap pagi.',
      'Progres tersimpan otomatis setiap pergantian hari baru.',
    ],
  },
  bestScoreLabel: 'Koleksi Museum',
};
