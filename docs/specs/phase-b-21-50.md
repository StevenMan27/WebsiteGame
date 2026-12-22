# Blueprint Gelombang B: Game #21 s.d. #50

Dokumen ini adalah rujukan tunggal saat membangun game `#21` hingga `#50`. Semua game dibangun satu per satu secara bottom-up, file `< 300` baris, zero `any`, lulus `SECURITY.md`, dan mendukung Desktop serta Mobile.

---

## #21 `speed-typing-terminal` — Speed Typing Terminal
- **Metadata:** `category: 'reflex'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['mengetik', 'typing', 'wpm', 'keyboard', 'terminal', 'kecepatan', 'kata', 'code']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `wordBanks.ts[M]` (300+ kata ID, 300+ kata EN, 30 snippet JS/TS), `index.tsx[M]`.
- **Alur:** Pilih bahasa (`ID`, `EN`, `JS/TS`) dan durasi (`15s`, `30s`, `60s`). Timer mulai tepat pada ketikan karakter pertama. Layar menampilkan stream kata dengan status warna benar/salah/aktif dan caret meluncur. Hasil: **WPM bersih**, **Akurasi %**, grafik batang/garis **WPM per 5 detik** (SVG), **3 huruf tersering typo**, dan `Best WPM` per mode.
- **Edge Cases & Mobile:** Gunakan `<input>` tersembunyi (offscreen accessible, auto-focus saat mengetuk area teks) agar keyboard virtual HP bekerja mulus tanpa kehilangan fokus; cegah paste (`onPaste` preventDefault).
- **Animasi & Audio:** Caret meluncur via `damp(curr, target, 24, dt)`; suara tombol mekanis halus opsional.
- **Banner SVG:** Panel terminal gelap editorial dengan teks hijau tajam, kursor berkedip, dan badge `86 WPM`.

---

## #22 `aim-trainer-micro` — Aim Trainer Micro
- **Metadata:** `category: 'reflex'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['aim', 'bidik', 'target', 'fps', 'gridshot', 'refleks', 'klik', 'presisi']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `AimCanvas.tsx[M]`, `index.tsx[M]`.
- **Alur:** 3 Mode: **Precision** (30 target berurutan), **Gridshot 30s** (3 target aktif bersamaan, spawn instan saat ditembak), dan **Moving Targets 30s** (target memantul dalam arena). Hasil: Hits/detik, **Akurasi %** (termasuk klik meleset), rata-rata reaksi ms, Best Score per mode.
- **Edge Cases:** Anti tumpang tindih antar target (cek jarak pusat `>= r1 + r2 + 12px`), margin aman dari tepi kanvas `r + 16px`, respons pada `pointerdown` agar nol delay di HP/mouse.
- **Animasi & Audio:** Pop-in spring target, `sparkImpact` + `rippleRing` saat kena, harmonic pitch-up saat hit beruntun.
- **Banner SVG:** Crosshair tajam membidik lingkaran sasaran merah-putih berdenyut lembut.

---

## #23 `sliding-2048-plus` — 2048 Tactical 4x4 & 5x5
- **Metadata:** `category: 'puzzle'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['2048', 'geser', 'slide', 'angka', 'merge', 'taktis', 'grid', 'puzzle']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur:** Mode `4x4` dan `5x5`, kontrol Panah/WASD + swipe 4 arah (`usePointer.ts`), **3 kuota Undo** per sesi, banner menang saat mencapai `2048` dengan opsi **Lanjut Endless (`4096+`)**, deteksi Game Over otomatis saat papan penuh dan tak ada pasangan tetangga sama. Auto-save papan aktif & Best Score per ukuran.
- **Edge Cases:** Aturan **anti double-merge** wajib dalam 1 gerakan (`[2, 2, 4, 0]` ke kiri menjadi `[4, 4, 0, 0]`, bukan `[8, 0, 0, 0]`); cegah spawn ubin baru jika gerakan tidak mengubah posisi sel mana pun.
- **Animasi & Audio:** Setiap ubin punya `id` unik agar meluncur mulus; squash-pop saat merge + floating `+skor`.
- **Banner SVG:** Grid ubin editorial dengan ubin emas `2048` berdenyut di sudut kanan bawah.

---

## #24 `minesweeper-tactical` — Minesweeper Tactical
- **Metadata:** `category: 'puzzle'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['minesweeper', 'ranjau', 'bom', 'bendera', 'grid', 'logika', 'taktis', 'puzzle']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[H]`, `index.tsx[M]`.
- **Alur:** 3 ukuran standar (`Pemula 9x9 / 10 ranjau`, `Menengah 16x16 / 40`, `Ahli 16x30 / 99`), tombol toggle besar **Mode Gali / Mode Bendera** (ramah HP), klik kanan desktop untuk bendera, dan **chord-click** (klik angka terbuka ketika jumlah bendera tetangga cocok). Simpan `Best Time` per tingkat.
- **Edge Cases:** **Jaminan klik pertama 100% aman:** ranjau baru di-generate setelah klik ke-1 dengan mengecualikan area `3x3` di sekitar klik pertama. Pembukaan sel kosong (`0`) wajib memakai **BFS flood-fill iteratif** (array queue, bebas rekursi).
- **Animasi & Audio:** Staggered ripple pembukaan area kosong, screen-shake + partikel percikan saat ranjau meledak.
- **Banner SVG:** Grid kotak berangka `1 2 3` berwarna, bendera merah berkibar, dan ikon ranjau hitam.

---

## #25 `kata-lima-huruf` — Kata 5 Huruf / Wordle ID & EN
- **Metadata:** `category: 'sandbox'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['wordle', 'kata', 'katla', 'huruf', 'tebak kata', 'kamus', 'harian', 'bahasa']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `wordsId.ts[M]` (500+ kata baku ID), `wordsEn.ts[M]` (500+ kata EN), `logic.ts[M]`, `index.tsx[M]`.
- **Alur:** Toggle Bahasa **ID / EN**, pilihan **Mode Harian** (seed tanggal lokal via `seededRandom` di `mathUtils.ts`) dan **Mode Bebas**. Grid `6x5` + keyboard QWERTY layar dinamis dengan indikator warna (Hijau tepat, Kuning ada salah posisi, Abu tidak ada). Statistik: jumlah main, win rate %, current/max streak, grafik distribusi tebakan `1-6`.
- **Edge Cases:** Evaluasi status huruf **WAJIB 2-pass** (Pass 1 cocokkan hijau dan kurangi sisa frekuensi huruf target; Pass 2 cek kuning terhadap sisa frekuensi agar huruf kembar 100% akurat).
- **Animasi & Audio:** 3D flip berurutan tiap sel baris (`delay 110ms` per huruf), shake baris saat huruf kurang/tidak valid, lompat wave saat menang.
- **Banner SVG:** 5 kotak berjajar bertuliskan `K A T A !` dengan warna hijau, kuning, dan abu editorial.

