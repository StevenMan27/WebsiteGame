import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 54,
  slug: 'rhythm-pulse-tapper',
  title: 'Rhythm Pulse Tapper',
  tagline: 'Ketuk cincin ritme tepat pada ketukan 4 track (90–150 BPM) dengan jam AudioContext presisi.',
  category: 'physics',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['ritme', 'rhythm', 'musik', 'beat', 'ketukan', 'bpm', 'tap', 'timing'],
  controls: {
    desktop: [
      'Tekan D, F, J, K atau klik target saat cincin biru menyusut tepat ke inti lingkaran.',
      'PERFECT <= ±45 ms, GOOD <= ±105 ms.',
    ],
    mobile: [
      'Ketuk langsung salah satu dari 4 jalur lingkaran tepat di ketukan.',
      'Raih Grade S dengan akurasi tinggi dan kombo panjang.',
    ],
  },
  bestScoreLabel: 'Skor Ritme',
};
