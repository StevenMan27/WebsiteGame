import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 44,
  slug: 'sound-wave-lab',
  title: 'Sound Wave Synth',
  tagline: 'Mainkan piano polifonik 1 oktaf, ubah bentuk gelombang, dan amati osiloskop 60 FPS.',
  category: 'sandbox',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['synth', 'piano', 'gelombang', 'osiloskop', 'wave', 'frekuensi', 'musik', 'audio'],
  controls: {
    desktop: [
      'Gunakan mouse atau keyboard (A W S E D F T G Y H U J K) untuk memainkan nada C4–C5.',
      'Pilih bentuk gelombang, atur Oktaf, Detune, dan Low-Pass Filter secara real-time.',
    ],
    mobile: [
      'Ketuk atau tahan tuts piano sentuh di layar.',
      'Amati perubahan bentuk gelombang langsung di layar osiloskop atas.',
    ],
  },
  bestScoreLabel: 'Nada Dimainkan',
};