---

## #26 `absurd-trolley-problems` — Absurd Trolley Problems 28 Level
- **Metadata:** `category: 'experiment'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['trolley', 'dilema', 'etika', 'moral', 'rel', 'kereta', 'absurd', 'pilihan']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (28 dilema terkurasi ID/EN), `TrackSceneSvg.tsx[M]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur:** Visualisasi rel bercabang SVG -> dua tombol keputusan tegas (`Biarkan Saja` vs `Tarik Tuas`) -> animasi trem meluncur di rel terpilih -> tampilkan perbandingan persentase lokal/referensi filosofis -> lanjut ke level berikutnya hingga Level 28 -> **Laporan Profil Moral & Gelar Etika** (Utilitarian, Deontolog, Pragmatis, Agen Kekacauan) + Export Kartu PNG.
- **Edge Cases:** Kunci kedua tombol keputusan selama `1.2s` fase animasi trem agar tidak terjadi lompat ganda; simpan progres level di `pg70_state_absurd-trolley-problems`.
- **Animasi & Audio:** Rotasi tuas saklar rel, trem bergerak mengikuti kurva bezier rel + `smokeTrail`, efek peluit/rel mekanis.
- **Banner SVG:** Rel kereta bercabang dua dengan tuas merah menyala dan trem kecil meluncur di jalur atas.

---

## #27 `spend-one-trillion` — Spend Rp 1 Triliun / $100B
- **Metadata:** `category: 'experiment'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['belanja', 'spend', 'triliun', 'miliarder', 'uang', 'struk', 'beli', 'bill gates']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (45 barang dengan harga IDR & USD + 10 badge rahasia), `ItemSvg.tsx[M]`, `ReceiptPanel.tsx[M]`, `index.tsx[M]`.
- **Alur:** Sticky rolling counter **Rp 1.000.000.000.000** (toggle **$100,000,000,000 USD**). Katalog **45 barang** berilustrasi SVG (Es Teh Rp 5.000 s.d. Pulau Pribadi, Satelit, Tim F1, Stadion). Tiap kartu punya tombol `Jual`, input jumlah manual, dan `Beli`. Panel **Struk Belanja** real-time + **Download Struk PNG** + deteksi 10 badge pencapaian unik.
- **Edge Cases:** Clamp input jumlah otomatis ke batas saldo tersisa (`Math.floor(balance / price)`), disable tombol Beli/Jual saat tidak valid, cegah saldo negatif.
- **Animasi & Audio:** Rolling counter via `damp(curr, target, 10, dt)`, floating `-$X` merah, `confettiBurst` saat saldo tepat mencapai `Rp 0`.
- **Banner SVG:** Kertas struk belanja panjang bergerigi meluncur naik dari tumpukan lembaran uang.

---

## #28 `design-next-phone` — Design the Next Phone
- **Metadata:** `category: 'experiment'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['hp', 'phone', 'ponsel', 'desain', 'keynote', 'kamera', 'gadget', 'kreatif']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (24 komponen perangkat keras + bobot harga/berat/baterai), `PhoneCanvas.tsx[H]`, `KeynoteModal.tsx[M]`, `index.tsx[M]`.
- **Alur:** Pilih warna & ukuran bodi ponsel, balik sisi **Depan / Belakang**, pasang & geser (drag pointer) **24 komponen** (5 Lensa Kamera, Antena Teleskopik, Jack 3.5mm, Kipas RGB, Cup Holder, Panel Surya, Tombol Fisik QWERTY, Layar Lipat, dll.) dengan kalkulator live **Harga Jual, Berat (gram), & Skor Baterai**. Klik **Keynote Launch** -> isi Nama Produk (`maxLength={40}`, wajib `sanitizeUserText`) -> presentasi panggung + 3 ulasan media teknologi prosedural + **Export Poster Launch PNG**.
- **Edge Cases:** Clamp koordinat drag di dalam batas bodi ponsel, sediakan tombol `Undo`, `Hapus Item Terpilih`, dan syarat minimum `>= 1` komponen sebelum Keynote Launch.
- **Animasi & Audio:** 3D flip mulus bodi Depan/Belakang, snap-pop saat memasang komponen, efek spotlight di `KeynoteModal`.
- **Banner SVG:** Ponsel penuh 5 kamera belakang dan antena berkedip dengan tag harga `$2.499`.

