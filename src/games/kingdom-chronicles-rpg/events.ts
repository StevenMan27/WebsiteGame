export type PillarKey = 'kas' | 'pangan' | 'rakyat' | 'militer' | 'sains';
export type PillarDelta = Partial<Record<PillarKey, number>>;

export interface EventChoice {
  label: string;
  delta: PillarDelta;
  setFlag?: string;
  chainId?: string;
  logText: string;
}

export interface DynastyEvent {
  id: string;
  title: string;
  category: 'Wabah' | 'Diplomasi' | 'Pemberontakan' | 'Penemuan' | 'Perang' | 'Aliansi';
  text: string;
  minSeason?: number;
  requiresFlag?: string;
  left: EventChoice;
  right: EventChoice;
}

const DEFAULT_EVENT_DEF: DynastyEvent = {
  id: 'ev_plague_01', title: 'Batuk Pelabuhan', category: 'Wabah',
  text: 'Kapal dagang membawa demam misterius ke pelabuhan timur.',
  left: { label: 'Karantina total', delta: { kas: -12, rakyat: -4, pangan: -6, sains: 4 }, setFlag: 'plague_contained', chainId: 'ev_plague_02', logText: 'Pelabuhan ditutup sementara untuk menahan wabah.' },
  right: { label: 'Biarkan dagang jalan', delta: { kas: 14, rakyat: -14, pangan: -4 }, setFlag: 'plague_spread', chainId: 'ev_plague_02', logText: 'Kas penuh tetapi wabah menyebar ke kota dalam.' },
};

export const DEFAULT_EVENT: DynastyEvent = DEFAULT_EVENT_DEF;

