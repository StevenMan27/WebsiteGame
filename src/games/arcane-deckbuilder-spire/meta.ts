import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 65,
  slug: 'arcane-deckbuilder-spire',
  title: 'Arcane Spire Deckbuilder',
  tagline: 'Daki menara sihir 3 Act (45 node) dengan 65+ kartu, 25 relik pasif, niat musuh jelas, dan Ascension 1-10.',
  category: 'marathon',
  duration: 'marathon',
  immersive: false,
  supportsSaveExport: true,
  keywords: ['deckbuilder', 'kartu', 'spire', 'roguelike', 'strategi', 'sihir', 'turn-based', 'marathon'],
  controls: {
    desktop: [
      'Klik kartu di tangan untuk memainkannya dengan Energi, lalu tekan Akhiri Giliran.',
      'Pilih node di peta cabang 3 Act, buka Compendium, dan gunakan Save di header.',
    ],
    mobile: [
      'Ketuk kartu untuk menyerang/bertahan dan ketuk tombol besar untuk navigasi node.',
      'Progres tersimpan otomatis setiap kali berpindah node di peta menara.',
    ],
  },
  bestScoreLabel: 'Ascension Terbaik',
};