---

## #29 `stimulation-clicker` — Stimulation Clicker 26 Upgrade
- **Metadata:** `category: 'experiment'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['clicker', 'stimulasi', 'dopamin', 'upgrade', 'idle', 'dvd', 'chaos', 'sentuh rumput']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (26 upgrade berjenjang), `ChaosOverlay.tsx[H]`, `logic.ts[M]`, `index.tsx[M]`.
- **Alur:** Mulai dari 1 tombol polos `Click Me` di layar putih bersih. Setiap pembelian 1 dari **26 upgrade** secara nyata menambahkan lapisan stimulasi UI/audio/Canvas (Pop SFX, floating `+1`, Confetti, Logo DVD memantul sudut, Counter Live Viewers, Ticker Berita berjalan, Badge `99+`, Canvas Slime/Subway-style bars, Auto-Clicker, Beat Lo-Fi Web Audio, Screen Shake, Rainbow Border, hingga Upgrade `#26 "Sentuh Rumput"` yang meredam seluruh layar menuju ending tenang editorial).
- **Edge Cases:** **Cap keras maks 60 partikel** pada `ChaosOverlay` agar 60 FPS tetap terkunci saat semua upgrade aktif; tombol **Mute Audio** selalu terlihat dan mudah dijangkau; auto-save setiap `5 detik` via `useStorage.ts`.
- **Animasi & Audio:** Squash-stretch tombol klik utama (`1.08/0.92`), suara kombo bertingkat yang langsung sunyi saat ending `#26` diaktifkan.
- **Banner SVG:** Tombol klik merah berdenyut dikelilingi ikon petir, notifikasi `99+`, dan konfeti.

---

## #30 `auction-bluff-duel` — The Auction Game + 3 AI Bot
- **Metadata:** `category: 'sandbox'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['lelang', 'auction', 'seni', 'lukisan', 'bot', 'bluff', 'harga', 'duel']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `artworks.ts[M]` (20 artefak/lukisan + ilustrasi SVG unik), `botAi.ts[H]`, `index.tsx[M]`.
- **Alur:** 2 Mode: **Tebak Harga Klasik** dan **Duel Lelang vs 3 AI Bot** (`Agresif`, `Konservatif`, `Penggertak`) bermodal `$100K` untuk 10 ronde. Setiap ronde memamerkan 1 artefak SVG + info asal -> pemain & bot menawar -> palu ketuk `1..2..3 Terjual!` -> ungkap **Nilai Asli** dan selisih untung/rugi -> total kekayaan & Gelar Kolektor di akhir Ronde 10.
- **Edge Cases:** Setiap bot di `botAi.ts` menghitung valuasi internal (berbasis nilai asli + noise kepribadian + probabilitas bluff terbatas) sehingga tidak menawar tak terbatas; disable tombol tawar jika `bid > kasPemain`.
- **Animasi & Audio:** Animasi ketukan palu kayu, gelembung ucapan bot, spring reveal nilai asli.
- **Banner SVG:** Palu lelang kayu berayun di depan bingkai lukisan geometris dengan label `$45K`.

---

## #31 `mini-market-panic` — Mini Market Panic Trading Sim
- **Metadata:** `category: 'sandbox'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['saham', 'trading', 'market', 'pasar', 'grafik', 'berita', 'investasi', 'simulasi']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `newsData.ts[M]` (30 berita pasar bullish/bearish/volatil), `marketEngine.ts[H]`, `ChartCanvas.tsx[M]`, `index.tsx[M]`.
- **Alur:** Modal awal **Rp 100.000.000**, durasi sesi **3 menit**. Grafik harga live 60 FPS di Canvas + **Ticker Breaking News** yang secara nyata mengubah parameter drift dan volatilitas pergerakan harga. Tombol aksi cepat: `Beli 25%`, `All-In`, `Jual 50%`, `Jual Semua` (plus shortcut keyboard `1-4`). Menampilkan **Average Cost**, jumlah lot, dan unrealized/realized P/L -> evaluasi akhir **ROI %** & Best Net Worth.
- **Edge Cases:** Lantai harga minimum `Rp 100` (anti 0/negatif), disable tombol beli/jual bila kas atau lot `0`, pembulatan lot integer aman.
- **Animasi & Audio:** Grafik kurva halus dengan garis Average Cost putus-putus, kilat hijau/merah halus saat transaksi sukses.
- **Banner SVG:** Grafik saham tajam naik-turun di depan pita Breaking News dan simbol petir.

---

## #32 `draw-a-perfect-circle` — Draw a Perfect Circle (`immersive: true`)
- **Metadata:** `category: 'physics'`, `duration: 'quick'`, `immersive: true`, `supportsSaveExport: false`.
- **Keywords:** `['lingkaran', 'circle', 'gambar', 'draw', 'presisi', 'sempurna', 'neal', 'kanvas']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `engine.ts[H]`, `CircleCanvas.tsx[H]`, `index.tsx[M]`.
- **Alur (`ImmersiveShell`):** Kanvas gelap penuh `#070B14` dengan titik pusat bercahaya. Pemain menekan dan menarik 1 tarikan lingkaran mengelilingi titik pusat. Garis berubah warna dinamis per segmen (Hijau presisi tinggi, Kuning sedang, Merah melenceng), persentase akurasi live `95.4%` di tengah, dan pitch Web Audio naik-turun mengikuti akurasi. Lepas jari/mouse -> skor final + penanda `NEW BEST!`; langsung tarik lingkaran baru untuk mengulang tanpa perlu klik tombol reset.
- **Edge Cases:** Tolak gambar tidak sah dengan pesan spesifik: terlalu dekat pusat (`r < 35px`), putaran kurang (`totalAngle < 325 deg`), titik sampel `< 18`, atau arah putaran berbalik drastis (`wrong way`).
- **Animasi & Audio:** Spark halus pada segmen `> 95%`, `confettiBurst` saat rekor baru terpecahkan, oscillator halus berhenti segera saat pointer dilepas.
- **Banner SVG:** Lingkaran bercahaya gradasi hijau-kuning mengelilingi titik pusat bertuliskan `98.4%`.

