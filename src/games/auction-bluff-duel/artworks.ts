export interface Artwork {
  id: string;
  title: string;
  origin: string;
  year: string;
  trueValue: number;
  hint: string;
  palette: [string, string, string];
  motif: 'sun' | 'grid' | 'waves' | 'peak' | 'prism' | 'spiral';
}

export const ARTWORKS: readonly Artwork[] = [
  { id: 'a1', title: 'Komposisi Biru Utara', origin: 'Rotterdam', year: '1928', trueValue: 48000, hint: 'Cat minyak asli pada kanvas linen.', palette: ['#EFF6FF', '#2563EB', '#FBBF24'], motif: 'grid' },
  { id: 'a2', title: 'Pagi di Teluk Timur', origin: 'Bandung', year: '1964', trueValue: 22000, hint: 'Gaya impresionis tropis koleksi pribadi.', palette: ['#FEF3C7', '#0284C7', '#EA580C'], motif: 'sun' },
  { id: 'a3', title: 'Gelombang Perak IV', origin: 'Kyoto', year: '1981', trueValue: 36000, hint: 'Cetak kayu edisi terbatas nomor 3/20.', palette: ['#E0F2FE', '#0F172A', '#38BDF8'], motif: 'waves' },
  { id: 'a4', title: 'Prisma Senja', origin: 'Milan', year: '1973', trueValue: 29000, hint: 'Sertifikat galeri lengkap, kondisi prima.', palette: ['#FEE2E2', '#DC2626', '#1D4ED8'], motif: 'prism' },
  { id: 'a5', title: 'Puncak Tanpa Nama', origin: 'Zurich', year: '1952', trueValue: 41000, hint: 'Karya awal pelukis pegunungan Alpen.', palette: ['#F1F5F9', '#334155', '#60A5FA'], motif: 'peak' },
  { id: 'a6', title: 'Spiral Kinetik No. 9', origin: 'Wina', year: '1991', trueValue: 18500, hint: 'Akrilik geometris bergaya minimalis.', palette: ['#F0FDF4', '#16A34A', '#0F172A'], motif: 'spiral' },
  { id: 'a7', title: 'Jendela Kaca Kobalt', origin: 'Lyon', year: '1935', trueValue: 54000, hint: 'Pernah dipamerkan di balai kota Lyon.', palette: ['#DBEAFE', '#1E3A8A', '#F59E0B'], motif: 'grid' },
  { id: 'a8', title: 'Matahari Retak', origin: 'Yogyakarta', year: '1978', trueValue: 26500, hint: 'Tekstur tebal dengan pisau palet.', palette: ['#FEF9C3', '#B45309', '#DC2626'], motif: 'sun' },
  { id: 'a9', title: 'Ombak Hitam Kecil', origin: 'Osaka', year: '1969', trueValue: 31000, hint: 'Tinta sumi asli di kertas washi.', palette: ['#F8FAFC', '#1E293B', '#94A3B8'], motif: 'waves' },
  { id: 'a10', title: 'Tiga Segitiga Emas', origin: 'Berlin', year: '1986', trueValue: 15000, hint: 'Reproduksi seniman dengan tanda tangan.', palette: ['#FFFBEB', '#D97706', '#0F172A'], motif: 'prism' },
  { id: 'a11', title: 'Punggungan Kabut', origin: 'Oslo', year: '1947', trueValue: 44000, hint: 'Palet dingin khas periode pasca-perang.', palette: ['#E2E8F0', '#0F766E', '#1E293B'], motif: 'peak' },
  { id: 'a12', title: 'Pusaran Tinta Biru', origin: 'Seoul', year: '2004', trueValue: 24000, hint: 'Karya kontemporer sedang naik daun.', palette: ['#EFF6FF', '#1D4ED8', '#0EA5E9'], motif: 'spiral' },
  { id: 'a13', title: 'Studi Kotak Merah', origin: 'Amsterdam', year: '1931', trueValue: 61000, hint: 'Ditemukan di loteng rumah kolektor.', palette: ['#FFFFFF', '#DC2626', '#0F172A'], motif: 'grid' },
  { id: 'a14', title: 'Cahaya Pasar Subuh', origin: 'Ubud', year: '1975', trueValue: 33500, hint: 'Pigmen alami dengan bingkai jati asli.', palette: ['#FFEDD5', '#C2410C', '#16A34A'], motif: 'sun' },
  { id: 'a15', title: 'Arus Laut Dalam', origin: 'Lisbon', year: '1959', trueValue: 27000, hint: 'Catatan provenance sedikit pudar.', palette: ['#ECFEFF', '#0369A1', '#0F172A'], motif: 'waves' },
  { id: 'a16', title: 'Faset Kristal II', origin: 'Praha', year: '1988', trueValue: 19500, hint: 'Karya kubisme modern berbingkai logam.', palette: ['#F1F5F9', '#2563EB', '#EAB308'], motif: 'prism' },
  { id: 'a17', title: 'Tebing Angin', origin: 'Edinburgh', year: '1942', trueValue: 46500, hint: 'Langka, hanya dua karya tersisa dari seri ini.', palette: ['#F8FAFC', '#475569', '#0D9488'], motif: 'peak' },
  { id: 'a18', title: 'Gema Lingkaran', origin: 'Madrid', year: '1999', trueValue: 21000, hint: 'Cat semprot dan minyak pada panel kayu.', palette: ['#FEF2F2', '#991B1B', '#F59E0B'], motif: 'spiral' },
  { id: 'a19', title: 'Matriks Beton', origin: 'Tokyo', year: '1971', trueValue: 39000, hint: 'Seri arsitektural bruto yang dicari kolektor.', palette: ['#E2E8F0', '#0F172A', '#2563EB'], motif: 'grid' },
  { id: 'a20', title: 'Horizon Tembaga', origin: 'Jakarta', year: '1983', trueValue: 32000, hint: 'Kondisi mulus dengan stempel galeri.', palette: ['#FEF3C7', '#92400E', '#0284C7'], motif: 'sun' },
];