const CORE_CHAINED_EVENTS: readonly DynastyEvent[] = [
  DEFAULT_EVENT_DEF,
  {
    id: 'ev_plague_02', title: 'Dewan Tabib', category: 'Wabah', requiresFlag: 'plague_spread',
    text: 'Tabib istana meminta dana besar untuk meramu obat penawar.',
    left: { label: 'Biayai penuh', delta: { kas: -14, rakyat: 12, sains: 10 }, setFlag: 'medicine_guild', logText: 'Serikat Tabib berdiri dan wabah teratasi.' },
    right: { label: 'Gunakan ramuan rakyat', delta: { rakyat: -6, pangan: -6, sains: 2 }, logText: 'Sebagian provinsi masih trauma.' },
  },
  {
    id: 'ev_diplo_01', title: 'Utusan Utara', category: 'Diplomasi',
    text: 'Kerajaan Utara menawarkan perjanjian gandum dengan imbalan peta bintang.',
    left: { label: 'Tukar peta bintang', delta: { pangan: 14, kas: 6, sains: -8 }, setFlag: 'north_pact', chainId: 'ev_alliance_01', logText: 'Kereta gandum tiba di ibu kota.' },
    right: { label: 'Tolak tegas', delta: { militer: 6, sains: 6, pangan: -6 }, logText: 'Rahasia astronomi tetap terjaga.' },
  },
  {
    id: 'ev_alliance_01', title: 'KTT Lintas Sungai', category: 'Aliansi', requiresFlag: 'north_pact',
    text: 'Tiga negara tetangga mengajak membentuk Dewan Damai abadi.',
    left: { label: 'Tanda tangani aliansi', delta: { kas: 10, rakyat: 10, militer: -6, sains: 8 }, setFlag: 'grand_alliance', logText: 'Aliansi Agung resmi dibentuk!' },
    right: { label: 'Jaga kedaulatan penuh', delta: { militer: 12, kas: -6, rakyat: 2 }, logText: 'Pasukan perbatasan disiagakan.' },
  },
  {
    id: 'ev_revolt_01', title: 'Mogok Pajak Garam', category: 'Pemberontakan',
    text: 'Petani pesisir menolak tarif garam baru yang memberatkan.',
    left: { label: 'Turunkan pajak', delta: { kas: -12, rakyat: 14, pangan: 6 }, setFlag: 'salt_peace', logText: 'Rakyat bersorak dan panen meningkat.' },
    right: { label: 'Kirim pasukan', delta: { kas: 10, rakyat: -14, militer: -6 }, setFlag: 'iron_fist', chainId: 'ev_revolt_02', logText: 'Kerusuhan ditekan dengan tangan besi.' },
  },
  {
    id: 'ev_revolt_02', title: 'Panji Pemberontak', category: 'Pemberontakan', requiresFlag: 'iron_fist',
    text: 'Bekas perwira memimpin milisi di perbukitan selatan.',
    left: { label: 'Tawarkan amnesti', delta: { rakyat: 10, militer: -4, kas: -8 }, logText: 'Pemberontak membubarkan diri secara damai.' },
    right: { label: 'Gempur markas', delta: { militer: -10, kas: -6, rakyat: -8 }, logText: 'Pemberontakan padam dengan korban besar.' },
  },
  {
    id: 'ev_sci_01', title: 'Kincir Angin Perunggu', category: 'Penemuan',
    text: 'Cendekiawan menawarkan cetak biru kincir penggiling otomatis.',
    left: { label: 'Bangun di 12 provinsi', delta: { kas: -14, pangan: 14, sains: 10 }, setFlag: 'bronze_age', chainId: 'ev_sci_02', logText: 'Produksi tepung berlipat ganda.' },
    right: { label: 'Simpan di arsip', delta: { kas: 4, sains: 4 }, logText: 'Rancangan dicatat untuk masa depan.' },
  },
  {
    id: 'ev_sci_02', title: 'Observatorium Agung', category: 'Penemuan', requiresFlag: 'bronze_age',
    text: 'Ilmuwan ingin membangun menara bintang di puncak barat.',
    left: { label: 'Resmikan proyek', delta: { kas: -16, sains: 18, rakyat: 6 }, setFlag: 'star_tower', logText: 'Observatorium menerangi era keemasan sains.' },
    right: { label: 'Fokus ke lumbung', delta: { pangan: 12, kas: 6, sains: -4 }, logText: 'Cadangan pangan nasional menggunung.' },
  },
  {
    id: 'ev_war_01', title: 'Kapal Besi di Horizon', category: 'Perang', minSeason: 12,
    text: 'Armada asing menuntut upeti tahunan dari ibu kota.',
    left: { label: 'Pertahankan pantai', delta: { militer: -10, kas: -8, rakyat: 8 }, setFlag: 'fleet_defended', logText: 'Meriam benteng mengusir armada asing.' },
    right: { label: 'Bayar upeti sementara', delta: { kas: -16, militer: 4, rakyat: -10 }, logText: 'Damai terbeli tetapi harga diri terluka.' },
  },
  {
    id: 'ev_war_02', title: 'Pembangunan Benteng Kembar', category: 'Perang', minSeason: 24,
    text: 'Jenderal mengusulkan benteng batu di celah pegunungan.',
    left: { label: 'Bangun benteng', delta: { kas: -14, militer: 16, pangan: -6 }, setFlag: 'twin_fort', logText: 'Perbatasan utara nyaris tak tertembus.' },
    right: { label: 'Perkuat diplomasi', delta: { kas: -6, rakyat: 8, sains: 6, militer: -6 }, logText: 'Batas wilayah disepakati lewat peta.' },
  },
];

interface ThemeSpec {
  cat: DynastyEvent['category'];
  prefix: string;
  actors: readonly string[];
  dilemmas: readonly { title: string; text: string; l: string; ld: PillarDelta; r: string; rd: PillarDelta }[];
}

