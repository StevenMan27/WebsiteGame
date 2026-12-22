import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 69,
  slug: 'synthmon-league',
  title: 'SynthMon League',
  tagline: 'Tangkap 48 spesies SynthMon, latih tim & evolusi 3 tahap, taklukkan 8 Gym Leader hingga Liga Juara.',
  category: 'marathon',
  duration: 'marathon',
  immersive: false,
  supportsSaveExport: true,
  keywords: ['monster', 'rpg', 'koleksi', 'gym', 'evolusi', 'league', 'turn-based', 'marathon'],
  controls: {
    desktop: [
      'Pilih starter lalu jelajahi 6 bioma, gunakan jurus elemen atau lempar Capture Core untuk menangkap.',
      'Kelola tim aktif (maks 4) & Kotak PC, tantang 8 Gym Leader dan Liga Juara.',
    ],
    mobile: [
      'Semua aksi pertarungan, penangkapan, dan pergantian tim cukup sekali ketuk.',
      'Tim otomatis pulih penuh di Pusat Medis jika pingsan (tanpa kehilangan monster).',
    ],
  },
  bestScoreLabel: 'SynthDex Terkumpul',
};
