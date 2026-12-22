# Blueprint Gelombang C: Game #51 s.d. #60 (High / Extra High Engines & Flagship #60)

Dokumen ini adalah rujukan tunggal saat membangun game `#51` hingga `#60`. Seluruh file berlabel `[XH]` membutuhkan perhatian matematis, keamanan, dan performa ekstra ketat sebelum lolos QA.

---

## #51 `double-pendulum-chaos` — Double Pendulum Chaos RK4
- **Metadata:** `category: 'sandbox'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['pendulum', 'chaos', 'rk4', 'fisika', 'butterfly effect', 'simulasi', 'ayunan', 'sandbox']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `rk4Physics.ts[XH]`, `PendulumCanvas.tsx[H]`, `index.tsx[M]`.
- **Alur:** Melepaskan **2 pendulum ganda bersamaan** (Biru vs Oranye) dengan perbedaan sudut awal tepat **`0.01 deg`** untuk memperagakan *Butterfly Effect* secara langsung. Kontrol panel: slider Sudut Awal $\theta_1, \theta_2$, Massa $m_1, m_2$, Panjang $L_1, L_2$, preset Gravitasi (`Bumi 9.81`, `Bulan 1.62`, `Jupiter 24.79`), Toggle 1 vs 2 Pendulum, `Pause/Resume`, `Clear Trail`, `Reset`.
- **Algoritma Inti (`rk4Physics.ts` [XH]):**
  - Turunan percepatan sudut Lagrangian $(\ddot{\theta}_1, \ddot{\theta}_2)$ penuh.
  - **WAJIB Integrator Runge-Kutta Orde 4 (RK4)** dengan fixed sub-step `h <= 0.004s` dari `dt` ter-clamp (`<= 0.05s`) agar energi mekanik total tetap stabil dan tidak meledak.
  - Ring buffer jejak ekor dengan **cap keras 600 titik** per pendulum.
- **Animasi & Audio:** Jejak warna biru dan oranye memudar halus 60 FPS di kanvas kontras.
- **Banner SVG:** Dua lengan pendulum berengsel dengan lintasan jejak chaos biru dan oranye saling berpilin.

---

## #52 `kinetic-sand-sandbox` — Falling Sand & Alchemy Physics
- **Metadata:** `category: 'physics'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['pasir', 'sand', 'falling sand', 'fisika', 'partikel', 'api', 'air', 'sandbox']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `elements.ts[M]` (10 material + palet variasi warna), `simulation.ts[XH]` (`Uint8Array` 160x120 -> `ImageData`), `index.tsx[H]`.
- **Alur:** Kanvas partikel seluler 60 FPS berisi **10 alat/material**: `Pasir`, `Air`, `Batu`, `Kayu`, `Api`, `Minyak`, `Asam`, `Mesiu`, `Tanaman`, dan `Hapus` (+ produk reaksi `Uap` & `Asap`). Kontrol ukuran kuas (`1px-7px`), `Pause/Play`, `Clear`, dan popover **Info Reaksi**.
- **Algoritma Inti (`simulation.ts` [XH]):**
  - Buffer grid `160 x 120` pada `Uint8Array` + `Uint8Array` updated-flag per frame; render langsung ke `Uint32Array` view milik `ImageData` lalu `putImageData` ke offscreen canvas yang di-scale tajam (`imageSmoothingEnabled = false`) untuk 60 FPS mulus.
  - Iterasi **bawah-ke-atas** dengan arah horizontal **kiri-ke-kanan / kanan-ke-kiri bergantian tiap frame** (menghilangkan bias tumpukan satu sisi).
  - **Reaksi Kimia Nyata:** `Api + Mesiu` -> ledakan radial; `Api + Minyak/Kayu/Tanaman` -> membakar cepat; `Air + Api` -> `Uap` naik; `Air + Tanaman` -> menumbuhkan sel tanaman; `Asam` -> melarutkan `Batu/Kayu/Pasir` sambil habis terpakai.
  - `touch-action: none` pada kanvas, interpolasi garis Bresenham saat drag cepat agar goresan tidak putus.
- **Banner SVG:** Jam pasir retak menumpahkan aliran pasir kuning, tetes air biru, dan percikan api merah.

---

