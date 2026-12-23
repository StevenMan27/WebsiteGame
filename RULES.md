# Engineering Rules and Quality Standards

## 1. TypeScript Strictness (Zero Compromise)

Konfigurasi `tsconfig.json` wajib mengaktifkan:
- `"strict": true`
- `"noUnusedLocals": true`
- `"noUnusedParameters": true`
- `"noUncheckedIndexedAccess": true`
- `"noImplicitReturns": true`
- `"noFallthroughCasesInSwitch": true`

Aturan penulisan kode:
- **Zero `any`:** Gunakan tipe eksplisit, union types, generics, atau `unknown` diikuti type guard runtime.
- **Zero Suppressions:** Dilarang menggunakan `@ts-ignore`, `@ts-nocheck`, atau non-null assertion (`!`) serampangan tanpa pemeriksaan kondisi yang terjamin.
- **Pure Logic Separation:** Pisahkan logika simulasi, fisika, generator, dan validasi (`engine.ts` / `logic.ts`) dari lapisan rendering React (`index.tsx` / `*Canvas.tsx`), sehingga fungsi inti deterministik dan mudah diverifikasi.

## 2. File Size and Modularity Budget

- **Maksimum `< 300` baris per file sumber.** Jika sebuah file mendekati 300 baris, pecah secara logis ke sub-file di dalam folder game yang sama (`data.ts`, `engine.ts`, `components/*.tsx`, `*Svg.tsx`, `*Canvas.tsx`).
- **Isolasi Game:** Folder `src/games/<slug>/` hanya boleh mengimpor dari:
  - Folder dirinya sendiri (`./*`)
  - Shared engine (`../../engine/*`)
  - Shared app components (`../../app/components/*`)
  - Registry types (`../../registry/types`)
  - Library terpasang (`react`, `framer-motion`, ikon UI standar)
- **Dilarang Cross-Import Antar Game:** Game A tidak boleh mengimpor file apa pun dari `src/games/<game-b>/`.
- **1 Game Tuntas Penuh:** Dilarang memulai game `#(N+1)` sebelum game `#N` terdaftar di `gamesRegistry.ts`, lulus `npm run typecheck && npm run build`, lulus audit keamanan, dan berstatus `[x]` di `PROGRESS.md`.

## 3. Anti-AI-Slop and Indie Craftsmanship Standard

Seluruh antarmuka Hub, Shell, aset gambar/SVG, dan 70 game wajib mematuhi [ANTI_AI_SLOP.md](./ANTI_AI_SLOP.md) serta arah visual aktif **Console Shelf × Soft Modern** (menggantikan catatan lama Neo-Brutalism di `DESIGN_SYSTEM.md`/`MOTION_SYSTEM.md`).

### 3.1 Larangan Visual & Konten
- **Dilarang** gradien ungu-pink klise, neon glow murahan pada semua tombol, kartu kosong hambar, atau ghost card tipis tanpa struktur.
- **Dilarang** memakai emoji mentah sebagai pengganti ikon UI, tombol navigasi, atau ilustrasi `banner.svg` (gunakan ikon SVG konsisten atau ilustrasi vektor custom).
- **Dilarang** teks filler, Lorem Ipsum, statistik palsu, testimoni rekaan, atau jargon klise ("Seamless", "Revolutionary", "Elevate", "Unlock").
- **Dilarang** tombol mati, link kosong, fitur stub/mock, `// TODO`, `console.log` debugging yang tertinggal, atau level puzzle yang tidak dapat diselesaikan.
- **Dilarang** atribut `transition: all`, animasi CSS pada `width`/`height`/`top`/`left`, atau `animate-bounce`/`animate-pulse` serampangan.

### 3.2 Standar Kualitas UI & Aksesibilitas
- **Kontras:** Teks normal wajib `>= 4.5:1`, teks besar/ikon/border/focus ring wajib `>= 3:1` pada Light Mode maupun Dark Mode.
- **Fokus & Keyboard:** Seluruh kontrol interaktif memakai elemen semantik (`<button>`, `<a href>`, `<input>` dengan `<label>`), `aria-label` untuk tombol ikon, dan ring `:focus-visible` tegas (dilarang bare `outline: none`).
- **Tipografi Numerik:** Seluruh timer, skor, koordinat, harga, persentase, dan counter live wajib memakai `font-variant-numeric: tabular-nums` dan font `JetBrains Mono` agar angka tidak bergetar saat berubah.
- **Responsif & Reflow:** `overflow-x: clip` pada `html` dan `body`, gunakan `dvh`/`svh` (bukan `100vh` mentah), target sentuh minimal `44x44px` dengan jarak aman, serta tata letak teruji untuk Mobile (`390px`), Tablet (`768px`), dan Desktop (`1280px+`).

## 4. Mandatory End-to-End Game QA Contract (All 70 Games)