---

## #33 `pendulum-stacker` — Pendulum Stacker
- **Metadata:** `category: 'physics'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['stack', 'tumpuk', 'menara', 'balok', 'timing', 'pendulum', 'arcade', 'refleks']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `engine.ts[H]`, `index.tsx[M]`.
- **Alur:** Balok bergerak horizontal mulus di puncak menara; klik/tap/`Space` untuk menjatuhkan. Bagian yang menggantung (overhang) terpotong dan jatuh dengan gravitasi fisika. Selisih `<= 4px` dinilai **PERFECT!** (lebar tidak berkurang, pitch semitone Web Audio naik, dan **5 streak PERFECT beruntun melebarkan balok `+10px`** hingga batas awal!). Meleset total -> Game Over + High Score.
- **Edge Cases:** Debounce input `150ms` anti double-tap, kamera vertikal naik halus via `damp(camY, targetY, 8, dt)`, batas lebar minimum `6px`.
- **Animasi & Audio:** Kilat putih pada balok + `rippleRing` + floating `PERFECT!`, suara semitone $f_0 \cdot 2^{n/12}$.
- **Banner SVG:** Menara balok gradasi biru-cyan tersusun rapi dengan balok puncak berayun di udara.

---

## #34 `brick-breaker-overdrive` — Brick Breaker 20 Stage + Endless
- **Metadata:** `category: 'physics'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['brick', 'arkanoid', 'breakout', 'bola', 'bata', 'paddle', 'arcade', 'stage']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `stages.ts[M]` (20 pola stage + generator Endless), `engine.ts[H]`, `index.tsx[M]`.
- **Alur:** Kendalikan paddle lewat mouse/sentuh/panah. 3 jenis bata: **Standar (1-hit)**, **Baja (3-hit)**, **Peledak (meledakkan area 3x3)**. 4 Power-Up jatuh: `Multi-Ball`, `Wide Paddle`, `Slow Ball`, `Extra Life`. 3 nyawa, pengali kombo per pantulan beruntun, lanjut dari Stage 1-20 ke Endless.
- **Edge Cases:** **2x sub-step per frame** mencegah bola menembus dinding/bata pada kecepatan tinggi (anti-tunneling); paksa komponen kecepatan vertikal `|vy| >= 0.25 * speed` agar bola tidak pernah terjebak memantul horizontal selamanya.
- **Animasi & Audio:** Ekor cahaya bola, pecahan bata dari `ParticlePool`, **hit-stop 35ms + screen-shake** saat bata peledak hancur.
- **Banner SVG:** Paddle biru kobalt memantulkan bola berekor cahaya menuju barisan bata warna-warni.

---

## #35 `gravity-slingshot` — Gravity Slingshot 15 Level
- **Metadata:** `category: 'physics'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['gravitasi', 'gravity', 'orbit', 'planet', 'slingshot', 'roket', 'portal', 'fisika']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `levels.ts[M]` (15 level teruji 1-4 planet + rintangan), `physics.ts[H]`, `index.tsx[M]`.
- **Alur:** Tarik mundur dari wahana untuk mengatur vektor peluncuran dengan **preview 20 titik prediksi lintasan gravitasi** secara real-time. Lepas -> wahana meluncur dipengaruhi gaya tarik gravitasi Newton 2D ($\vec{F} = G M \hat{r} / r^2$) dari 1-4 planet menuju **Portal Tujuan**. Kumpulkan 0-3 bintang per level; progres bintang tersimpan lokal.
- **Edge Cases:** Integrasi fisika **4x sub-step semi-implicit Euler** per frame untuk orbit stabil; reset otomatis ke titik peluncuran (sambil menampilkan jejak tembakan sebelumnya sebagai referensi!) jika menabrak planet atau keluar batas arena.
- **Animasi & Audio:** Jejak lintasan bercahaya, `sparkImpact` ledakan saat menabrak planet, pusaran rotasi portal saat menang.
- **Banner SVG:** Roket kecil melengkung mengitari planet biru menuju portal bercahaya.

---

## #36 `zero-g-lander` — Zero-G Asteroid Lander 10 Level
- **Metadata:** `category: 'physics'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['lander', 'bulan', 'asteroid', 'roket', 'pendaratan', 'gravitasi', 'zero-g', 'fisika']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `levels.ts[M]` (10 kontur medan asteroid + landasan datar), `physics.ts[H]`, `index.tsx[M]`.
- **Alur:** Kendalikan modul pendarat dengan `Up/W` (dorong roket) dan `Left/Right` atau `A/D` (rotasi) — serta **3 tombol virtual besar otomatis di layar sentuh** (`Putar Kiri`, `Dorong`, `Putar Kanan`). Mendarat lembut di zona landasan hijau dengan syarat: `|vy| < 2.2`, `|vx| < 1.2`, dan `|angle| < 12 deg` sebelum bahan bakar habis -> skor efisiensi bahan bakar & lanjut ke Level 10.
- **Edge Cases:** Deteksi tumbukan akurat antara hitbox modul dan segmen garis poligon medan; SFX mesin roket (filtered noise Web Audio) wajib mati segera saat tombol dilepas, bensin 0, mendarat, atau unmount.
- **Animasi & Audio:** Partikel api pendorong (`smokeTrail`/`sparkImpact`), debu saat mendarat mulus, ledakan + screen-shake saat crash.
- **Banner SVG:** Modul pendarat berkaki tiga dengan semburan api kuning turun perlahan di atas kawah bulan.