## #53 `micro-drift-circuit` — Micro Drift Circuit 5 Sirkuit + Ghost
- **Metadata:** `category: 'physics'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['balap', 'drift', 'mobil', 'sirkuit', 'racing', 'ghost', 'lap', 'mobil balap']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `tracks.ts[H]` (5 sirkuit berurutan + garis start + 4-6 checkpoint), `carPhysics.ts[XH]` (drift 2D + rekaman Ghost Car), `index.tsx[H]`.
- **Alur:** Pilih 1 dari **5 Sirkuit Top-Down** (3 Lap per balapan). Kontrol Desktop (`WASD` / `Panah`) dan tombol virtual otomatis di Mobile (`Kiri`, `Kanan`, `Gas`, `Rem/Drift`). Menampilkan timer lap saat ini, Best Lap, dan **Ghost Car semi-transparan** yang memutar ulang rekor Best Lap tersimpan di `pg70_best_micro-drift-circuit`. Selesai 3 lap -> tabel waktu tiap lap, status `NEW BEST!`, dan tombol ulangi/ganti sirkuit.
- **Algoritma Inti (`carPhysics.ts` [XH]):**
  - Model mobil 2D memisahkan komponen kecepatan `forwardVelocity` dan `lateralVelocity`; menerapkan **lateral friction** terkendali agar mobil bisa nge-drift mulus sambil meninggalkan **skid marks** memudar dan partikel `smokeTrail` saat sudut slip tinggi.
  - **Validasi Checkpoint Berurutan:** Lap hanya bertambah bila mobil melintasi seluruh checkpoint berurutan `0 -> N-1` sebelum melewati garis finish (anti-curang putar balik).
  - **Ghost Car:** Sampel `(x, y, angle)` direkam setiap `50ms` (cap maks 1200 sampel per lap agar ukuran `localStorage` tetap kecil); diinterpolasi linear saat diputar ulang.
- **Animasi & Audio:** Asap ban saat drift, suara deru mesin pitch dinamis terhadap kecepatan (cleanup saat unmount), `confettiBurst` saat rekor baru.
- **Banner SVG:** Mobil balap top-down merah miring nge-drift di tikungan aspal meninggalkan dua garis hitam ban.

---

## #54 `rhythm-pulse-tapper` — Rhythm Pulse Tapper 4 Track
- **Metadata:** `category: 'physics'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['ritme', 'rhythm', 'musik', 'beat', 'ketukan', 'bpm', 'tap', 'timing']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `tracks.ts[M]` (4 track 90/110/130/150 BPM + beatmap deterministik), `audioScheduler.ts[XH]`, `RhythmCanvas.tsx[H]`, `index.tsx[M]`.
- **Alur:** Pilih 1 dari **4 Track Prosedural Web Audio** (`90 BPM Chill`, `110 BPM Groove`, `130 BPM Pulse`, `150 BPM Overdrive`). Target muncul di arena dengan cincin pendekatan menyusut tepat pada ketukan beat -> klik/tap target (atau tombol keyboard `D`, `F`, `J`, `K` / `Space` sesuai jalur) -> penilaian jendela waktu:
  - **PERFECT:** `<= ±45ms`
  - **GOOD:** `<= ±105ms`
  - **MISS:** `> 105ms` atau terlewat
  - Layar akhir: Skor, Akurasi %, Max Combo, rincian Perfect/Good/Miss, **Grade S/A/B/C**, dan Best Score per track.
- **Algoritma Inti (`audioScheduler.ts` [XH]):**
  - **Jam utama WAJIB `AudioContext.currentTime`** (bukan `setInterval`/`Date.now`), dengan lookahead scheduler (`scheduleAheadTime = 0.12s`, interval `25ms`) menjadwalkan drum/synth akurat sub-milidetik tanpa timing drift.
  - Sinkronisasi visual membaca `ctx.currentTime - songStartTime` langsung pada rAF. Cleanup penuh oscillator & `AudioContext.close()` saat unmount.
- **Animasi & Audio:** `rippleRing` + floating `PERFECT!` / `GOOD`, pulse latar mengikuti ketukan kick.
- **Banner SVG:** Cincin konsentris biru menyusut menuju inti lingkaran disertai label tajam `PERFECT`.

---