const THEMES: readonly ThemeSpec[] = [
  {
    cat: 'Wabah', prefix: 'w',
    actors: ['Desa Barat', 'Kota Pelabuhan', 'Lembah Utara', 'Pasar Timur'],
    dilemmas: [
      { title: 'Hama Belalang', text: 'Awan belalang mengancam lumbung musim ini.', l: 'Bakar ladang terdampak', ld: { pangan: -8, kas: -4, rakyat: 4 }, r: 'Beri insentif tangkap', rd: { kas: -10, pangan: 8, rakyat: 6 } },
      { title: 'Sumur Keruh', text: 'Warga melaporkan mata air berbau belerang.', l: 'Gali saluran baru', ld: { kas: -9, rakyat: 10, sains: 4 }, r: 'Bagikan air bersih', rd: { pangan: -6, rakyat: 6, kas: -4 } },
      { title: 'Flu Musim Dingin', text: 'Kelelahan melanda garnisun dan buruh.', l: 'Liburkan pasar 3 hari', ld: { kas: -8, rakyat: 9, militer: 4 }, r: 'Tugaskan tabib', rd: { kas: -11, sains: 7, rakyat: 7 } },
      { title: 'Jamur Lumbung', text: 'Kelembapan merusak sebagian cadangan gandum.', l: 'Jemur & sortir', ld: { pangan: -5, rakyat: 4, sains: 3 }, r: 'Ganti impor baru', rd: { kas: -10, pangan: 10, rakyat: 2 } },
    ],
  },
  {
    cat: 'Diplomasi', prefix: 'd',
    actors: ['Kadipaten Selatan', 'Republik Kanal', 'Emirat Pasir', 'Federasi Bukit'],
    dilemmas: [
      { title: 'Pesta Pernikahan', text: 'Pangeran tetangga mengundang delegasi kerajaan.', l: 'Kirim hadiah emas', ld: { kas: -10, rakyat: 8, militer: 4 }, r: 'Kirim cendekiawan', rd: { kas: -4, sains: 8, rakyat: 3 } },
      { title: 'Sengketa Jembatan', text: 'Tarif melintas sungai memicu ketegangan.', l: 'Bagi hasil tol', ld: { kas: 6, rakyat: 6, pangan: 3 }, r: 'Bangun jembatan baru', rd: { kas: -12, rakyat: 9, sains: 5 } },
      { title: 'Pertukaran Pelajar', text: 'Kampus tetangga ingin berbagi naskah teknik.', l: 'Terima 40 pelajar', ld: { kas: -6, sains: 12, rakyat: 5 }, r: 'Kirim perwira saja', rd: { militer: 8, sains: 4, kas: -3 } },
      { title: 'Batas Hutan Kayu', text: 'Penebang kedua negeri berebut lahan timber.', l: 'Tetapkan kuota bersama', ld: { kas: 5, pangan: 5, rakyat: 5 }, r: 'Klaim sepihak', rd: { kas: 10, militer: -6, rakyat: -4 } },
    ],
  },
  {
    cat: 'Pemberontakan', prefix: 'r',
    actors: ['Serikat Penambang', 'Komune Dermaga', 'Petani Lereng', 'Klan Perbatasan'],
    dilemmas: [
      { title: 'Tuntutan Upah', text: 'Pekerja meminta bayaran setara panen.', l: 'Setujui kenaikan', ld: { kas: -10, rakyat: 12, pangan: 4 }, r: 'Tunda satu musim', rd: { kas: 8, rakyat: -10, militer: 2 } },
      { title: 'Pamflet Rahasia', text: 'Selebaran menyindir pajak istana.', l: 'Dialog terbuka', ld: { rakyat: 8, sains: 4, kas: -4 }, r: 'Sensor ketat', rd: { rakyat: -9, militer: 6, kas: 3 } },
      { title: 'Penyelundupan Gandum', text: 'Gudang gelap ditemukan di pinggir kota.', l: 'Bagikan ke warga', ld: { pangan: 8, rakyat: 10, kas: -6 }, r: 'Sita untuk kas', rd: { kas: 12, rakyat: -7, militer: 3 } },
      { title: 'Iuran Jalan Raya', text: 'Pedagang kecil protes biaya masuk pasar.', l: 'Hapus biaya kecil', ld: { kas: -7, rakyat: 10, pangan: 5 }, r: 'Wajibkan tetap', rd: { kas: 11, rakyat: -9 } },
    ],
  },
  {
    cat: 'Penemuan', prefix: 's',
    actors: ['Bengkel Ibu Kota', 'Akademi Sungai', 'Menara Jam', 'Galangan Laut'],
    dilemmas: [
      { title: 'Lensa Kaca Jernih', text: 'Pengrajin membuat teleskop jarak jauh.', l: 'Danai produksi massal', ld: { kas: -10, sains: 12, militer: 5 }, r: 'Pakai di istana', rd: { sains: 6, kas: -3, rakyat: 2 } },
      { title: 'Pupuk Mineral', text: 'Kimiawan meracik penyubur tanah baru.', l: 'Terapkan nasional', ld: { kas: -9, pangan: 14, sains: 7 }, r: 'Uji di 1 provinsi', rd: { kas: -3, pangan: 6, sains: 4 } },
      { title: 'Mesin Cetak Kayu', text: 'Literasi rakyat dapat melonjak cepat.', l: 'Cetak buku rakyat', ld: { kas: -8, sains: 10, rakyat: 9 }, r: 'Cetak aturan pajak', rd: { kas: 10, sains: 3, rakyat: -5 } },
      { title: 'Kompas Magnetik', text: 'Pelaut siap menjelajah rute baru.', l: 'Biayai ekspedisi', ld: { kas: -11, sains: 11, pangan: 6 }, r: 'Jual lisensi', rd: { kas: 14, sains: -4, rakyat: 2 } },
    ],
  },
  {
    cat: 'Perang', prefix: 'm',
    actors: ['Pos Utara', 'Teluk Selatan', 'Celah Batu', 'Benteng Timur'],
    dilemmas: [
      { title: 'Patroli Bajak Laut', text: 'Kapal perompak mengganggu ekspor sutra.', l: 'Kirim armada tempur', ld: { kas: -8, militer: 8, rakyat: 6 }, r: 'Kawal dagang saja', rd: { kas: -4, pangan: 4, militer: -3 } },
      { title: 'Latihan Gabungan', text: 'Panglima mengusulkan manuver musim ini.', l: 'Gelarkan penuh', ld: { kas: -9, militer: 12, pangan: -4 }, r: 'Latihan hemat', rd: { kas: -3, militer: 5, rakyat: 2 } },
      { title: 'Ransum Darurat', text: 'Pasukan meminta peningkatan logistik.', l: 'Tambah jatah pangan', ld: { pangan: -9, militer: 10, rakyat: 3 }, r: 'Beri bonus koin', rd: { kas: -9, militer: 9 } },
      { title: 'Menara Pengawas', text: 'Bukit perbatasan masih rawan penyusup.', l: 'Bangun 3 menara', ld: { kas: -10, militer: 11, sains: 3 }, r: 'Sewa pengintai', rd: { kas: -6, militer: 6, rakyat: 2 } },
    ],
  },
];