---

## #37 `laser-mirror-labyrinth` — Laser Mirror Labyrinth 20 Level
- **Metadata:** `category: 'physics'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['laser', 'cermin', 'mirror', 'optik', 'pantul', 'sinar', 'labirin', 'puzzle']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `levels.ts[H]` (20 level 8x8 terverifikasi solusi), `raycast.ts[H]`, `index.tsx[M]`.
- **Alur:** Grid `8x8` kontras gelap berisi Sumber Laser, Tembok, Cermin putar (`/` dan `\`), **Beam Splitter** (memecah 1 sinar jadi 2 arah tegak lurus), dan Sensor Target. Klik/tap cermin atau splitter untuk memutar orientasi hingga **seluruh sensor target terkena laser bersamaan** -> skor efisiensi klik & lanjut level.
- **Edge Cases & Keamanan Anti-Loop:** `raycast.ts` wajib memakai BFS queue dengan **`Set<string>` berformat `"x,y,dx,dy"`** dan **cap keras 64 segmen** agar konfigurasi cermin melingkar tidak pernah menyebabkan infinite loop.
- **Animasi & Audio:** Garis laser bercahaya dengan dash mengalir, percikan pantulan di sudut cermin, bunyi harmonis saat seluruh sensor aktif.
- **Banner SVG:** Sinar laser merah terang memantul tajam melalui 3 cermin menuju sensor menyala.

---

## #38 `nonogram-matrix` — Nonogram Matrix 25 Puzzle
- **Metadata:** `category: 'puzzle'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['nonogram', 'picross', 'grid', 'piksel', 'logika', 'angka', 'matriks', 'puzzle']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `puzzles.ts[M]` (15 puzzle `5x5` + 10 puzzle `10x10` lengkap dengan palet warna reveal), `logic.ts[H]`, `index.tsx[M]`.
- **Alur:** Petunjuk angka baris & kolom dihitung otomatis dari matriks solusi. Toggle mode **Isi** & **Silang X** (desktop dukung klik kanan untuk X, drag untuk mengecat beruntun). Petunjuk baris/kolom yang sudah terpenuhi otomatis meredup. Saat selesai: garis grid memudar untuk **mengungkap gambar seni piksel berwarna penuh**! Progres 25/25 tersimpan lokal.
- **Edge Cases:** Validasi kemenangan **membandingkan petunjuk aktual papan pemain terhadap petunjuk target** (bukan sekadar kesamaan bitmap mentah), sehingga solusi alternatif yang sah secara matematis tetap diterima 100%.
- **Animasi & Audio:** Spring pop tiap sel terisi, transisi reveal warna halus saat puzzle tuntas.
- **Banner SVG:** Grid `5x5` hitam-putih tajam dengan angka petunjuk `1 3` di sisi atas dan kiri.

---

## #39 `circuit-flow-connect` — Circuit Flow Connect 30 Level
- **Metadata:** `category: 'puzzle'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['flow', 'sirkuit', 'circuit', 'kabel', 'pipa', 'sambung', 'node', 'puzzle']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `levels.ts[H]` (30 level `5x5` hingga `8x8` dibangun dari partisi jalur penuh 100% solvable), `logic.ts[H]`, `index.tsx[M]`.
- **Alur:** Tarik jalur dari node berwarna menuju pasangannya tanpa memotong jalur warna lain; menang saat semua pasangan tersambung **dan 100% kotak grid terisi**. Menarik mundur di atas jalur sendiri memotong ujung jalur secara intuitif; menekan node asal mereset jalur warna tersebut. Progres 30 level tersimpan lokal.
- **Edge Cases:** Seluruh 30 level diturunkan dari Hamiltonian/path-partition yang terverifikasi mengisi 100% sel; cegah langkah diagonal (hanya 4 tetangga ortogonal); `touch-action: none` pada papan.
- **Animasi & Audio:** Arus titik cahaya mengalir sepanjang kabel yang telah tersambung lengkap; pitch suara naik per warna tersambung.
- **Banner SVG:** Papan sirkuit gelap dengan 4 jalur kabel warna cerah bercahaya mengalir menghubungkan node.

---

## #40 `sokoban-warehouse` — Sokoban Warehouse 25 Level
- **Metadata:** `category: 'puzzle'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['sokoban', 'gudang', 'peti', 'kotak', 'dorong', 'warehouse', 'logika', 'puzzle']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `levels.ts[H]` (25 peta ASCII terverifikasi solvable + nilai Par langkah), `logic.ts[M]`, `index.tsx[M]`.
- **Alur:** Dorong seluruh peti ke titik target biru menggunakan WASD/Panah (Desktop) atau Swipe & D-Pad layar (Mobile). Tersedia **Undo tak terbatas** (snapshot stack), Reset level instan (`R`), dan perbandingan langkah pemain vs **Par**. Progres 25 level + bintang Par tersimpan lokal.
- **Edge Cases:** Larang mendorong 2 peti sekaligus atau mendorong peti ke dinding; snapshot stack efisien hanya menyimpan koordinat pemain dan daftar peti.
- **Animasi & Audio:** Interpolasi gerak mulus karakter & peti, kilau hijau pada peti saat tepat di atas target, bunyi geser kayu lembut.
- **Banner SVG:** Karakter kotak mendorong peti kayu bertanda silang menuju ubin target biru berkilau.