## #55 `lofi-beat-sequencer` — Lo-Fi Beat Sequencer
- **Metadata:** `category: 'sandbox'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['lofi', 'beat', 'sequencer', 'drum', 'musik', 'synth', 'step', 'loop']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `presets.ts[M]` (4 pola beat siap main), `synthEngine.ts[XH]`, `index.tsx[H]`.
- **Alur:** Matriks **16 langkah x 6 instrumen** (`Kick`, `Snare`, `Hi-Hat`, `Clap`, `Bass`, `Synth Chord`), kontrol `Play/Stop` (`Space`), slider `BPM (60-150)`, slider `Swing (0-35%)`, tombol `Mute` dan volume per track, **4 Preset Beat** (`Lo-Fi Chill`, `Boom Bap`, `Synthwave`, `Minimal House`), `Randomize`, dan `Clear`.
- **Algoritma Inti (`synthEngine.ts` [XH]):**
  - **Lookahead Web Audio Scheduler** (`25ms` timer menjadwalkan `0.1s` ke depan pada `AudioContext.currentTime`) sehingga tempo & swing 100% bebas jitter meski UI sedang di-scroll.
  - Sintesis instrumen murni (kick pitch-drop sine, snare noise+tone, hi-hat high-pass metallic noise, clap multi-burst noise, bass triangle low-pass, synth chord hangat polyphonic) tanpa file audio eksternal.
  - Cleanup timer dan `AudioContext.close()` saat unmount.
- **Animasi & Audio:** Playhead menyapu kolom 1..16 mulus + pad aktif memantul spring saat terpicu.
- **Banner SVG:** Matriks 4x4 pad kotak menyala ritmis dengan garis gelombang musik mengalir di atasnya.

---

## #56 `sudoku-smart-grid` — Sudoku Smart Grid
- **Metadata:** `category: 'puzzle'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['sudoku', 'angka', 'grid', '9x9', 'logika', 'catatan', 'teka-teki', 'puzzle']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `generator.ts[XH]` (backtracking generator + uniqueness solver), `logic.ts[H]`, `index.tsx[H]`.
- **Alur:** 3 tingkat kesulitan (`Mudah`, `Sedang`, `Sulit`). Fitur lengkap: **Mode Catatan (Pencil Marks)**, **Auto-Highlight** baris/kolom/blok 3x3 & angka identik, **Auto-Highlight Konflik** merah langsung, **Auto-Hapus Catatan** di baris/kolom/blok saat angka valid diisikan, Undo, **3 kuota Hint**, numpad 1-9 ramah HP + dukungan keyboard `1-9`, `Panah`, `Backspace`, `N` (toggle Notes). Auto-save sesi berjalan (`pg70_state_sudoku-smart-grid`) dan simpan `Best Time` per tingkat.
- **Algoritma Inti (`generator.ts` [XH]):**
  - Bangkitkan papan lengkap acak valid dengan backtracking + Fisher-Yates kandidat `1..9`.
  - Hapus sel satu per satu (simetris/acak) dan setelah tiap penghapusan jalankan **Uniqueness Verifier (`countSolutions(board, limit = 2)`)** — hanya terima penghapusan jika jumlah solusi **tepat `1`**! Ini menjamin 0 puzzle ambigu dan 100% solvable secara logis.
- **Animasi & Audio:** Getar singkat pada sel konflik, riak highlight selebrasi tiap kali 1 baris, 1 kolom, atau 1 blok 3x3 selesai benar.
- **Banner SVG:** Grid 3x3 tegas berangka bersih dengan sel sorotan biru kobalt berpindah halus.

---

