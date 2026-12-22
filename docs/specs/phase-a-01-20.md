# Blueprint Gelombang A: Game #01 s.d. #20

Dokumen ini adalah rujukan tunggal saat membangun game `#01` sampai `#20`. Setiap game dibangun satu per satu secara bottom-up (`meta.ts` -> `banner.svg` -> `data.ts` -> `logic.ts` -> `components/*` -> `index.tsx` -> registrasi & QA). Semua angka live memakai `JetBrains Mono` + `tabular-nums`, dan seluruh penyimpanan memakai `src/engine/useStorage.ts` (prefix `pg70_`).

---

## #01 `progress-bars` — Progress of Time
- **Metadata:** `category: 'exploration'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords (contoh 8):** `['waktu', 'time', 'progress', 'jam', 'kalender', 'countdown', 'bulan', 'siklus']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Tampilan langsung aktif pada 60 FPS (via `useGameLoop.ts`) menampilkan **11 progress bar waktu nyata**: Menit, Jam, Hari, Minggu (Senin-Minggu), Bulan (akurat 28/29/30/31 hari termasuk kabisat), Tahun, Dekade, Abad, Milenium, **Fase Bulan** (siklus sinodik `29.530588` hari dari epoch referensi new moon + indikator SVG fase bulan akurat), dan **Siklus Matahari** (11 tahun, Solar Cycle 25 mulai Des 2019).
  - Toggle presisi angka `2 desimal` vs `6 desimal`.
  - Fitur **Target Countdown Pribadi:** input nama target (`maxLength={48}`, wajib `sanitizeUserText`) + date/time picker; tersimpan di `pg70_custom_progress-bars` (maks 8 target pribadi, bisa dihapus satuan).
- **Edge Cases & Keamanan:** Perhitungan panjang bulan & tahun kabisat (`year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)`), clamp seluruh persentase ke `[0, 100]` lewat `clampFinite`, tangani target tanggal yang sudah lewat (status `Tercapai 100%`).
- **Animasi & Audio:** Ujung bar aktif memiliki shimmer halus berbasis `transform`; perubahan target/toggle memicu klik lembut `useSound.ts`.
- **Kontrol:** Desktop & Mobile — klik/tap toggle, form tanggal native, tombol hapus target.
- **Banner SVG (`400x225`):** 4 bar biru kobalt bertingkat pada panel kartu editorial dengan indikator ujung meluncur horizontal halus.

---

## #02 `life-checklist` — Life Checklist 66 Pencapaian
- **Metadata:** `category: 'experiment'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['hidup', 'life', 'checklist', 'daftar', 'pencapaian', 'bucket list', 'milestone', 'achievements']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (66 item unik, 6 kategori x 11 item), `index.tsx[M]`.
- **Alur Gameplay:**
  - Sticky header menampilkan progress bar `X/66`, persentase, dan **Gelar Dinamis** (0-10 Penjelajah Baru, 11-24 Pengelana Muda, 25-39 Pemburu Cerita, 40-54 Veteran Kehidupan, 55-65 Legenda Hidup, 66 Penguasa Checklist).
  - Filter status (`Semua`, `Sudah`, `Belum`) + filter 6 kategori (`Masa Kecil`, `Pendidikan & Karier`, `Perjalanan`, `Kreativitas`, `Sosial & Cinta`, `Tantangan Unik`).
  - Klik item men-toggle centang dengan auto-save instan (`pg70_state_life-checklist`).
  - Tombol **Export Kartu PNG** via `exportCanvasPng.ts` (menghasilkan kartu ringkasan bersih X/66 + breakdown 6 kategori) dan tombol **Reset** dengan konfirmasi 2 langkah.
- **Edge Cases:** ID string unik di `data.ts` (bebas duplikasi), validasi array ID saat memuat dari storage (abaikan ID tak dikenal).
- **Animasi & Audio:** SVG centang draw-path (`stroke-dashoffset`), micro spark via `particles.ts` saat centang, SFX pop harmonis naik saat centang beruntun.
- **Banner SVG:** Clipboard editorial dengan garis checklist dan centang hijau tergambar mulus disertai bintang berputar pelan.

---

## #03 `blind-ten-seconds` — 10-Second Blind Clock
- **Metadata:** `category: 'reflex'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['waktu', 'clock', 'stopwatch', '10 detik', 'blind', 'timing', 'refleks', 'akurasi']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Pilih target durasi `5s`, `10s`, atau `30s`.
  - Klik `Mulai` atau tekan `Space` -> stopwatch berjalan `00.000` dengan `performance.now()`.
  - Tepat pada **30% durasi** (`1.5s`, `3.0s`, `9.0s`), tampilan angka memudar menjadi `??.???` tertutup efek kabut; waktu tetap berjalan di latar.
  - Pemain menekan `STOP` (`Space` / klik / tap) saat merasa tepat di target -> angka aktual terungkap beserta selisih milidetik (`+42 ms` / `-18 ms`), grade akurasi, riwayat **5 percobaan terakhir**, dan `Best Delta` per durasi (`pg70_best_blind-ten-seconds`).