---

## #41 `hex-territory-capture` — Hex Territory Capture
- **Metadata:** `category: 'puzzle'`, `duration: 'medium'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['hex', 'heksagon', 'wilayah', 'ataxx', 'strategi', 'ai', 'papan', 'duel']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `hexMath.ts[H]`, `ai.ts[H]`, `HexBoardSvg.tsx[M]`, `index.tsx[M]`.
- **Alur:** Papan sarang lebah heksagonal (mode **vs AI Normal**, **vs AI Taktis**, atau **2 Pemain Lokal**). Pilih pion untuk melihat jangkauan: jarak 1 (**Hijau = Kloning**), jarak 2 (**Kuning = Lompat**). Mendarat di sel tujuan otomatis mengonversi seluruh pion lawan di **6 tetangga langsung** menjadi warna pemain. Endgame otomatis saat 1 pihak tidak punya langkah legal (sel kosong tersisa diberikan ke pihak yang masih bisa bergerak).
- **Edge Cases:** Menggunakan sistem koordinat aksial `(q, r)` standar; evaluasi AI 1-ply + heuristik posisi selesai `< 100ms` tanpa membekukan UI, diberi jeda visual `350ms` agar langkah AI jelas terbaca pemain.
- **Animasi & Audio:** Busur animasi lompatan pion + cascade flip konversi pion tetangga berurutan.
- **Banner SVG:** Papan sarang lebah pion biru vs merah dengan panah lengkung lompatan wilayah.

---

## #42 `asteroid-impact-lab` — Asteroid Impact Simulator
- **Metadata:** `category: 'physics'`, `duration: 'quick'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['asteroid', 'meteor', 'kawah', 'dampak', 'bumi', 'peta', 'ledakan', 'fisika']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `physics.ts[H]`, `WorldMapSvg.tsx[H]` (peta dunia vektor bersih + 12 kota besar & titik klik bebas), `index.tsx[M]`.
- **Alur:** Pilih 1 dari 12 kota (Jakarta, Tokyo, New York, London, dll.) atau klik titik di peta dunia SVG. Atur parameter: **Material** (`Besi`, `Batu`, `Emas`, `Es` dengan densitas fisik nyata), **Diameter** (`10m` - `10km`), **Kecepatan** (`11` - `72 km/s`), dan **Sudut Masuk** (`15` - `90 deg`). Klik **Luncurkan!** -> animasi meteor jatuh -> tampilkan **4 lingkaran radius dampak** (Kawah, Bola Api, Gelombang Kejut 20 psi, Angin Badai 1 psi) + laporan ilmiah **Megaton TNT, Diameter Kawah, Magnitudo Gempa Mw, dan status Airburst**.
- **Edge Cases:** Energi kinetik $E = \frac{1}{2} m v^2$ dengan massa bola $m = \frac{4}{3}\pi r^3 \rho$; deteksi **Airburst** otomatis untuk asteroid batu/es berdiameter `< 50m`; seluruh radius dampak di-clamp finite.
- **Animasi & Audio:** Meteor berapi melesat jatuh -> hit-stop + screen-shake proporsional energi -> 4 cincin dampak mengembang berurutan + dentuman Web Audio rendah.
- **Banner SVG:** Meteor berapi melesat menghantam lengkungan bola bumi dengan cincin gelombang kejut.

---

## #43 `ambient-chaos` — Ambient Sound Mixer Web Audio
- **Metadata:** `category: 'experiment'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['suara', 'ambient', 'hujan', 'fokus', 'mixer', 'tidur', 'lofi', 'audio']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `audioEngine.ts[H]` (12 generator suara Web Audio murni 0 MP3), `VisualizerCanvas.tsx[M]`, `index.tsx[M]`.
- **Alur:** Visualizer spektrum frekuensi live + **4 Preset Siap Pakai** (`Fokus Kerja`, `Malam Hujan`, `Kafe Tenang`, `Tidur Nyenyak`) + **12 kanal atmosfer independen** dengan slider volume & toggle on/off: Hujan, Petir, Angin, Api Unggun, Ombak Laut, Detik Jam, Jangkrik Malam, Suasana Kafe, Mesin Ketik, White Noise, Pink Noise, dan Drone Lo-Fi. Tombol Master Volume & Mute Semua.
- **Edge Cases & Cleanup Kritis:** Inisialisasi `AudioContext` **hanya saat interaksi pengguna pertama** (patuh autoplay browser). Saat komponen unmount, **WAJIB** hentikan seluruh oscillator/buffer/interval petir-ketik, disconnect seluruh node, dan panggil `audioCtx.close()` agar tidak ada suara bocor di halaman Hub!
- **Animasi & Audio:** `VisualizerCanvas` merender bar spektrum 60 FPS dari `AnalyserNode`.
- **Banner SVG:** Batang equalizer biru naik-turun di samping tetesan hujan jatuh miring.

---

## #44 `sound-wave-lab` — Sound Wave Synth & Oscilloscope
- **Metadata:** `category: 'sandbox'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['synth', 'piano', 'gelombang', 'osiloskop', 'wave', 'frekuensi', 'musik', 'audio']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `synthLab.ts[H]`, `OscilloscopeCanvas.tsx[M]`, `index.tsx[M]`.
- **Alur:** Osiloskop real-time 60 FPS (`AnalyserNode.getByteTimeDomainData`), pemilih **4 bentuk gelombang** (`Sine`, `Square`, `Sawtooth`, `Triangle`), slider **Oktaf, Detune, & Low-Pass Filter**, serta **Piano 1 Oktaf Polifonik** (`C4` s.d. `C5`) dimainkan via Mouse, Sentuh, atau Keyboard (`A W S E D F T G Y H U J K`).
- **Edge Cases:** Gunakan envelope ADSR lembut (attack `15ms`, release `40ms`) agar bebas bunyi klik digital; lacak active notes dalam `Map<string, ActiveVoice>` supaya tombol tahan keyboard tidak memicu duplikasi oscillator; tutup `AudioContext` penuh saat unmount.
- **Animasi & Audio:** Gelombang osiloskop menari live sesuai harmoni nada yang ditekan + animasi tuts piano tertekan.
- **Banner SVG:** Layar osiloskop gelap menampilkan gelombang sinus terang di atas barisan tuts piano hitam-putih.

