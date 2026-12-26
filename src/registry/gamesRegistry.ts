import { lazy } from 'react';
import type { ComponentType } from 'react';
import type { GameMeta, GameModule, Category, ShellKind, Priority, Duration } from './types';

type GameLoader = () => Promise<{ default: ComponentType }>;

const Empty: ComponentType = () => null;
const ADDED = '2026-12-26';
const VERSION = '2.0.0';

function entry(
  slug: string,
  name: string,
  tagline: string,
  description: string,
  category: Category,
  shell: ShellKind,
  priority: Priority,
  batch: number,
  duration: Duration,
  controls: GameMeta['controls'],
  options: { audio?: boolean; keyboard?: boolean; touch?: boolean; hero?: boolean } = {},
  load?: GameLoader,
): GameModule {
  const meta: GameMeta = {
    slug,
    name,
    tagline,
    description,
    category,
    shell,
    priority,
    batch,
    cover: `images/covers/${slug}.webp`,
    ...(options.hero ? { hero: `images/heroes/${slug}.webp` } : {}),
    controls,
    duration,
    hasAudio: options.audio ?? true,
    supportsKeyboard: options.keyboard ?? true,
    supportsTouch: options.touch ?? true,
    addedAt: ADDED,
    version: VERSION,
  };
  const Component = load ? lazy(load) : Empty;
  return load ? { meta, Component, load } : { meta, Component };
}