- **Edge Cases:** Gunakan `performance.now()` (bukan akumulasi `setInterval`), auto-stop otomatis jika melewati `3x` durasi target agar tidak berjalan tanpa batas, debounce `150ms` cegah start+stop instan.
- **Animasi & Audio:** Efek kabut memudar pada 30%, flip reveal angka hasil, confetti saat selisih `<= 50ms`.
- **Banner SVG:** Stopwatch editorial bertuliskan `10.000` dengan separuh panel tertutup pita kabut bergerak lembut.

---

## #04 `millisecond-reflex` — Millisecond Reflex Test
- **Metadata:** `category: 'reflex'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['refleks', 'reflex', 'reaction', 'kecepatan', 'milidetik', 'klik', 'speed', 'human benchmark']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - 5 ronde berurutan dengan state machine ketat:
    1. **Biru (`Mulai`):** klik/Space untuk memulai ronde.
    2. **Merah (`Tunggu...`):** jeda acak `1500ms` s.d. `4500ms`. Jika diklik saat merah -> status **Kuning (`False Start!`)**, tidak dihitung sebagai skor, dan pemain mengulangi ronde tersebut.
    3. **Hijau (`KLIK SEKARANG!`):** catat timestamp `performance.now()` saat transisi ke hijau, hitung `deltaMs = now - greenStart`.
  - Setelah 5 ronde: tampilkan **Rata-rata ms**, **Tercepat ms**, detail 5 ronde, **Kurva Distribusi Persentil Manusia** (SVG kurva lonceng mean 250ms, sigma 45ms dengan penanda posisi pemain), dan `Best Average` tersimpan.
- **Edge Cases:** Wajib `clearTimeout` saat unmount, reset, atau false start; dukungan `Space` dan pointer `onPointerDown` (lebih akurat daripada `onClick` untuk reaksi milidetik).
- **Animasi & Audio:** Ripple ring pada titik klik, kurva persentil tergambar via `stroke-dashoffset`, nada tajam bersih saat hijau muncul dan klik tepat.
- **Banner SVG:** Layar hijau tegas dengan ikon petir kuning berkilau dan label mono `198 ms`.

---

## #05 `paper-fold-to-moon` — Paper Fold to the Moon
- **Metadata:** `category: 'exploration'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['kertas', 'paper', 'fold', 'lipat', 'bulan', 'moon', 'eksponensial', 'skala']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (43 milestone 0..42 + bonus hingga 103 lipatan), `PaperStackSvg.tsx[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Mulai dari 1 lembar kertas tebal `0.1 mm` (lipatan `n = 0`).
  - Tombol `Lipat (+1)`, `Buka (-1)`, `Reset`, dan tombol keyboard `Space`/`ArrowRight`/`ArrowLeft`.
  - Setiap lipatan menggandakan ketebalan secara eksponensial: $T(n) = 0.1 \times 2^n\text{ mm}$.
  - Melintasi milestone nyata (Koin, Ponsel, Manusia, Menara Eiffel, Gunung Everest, ISS, Orbit Geostasioner) hingga **Lipatan #42 mencapai Bulan (`439.804 km` > `384.400 km`)**.
  - Setelah `#42`, buka toggle **Mode Kosmik (hingga 103 lipatan)** yang menembus Matahari, Tata Surya, Bima Sakti, sampai diameter Alam Semesta Teramati (`~93 Miliar LY`).
