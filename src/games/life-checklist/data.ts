export type ChecklistCategoryId =
  | 'childhood'
  | 'career'
  | 'travel'
  | 'creativity'
  | 'social'
  | 'challenge';

export interface ChecklistCategory {
  id: ChecklistCategoryId;
  label: string;
  color: string;
}

export interface ChecklistItem {
  id: string;
  category: ChecklistCategoryId;
  title: string;
}

export const CHECKLIST_STORAGE_KEY = 'state_life-checklist';

export const CHECKLIST_CATEGORIES: readonly ChecklistCategory[] = [
  { id: 'childhood', label: 'Masa Kecil', color: '#2563EB' },
  { id: 'career', label: 'Pendidikan & Karier', color: '#059669' },
  { id: 'travel', label: 'Perjalanan', color: '#0284C7' },
  { id: 'creativity', label: 'Kreativitas', color: '#D97706' },
  { id: 'social', label: 'Sosial & Cinta', color: '#DC2626' },
  { id: 'challenge', label: 'Tantangan Unik', color: '#4F46E5' },
];

export const CHECKLIST_ITEMS: readonly ChecklistItem[] = [
  // Masa Kecil (11)
  { id: 'c01', category: 'childhood', title: 'Belajar mengendarai sepeda tanpa roda bantu' },
  { id: 'c02', category: 'childhood', title: 'Membuat benteng bantal dan selimut di ruang tamu' },
  { id: 'c03', category: 'childhood', title: 'Menerbangkan layang-layang hingga tinggi' },
  { id: 'c04', category: 'childhood', title: 'Berenang pertama kali di kolam atau laut' },
  { id: 'c05', category: 'childhood', title: 'Bermain hujan-hujanan sampai basah kuyup' },
  { id: 'c06', category: 'childhood', title: 'Menabung koin di celengan sampai penuh' },
  { id: 'c07', category: 'childhood', title: 'Begadang pertama kali menunggu pergantian tahun' },
  { id: 'c08', category: 'childhood', title: 'Memanjat pohon atau bukit kecil bersama teman' },
  { id: 'c09', category: 'childhood', title: 'Menonton film favorit lebih dari lima kali' },
  { id: 'c10', category: 'childhood', title: 'Memelihara hewan atau tanaman sendiri' },
  { id: 'c11', category: 'childhood', title: 'Merakit mainan balok atau model tanpa buku panduan' },

  // Pendidikan & Karier (11)
  { id: 'k01', category: 'career', title: 'Menyelesaikan buku non-fiksi tebal dari awal sampai akhir' },
  { id: 'k02', category: 'career', title: 'Menerima penghasilan pertama dari usaha sendiri' },
  { id: 'k03', category: 'career', title: 'Berpresentasi di depan lebih dari 20 orang' },
  { id: 'k04', category: 'career', title: 'Lulus jenjang pendidikan penting dengan bangga' },
  { id: 'k05', category: 'career', title: 'Menguasai satu keahlian baru yang berguna di dunia kerja' },
  { id: 'k06', category: 'career', title: 'Bekerja atau magang di lingkungan baru di luar zona nyaman' },
  { id: 'k07', category: 'career', title: 'Membuat proyek portofolio yang benar-benar selesai' },
  { id: 'k08', category: 'career', title: 'Mengajar atau membimbing seseorang hingga berhasil' },
  { id: 'k09', category: 'career', title: 'Mencapai target tabungan darurat pribadi' },
  { id: 'k10', category: 'career', title: 'Membaca kembali catatan lama dan melihat seberapa jauh berkembang' },
  { id: 'k11', category: 'career', title: 'Berani menolak peluang yang tidak sesuai nilai pribadi' },

  // Perjalanan (11)
  { id: 't01', category: 'travel', title: 'Menyaksikan matahari terbit langsung dari ketinggian' },
  { id: 't02', category: 'travel', title: 'Menyaksikan matahari terbenam di pinggir pantai' },
  { id: 't03', category: 'travel', title: 'Menaiki pesawat terbang untuk pertama kali' },
  { id: 't04', category: 'travel', title: 'Melakukan perjalanan darat jarak jauh dengan teman atau keluarga' },
  { id: 't05', category: 'travel', title: 'Berjalan-jalan sendirian di kota yang belum pernah dikunjungi' },
  { id: 't06', category: 'travel', title: 'Berkemah di alam terbuka dan tidur di dalam tenda' },
  { id: 't07', category: 'travel', title: 'Mencicipi kuliner khas daerah asing yang baru dikenal' },
  { id: 't08', category: 'travel', title: 'Naik kereta api malam melintasi provinsi' },
  { id: 't09', category: 'travel', title: 'Mengunjungi museum seni, sejarah, atau sains favorit' },
  { id: 't10', category: 'travel', title: 'Melihat langit penuh bintang jauh dari lampu kota' },
  { id: 't11', category: 'travel', title: 'Menginjakkan kaki di pulau baru lewat kapal laut' },

  // Kreativitas (11)
  { id: 'r01', category: 'creativity', title: 'Memasak satu hidangan lengkap untuk orang lain' },
  { id: 'r02', category: 'creativity', title: 'Menulis cerita pendek, puisi, atau esai pribadi' },
  { id: 'r03', category: 'creativity', title: 'Mengambil foto yang benar-benar membuat bangga' },
  { id: 'r04', category: 'creativity', title: 'Belajar memainkan satu lagu utuh dengan alat musik' },
  { id: 'r05', category: 'creativity', title: 'Menggambar atau melukis sesuatu dari imajinasi' },
  { id: 'r06', category: 'creativity', title: 'Membuat kue atau roti dari bahan mentah sendiri' },
  { id: 'r07', category: 'creativity', title: 'Menata ulang kamar atau ruang kerja sampai terasa segar' },
  { id: 'r08', category: 'creativity', title: 'Membuat video atau dokumentasi perjalanan singkat' },
  { id: 'r09', category: 'creativity', title: 'Memperbaiki barang rusak dengan tangan sendiri' },
  { id: 'r10', category: 'creativity', title: 'Menulis jurnal refleksi selama 7 hari berturut-turut' },
  { id: 'r11', category: 'creativity', title: 'Membagikan karya pribadi ke publik untuk pertama kali' },

  // Sosial & Cinta (11)
  { id: 's01', category: 'social', title: 'Menghabiskan malam tertawa tanpa henti bersama sahabat' },
  { id: 's02', category: 'social', title: 'Menulis surat atau pesan terima kasih tulus untuk orang tua' },
  { id: 's03', category: 'social', title: 'Menolong orang asing tanpa mengharapkan imbalan' },
  { id: 's04', category: 'social', title: 'Berteman akrab dengan seseorang dari latar budaya berbeda' },
  { id: 's05', category: 'social', title: 'Merasakan jatuh cinta yang tulus' },
  { id: 's06', category: 'social', title: 'Menghadiri konser musik atau pertunjukan langsung' },
  { id: 's07', category: 'social', title: 'Meminta maaf terlebih dahulu demi menjaga hubungan baik' },
  { id: 's08', category: 'social', title: 'Merayakan ulang tahun orang terdekat dengan kejutan kecil' },
  { id: 's09', category: 'social', title: 'Ikut kegiatan sukarela atau donasi sosial nyata' },
  { id: 's10', category: 'social', title: 'Menghubungi kembali teman lama yang sudah bertahun-tahun tak bicara' },
  { id: 's11', category: 'social', title: 'Mendengarkan curhat seseorang dengan penuh perhatian tanpa memotong' },

  // Tantangan Unik (11)
  { id: 'u01', category: 'challenge', title: 'Berlari sejauh 5 km tanpa berhenti' },
  { id: 'u02', category: 'challenge', title: 'Mencoba satu hari penuh tanpa membuka media sosial' },
  { id: 'u03', category: 'challenge', title: 'Mendaki gunung atau bukit hingga puncak' },
  { id: 'u04', category: 'challenge', title: 'Mandi air dingin atau berenang di air sejuk di pagi hari' },
  { id: 'u05', category: 'challenge', title: 'Mempelajari 100 kata dasar bahasa asing baru' },
  { id: 'u06', category: 'challenge', title: 'Mencicipi makanan ekstrem atau super pedas' },
  { id: 'u07', category: 'challenge', title: 'Menyelesaikan puzzle 1000 keping atau teka-teki rumit' },
  { id: 'u08', category: 'challenge', title: 'Menonton film di bioskop seorang diri' },
  { id: 'u09', category: 'challenge', title: 'Bangun jam 5 pagi selama seminggu berturut-turut' },
  { id: 'u10', category: 'challenge', title: 'Menanam satu pohon atau tanaman hingga berbuah/berbunga' },
  { id: 'u11', category: 'challenge', title: 'Berhasil menepati resolusi pribadi sepanjang satu bulan penuh' },
];

export const VALID_CHECKLIST_IDS: ReadonlySet<string> = new Set(
  CHECKLIST_ITEMS.map((item) => item.id)
);

export function getChecklistTitle(completed: number): string {
  if (completed >= 66) return 'Penguasa Checklist';
  if (completed >= 55) return 'Legenda Hidup';
  if (completed >= 40) return 'Veteran Kehidupan';
  if (completed >= 25) return 'Pemburu Cerita';
  if (completed >= 11) return 'Pengelana Muda';
  return 'Penjelajah Baru';
}

export function validateCheckedIds(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  const unique = new Set<string>();
  for (const entry of raw) {
    if (typeof entry === 'string' && VALID_CHECKLIST_IDS.has(entry)) {
      unique.add(entry);
    }
  }
  return Array.from(unique);
}