---

## #45 `pixel-canvas-animator` — Pixel Canvas Animator
- **Metadata:** `category: 'sandbox'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['pixel', 'piksel', 'gambar', 'sprite', 'animasi', 'art', 'draw', 'kanvas']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `logic.ts[H]` (stack flood-fill, undo/redo 20 langkah, export PNG & Spritesheet), `PixelGridCanvas.tsx[H]`, `index.tsx[M]`.
- **Alur:** Pilihan kanvas `16x16` dan `32x32`. Perangkat gambar lengkap: **Pensil**, **Penghapus**, **Flood-Fill (Ember)**, **Eyedropper**, **Mirror Horizontal X**, **Undo/Redo 20 langkah**, palet **24 warna terkurasi + color picker**. Panel **Timeline Multi-Frame** (Tambah, Duplikat, Hapus frame hingga 12 frame), toggle **Onion Skin** (bayangan transparan frame sebelumnya), **Preview Animasi FPS (2-15 FPS)**, serta **Export Frame PNG** dan **Export Spritesheet PNG** (`exportCanvasPng.ts`).
- **Edge Cases:** Flood-fill **WAJIB iteratif berbasis array stack** (anti stack-overflow); `touch-action: none` pada area gambar agar sentuhan jari lancar menggambar.
- **Animasi & Audio:** Preview animasi real-time di panel mini tanpa mengganggu pengeditan frame aktif.
- **Banner SVG:** Pensil diagonal menggambar karakter robot piksel di atas kisi kotak bersih.

---

## #46 `game-of-life-studio` — Conway's Game of Life
- **Metadata:** `category: 'sandbox'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['conway', 'life', 'cellular', 'automata', 'glider', 'simulasi', 'grid', 'sandbox']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `presets.ts[M]` (6 pola klasik), `lifeEngine.ts[H]` (double `Uint8Array`), `index.tsx[M]`.
- **Alur:** Grid `80x50` di Canvas 2D; drag klik untuk menggambar atau menghapus sel hidup, kontrol `Play/Pause`, `Step +1`, slider `Speed (1-30 gen/detik)`, toggle `Wrap-Around (Torus)`, `Randomize`, `Clear`, serta **6 Preset Ikonik**: `Gosper Glider Gun`, `Pulsar`, `Glider`, `LWSS`, `R-Pentomino`, dan `Acorn`. HUD mono menampilkan **Generasi** dan **Populasi Hidup**.
- **Edge Cases:** Wajib menggunakan **double-buffering `Uint8Array`** (`gridA` / `gridB` swap referensi) + array umur sel `Uint8Array` agar zero allocation di dalam loop simulasi.
- **Animasi & Audio:** Pewarnaan sel berdasarkan usia generasi (age shading dari biru terang ke biru tua/cyan).
- **Banner SVG:** Pola Glider meluncur dan Pulsar berdenyut di atas grid gelap berbingkai tegas.

---