## #57 `static-alchemy-lab` — Static Alchemy Lab 150+ Elemen Offline
- **Metadata:** `category: 'sandbox'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['alchemy', 'alkimia', 'elemen', 'craft', 'gabung', 'kombinasi', 'infinite craft', 'sandbox']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[XH]` (150+ elemen unik berikon SVG kategori & 260+ resep), `logic.ts[XH]` ($O(1)$ lookup, Hint pintar, BFS reachability validator), `ElementTile.tsx[M]`, `index.tsx[H]`.
- **Alur:** Mulai dengan 4 elemen dasar (`Air`, `Api`, `Tanah`, `Udara`). Pemain menggabungkan 2 elemen melalui **Drag-and-Drop** di meja alkimia **ATAU** mode **Tap-2-Elemen** (klik elemen A -> klik elemen B langsung bergabung, super nyaman di layar HP!). Jika cocok -> muncul kartu elemen baru + banner `"Penemuan Baru!"` + masuk buku koleksi; jika tidak cocok -> elemen bergetar dan kembali ke posisi asal. Dilengkapi progres `X/150+`, **Tombol Hint Pintar** (memilih resep yang **kedua bahannya sudah dimiliki pemain** namun hasilnya belum ditemukan), Search filter koleksi, Filter kategori, dan Auto-Save lokal.
- **Algoritma Inti (`data.ts` + `logic.ts` [XH]):**
  - Kunci resep kanonik alfabetis: `makeRecipeKey(a, b) = [a, b].sort().join('+')` disimpan ke `Map<string, string[]>` untuk pencarian $O(1)$.
  - **`validateReachability()` (BFS):** Mulai dari himpunan `{air, api, tanah, udara}`, iterasi perluasan resep hingga titik tetap; wajib memverifikasi **100% dari seluruh 150+ elemen dapat dicapai** tanpa elemen yatim (orphan) atau siklus tertutup.
- **Animasi & Audio:** Burst bintang + `SPRING_BOUNCY` saat penemuan baru, shake horizontal saat gagal, harmonic chime.
- **Banner SVG:** Labu alkimia kaca menggabungkan tetes air biru dan nyala api oranye memunculkan kristal emas.

---

