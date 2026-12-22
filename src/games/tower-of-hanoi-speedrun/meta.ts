import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 17,
  slug: 'tower-of-hanoi-speedrun',
  title: 'Tower of Hanoi Speedrun',
  tagline: 'Pindahkan 3 hingga 8 cakram ke tiang kanan secepat mungkin dengan langkah optimal 2^n - 1.',
  category: 'puzzle',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'hanoi',
    'menara',
    'cakram',
    'tower',
    'rekursif',
    'speedrun',
    'logika',
    'puzzle',
  ],
  controls: {
    desktop: [
      'Klik tiang asal lalu tiang tujuan, atau tekan keyboard 1, 2, dan 3.',
      'Gunakan Demo Auto-Solve untuk melihat solusi rekursif otomatis.',
    ],
    mobile: [
      'Ketuk tiang untuk mengangkat cakram teratas lalu ketuk tiang tujuan.',
      'Cakram besar tidak boleh diletakkan di atas cakram yang lebih kecil.',
    ],
  },
  bestScoreLabel: 'Best Time',
};