## #47 `boids-flock-simulator` — Boids Flock Simulator
- **Metadata:** `category: 'sandbox'`, `duration: 'endless'`, `immersive: false`, `supportsSaveExport: false`.
- **Keywords:** `['boids', 'burung', 'kawanan', 'flock', 'simulasi', 'ai', 'emergent', 'sandbox']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `boidsEngine.ts[H]`, `BoidsCanvas.tsx[M]`, `index.tsx[M]`.
- **Alur:** Simulasi 150-250 agen segitiga organik pada 60 FPS menggunakan 3 aturan **Craig Reynolds** dengan slider real-time: **Separation**, **Alignment**, **Cohesion**, dan **Jumlah Agen (60-250)**. Klik/drag pada kanvas menggunakan 3 mode interaksi: **Makanan** (menarik kawanan), **Predator** (membubarkan kawanan), atau **Rintangan** (memasang batu permanen yang dihindari, bisa di-clear).
- **Edge Cases:** Soft boundary steering pada margin `40px` dari tepi kanvas agar kawanan berbelok organik; kecepatan dijaga di rentang `[minSpeed, maxSpeed]` agar tidak ada agen diam atau meledak.
- **Animasi & Audio:** Jejak ekor lembut (alpha fade terkontrol) dan orientasi segitiga mengikuti vektor kecepatan `Math.atan2(vy, vx)`.
- **Banner SVG:** Kawanan segitiga biru melengkung harmonis mengikuti arus kurva di latar bersih.

---

## #48 `the-deep-sea` — The Deep Sea (`immersive: true`)
- **Metadata:** `category: 'exploration'`, `duration: 'medium'`, `immersive: true`, `supportsSaveExport: false`.
- **Keywords:** `['laut', 'deep sea', 'samudra', 'palung', 'mariana', 'ikan', 'kedalaman', 'neal']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (55+ spesies & landmark 0m - 10.924m), `logic.ts[M]`, `CreatureSvg.tsx[H]`, `index.tsx[H]`.
- **Alur (`ImmersiveShell`):** Dimulai di permukaan laut berombak (`0m`) -> scroll turun secara vertikal menyusuri **5 Zona Samudra** (`Sunlight 0-200m`, `Twilight 200-1000m`, `Midnight 1000-4000m`, `Abyssal 4000-6000m`, `Hadal 6000-10.924m`) dengan gradasi warna air akurat. HUD sticky menampilkan **Kedalaman (m)**, **Zona Aktif**, **Tekanan ATM** (`1 + depth / 10`), dan **Quick-Jump 5 Zona**. Di bawah `3.500m`, efek **Senter Kursor/Sentuh** aktif otomatis menerangi kegelapan. Berakhir di dasar **Challenger Deep (10.924m)** bersama kapal selam Trieste dan tombol cepat `Kembali ke Permukaan`.
- **Edge Cases:** **Windowed rendering** (hanya me-render spesies dalam rentang `±600m` dari posisi scroll) agar 55+ SVG tetap berjalan 60 FPS ringan di mobile; simpan `maxDepth` di `pg70_best_the-deep-sea`.
- **Animasi & Audio:** Ombak permukaan sinusoidal, gelembung naik perlahan, gerak berenang subtil tiap spesies (berhenti pada Reduced Motion).
- **Banner SVG:** Permukaan ombak biru memudar ke hitam laut dalam dengan lampu anglerfish kuning berdenyut.

---

## #49 `space-elevator` — Space Elevator (`immersive: true`)
- **Metadata:** `category: 'exploration'`, `duration: 'medium'`, `immersive: true`, `supportsSaveExport: false`.
- **Keywords:** `['lift', 'elevator', 'luar angkasa', 'space', 'iss', 'atmosfer', 'karman', 'neal']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (40+ objek 0 km s.d. 100.000 km), `logic.ts[M]`, `CabinSvg.tsx[H]`, `index.tsx[H]`.
- **Alur (`ImmersiveShell`):** Penumpang naik di dalam kabin lift kaca dari permukaan laut (`0 km`). Kontrol kecepatan (`Pause`, `1x`, `10x`, `100x`, `Turun`) atau scroll manual melintasi Burj Khalifa, Everest, Pesawat Komersial, Awan Noctilucent, **Garis Karman (100 km)**, Aurora, **ISS (408 km)**, Teleskop Hubble, Satelit GPS (20.200 km), Orbit Geostasioner (35.786 km), hingga puncak **100.000 km** memperlihatkan lengkungan Bumi penuh.
- **Edge Cases:** Pemetaan skala ketinggian non-linier (presisi tinggi di `0-100 km`, akselerasi logaritmik ke `100.000 km`); suara angin atmosfer Web Audio mengecil dan **lenyap total di atas 100 km** (ruang hampa); simpan `maxAltitudeKm`.
- **Animasi & Audio:** Getaran mikro kabin saat melaju, transisi warna langit biru -> indigo -> hitam kosmik, parallax awan dan aurora.
- **Banner SVG:** Kabin lift kaca melaju naik di sepanjang kabel vertikal menembus awan menuju langit berbintang.

---

## #50 `universe-forecast` — Universe Forecast (`immersive: true`)
- **Metadata:** `category: 'exploration'`, `duration: 'medium'`, `immersive: true`, `supportsSaveExport: false`.
- **Keywords:** `['alam semesta', 'universe', 'masa depan', 'future', 'entropi', 'galaksi', 'lubang hitam', 'waktu']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]` (25 era kosmik dari tahun 2026 hingga $10^{100}$ tahun), `CanvasCosmos.tsx[H]`, `index.tsx[M]`.
- **Alur (`ImmersiveShell`):** Berangkat dari tahun `2026` -> navigasi menggunakan slider logaritmik, tombol Panah/Kiri-Kanan, atau **Auto-Play** menyusuri **25 Era Masa Depan Kosmos** (Perubahan Kutub Magnet, Matahari Raksasa Merah, Tabrakan Bima Sakti-Andromeda, Akhir Pembentukan Bintang, Era Degenerasi, Era Lubang Hitam, Penguapan Radiasi Hawking, hingga **Heat Death / Entropi Maksimal** di $10^{100}$ tahun) lengkap dengan tombol `Mulai Ulang dari 2026`.
- **Edge Cases:** Format angka tahun berbasis eksponen string terstruktur (`log10Years`) untuk mencegah overflow floating-point di atas $10^{308}$ atau ketidakterbacaan angka.
- **Animasi & Audio:** `CanvasCosmos` bertransformasi dramatis sesuai era (bintang padat -> tumbukan spiral -> katai putih -> lubang hitam bercahaya redup -> kekosongan dingin).
- **Banner SVG:** Jam pasir kosmik berisi galaksi spiral berputar di ruang atas dan debu bintang mengalir turun.