## #58 `im-not-a-robot` — Escape the CAPTCHA 15 Tahap
- **Metadata:** `category: 'experiment'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['captcha', 'robot', 'manusia', 'verifikasi', 'absurd', 'neal', 'tantangan', 'eksperimen']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `stages/Stages01To05.tsx[H]`, `stages/Stages06To10.tsx[H]`, `stages/Stages11To15.tsx[H]` (dipecah 3 file grup agar tiap file `< 300` baris), `index.tsx[H]`.
- **Alur:** Dimulai dari kotak verifikasi autentik `[ ] Saya bukan robot` -> memicu **15 Tahap Eskalasi Absurd** berurutan:
  1. Pilih ubin **Lampu Lalu Lintas** (grid 3x3 SVG custom).
  2. Pilih ubin **Sepeda** (termasuk 1 ujung stang kecil di tepi ubin).
  3. Ketik **Teks Distorsi Canvas** (bebas case-sensitive, jelas terbaca).
  4. **Slider Puzzle** mencocokkan potongan ke lubang target (`±6px`).
  5. **Tombol Verifikasi Menghindar 3x** sebelum akhirnya bisa diklik.
  6. **Putar Ikon Hewan** ke sudut tegak `0 deg` dengan tombol putar kiri/kanan.
  7. Menangkan 1 ronde **Tic-Tac-Toe** cepat melawan bot verifikasi.
  8. **Tahan Lingkaran Bergerak** selama `2.5 detik` terus-menerus.
  9. Pilih **1 Kotak Warna Beda Tipis** pada grid 4x4.
  10. **Hitung Jumlah Segitiga** pada diagram geometris SVG.
  11. **Slider Menggeliat** yang perlahan meleset — tahan tepat di angka **`67`** selama `0.8s`.
  12. **Hentikan Bandul Berayun** tepat di zona hijau tengah.
  13. **Ketik Kata Terbalik** yang diminta (input tersanitasi).
  14. **Cari 1 Wajah Berbeda** di antara grid 25 ikon wajah SVG (`5x5`).
  15. **Tahan Tombol selama 4.0-5.0 Detik** tanpa angka timer terlihat (blind hold).
  - Selesai Tahap 15 -> terbitkan **Sertifikat Resmi Manusia** (total waktu, jumlah error, grade) + **Export Sertifikat PNG**.
- **Edge Cases:** Seluruh 15 tahap 100% ramah sentuh Mobile (`pointerdown/move/up`, tidak bergantung hover saja); jawaban salah hanya memicu shake + mencatat `errors++` tanpa memaksa ulang dari Tahap 1.
- **Animasi & Audio:** Spinner autentik kotak CAPTCHA, spring jump tombol menghindar, confetti saat sertifikat keluar.
- **Banner SVG:** Kotak centang CAPTCHA dengan kaca pembesar bergerak memindai siluet kepala robot.

---

## #59 `the-password-game` — The Password Game 20 Aturan Offline
- **Metadata:** `category: 'experiment'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['password', 'sandi', 'aturan', 'rules', 'api', 'telur', 'neal', 'tantangan']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (3 sponsor SVG, 12 bendera SVG + ibu kota, 10 CAPTCHA SVG, 8 warna HEX), `rules.ts[XH]` (20 validator linear anti-ReDoS), `RuleCard.tsx[M]`, `index.tsx[H]`.
- **Alur:** Input teks password (`maxLength={512}`, disanitasi control-char tanpa mengubah spasi valid) dengan **Toolbar Sisip Cepat Simbol/Emoji Khusus** (telur, ulat/cacing, bulan) agar 100% nyaman di HP & Desktop. **20 Aturan Berjenjang** (aturan baru terbuka setiap kali semua aturan aktif saat ini hijau):
  1. Minimal 5 karakter.
  2. Mengandung minimal 1 angka.
  3. Mengandung minimal 1 huruf kapital.
  4. Mengandung minimal 1 simbol spesial (`!@#$%^&*...`).
  5. Jumlah seluruh digit angka di dalam password tepat **`25`**.
  6. Mengandung nama salah satu **Bulan** (ID atau EN: Januari..Desember / January..December).
  7. Mengandung minimal 1 **Angka Romawi** (`I, V, X, L, C, D, M`).
  8. Mengandung nama 1 dari **3 Sponsor SVG** lokal yang tampil (`KopiKinetik`, `AwanBiru`, `LensaNusa`).
  9. Hasil perkalian seluruh kelompok Angka Romawi tepat **`35`** (contoh `V` x `VII` = 35 atau `XXXV`).
  10. Mengandung teks **CAPTCHA SVG** sesi ini (dengan tombol refresh CAPTCHA).
  11. Mengandung kode warna **`#HEX`** persis dari kotak warna yang ditampilkan.
  12. Mengandung ikon/nama **Fase Bulan Saat Ini** (dihitung nyata dari siklus sinodik + tombol sisip cepat).
  13. Mengandung **Ibu Kota** dari **Bendera SVG** yang ditampilkan.
  14. Mengandung 1 **Tahun Kabisat** valid (`2000`, `2024`, `2028`, dll.).
  15. **Jaga Telur (`🥚`):** Masukkan dan jangan sampai terhapus dari password!
  16. **Api Menyebar (`🔥`):** Setelah Rule 16 terbuka, api muncul di ujung password dan menyebar 1 karakter setiap `4 detik` (menghanguskan huruf dan mengancam telur) hingga pemain menghapus seluruh karakter api!
  17. **Anak Ayam Menetas (`🐣`) & Cacing (`🐛`):** Telur menetas menjadi anak ayam yang memakan 1 cacing setiap `18 detik`; jaga jumlah cacing di rentang **1 s.d. 3** (0 = kelaparan, >3 = kekenyangan).
  18. Sertakan **panjang karakter password saat ini** sebagai angka di dalam password.
  19. Panjang password saat ini wajib berupa **Bilangan Prima**.
  20. Sertakan **Jam Lokal Saat Ini (`HH:MM`)** (mengikuti jam sistem real-time).
  - Setelah seluruh 20 aturan hijau bersamaan -> tombol **Konfirmasi Password Final** -> layar kemenangan + waktu penyelesaian! Jika telur terbakar atau anak ayam mati -> Game Over dengan pesan penyebab & tombol Ulangi.
- **Keamanan & Edge Cases (`rules.ts` [XH]):**
  - **ZERO nested regex (anti-ReDoS):** Seluruh validator memakai iterasi linear $O(n)$ atas string max 512 char.
  - Timer api (4s) dan makan ayam (18s) wajib **pause otomatis** saat `InstructionModal` terbuka atau `document.hidden === true`, serta dibersihkan penuh saat unmount.
- **Animasi & Audio:** Framer Motion `layout` menggeser kartu aturan merah ke posisi teratas secara mulus; SFX crackling api & kicau ayam halus.
- **Banner SVG:** Gembok biru kobalt tegas dikelilingi lidah api oranye bergerak dan telur bergoyang.

---