export const GAMES: readonly GameModule[] = [
  entry('size-of-space', 'Skala', 'Dari sebutir debu ke seluruh semesta.', 'Geser satu penggaris raksasa dari atom ke galaksi dan rasakan betapa sempitnya tempat kita.', 'ruang', 'immersive', 'A', 1, 'medium', [{ action: 'Zoom', keys: ['Gulir', 'Cubit'] }, { action: 'Pilih objek', keys: ['Klik', 'Ketuk'] }], { hero: true }, () => import('../games/size-of-space/index')),
  entry('the-deep-sea', 'Kedalaman', 'Turun 11 km, temui yang tanpa cahaya.', 'Turuni palung laut lapis demi lapis dan bertemu makhluk yang hidup tanpa cahaya matahari.', 'ruang', 'immersive', 'A', 1, 'medium', [{ action: 'Turun', keys: ['Gulir', 'Seret'] }], { hero: true }, () => import('../games/the-deep-sea/index')),
  entry('kinetic-sand-sandbox', 'Pasir', 'Tumpahkan, bakar, beku, larutkan.', 'Kotak pasir fisika partikel: tuang pasir, nyalakan api, bekukan air, dan lihat reaksi berantai.', 'alam', 'immersive', 'A', 1, 'medium', [{ action: 'Gambar partikel', keys: ['Seret', 'Sentuh'] }, { action: 'Pilih elemen', keys: ['1-9'] }], { hero: true }, () => import('../games/kinetic-sand-sandbox/index')),
  entry('campur', 'Campur', 'Dua masuk, satu keluar. Selamanya.', 'Gabungkan dua benda sederhana menjadi benda baru, lalu campur lagi sampai muncul kejutan.', 'kreasi', 'immersive', 'A', 7, 'long', [{ action: 'Pilih benda', keys: ['Klik', 'Ketuk'] }, { action: 'Campur', keys: ['Seret', 'Tombol'] }], { hero: true }, () => import('../games/campur/index')),
  entry('kata-lima-huruf', 'Kata', 'Satu kata, lima huruf, enam nyawa.', 'Tebak kata lima huruf dalam enam percobaan dengan petunjuk warna yang jujur.', 'kata', 'studio', 'A', 1, 'quick', [{ action: 'Ketik huruf', keys: ['A-Z'] }, { action: 'Kirim', keys: ['Enter'] }], {}, () => import('../games/kata-lima-huruf/index')),
  entry('rhythm-pulse-tapper', 'Denyut', 'Ikuti irama, jangan lewat.', 'Ketuk nada yang jatuh tepat di garis waktu dan jaga kombo tetap hidup.', 'refleks', 'studio', 'A', 1, 'quick', [{ action: 'Ketuk', keys: ['D', 'F', 'J', 'K'] }], {}, () => import('../games/rhythm-pulse-tapper/index')),
  entry('pixel-valley-sim', 'Lembah', 'Kebun, ternak, dan tetangga.', 'Kelola sepetak lembah: tanam, panen, rawat ternak, dan bangun rumah yang nyaman.', 'cerita', 'studio', 'A', 1, 'long', [{ action: 'Pilih petak', keys: ['Klik', 'Ketuk'] }, { action: 'Aksi', keys: ['Spasi'] }], {}, () => import('../games/pixel-valley-sim/index')),
  entry('dark-patterns-museum', 'Museum Gelap', 'Koleksi trik desain yang merugikanmu.', 'Galeri interaktif berisi pola desain manipulatif dan cara mengenalinya sebelum kena.', 'refleksi', 'reader', 'A', 1, 'medium', [{ action: 'Jelajah', keys: ['Gulir', 'Panah'] }], { audio: false }),
  entry('space-elevator', 'Lift ke Langit', 'Naik 36.000 km dengan satu tombol.', 'Naiki lift luar angkasa melewati awan, orbit rendah, dan sabuk radiasi tanpa kehilangan tekanan.', 'ruang', 'immersive', 'A', 2, 'medium', [{ action: 'Naik', keys: ['Tahan Spasi', 'Tahan'] }], { hero: true }),
  entry('boids-flock-simulator', 'Kawanan', 'Seribu burung, tiga aturan sederhana.', 'Atur tiga aturan dasar dan saksikan kawanan burung membentuk pola yang tak pernah sama.', 'alam', 'immersive', 'A', 2, 'medium', [{ action: 'Ganggu kawanan', keys: ['Klik', 'Seret'] }], { hero: true }),
  entry('sudoku-smart-grid', 'Sembilan', 'Isi 81 kotak tanpa berpikir dua kali.', 'Sudoku dengan catatan pensil, sorotan otomatis, dan petunjuk terbatas untuk tiga tingkat kesulitan.', 'pikiran', 'studio', 'A', 2, 'long', [{ action: 'Isi angka', keys: ['1-9'] }, { action: 'Tandai', keys: ['N'] }]),
  entry('brick-breaker-overdrive', 'Pecah', 'Bola, papan, batu bata.', 'Breakout dengan papan responsif, bata berlapis, dan tempo yang makin cepat tiap level.', 'refleks', 'immersive', 'A', 2, 'medium', [{ action: 'Gerak', keys: ['Panah', 'A D'] }, { action: 'Luncurkan', keys: ['Spasi'] }]),
  entry('kingdom-chronicles-rpg', 'Kerajaan', 'Bangun dinasti, jangan biarkan runtuh.', 'Ambil keputusan kerajaan, kelola pajak dan rakyat, lalu lihat dinastimu bertahan atau jatuh.', 'cerita', 'studio', 'A', 2, 'long', [{ action: 'Pilih', keys: ['Klik', '1-4'] }]),
  entry('printing-money', 'Cetak Uang', 'Semakin banyak, semakin tidak berharga.', 'Cetak uang sebanyak mungkin sambil menjaga inflasi, kepercayaan, dan harga barang tetap masuk akal.', 'kreasi', 'studio', 'A', 2, 'medium', [{ action: 'Cetak', keys: ['Spasi', 'Klik'] }]),
  entry('lofi-beat-sequencer', 'Irama', 'Empat ketuk, satu suasana.', 'Susun pola drum, bass, dan akor sederhana lalu dengarkan satu putaran lo-fi yang menenangkan.', 'kreasi', 'studio', 'A', 2, 'medium', [{ action: 'Nyalakan langkah', keys: ['Klik', 'Spasi'] }]),
  entry('asteroid-impact-lab', 'Hantaman', 'Jatuhkan batu, lihat kotanya.', 'Atur ukuran, sudut, dan kecepatan asteroid lalu saksikan energi tumbukan terhadap kota kecil.', 'ruang', 'studio', 'B', 2, 'quick', [{ action: 'Luncurkan', keys: ['Spasi', 'Klik'] }]),
  entry('earth-speed', 'Seberapa Cepat Kita', 'Bumi bergerak. Kamu juga, diam-diam.', 'Lihat kecepatanmu terhadap pusat Bumi, Matahari, dan galaksi hanya dengan berdiri diam.', 'ruang', 'studio', 'B', 3, 'quick', [{ action: 'Ubah tempat', keys: ['Klik', 'Ketuk'] }]),
  entry('universe-forecast', 'Prakiraan Semesta', 'Cuaca besok, diukur dalam miliar tahun.', 'Ramalan cuaca kosmik yang serius secara fisika dan konyol secara tampilan.', 'ruang', 'reader', 'B', 3, 'quick', [{ action: 'Ganti hari', keys: ['Klik', 'Panah'] }], { audio: false }),
  entry('paper-fold-to-moon', 'Lipat ke Bulan', '42 kali lipat, sampai menyentuh Bulan.', 'Lipat selembar kertas dan lihat ketebalannya menyalip gunung, atmosfer, lalu Bulan.', 'ruang', 'immersive', 'B', 3, 'quick', [{ action: 'Lipat', keys: ['Spasi', 'Klik'] }]),
  entry('zero-g-lander', 'Pendarat', 'Turun tanpa gravitasi, tanpa panik.', 'Kendalikan pendarat di medan gravitasi rendah dengan bahan bakar terbatas dan pendaratan lembut.', 'ruang', 'immersive', 'B', 3, 'medium', [{ action: 'Dorong', keys: ['Spasi', 'Panah'] }]),
  entry('gravity-slingshot', 'Ketapel Gravitasi', 'Manfaatkan planet, jangan tabrak.', 'Rencanakan lintasan roket yang memanfaatkan gravitasi planet untuk mencapai target.', 'ruang', 'immersive', 'B', 3, 'medium', [{ action: 'Arahkan', keys: ['Seret', 'Panah'] }]),
  entry('galactic-merchant-odyssey', 'Kapal Dagang', 'Beli murah, jual mahal antar bintang.', 'Bawa kargo antar planet, hitung bahan bakar, dan hindari perompak di rute dagang.', 'ruang', 'studio', 'B', 3, 'long', [{ action: 'Pilih rute', keys: ['Klik', '1-6'] }]),
  entry('game-of-life-studio', 'Sel', 'Aturan yang lahirkan pola tak terduga.', 'Taman automata seluler: gambar sel awal, pilih aturan, dan simpan pola favoritmu.', 'alam', 'studio', 'B', 3, 'medium', [{ action: 'Gambar sel', keys: ['Klik', 'Seret'] }, { action: 'Jalan', keys: ['Spasi'] }]),
  entry('double-pendulum-chaos', 'Ayun', 'Dua bandul, satu kekacauan.', 'Dua bandul ganda dengan sudut hampir sama yang perlahan berpisah total karena kekacauan.', 'alam', 'immersive', 'B', 3, 'quick', [{ action: 'Seret bandul', keys: ['Seret', 'Panah'] }]),
  entry('sound-wave-lab', 'Getar', 'Lihat suara sebelum kamu dengar.', 'Campur dua gelombang, ubah frekuensi dan amplitudo, lalu lihat bentuk interferensinya.', 'alam', 'studio', 'B', 3, 'quick', [{ action: 'Ubah nilai', keys: ['Panah'] }]),
  entry('mastermind-codebreaker', 'Kode', 'Empat warna, sepuluh tebakan.', 'Tebak kombinasi empat warna dengan petunjuk pin hitam dan putih yang jujur.', 'pikiran', 'studio', 'B', 4, 'quick', [{ action: 'Isi warna', keys: ['1-8'] }, { action: 'Kirim', keys: ['Enter'] }]),
  entry('nonogram-matrix', 'Pola', 'Angka di tepi, gambar di tengah.', 'Picross 10 kali 10: petunjuk baris dan kolom menentukan gambar piksel yang tersembunyi.', 'pikiran', 'studio', 'B', 4, 'medium', [{ action: 'Isi', keys: ['Klik', 'Seret'] }, { action: 'Tandai', keys: ['Klik kanan', 'X'] }]),
  entry('lights-out-grid', 'Padam', 'Matikan semua, satu klik ubah lima.', 'Matikan semua lampu dengan menekan kotak yang mengubah tetangganya, dijamin selalu bisa selesai.', 'pikiran', 'studio', 'B', 4, 'quick', [{ action: 'Tekan kotak', keys: ['Klik', 'Ketuk'] }]),
  entry('sokoban-warehouse', 'Gudang', 'Dorong kotak, jangan terjepit.', 'Dorong semua kotak ke target di gudang sempit dengan level yang dijamin bisa diselesaikan.', 'pikiran', 'studio', 'B', 4, 'medium', [{ action: 'Gerak', keys: ['Panah', 'WASD'] }, { action: 'Urungkan', keys: ['Z'] }]),
  entry('tower-of-hanoi-speedrun', 'Menara', 'Pindahkan 8 cakram, secepat mungkin.', 'Pindahkan menara cakram dari tiang kiri ke kanan dengan jumlah langkah seminimal mungkin.', 'pikiran', 'studio', 'B', 4, 'quick', [{ action: 'Pilih tiang', keys: ['1-3', 'Klik'] }]),
  entry('laser-mirror-labyrinth', 'Pantul', 'Arahkan cahaya ke target.', 'Putar cermin di labirin untuk memantulkan sinar laser hingga mengenai semua target.', 'pikiran', 'studio', 'B', 4, 'medium', [{ action: 'Putar cermin', keys: ['Klik', 'R'] }]),
  entry('circuit-flow-connect', 'Sirkuit', 'Sambungkan semua, tanpa putus.', 'Putar potongan kabel agar sumber daya mengalir ke semua lampu sebelum waktu habis.', 'pikiran', 'studio', 'B', 4, 'medium', [{ action: 'Putar', keys: ['Klik', 'Ketuk'] }]),
  entry('hex-territory-capture', 'Wilayah', 'Re but enam sisi, ambil lebih banyak.', 'Permainan papan heksagonal: klaim wilayah dengan rantai batu yang saling terhubung.', 'pikiran', 'studio', 'B', 4, 'medium', [{ action: 'Pasang batu', keys: ['Klik', 'Ketuk'] }]),
  entry('sliding-2048-plus', 'Geser', 'Gabungkan angka sampai 2048.', 'Geser ubin angka, gabungkan yang sama, dan bertahan sampai papan penuh.', 'pikiran', 'studio', 'B', 4, 'quick', [{ action: 'Geser', keys: ['Panah', 'WASD'] }]),
  entry('minesweeper-tactical', 'Ranah', 'Bersihkan ladang ranjau dengan logika.', 'Sapu ranjau dengan klik pertama yang dijamin aman dan area tiga kali tiga kosong.', 'pikiran', 'studio', 'B', 4, 'medium', [{ action: 'Buka', keys: ['Klik', 'Ketuk'] }, { action: 'Bendera', keys: ['Klik kanan', 'F'] }]),
  entry('aim-trainer-micro', 'Bidik', '30 detik, seberapa akurat?', 'Latihan membidik target yang muncul cepat, dengan skor akurasi dan reaksi per sesi.', 'refleks', 'immersive', 'B', 5, 'quick', [{ action: 'Bidik', keys: ['Klik', 'Ketuk'] }]),
  entry('millisecond-reflex', 'Milidetik', 'Secepat apa kamu bereaksi?', 'Tunggu warna berubah lalu tekan secepat mungkin, tanpa mendahului.', 'refleks', 'studio', 'B', 5, 'quick', [{ action: 'Reaksi', keys: ['Spasi', 'Ketuk'] }]),
  entry('peripheral-vision-radar', 'Pinggir', 'Lihat tanpa menoleh.', 'Jaga pandangan di tengah sambil menangkap target yang muncul di sudut pandang.', 'refleks', 'immersive', 'B', 5, 'quick', [{ action: 'Tangkap', keys: ['Klik', 'Ketuk'] }]),
  entry('chimp-memory-grid', 'Ingat', 'Ingat posisi, ulangi urutan.', 'Angka di kotak hilang satu per satu; klik ulang dari angka terkecil ke terbesar.', 'refleks', 'studio', 'B', 5, 'quick', [{ action: 'Pilih kotak', keys: ['Klik', '1-9'] }]),
  entry('micro-drift-circuit', 'Drift', 'Belok sempit, jangan melintir.', 'Balap mobil kecil dari atas di sirkuit sempit; jaga kecepatan tanpa menabrak.', 'refleks', 'immersive', 'B', 5, 'medium', [{ action: 'Kemudi', keys: ['Panah', 'A D'] }, { action: 'Gas', keys: ['Spasi'] }]),
  entry('draw-a-perfect-circle', 'Lingkar', 'Satu garis, satu nyawa.', 'Gambar satu lingkaran dengan satu tarikan dan lihat seberapa dekat kamu dengan bentuk sempurna.', 'refleks', 'studio', 'B', 5, 'quick', [{ action: 'Gambar', keys: ['Seret', 'Sentuh'] }]),
  entry('sequence-echo', 'Gema', 'Ulangi pola cahaya.', 'Simon says dengan empat warna: ikuti urutan cahaya yang semakin panjang.', 'refleks', 'studio', 'B', 5, 'quick', [{ action: 'Pilih warna', keys: ['1-4', 'Klik'] }]),
  entry('stroop-color-clash', 'Warna', 'Baca kata, bukan warnanya.', 'Pilih warna tinta, bukan kata yang tertulis, secepat mungkin dan tanpa salah.', 'refleks', 'studio', 'B', 5, 'quick', [{ action: 'Pilih warna', keys: ['1-4', 'Klik'] }]),
  entry('speed-typing-terminal', 'Ketik', 'Ukur kecepatan jari.', 'Ketik kalimat Indonesia yang muncul di terminal dan lihat kata per menit serta akurasimu.', 'kata', 'studio', 'B', 5, 'quick', [{ action: 'Ketik', keys: ['A-Z'] }]),
  entry('mental-math-blitz', 'Hitung', 'Aritmetika cepat, tanpa kalkulator.', 'Operasi hitung cepat dengan pilihan jawaban; jawab benar berturut-turut mempercepat tempo.', 'kata', 'studio', 'B', 5, 'quick', [{ action: 'Pilih jawaban', keys: ['1-4', 'Klik'] }]),
  entry('the-password-game', 'Sandi', 'Aturan yang makin lama makin aneh.', 'Buat sandi yang lolos serangkaian aturan mulai dari wajar sampai benar-benar tidak masuk akal.', 'kata', 'reader', 'B', 5, 'medium', [{ action: 'Ketik', keys: ['A-Z'] }]),
  entry('netrunner-cyber-campaign', 'Jaringan', 'Masuk, curi data, keluar tanpa jejak.', 'Pilih node jaringan, curi data, dan kelola panas sistem agar tidak dilacak.', 'cerita', 'studio', 'B', 6, 'long', [{ action: 'Pilih node', keys: ['Klik', '1-6'] }]),
  entry('micro-civilization-era', 'Peradaban', 'Dari api ke listrik dalam 10 menit.', 'Pimpin suku kecil melewati era dengan pilihan riset, panen, dan pertahanan singkat.', 'cerita', 'studio', 'B', 6, 'medium', [{ action: 'Pilih', keys: ['Klik', '1-4'] }]),
  entry('abyssal-rogue-crawler', 'Palung', 'Turun terus, tidak ada jalan kembali.', 'Roguelike satu arah: turuni palung, pilih jalur, dan kelola nyawa sampai dasar.', 'cerita', 'immersive', 'B', 6, 'medium', [{ action: 'Gerak', keys: ['Panah', 'WASD'] }]),
  entry('arcane-deckbuilder-spire', 'Kartu', 'Susun dek, panjat menara.', 'Deckbuilder kartu: tambah kartu, kelola energi, dan kalahkan penjaga tiap lantai.', 'cerita', 'studio', 'B', 6, 'long', [{ action: 'Mainkan kartu', keys: ['Klik', '1-5'] }]),
  entry('bastion-tower-defense', 'Benteng', 'Tahan gelombang, satu per satu.', 'Bangun menara di sepanjang jalur, kelola emas, dan tahan gelombang musuh yang makin kuat.', 'cerita', 'immersive', 'B', 6, 'medium', [{ action: 'Bangun', keys: ['Klik', '1-4'] }]),
  entry('mini-market-panic', 'Warung', 'Layani pelanggan sebelum tutup.', 'Kelola warung: catat pesanan, atur stok, dan layani pelanggan sebelum kesabaran mereka habis.', 'cerita', 'studio', 'B', 6, 'medium', [{ action: 'Layani', keys: ['Klik', '1-4'] }]),
  entry('pixel-canvas-animator', 'Animasi', 'Gambar di 16×16, lihat bergerak.', 'Editor piksel 16 kali 16 dengan beberapa bingkai dan pratinjau animasi langsung.', 'kreasi', 'studio', 'B', 6, 'medium', [{ action: 'Gambar', keys: ['Klik', 'Seret'] }]),
  entry('static-alchemy-lab', 'Alkimia', 'Campur dua unsur, temukan yang baru.', 'Laboratorium alkimia: gabungkan unsur dasar untuk membuka resep baru yang semuanya bisa diraih.', 'kreasi', 'studio', 'B', 6, 'medium', [{ action: 'Pilih unsur', keys: ['Klik', 'Ketuk'] }]),
  entry('where-does-the-day-go', 'Ke Mana Hari Ini', '24 jam, dibagi jadi potongan.', 'Bagi 24 jam harimu ke dalam aktivitas dan lihat berapa banyak waktu yang tersisa untuk dirimu.', 'refleksi', 'studio', 'B', 6, 'quick', [{ action: 'Ubah durasi', keys: ['Panah', 'Seret'] }], { audio: false }),
  entry('absurd-trolley-problems', 'Troli', 'Pilihan mustahil, satu per satu.', 'Kumpulan dilema troli yang sengaja konyol, dengan pilihan yang sama-sama sulit dibenarkan.', 'refleksi', 'reader', 'B', 6, 'quick', [{ action: 'Pilih', keys: ['Klik', '1-2'] }], { audio: false }),
  entry('design-next-phone', 'Ponsel Berikutnya', 'Rancang ponsel yang tidak akan pernah ada.', 'Rakit spesifikasi ponsel impian dan lihat bagaimana bentuk, harga, dan fiturnya saling bertabrakan.', 'refleksi', 'studio', 'B', 6, 'quick', [{ action: 'Pilih opsi', keys: ['Klik', '1-4'] }], { audio: false }),
  entry('im-not-a-robot', 'Bukan Robot', 'Uji manusia yang makin tidak masuk akal.', 'Lewati lima belas tes captcha yang makin aneh dan lihat apakah kamu masih dianggap manusia.', 'refleksi', 'studio', 'B', 6, 'medium', [{ action: 'Pilih', keys: ['Klik', 'Ketuk'] }]),
  entry('life-in-weeks', 'Minggu', 'Hidup dalam 4.000 kotak.', 'Masukkan tanggal lahirmu dan lihat hidup sebagai kotak minggu yang perlahan terisi.', 'refleksi', 'reader', 'B', 6, 'quick', [{ action: 'Isi tanggal', keys: ['Ketik'] }], { audio: false }),
  entry('orbital-factory-idle', 'Pabrik Orbit', 'Bikin barang di luar angkasa, otomatis.', 'Bangun lini produksi di orbit, otomatiskan pengiriman, dan perluas pabrik selagi kamu menunggu.', 'ruang', 'studio', 'C', 7, 'long', [{ action: 'Beli bangunan', keys: ['Klik', 'Ketuk'] }]),
  entry('pendulum-stacker', 'Tumpuk', 'Jaga bandul tetap tenang.', 'Tumpuk balok di atas bandul yang berayun tanpa membuat menara jatuh.', 'alam', 'studio', 'C', 7, 'quick', [{ action: 'Jatuhkan', keys: ['Spasi', 'Klik'] }]),
  entry('blind-ten-seconds', 'Sepuluh Detik', 'Hitung tanpa melihat.', 'Mulai hitungan, pejamkan mata, dan tekan berhenti saat kamu yakin sepuluh detik telah lewat.', 'refleks', 'studio', 'C', 7, 'quick', [{ action: 'Mulai dan berhenti', keys: ['Spasi', 'Klik'] }]),
  entry('odd-hue-spotter', 'Beda', 'Satu kotak berbeda. Temukan.', 'Temukan satu kotak yang warnanya sedikit berbeda di antara puluhan kotak lain sebelum waktu habis.', 'refleks', 'studio', 'C', 7, 'quick', [{ action: 'Pilih kotak', keys: ['Klik', 'Ketuk'] }]),
  entry('auction-bluff-duel', 'Lelang', 'Tawar, bohong, menang.', 'Lelang barang dengan nilai tersembunyi: tawar, gertak lawan, dan jangan menyesal.', 'cerita', 'studio', 'C', 7, 'quick', [{ action: 'Tawar', keys: ['Klik', '1-3'] }]),
  entry('synthmon-league', 'Makhluk', 'Latih, adu, menangkan liga.', 'Latih makhluk sintetis, susun tim, dan kalahkan liga dengan kelemahan elemen yang masuk akal.', 'cerita', 'studio', 'C', 7, 'long', [{ action: 'Pilih aksi', keys: ['Klik', '1-4'] }]),
  entry('stimulation-clicker', 'Klik', 'Satu klik, satu angka naik.', 'Clicker sederhana dengan pembelian otomatis yang lucu dan progres yang terasa cepat.', 'kreasi', 'studio', 'C', 7, 'medium', [{ action: 'Klik', keys: ['Spasi', 'Klik'] }]),
  entry('spend-one-trillion', 'Sejuta Miliar', 'Habiskan uang yang tidak nyata.', 'Belanjakan satu triliun dolar pada barang dan proyek absurd, satu klik demi satu klik.', 'kreasi', 'studio', 'C', 7, 'quick', [{ action: 'Beli', keys: ['Klik', 'Ketuk'] }]),
  entry('progress-bars', 'Bar', 'Muat pelan-pelan, sampai absurd.', 'Kumpulan bilah progres yang makin pelan dan makin konyol, sampai semuanya entah bagaimana selesai.', 'kreasi', 'studio', 'C', 7, 'quick', [{ action: 'Mulai', keys: ['Spasi', 'Klik'] }]),
  entry('ambient-chaos', 'Bising', 'Suara latar yang tidak pernah sama.', 'Pencampur suara latar generatif dengan beberapa lapisan yang bisa dinyalakan dan diatur.', 'kreasi', 'studio', 'C', 7, 'medium', [{ action: 'Ubah lapisan', keys: ['Klik', 'Panah'] }]),
  entry('life-checklist', 'Daftar', 'Hal-hal yang katanya harus dilakukan.', 'Daftar hal yang dianggap wajib dilakukan seumur hidup, dengan centang yang terasa ringan.', 'refleksi', 'reader', 'C', 7, 'quick', [{ action: 'Centang', keys: ['Klik', 'Spasi'] }], { audio: false }),
  entry('life-stats', 'Ukur', 'Angka-angka tentang dirimu.', 'Masukkan beberapa angka kecil tentang dirimu dan lihat statistik hidup yang jenaka.', 'refleksi', 'reader', 'C', 7, 'quick', [{ action: 'Isi dan jelajah', keys: ['Ketik', 'Gulir'] }], { audio: false }),
];

export const GAME_COUNT = GAMES.length;

export function getGame(slug: string): GameModule | undefined {
  return GAMES.find((game) => game.meta.slug === slug);
}

export function isGameReady(slug: string): boolean {
  return Boolean(getGame(slug)?.load);
}