function cleanDelta(raw: PillarDelta): PillarDelta {
  const out: PillarDelta = {};
  for (const k of ['kas', 'pangan', 'rakyat', 'militer', 'sains'] as const) {
    const v = raw[k];
    if (typeof v === 'number' && Number.isFinite(v) && v !== 0) out[k] = v;
  }
  return out;
}

// 10 core chained events + 80 themed procedural-authored events = 90 events total
const GENERATED_EVENTS: readonly DynastyEvent[] = THEMES.flatMap((theme) =>
  theme.dilemmas.flatMap((d, di) =>
    theme.actors.map((actor, ai) => ({
      id: `ev_${theme.prefix}_${di}_${ai}`,
      title: `${d.title} (${actor})`,
      category: theme.cat,
      text: `${d.text} Laporan masuk dari ${actor}.`,
      left: { label: d.l, delta: cleanDelta(d.ld), logText: `${actor}: memilih "${d.l}".` },
      right: { label: d.r, delta: cleanDelta(d.rd), logText: `${actor}: memilih "${d.r}".` },
    })),
  ),
);

export const ALL_EVENTS: readonly DynastyEvent[] = [...CORE_CHAINED_EVENTS, ...GENERATED_EVENTS];
export const EVENT_COUNT = ALL_EVENTS.length;