Setiap game dianggap selesai hanya jika seluruh poin berikut terpenuhi:
1. **Siklus Bermain Utuh:**
   - **Layar Awal:** Judul, penjelasan aturan singkat (1-2 kalimat konkret), pilihan mode/kesulitan (jika ada), dan tombol aksi jelas.
   - **Gameplay 60 FPS:** Loop berbasis `dt` ter-clamp, feedback visual + audio Web Audio (menghormati mute), respons input instan tanpa lag.
   - **Layar Akhir / Progres:** Skor akhir, metrik kunci, status rekor baru (`NEW BEST!`), tombol Main Lagi / Reset bersih, serta Export PNG atau SaveSlotModal jika termasuk spesifikasi game.
2. **Dukungan Dual-Input (Desktop + Mobile):**
   - Desktop mendukung klik/drag mouse dan shortcut keyboard intuitif (`Space`, `Arrow`/`WASD`, `Enter`, `Esc`, angka `1-6` bila relevan).
   - Mobile mendukung sentuhan, swipe (jika relevan), serta kontrol virtual otomatis (D-Pad, tombol thrust/belok, numpad, toggle Gali/Bendera, tombol sisip simbol, atau mode Tap-2-Elemen sebagai alternatif drag-and-drop).
3. **Jaminan Solvabilitas & Edge Cases:**
   - Setiap generator puzzle/level harus deterministik dapat diselesaikan (`lights-out-grid` reverse-XOR, `minesweeper-tactical` klik ke-1 aman 3x3, `sudoku-smart-grid` tepat 1 solusi unik, `static-alchemy-lab` 100% BFS reachable, `abyssal-rogue-crawler` BFS konektivitas tangga, `laser-mirror-labyrinth` & `circuit-flow-connect` & `sokoban-warehouse` seluruh level terverifikasi).
   - Semua perhitungan fisika dan ekonomi tahan terhadap `NaN`, `Infinity`, pembagian nol, spam klik, dan perpindahan tab (`document.hidden`).
4. **Hardened Save untuk 10 Game Marathon (`#61`-`#70`):**
   - Wajib memiliki `duration: 'marathon'` dan `supportsSaveExport: true`.
   - Auto-save berkala melalui `useStorage.ts` dan mendukung Export/Import Base64 melalui `saveManager.ts` + `SaveSlotModal.tsx`.

## 5. Memory Leak and Resource Cleanup Rules

Setiap game yang keluar atau di-unmount (`useEffect` cleanup) **WAJIB** membersihkan seluruh sumber daya berikut:
- [ ] `requestAnimationFrame`: dibatalkan via `cancelAnimationFrame` (otomatis jika memakai `useGameLoop.ts`).
- [ ] `setTimeout` dan `setInterval`: seluruh ID timer disimpan dan dibersihkan via `clearTimeout` / `clearInterval`.
- [ ] Global event listener (`window`, `document`): seluruh `keydown`, `keyup`, `resize`, `pointermove`, `pointerup`, `visibilitychange` dilepas via `removeEventListener`.
- [ ] `ResizeObserver` / `IntersectionObserver`: dipanggil `.disconnect()`.
- [ ] Web Audio (`AudioContext`, `OscillatorNode`, `AudioBufferSourceNode`, `GainNode`): hentikan sumber suara, putus koneksi node, dan tutup `AudioContext` lokal game (`ambient-chaos`, `sound-wave-lab`, `rhythm-pulse-tapper`, `lofi-beat-sequencer`) saat unmount.
- [ ] Canvas Object URL: setiap `URL.createObjectURL(blob)` saat export PNG wajib dibebaskan dengan `URL.revokeObjectURL(url)`.

## 6. Code Hygiene and Zero Attribution

- Tulis komentar kode hanya untuk menjelaskan **alasan atau invarian penting** (1-2 baris ringkas); hindari komentar yang sekadar mengulang kode.
- Dilarang membuat komentar berbingkai ASCII panjang atau menaruh emoji di dalam komentar kode.
- **Zero AI Attribution (Mutlak):** Dilarang mencantumkan `Co-authored-by:`, `Signed-off-by:` bot, `Generated by`, atau penyebutan alat/agen otomatis apa pun di pesan commit, komentar kode, file dokumentasi, `package.json`, maupun footer antarmuka web.

## 7. Per-Game Final Verification Gate

Sebelum mengubah status game menjadi `[x]` di `PROGRESS.md` dan melakukan commit final game:
1. Pastikan seluruh file dalam `src/games/<slug>/` berukuran `< 300` baris dan bebas `any` / `TODO` / `console.log`.
2. Pastikan `banner.svg` memiliki `viewBox="0 0 400 225"`, ukuran `< 12 KB`, dan bebas `<script>` / `<foreignObject>` / URL eksternal.
3. Pastikan `meta.ts` memiliki 6-10 `keywords` bilingual (ID + EN + sinonim + tema) yang tajam.
4. Daftarkan game secara lazy di `src/registry/gamesRegistry.ts`.
5. Jalankan `npm run typecheck && npm run build` dan pastikan **0 error**.
6. Verifikasi seluruh poin pada `SECURITY.md` Section 7 dan cleanup memory leak di Section 5 dokumen ini.
