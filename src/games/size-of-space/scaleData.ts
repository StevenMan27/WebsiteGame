import { isNumberArray, isRecord, packSave, unpackSave } from '../../engine/save';
import { readStorageRaw, writeStorageRaw } from '../../engine/storage';

export type CategoryId = 'partikel' | 'makhluk' | 'teknologi' | 'bumi' | 'antariksa';

export type ArtId =
  | 'dust'
  | 'hair'
  | 'sand'
  | 'ant'
  | 'rice'
  | 'coin'
  | 'ball'
  | 'human'
  | 'tree'
  | 'iss'
  | 'stadium'
  | 'tower'
  | 'mountain'
  | 'city'
  | 'island'
  | 'map'
  | 'earth'
  | 'jupiter'
  | 'saturn'
  | 'moon'
  | 'sun'
  | 'orbit'
  | 'solar'
  | 'lightyear'
  | 'proxima'
  | 'nebula'
  | 'galaxy'
  | 'spiral'
  | 'cluster'
  | 'universe';

// One stop on the ruler. Primitives only, so a save stays tiny and easy to guard.
export interface ScaleObject {
  id: string;
  name: string;
  sizeM: number;
  sizeLabel: string;
  fact: string;
  category: CategoryId;
  art: ArtId;
  color: string;
}

export const CATEGORIES: ReadonlyArray<{ id: CategoryId; label: string }> = [
  { id: 'partikel', label: 'Partikel' },
  { id: 'makhluk', label: 'Makhluk hidup' },
  { id: 'teknologi', label: 'Manusia dan teknologi' },
  { id: 'bumi', label: 'Bumi' },
  { id: 'antariksa', label: 'Antariksa' },
];

// Thirty stops, about one order of magnitude each, debu sampai alam semesta teramati.
export const SCALE = [
  { id: 'debu', name: 'Sebutir debu', sizeM: 5e-5, sizeLabel: '50 mikrometer', fact: 'Debu rumah, campuran kulit dan serat.', category: 'partikel', art: 'dust', color: '#D9A066' },
  { id: 'rambut', name: 'Rambut manusia', sizeM: 8e-5, sizeLabel: '80 mikrometer', fact: 'Tumbuh sekitar satu sentimeter tiap bulan.', category: 'makhluk', art: 'hair', color: '#B08968' },
  { id: 'pasir', name: 'Sebutir pasir', sizeM: 5e-4, sizeLabel: '0,5 milimeter', fact: 'Butir kuarsa hasil erosi batu.', category: 'bumi', art: 'sand', color: '#C2A878' },
  { id: 'semut', name: 'Semut', sizeM: 4e-3, sizeLabel: '4 milimeter', fact: 'Kuat mengangkat 50 kali berat tubuhnya.', category: 'makhluk', art: 'ant', color: '#A9805B' },
  { id: 'beras', name: 'Sebutir beras', sizeM: 6e-3, sizeLabel: '6 milimeter', fact: 'Makanan pokok bagi separuh dunia.', category: 'makhluk', art: 'rice', color: '#E8DDB5' },
  { id: 'koin', name: 'Koin', sizeM: 2.4e-2, sizeLabel: '24 milimeter', fact: 'Alat tukar logam berusia ribuan tahun.', category: 'teknologi', art: 'coin', color: '#F5C451' },
  { id: 'bola', name: 'Bola sepak', sizeM: 2.2e-1, sizeLabel: '22 sentimeter', fact: 'Ringan, bulat, ditendang jutaan orang.', category: 'teknologi', art: 'ball', color: '#F5F1EA' },
  { id: 'manusia', name: 'Manusia', sizeM: 1.7, sizeLabel: '1,7 meter', fact: 'Kira-kira di tengah penggaris ini.', category: 'makhluk', art: 'human', color: '#7DB4D8' },
  { id: 'pohon', name: 'Pohon', sizeM: 30, sizeLabel: '30 meter', fact: 'Satu pohon menyerap karbon sepanjang hidup.', category: 'makhluk', art: 'tree', color: '#5FA777' },
  { id: 'iss', name: 'Stasiun luar angkasa', sizeM: 109, sizeLabel: '109 meter', fact: 'Mengelilingi Bumi tiap 90 menit.', category: 'teknologi', art: 'iss', color: '#CBD5E1' },
  { id: 'stadion', name: 'Stadion', sizeM: 300, sizeLabel: '300 meter', fact: 'Puluhan ribu orang, satu suara.', category: 'teknologi', art: 'stadium', color: '#7CC79A' },
  { id: 'menara', name: 'Burj Khalifa', sizeM: 828, sizeLabel: '828 meter', fact: 'Bangunan tertinggi yang pernah dibuat.', category: 'teknologi', art: 'tower', color: '#A5B4FC' },
  { id: 'everest', name: 'Gunung Everest', sizeM: 8.85e3, sizeLabel: '8,85 kilometer', fact: 'Puncak tertinggi di atas permukaan laut.', category: 'bumi', art: 'mountain', color: '#9C8A72' },
  { id: 'jakarta', name: 'Jakarta', sizeM: 3e4, sizeLabel: '30 kilometer', fact: 'Jutaan orang berbagi jalan yang sama.', category: 'teknologi', art: 'city', color: '#CBD5E1' },
  { id: 'jawa', name: 'Pulau Jawa', sizeM: 1.06e6, sizeLabel: '1.060 kilometer', fact: 'Pulau terpadat di dunia.', category: 'bumi', art: 'island', color: '#3F7A58' },
  { id: 'indonesia', name: 'Indonesia', sizeM: 5.1e6, sizeLabel: '5.100 kilometer', fact: 'Lebih dari tujuh belas ribu pulau.', category: 'bumi', art: 'map', color: '#7CC79A' },
  { id: 'bumi', name: 'Bumi', sizeM: 1.27e7, sizeLabel: '12.742 kilometer', fact: 'Satu-satunya rumah yang terbukti.', category: 'bumi', art: 'earth', color: '#3B82F6' },
  { id: 'jupiter', name: 'Jupiter', sizeM: 1.43e8, sizeLabel: '142.984 kilometer', fact: 'Badainya lebih lebar dari Bumi.', category: 'antariksa', art: 'jupiter', color: '#D9A066' },
  { id: 'saturnus', name: 'Saturnus', sizeM: 2.74e8, sizeLabel: '274.000 kilometer', fact: 'Cincinnya bongkahan es sebesar rumah.', category: 'antariksa', art: 'saturn', color: '#E8C88A' },
  { id: 'bulan', name: 'Jarak Bumi ke Bulan', sizeM: 3.84e8, sizeLabel: '384.400 kilometer', fact: 'Semua planet tata surya muat di sini.', category: 'antariksa', art: 'moon', color: '#C7C9D1' },
  { id: 'matahari', name: 'Matahari', sizeM: 1.39e9, sizeLabel: '1,39 juta kilometer', fact: 'Menampung 99,8 persen massa tata surya.', category: 'antariksa', art: 'sun', color: '#FCD34D' },
  { id: 'orbit', name: 'Orbit Bumi', sizeM: 3e11, sizeLabel: '300 juta kilometer', fact: 'Satu tahun, satu putaran penuh.', category: 'antariksa', art: 'orbit', color: '#7DB4D8' },
  { id: 'tatasurya', name: 'Tata surya', sizeM: 2.9e13, sizeLabel: '29 miliar kilometer', fact: 'Batas awan Oort, ujung pengaruh Matahari.', category: 'antariksa', art: 'solar', color: '#E0E7FF' },
  { id: 'tahuncahaya', name: 'Satu tahun cahaya', sizeM: 9.46e15, sizeLabel: '9,46 triliun kilometer', fact: 'Cahaya butuh setahun untuk menempuhnya.', category: 'antariksa', art: 'lightyear', color: '#FDE68A' },
  { id: 'proxima', name: 'Proxima Centauri', sizeM: 4e16, sizeLabel: '4,24 tahun cahaya', fact: 'Bintang terdekat selain Matahari.', category: 'antariksa', art: 'proxima', color: '#F472B6' },
  { id: 'orion', name: 'Nebula Orion', sizeM: 4.7e17, sizeLabel: '50 tahun cahaya', fact: 'Tempat bintang baru menyala.', category: 'antariksa', art: 'nebula', color: '#F472B6' },
  { id: 'bimasakti', name: 'Bima Sakti', sizeM: 9.5e20, sizeLabel: '100.000 tahun cahaya', fact: 'Rumah bagi ratusan miliar bintang.', category: 'antariksa', art: 'galaxy', color: '#A5B4FC' },
  { id: 'andromeda', name: 'Galaksi Andromeda', sizeM: 2.2e21, sizeLabel: '2,2 juta tahun cahaya', fact: 'Bisa dilihat mata tanpa teleskop.', category: 'antariksa', art: 'spiral', color: '#818CF8' },
  { id: 'virgo', name: 'Gugus Virgo', sizeM: 1.1e24, sizeLabel: '110 juta tahun cahaya', fact: 'Ribuan galaksi saling tarik-menarik.', category: 'antariksa', art: 'cluster', color: '#A78BFA' },
  { id: 'semesta', name: 'Alam semesta teramati', sizeM: 8.8e26, sizeLabel: '93 miliar tahun cahaya', fact: 'Batas cahaya yang berhasil sampai.', category: 'antariksa', art: 'universe', color: '#6366F1' },
] as const satisfies readonly ScaleObject[];