## #60 `size-of-space` — The Size of Space (**FLAGSHIP #1 DI HUB**, `immersive: true`)
- **Metadata:** `category: 'exploration'`, `duration: 'medium'`, `immersive: true`, `supportsSaveExport: false`, `featuredOrder: 1`.
- **Keywords:** `['space', 'angkasa', 'ukuran', 'skala', 'planet', 'bintang', 'galaksi', 'alam semesta', 'neal', 'cosmos']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[H]` (56 objek terurut mutlak menaik berdasarkan `sizeMeters`), `engine.ts[XH]` (kamera kontinu logaritmik, skala piksel matematis, format satuan), `SpaceSvgSmall.tsx[XH]` (objek `#01`-`#28`), `SpaceSvgCosmic.tsx[XH]` (objek `#29`-`#56`), `components/TimelineScrubber.tsx[M]`, `components/ComparisonHud.tsx[M]`, `index.tsx[H]`.
- **Alur (`ImmersiveShell`):**
  - Latar `#05070E` dengan **3-lapis Starfield Parallax Canvas 60 FPS** (`starDust`).
  - Intro overlay bersih: judul **The Size of Space** + subjudul singkat + tombol `Mulai Eksplorasi` (langsung masuk ke objek `#01 Astronaut`).
  - **Stage Tengah Skala Nyata:** Me-render 3 objek (`i-1`, `i`, `i+1`) mengikuti `cameraPos` kontinu melalui `damp(cameraPos, targetIndex, 7.5, dt)`:
    - Diameter objek aktif: `basePx = Math.min(vw, vh) * 0.44`.
    - Objek sebelumnya (`i-1`) tampil di sebelah kiri pada **skala matematis nyata**:
      `prevPx = basePx * (prev.sizeMeters / curr.sizeMeters)`
      (contoh: Bulan tampil tepat `27.2%` ukuran Bumi; Bumi tampil tepat `0.9%` di samping Matahari!).
    - Ketika rasio `prev.sizeMeters / curr.sizeMeters < 0.004`, tampilkan penanda titik + label panah halus lalu fade-out lembut agar tidak menjadi piksel tak terbaca.
  - **HUD (`ComparisonHud.tsx`):** Badge Era (8 Era Kosmik), Nama Objek, Diameter dalam satuan otomatis (`m`, `km`, `AU`, `LY`) + konversi Mil + perbandingan `x Bumi`, Lencana Rasio terhadap objek sebelumnya (`109x lebih besar dari Bumi`), fakta ilmiah 1-2 kalimat padat, Panah Kiri/Kanan, kontrol Keyboard (`ArrowLeft/Right`, `A/D`, `Space` Auto-Tour), Swipe Horizontal Mobile, tombol **Auto-Tour (4.5 detik/objek)**, dan **`TimelineScrubber.tsx` 8 Era** di dasar layar.
  - Di objek `#56 Observable Universe`: tampilkan panel refleksi skala total **`4.88 x 10^26 kali`** lebih besar dari `#01 Astronaut` + tombol `Jelajahi Ulang dari Astronaut`.