- **Edge Cases:** Auto-konversi satuan cerdas (`mm`, `cm`, `m`, `km`, `juta km`, `AU`, `LY`), clamp `n` ketat di `[0, 103]`, gunakan `Number` yang aman (di `2^103` ~ `1e31`, tetap finite dalam IEEE-754 double).
- **Animasi & Audio:** Animasi lipatan SVG 3D-feel (`PaperStackSvg`), spark partikel di tiap milestone baru, SFX lipatan kertas Web Audio noise burst pendek.
- **Banner SVG:** Tumpukan kertas zig-zag meninggi ke langit malam menyentuh bulan sabit kuning.

---

## #06 `earth-speed` — Cosmic Speedometer
- **Metadata:** `category: 'exploration'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['bumi', 'earth', 'kecepatan', 'speed', 'cahaya', 'orbit', 'galaksi', 'kosmik']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `SpeedLaneCanvas.tsx[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Timer sesi live sejak membuka halaman (dengan tombol `Pause/Resume` dan `Reset`).
  - Menampilkan **8 lintasan paralel** dengan jarak kumulatif real-time dan strip visualisasi kecepatan Canvas logaritmik:
    1. Jalan Kaki (`1.4 m/s`)
    2. Cheetah (`30 m/s`)
    3. Kereta Cepat (`88.9 m/s` / 320 km/j)
    4. Rotasi Bumi di Ekuator (`465 m/s`)
    5. Orbit Bumi Mengelilingi Matahari (`29.78 km/s`)
    6. Orbit Tata Surya di Bima Sakti (`230 km/s`)
    7. Gerak Bima Sakti Menuju Great Attractor (`600 km/s`)
    8. Kecepatan Cahaya (`299.792 km/s`)
  - Menampilkan perbandingan kontekstual (berapa kali keliling Bumi atau jarak ke Bulan yang ditempuh selama sesi berjalan).
- **Edge Cases:** Akumulasi waktu berbasis `performance.now()`, auto-pause saat `document.hidden === true` agar angka tidak melompat liar saat pindah tab.
- **Animasi & Audio:** `SpeedLaneCanvas` merender garis kecepatan (speed-streak) 60 FPS berskala logaritmik agar semua lintasan terbaca hidup.
- **Banner SVG:** Bola bumi biru melesat di tengah garis-garis kecepatan paralel yang mengalir.

---

## #07 `where-does-the-day-go` — Where Does the Day Go?
- **Metadata:** `category: 'exploration'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['hari', 'day', 'waktu', 'tidur', 'kerja', 'donut', 'hidup', 'jadwal']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `DonutChartSvg.tsx[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - **3 Preset Cepat** (`Pekerja Kantoran`, `Mahasiswa`, `Pekerja Lepas`) + **8 slider aktivitas** (`Tidur`, `Kerja / Belajar`, `Komuter`, `Layar & Media Sosial`, `Makan & Urusan Rumah`, `Olahraga`, `Hobi & Keluarga`, `Waktu Luang`) dengan step `0.25` atau `0.5` jam.
  - Total wajib pas `24.0 jam`; sediakan tombol **Auto-Seimbangkan 24 Jam** (menyesuaikan proporsional atau mengisi sisa ke `Waktu Luang`) dan banner status jelas bila selisih `!= 24 jam`.
  - Visualisasi **Donut Chart SVG 24 jam** + panel **Proyeksi Seumur Hidup (asumsi 80 tahun)** menunjukkan berapa total tahun hidup yang dihabiskan untuk setiap aktivitas.
- **Edge Cases:** Semua nilai non-negatif `[0, 24]`, pembulatan presisi 0.25 jam agar tidak muncul artefak floating point `23.999999`.
- **Animasi & Audio:** Segmen Donut Chart bermorfing halus saat slider digeser; klik taktil saat ganti preset.
- **Banner SVG:** Jam bundar 24 jam bergaya editorial terbagi 5 segmen warna kontras dengan jarum berputar pelan.

---

## #08 `life-stats` — Life Stats
- **Metadata:** `category: 'exploration'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['statistik', 'life', 'umur', 'lahir', 'jantung', 'populasi', 'sejarah', 'ulang tahun']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (kurva populasi dunia 1920-2026 & 40 peristiwa sejarah), `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Input tanggal lahir (+ 3 preset cepat: `Gen Z 2002`, `Milenial 1995`, `Gen X 1978`).
  - Dashboard live yang diperbarui tiap `100ms` berisi: total detik hidup, detak jantung (`72/menit`), jumlah tarikan napas (`16/menit`), kedipan mata (`15/menit`), jam tidur kumulatif (`~1/3` hari), liter darah dipompa (`5 L/menit`), jarak tempuh orbit Bumi (`29.78 km/s`), jumlah bulan purnama (`29.530588` hari), interpolasi populasi dunia saat lahir vs sekarang, serta **Garis Waktu Peristiwa Sejarah** yang terjadi selama masa hidup pengguna.
  - Tombol **Export Ringkasan PNG** (`exportCanvasPng.ts`).
- **Edge Cases:** Validasi ketat `1900 <= tahun <= hari ini` (tolak tanggal masa depan dengan pesan ramah), perhitungan selisih hari akurat memperhitungkan tahun kabisat.
- **Animasi & Audio:** Staggered entrance kartu statistik, ikon jantung berdenyut pada ritme 72 BPM (berhenti saat Reduced Motion aktif).
- **Banner SVG:** Garis sinyal ECG mengalir melintasi kartu kalender kecil dan lintasan orbit.

---

## #09 `odd-hue-spotter` — Odd Hue Spotter
- **Metadata:** `category: 'reflex'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['warna', 'color', 'hue', 'mata', 'vision', 'beda', 'grid', 'spotter']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Waktu awal `60 detik`; klik tepat memberi `+1s` & naik level, klik salah memberi `-2s` + shake.
  - Ukuran grid membesar progresif dari `2x2` -> `3x3` -> `4x4` -> `5x5` -> `6x6` -> `7x7` -> `8x8`.
  - Selisih lightness/hue HSL makin tipis secara kurva halus dari `18%` hingga lantai `2.5%`.
  - Saat waktu habis: sorot **reveal kotak yang benar**, tampilkan Level Akhir, Gelar Penglihatan (`Mata Elang`, `Desainer Grafis`, `Kalibrator Warna`, dll.), dan simpan `Best Level`.
- **Edge Cases:** Lightness warna dasar dikunci pada `[32%, 68%]` agar warna berbeda tidak pernah mentok ke putih mutlak `100%` atau hitam mutlak `0%`; timer clamp `>= 0`.
- **Animasi & Audio:** Transisi grid cepat `EASE_OUT_EXPO`, floating text `+1s` (hijau) / `-2s` (merah), harmonic pitch-up saat streak benar.
- **Banner SVG:** Grid 4x4 kotak biru kobalt dengan 1 kotak lebih terang dilingkari kaca pembesar yang bergerak halus.

---

## #10 `stroop-color-clash` — Stroop Color Clash
- **Metadata:** `category: 'reflex'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['stroop', 'warna', 'tinta', 'fokus', 'otak', 'brain', 'refleks', 'clash']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Dua mode: **Sprint 45s** dan **Survival 3 Nyawa**.
  - Layar menampilkan kata nama warna (contoh `"BIRU"`) dicetak dengan warna tinta berbeda (contoh merah). Pemain wajib memilih **WARNA TINTA**, bukan tulisan kata.
  - Dimulai dengan 4 warna (`MERAH`, `BIRU`, `HIJAU`, `KUNING`) dan naik ke 6 warna (`+UNGU`, `+ORANYE`) setelah skor 12.
  - Kombo meningkatkan pengali skor (`x1` hingga `x5`); mendukung klik tombol warna maupun keyboard angka `1`-`6`.
  - Layar akhir: Skor, Akurasi %, rata-rata waktu reaksi ms, Max Combo, Best Score per mode.
- **Edge Cases:** Minimal `75%` soal bersifat incongruent (kata != warna tinta); cegah soal identik muncul 2x berturut-turut.
- **Animasi & Audio:** Pop skala kata baru (`SPRING_SNAPPY`), screen-shake saat salah, harmonic pitch-up saat kombo naik.
- **Banner SVG:** Kata tebal `"BIRU"` dicetak warna merah menyala dengan 4 tombol warna di bawahnya.

---

## #11 `chimp-memory-grid` — Chimp Memory Test
- **Metadata:** `category: 'reflex'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['memori', 'memory', 'chimp', 'simpanse', 'angka', 'urutan', 'grid', 'otak']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Grid `8x5` (Desktop) otomatis beradaptasi menjadi `5x8` (Mobile) agar setiap kotak tetap `>= 44x44px`.
  - Menampilkan angka `1..N` (mulai `N = 4`) pada posisi acak. Begitu pemain menekan angka `1`, seluruh angka `2..N` langsung tertutup kotak polos.
  - Pemain menekan kotak secara berurutan `2 -> N`. Jika lulus: `N` bertambah `+1`. Jika salah: kurangi 1 dari 3 nyawa, lakukan **reveal 1.2 detik** menunjukkan posisi benar, lalu ulangi level `N`.
  - Layar akhir: skor level tertinggi dan perbandingan langsung melawan rekor simpanse Ayumu (`9 angka`).
- **Edge Cases:** Koordinat angka dijamin unik (Fisher-Yates shuffle atas indeks sel), batas maksimum `N = 35`, kunci input selama fase reveal `1.2s`, cleanup timeout saat unmount.
- **Animasi & Audio:** Flip kotak serentak saat menekan angka `1`, harmonic pitch-up tiap langkah benar `1..N`.
- **Banner SVG:** Grid biru minimalis dengan angka `1` terbuka dan kotak-kotak bertanda `?` bergoyang halus.

---

## #12 `sequence-echo` — Sequence Echo / Simon
- **Metadata:** `category: 'reflex'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['simon', 'echo', 'urutan', 'nada', 'musik', 'memori', 'sequence', 'pad']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Pilihan **Mode 4 Pad** (pentatonik C4, D4, E4, G4) dan **Mode 6 Pad** (+ A4, C5) disintesis Web Audio.
  - Sistem memutar urutan warna+nada; panjang bertambah `+1` setiap ronde dan tempo meningkat bertahap (dari `560ms` turun hingga `240ms`).
  - Pemain mengulang urutan via klik/tap atau keyboard (`1-4` / `QWAS` untuk 4 pad; `1-6` untuk 6 pad).
  - Saat salah: mainkan nada rendah lembut, sorot tombol yang seharusnya ditekan, tampilkan panjang urutan & `Best Sequence`.
- **Edge Cases:** Kunci penuh seluruh input saat fase `PLAYING_SEQUENCE`; seluruh timer pemutaran disimpan pada array ref dan wajib dibersihkan saat Reset/Unmount.
- **Animasi & Audio:** Kilau radial pada pad aktif + animasi tekan taktil; envelope Web Audio anti-klik.
- **Banner SVG:** 4 kuadran warna kontras menyala bergantian berurutan diikuti ikon gelombang nada.

---

## #13 `mental-math-blitz` — Mental Math Blitz
- **Metadata:** `category: 'reflex'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['matematika', 'math', 'hitung', 'cepat', 'angka', 'aritmatika', 'blitz', 'kalkulasi']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `generator.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Dua mode: **Sprint 60s** (`+3s` bonus setiap 5 streak benar) dan **Endless 3 Nyawa**.
  - **5 Tier Adaptif:** Tier 1 (`+`, `-` 1-20), Tier 2 (`+`, `-` 10-99), Tier 3 (`x` tabel 2-12), Tier 4 (`/` bulat pasti), Tier 5 (cari nilai `?`, misal `? x 7 = 56` atau `42 - ? = 19`).
  - **Auto-Submit Instan:** Begitu digit jawaban yang diketik cocok persis dengan kunci jawaban, langsung dinilai benar tanpa perlu menekan Enter (tersedia juga tombol Submit/Skip dan angka negatif jika relevan).
  - Menyediakan **Numpad Layar Besar** (ramah HP) sekaligus dukungan penuh keyboard angka + Backspace.
- **Edge Cases:** Operasi pembagian wajib dibangun terbalik (`b = rand(2,12)`, `ans = rand(2,15)`, `a = b * ans`, soal `a / b = ?`) sehingga **100% hasil bulat**.
- **Animasi & Audio:** Slide soal baru cepat, burst bintang + floating `+3s` setiap 5 streak.
- **Banner SVG:** Simbol `+ - x /` melayang dinamis di atas timer hitung mundur tajam.

---

## #14 `peripheral-vision-radar` — Peripheral Vision Radar
- **Metadata:** `category: 'reflex'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['mata', 'radar', 'periferal', 'vision', 'fokus', 'simbol', 'penglihatan', 'arah']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - 15 ronde terukur. Pemain diminta menatap tanda `+` di pusat lingkaran radar.
  - Setelah jeda acak `0.8s-1.8s`, 1 dari 4 simbol geometris tegas (`Lingkaran`, `Segitiga`, `Bintang`, `Kotak`) berkedip selama `220ms` di 1 dari 8 arah kompas tepi (`U, TL, T, TG, S, BD, B, BL`).
  - Pemain memilih **Arah** pada cincin kompas dan **Simbol** yang terlihat.
  - Setelah 15 ronde: tampilkan Akurasi Arah %, Akurasi Simbol %, Akurasi Gabungan %, dan **Radar Heatmap 8 Arah** (hijau kuat -> merah lemah) + Best Score.
- **Edge Cases:** Radius penempatan simbol adaptif `Math.min(width, height) * 0.42` agar selalu terlihat di layar HP `390px` maupun desktop lebar; cleanup seluruh timeout.
- **Animasi & Audio:** Garis sapuan radar berputar halus di latar belakang; pulse lembut saat simbol berkedip.
- **Banner SVG:** Layar radar melingkar dengan titik fokus `+` di tengah dan bintang berkedip di tepi kanan atas.

---

## #15 `lights-out-grid` — Lights Out Grid
- **Metadata:** `category: 'puzzle'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['lights out', 'lampu', 'grid', 'logika', 'xor', 'puzzle', 'saklar', 'otak']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Pilih ukuran papan `3x3`, `4x4`, `5x5`, atau `6x6`.
  - Klik sel membalik status sel tersebut dan 4 tetangga ortogonal (atas, bawah, kiri, kanan). Tujuan: matikan seluruh lampu (`all 0`).
  - Menampilkan jumlah langkah pemain vs **Langkah Optimal** (panjang himpunan solusi awal) serta tombol **Hint** yang menyorot 1 sel pasti benar.
- **Edge Cases & Solvabilitas 100%:** Papan awal **WAJIB** dibangkitkan secara reverse-XOR dari papan kosong (melakukan `K` klik acak unik, sekaligus menyimpan `solutionSet: Set<number>`). Setiap kali pemain mengklik sel `idx`, toggle `idx` pada `solutionSet` (karena operasi XOR bersifat komutatif & self-inverse, `solutionSet` **selalu** menjadi solusi akurat tersisa untuk Hint 100% valid!).
- **Animasi & Audio:** Flip cahaya lampu taktil, gelombang warna menyapu papan saat seluruh lampu padam, SFX saklar mekanis.
- **Banner SVG:** Grid 3x3 kotak lampu biru-gelap berganti nyala mengikuti pola tanda tambah.

---

## #16 `mastermind-codebreaker` — Mastermind Codebreaker
- **Metadata:** `category: 'puzzle'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['mastermind', 'kode', 'warna', 'deduksi', 'logika', 'codebreaker', 'tebak', 'puzzle']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Mode **Klasik (4 slot / 6 warna)** dan **Ahli (5 slot / 8 warna)** + toggle `Izinkan Warna Duplikat`.
  - 10 percobaan; setiap baris menampilkan **Pin Hitam** (warna & posisi tepat) dan **Pin Putih** (warna benar, posisi salah).
  - Kontrol klik palet warna, klik slot untuk ganti/hapus, tombol Submit (aktif bila baris penuh), serta keyboard angka `1-8` + `Backspace` + `Enter`.
  - Akhir sesi: ungkap kode rahasia di puncak papan, tampilkan jumlah percobaan & statistik kemenangan.
- **Edge Cases:** Evaluasi umpan balik **WAJIB 2-pass**:
  1. Pass 1: hitung exact matches (`secret[i] === guess[i]`), tandai indeks terpakai.
  2. Pass 2: hitung frekuensi sisa pada `secret` vs `guess` untuk pin putih. Ini menjamin 100% akurasi saat warna duplikat aktif.
- **Animasi & Audio:** Spring pop saat biji warna terpasang, flip ungkap kode rahasia di akhir.
- **Banner SVG:** 4 bulatan warna solid berjajar di samping panel 4 pin indikator hitam-putih.

---

## #17 `tower-of-hanoi-speedrun` — Tower of Hanoi 3-8 Cakram
- **Metadata:** `category: 'puzzle'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['hanoi', 'menara', 'cakram', 'tower', 'rekursif', 'speedrun', 'logika', 'puzzle']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Pilihan `3` hingga `8` cakram.
  - Klik tiang asal untuk mengangkat cakram teratas -> klik tiang tujuan untuk meletakkan (juga mendukung shortcut keyboard `1`, `2`, `3`).
  - HUD menampilkan timer speedrun `00:00.0`, jumlah langkah saat ini vs **Langkah Optimal** ($2^n - 1$), tombol Reset, dan tombol **Demo Auto-Solve** (memutar daftar langkah rekursif langkah demi langkah dengan kecepatan terkontrol).
  - Menyimpan `Best Time` per jumlah cakram (hanya jika selesai manual tanpa Auto-Solve).
- **Edge Cases:** Tolak keras peletakan cakram besar di atas cakram kecil (feedback shake + pesan singkat); kunci seluruh input manual saat `isAutoSolving === true`; bersihkan interval Auto-Solve saat reset/unmount.
- **Animasi & Audio:** Cakram terangkat mulus dan berpindah melengkung via `SPRING_SNAPPY`; pitch suara naik sesuai ukuran cakram yang diletakkan.
- **Banner SVG:** 3 tiang kokoh dengan 5 cakram gradasi biru dan cakram puncak melayang di atas tiang tengah.

---

## #18 `life-in-weeks` — Life in Weeks
- **Metadata:** `category: 'exploration'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['minggu', 'weeks', 'hidup', 'life', 'kalender', 'usia', 'milestone', 'waktu']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `WeeksGridCanvas.tsx[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Input tanggal lahir & target usia (`60` s.d. `100` tahun; default `90 tahun = 4.680 minggu`).
  - Merender matriks `52 kolom x N baris` pada HTML5 Canvas 2D 60 FPS, diwarnai berdasarkan fase hidup (Masa Kecil, Sekolah, Dewasa Muda, Karier, Pensiun, Minggu Akan Datang), dengan minggu saat ini berdenyut lembut.
  - Hover (Desktop) atau tap (Mobile) menampilkan tooltip melayang berisi Nomor Minggu, Usia (Tahun & Minggu), Bulan/Tahun kalender, dan catatan milestone jika ada.
  - Fitur **Tambah Milestone Pribadi** pada minggu tertentu (`maxLength={64}`, wajib `sanitizeUserText`, tersimpan di `pg70_milestones_life-in-weeks`) + tombol **Export Poster PNG**.
- **Edge Cases:** Pemetaan koordinat pointer memperhitungkan DPR dan bounding rect Canvas secara tepat di desktop & HP; clamp indeks minggu ke `[0, totalWeeks - 1]`.
- **Animasi & Audio:** Posisi tooltip meluncur halus via `damp(curr, target, 18, dt)`; denyut minggu saat ini berhenti saat Reduced Motion aktif.
- **Banner SVG:** Matriks kotak mini terstruktur berwarna fase hidup dengan 1 kotak aksen kuning berdenyut di tengah.

---

## #19 `printing-money` — Printing Money Visualizer
- **Metadata:** `category: 'experiment'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['uang', 'money', 'cetak', 'gaji', 'umr', 'miliarder', 'nvidia', 'visualisasi']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (10 profil pendapatan & 10 barang pembanding), `MoneyCanvas.tsx[M]`, `index.tsx[M]`.
- **Alur Gameplay:**
  - Pilih 1 dari **10 Profil Pendapatan** (UMR Jakarta, Software Engineer, CEO Startup, Pesepak Bola Top, Miliarder Dunia, Apple Revenue, NVIDIA Revenue, hingga APBN Indonesia).
  - Mesin cetak di HTML5 Canvas menembakkan lembaran uang live + counter total tercetak sejak sesi dimulai + tombol `Pause/Resume` dan `Reset`.
  - Daftar **10 Barang Pembanding** (Kopi Susu, Sepatu, iPhone, Motor, Mobil, Rumah, Jam Mewah, Kapal Pesiar, Jet Pribadi, Pulau) dengan progress bar real-time dan estimasi waktu yang dibutuhkan profil aktif untuk membelinya.
- **Edge Cases:** **Cap keras maksimum 80 lembar fisik** aktif bersamaan di Canvas; pada profil berkecepatan sangat tinggi, otomatis skalakan nominal cetakan per lembar (misal `Rp 100rb` -> `Rp 100jt` -> `Rp 1M`) agar frame rate tetap 60 FPS stabil.
- **Animasi & Audio:** Lembaran uang berputar mengikuti lintasan parabola + efek kertas halus opsional.
- **Banner SVG:** Mesin cetak blok editorial menembakkan lembaran uang melengkung ke kanan.

---

## #20 `dark-patterns-museum` — Dark Patterns UX 10 Level
- **Metadata:** `category: 'experiment'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['ux', 'dark pattern', 'jebakan', 'popup', 'cookie', 'ui', 'edukasi', 'museum']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `levels.ts[M]` (10 skenario interaktif + penjelasan edukasi UX), `index.tsx[M]`.
- **Alur Gameplay:**
  - Pemain melewati **10 Level Jebakan UX Nyata** dan harus menyelesaikan aksi aman tanpa terjebak:
    1. **Pop-up 4 Tombol X:** 3 tombol X palsu mencolok + 1 tombol tutup samar asli.
    2. **Cookie Maze:** Tolak cookie tersembunyi di dalam sub-tab `Pengaturan Lanjutan`.
    3. **Misdirection Color:** Warna tombol `Ya (Berlangganan)` dibuat abu-abu & `Batal` dibuat merah besar atau sebaliknya mengecoh kebiasaan.
    4. **Pre-Checked Sneak:** 6 checkbox add-on berbayar pra-centang yang wajib dimatikan sebelum lanjut.
    5. **Fake Urgency Timer:** Timer promo palsu yang reset otomatis saat habis (pemain harus klik tombol lewati tanpa panik).
    6. **Low-Contrast Escape:** Link keluar teks kecil kontras tersembunyi di bawah banner besar.
    7. **Confirmshaming:** Menolak penawaran meski teks tombol mengejek ("Tidak, saya suka rugi").
    8. **Bait & Switch Swap:** Tombol utama bertukar posisi 1 kali tepat saat hover/tap pertama sebelum bisa diklik aman.
    9. **Forced S&K Scroll:** Tombol lanjut hanya aktif setelah men-scroll kotak Syarat & Ketentuan hingga dasar.
    10. **Hidden Free Tier:** Opsi paket gratis tersembunyi di tab/accordion kecil di bawah 3 kartu paket berbayar.
  - Setiap selesai 1 level, tampilkan **Kartu Edukasi UX** (nama pola dark pattern + cara mengenalinya di dunia nyata).
  - Layar akhir: **Skor Ketahanan Manipulasi** (0-100 berdasarkan jumlah `trapsTriggered`), waktu total, dan Best Score.
- **Edge Cases:** Catat `trapsTriggered` setiap klik jebakan tanpa mengunci pemain; pastikan **100% solvable di Mobile `390px` maupun Desktop** (Level 8 tidak bergantung hover saja — pada perangkat sentuh bertukar 1x saat tap pertama lalu dapat diklik pada tap kedua).
- **Animasi & Audio:** Spring swap tombol pada Level 8, bunyi alarm lembut saat terkena jebakan, bunyi klik valid saat lolos.
- **Banner SVG:** Kursor panah melompati jendela pop-up dan kotak centang jebakan menuju pintu keluar.
