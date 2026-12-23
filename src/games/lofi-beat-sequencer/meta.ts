import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 55,
  slug: 'lofi-beat-sequencer',
  title: 'Lo-Fi Beat Sequencer',
  tagline: 'Susun beat 16 langkah x 6 instrumen Web Audio murni dengan BPM, Swing, dan 4 preset.',
  category: 'sandbox',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['lofi', 'beat', 'sequencer', 'drum', 'musik', 'synth', 'step', 'loop'],
  controls: {
    desktop: [
      'Klik pad pada matriks 16×6 untuk mengaktifkan ketukan, tekan Spasi untuk Play/Stop.',
      'Atur BPM (60–180), Swing (0–35%), Mute, dan volume tiap instrumen.',
    ],
    mobile: [
      'Geser matriks secara horizontal untuk mengedit langkah 1–16.',
      'Gunakan 4 preset siap main atau tombol Randomize untuk inspirasi instan.',
    ],
  },
  bestScoreLabel: 'Pad Aktif',
};