- **Daftar Mutlak 56 Objek (Terurut Ketat Menaik `sizeMeters`):**
  1. `Astronaut` (`1.8 m`) — Era 1: Buatan Manusia & Asteroid
  2. `Voyager 1` (`3.7 m`)
  3. `Teleskop Hubble` (`13.2 m`)
  4. `ISS (Stasiun Antariksa)` (`109 m`)
  5. `Asteroid Bennu` (`490 m`)
  6. `Komet 67P` (`4 km` / `4e3 m`)
  7. `Komet Halley` (`11 km` / `1.1e4 m`)
  8. `Bintang Neutron` (`20 km` / `2e4 m`)
  9. `Phobos` (`22.5 km` / `2.25e4 m`)
  10. `Vesta` (`525 km` / `5.25e5 m`) — Era 2: Bulan & Planet Kerdil
  11. `Ceres` (`940 km` / `9.4e5 m`)
  12. `Pluto` (`2.376 km` / `2.376e6 m`)
  13. `Europa` (`3.121 km` / `3.121e6 m`)
  14. `Bulan` (`3.474 km` / `3.474e6 m`)
  15. `Merkurius` (`4.879 km` / `4.879e6 m`) — Era 3: Planet Tata Surya
  16. `Titan` (`5.149 km` / `5.149e6 m`)
  17. `Mars` (`6.779 km` / `6.779e6 m`)
  18. `Venus` (`12.104 km` / `1.2104e7 m`)
  19. `Bumi` (`12.742 km` / `1.2742e7 m`)
  20. `Neptunus` (`49.244 km` / `4.9244e7 m`)
  21. `Uranus` (`50.724 km` / `5.0724e7 m`)
  22. `Jupiter` (`139.820 km` / `1.3982e8 m`)
  23. `Proxima Centauri` (`214.550 km` / `2.1455e8 m`) — Era 4: Bintang
  24. `Saturnus + Cincin` (`282.000 km` / `2.82e8 m`)
  25. `Matahari` (`1.392.700 km` / `1.3927e9 m`)
  26. `Sirius A` (`2.38M km` / `2.38e9 m`)
  27. `Pollux` (`12.25M km` / `1.225e10 m`)
  28. `Sagittarius A*` (`24M km` / `2.4e10 m`)
  29. `Arcturus` (`35.37M km` / `3.537e10 m`)
  30. `Aldebaran` (`61.4M km` / `6.14e10 m`)
  31. `Rigel` (`109.9M km` / `1.099e11 m`)
  32. `Orbit Bumi (2 AU)` (`299.2M km` / `2.992e11 m`) — Era 5: Bintang Raksasa & Orbit
  33. `Pistol Star` (`426M km` / `4.26e11 m`)
  34. `Antares` (`946M km` / `9.46e11 m`)
  35. `Betelgeuse` (`1.064B km` / `1.064e12 m`)
  36. `VY Canis Majoris` (`1.976B km` / `1.976e12 m`)
  37. `UY Scuti` (`2.376B km` / `2.376e12 m`)
  38. `Stephenson 2-18` (`2.99B km` / `2.99e12 m`)
  39. `Orbit Neptunus` (`9B km` / `9e12 m`) — Era 6: Lubang Hitam Supermasif & Awan Oort
  40. `M87*` (`38B km` / `3.8e13 m`)
  41. `TON 618` (`390B km` / `3.9e14 m`)
  42. `Awan Oort` (`2 LY` / `1.892e16 m`)
  43. `Nebula Cincin` (`2.6 LY` / `2.46e16 m`) — Era 7: Nebula & Galaksi
  44. `Pillars of Creation` (`5 LY` / `4.73e16 m`)
  45. `Nebula Kepiting` (`11 LY` / `1.041e17 m`)
  46. `Nebula Orion` (`24 LY` / `2.271e17 m`)
  47. `Nebula Tarantula` (`1.800 LY` / `1.703e19 m`)
  48. `Small Magellanic Cloud` (`7.000 LY` / `6.622e19 m`)
  49. `Bima Sakti` (`105.700 LY` / `1.0e21 m`)
  50. `Andromeda` (`220.000 LY` / `2.081e21 m`)
  51. `IC 1101` (`4M LY` / `3.784e22 m`) — Era 8: Gugus & Alam Semesta
  52. `Grup Lokal` (`10M LY` / `9.461e22 m`)
  53. `Virgo Supercluster` (`110M LY` / `1.041e24 m`)
  54. `Laniakea Supercluster` (`520M LY` / `4.92e24 m`)
  55. `Sloan Great Wall` (`1.38B LY` / `1.306e25 m`)
  56. `Observable Universe` (`93B LY` / `8.8e26 m`)
- **Edge Cases (`engine.ts` [XH]):** Clamp indeks ketat ke `[0, 55]`, lompatan jauh lewat `TimelineScrubber` mem-fast-forward `cameraPos` dengan durasi transisi maksimum `0.7s` agar tidak menyapu 40 objek terlalu lama, seluruh rasio & logaritma dijaga anti-`NaN` / anti-`Infinity`.
- **Animasi & Audio:** Korona bintang, cincin planet, piringan akresi lubang hitam, dan lengan spiral galaksi berotasi halus via CSS transform (berhenti di Reduced Motion); drone ruang angkasa lembut opsional sesuai mute global.
- **Banner SVG:** Latar hitam kosmik bertabur bintang berkedip, bola Bumi kecil terhubung garis skala putus-putus mengalir menuju lengkungan besar Matahari dan cincin Saturnus.