export const LAST = SCALE.length - 1;

// Nine landmarks for the number keys and the chip row, spread across the whole ruler.
export const MILESTONES: ReadonlyArray<{ index: number; label: string }> = [
  { index: 0, label: 'Debu' },
  { index: 7, label: 'Manusia' },
  { index: 9, label: 'Stasiun' },
  { index: 12, label: 'Everest' },
  { index: 15, label: 'Indonesia' },
  { index: 16, label: 'Bumi' },
  { index: 19, label: 'Bulan' },
  { index: 26, label: 'Bima Sakti' },
  { index: 29, label: 'Semesta' },
];

export interface SavedScale {
  v: 1;
  index: number;
  visited: number[];
  guideSeen: boolean;
}

const STORAGE_KEY = 'size-of-space';
const SAVE_VERSION = 1;

function isSavedScale(value: unknown): value is SavedScale {
  if (!isRecord(value) || value.v !== 1) return false;
  if (typeof value.index !== 'number' || !Number.isInteger(value.index) || value.index < 0 || value.index > LAST) return false;
  if (typeof value.guideSeen !== 'boolean') return false;
  if (!isNumberArray(value.visited, SCALE.length)) return false;
  return value.visited.every((n) => Number.isInteger(n) && n >= 0 && n <= LAST);
}

// Unpacks a checksummed save; a corrupt or missing save starts cleanly at debu.
export function loadSaved(): SavedScale {
  const data = unpackSave<SavedScale>(readStorageRaw(STORAGE_KEY), SAVE_VERSION, isSavedScale);
  if (!data) return { v: 1, index: 0, visited: [0], guideSeen: false };
  const visited = data.visited.includes(data.index) ? data.visited : [...data.visited, data.index];
  return { v: 1, index: data.index, visited, guideSeen: data.guideSeen };
}

export function saveState(state: SavedScale): void {
  writeStorageRaw(STORAGE_KEY, packSave(state, SAVE_VERSION));
}
