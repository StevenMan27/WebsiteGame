import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 13,
  slug: 'mental-math-blitz',
  title: 'Mental Math Blitz',
  tagline: 'Hitung cepat 5 tier adaptif dengan auto-submit instan, bonus +3 detik tiap 5 streak.',
  category: 'reflex',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'matematika',
    'math',
    'hitung',
    'cepat',
    'angka',
    'aritmatika',
    'blitz',
    'kalkulasi',
  ],
  controls: {
    desktop: [
      'Ketik angka jawaban langsung di keyboard (auto-submit saat tepat).',
      'Gunakan Backspace untuk menghapus atau Enter untuk lewati.',
    ],
    mobile: [
      'Gunakan numpad besar di layar untuk menjawab secepat mungkin.',
      'Pilih mode Sprint 60s (+3s/5 streak) atau Endless 3 Nyawa.',
    ],
  },
  bestScoreLabel: 'Skor Terbaik',
};
