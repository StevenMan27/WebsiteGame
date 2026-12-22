import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 30,
  slug: 'auction-bluff-duel',
  title: 'The Auction Game',
  tagline: 'Tebak nilai asli 20 karya seni atau duel lelang melawan 3 AI bot dengan gaya menawar unik.',
  category: 'sandbox',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['lelang', 'auction', 'seni', 'lukisan', 'bot', 'bluff', 'harga', 'duel'],
  controls: {
    desktop: [
      'Pilih mode Tebak Harga Klasik atau Duel Lelang vs 3 AI Bot (modal $100K, 10 ronde).',
      'Atur angka tawaran Anda dan ketuk palu untuk membuka nilai asli artefak.',
    ],
    mobile: [
      'Gunakan tombol cepat atau slider untuk menentukan tawaran.',
      'Kumpulkan kekayaan tertinggi setelah Ronde 10.',
    ],
  },
  bestScoreLabel: 'Kekayaan Akhir',
};
