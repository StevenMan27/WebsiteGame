# Multi-Role Routing and Context Priority Guide

## 1. Core Execution Strategy

Platform ini dibangun secara **sekuensial 1 game tuntas penuh per siklus**, mulai dari game paling ringan (`#01 progress-bars`) hingga paling berat (`#70 kingdom-chronicles-rpg`).

Untuk menghemat kapasitas pemrosesan sekaligus menjaga kualitas kode kelas studio indie, pembagian peran dan tingkat effort ditentukan **per jenis file di dalam 1 folder game**, bukan dengan membuka banyak game sekaligus.

## 2. Five Sub-Agent Roles Inside a Single Game

| Peran | Tanggung Jawab File | Default Effort | Kondisi Eskalasi Effort |
| :--- | :--- | :---: | :--- |
| **Sub-Agen A — Metadata & Aset** | `meta.ts` (termasuk 6-10 `keywords` bilingual ID/EN), `banner.svg` (`< 12 KB` animated SVG), pembaruan `PROGRESS.md` | `MEDIUM` | Tetap `MEDIUM` (skema standar & ketat) |
| **Sub-Agen B — Data & Konten** | `data.ts`, `levels.ts`, `puzzles.ts`, `wordsId.ts`, `wordsEn.ts`, `artworks.ts`, `events.ts`, `cards.ts`, `monsters.ts`, `missions.ts` | `MEDIUM` | Naik ke `HIGH` untuk level/dataset relasional terverifikasi (`#37`, `#39`, `#40`, `#53`, `#60`, `#61`-`#69`); `EXTRA HIGH` untuk graf 150+ elemen & 260+ resep (`#57`) dan 85+ event berantai (`#70`) |
| **Sub-Agen C — Logika Inti & Engine** | `logic.ts`, `engine.ts`, `physics.ts`, `combat.ts`, `simEngine.ts`, `generator.ts`, `audioScheduler.ts`, `raycast.ts`, `rk4Physics.ts` | `MEDIUM` | `HIGH` untuk fisika 2D, AI bot, raycast, flood-fill, Web Audio synth/analyser, Boids, Conway; `EXTRA HIGH` untuk algoritma kompleks (lihat tabel Section 3) |
| **Sub-Agen D — UI & Komponen** | `components/*.tsx`, `*Canvas.tsx`, `*Svg.tsx`, `index.tsx` | `MEDIUM` | `HIGH` untuk Canvas interaktif kompleks, visualisasi penuh layar, multi-tab Marathon; `EXTRA HIGH` untuk vektor 56 objek kosmik `#60` dan 48 spesies `#69` |
| **Sub-Agen E — Integrasi, Keamanan & QA** | Registrasi di `src/registry/gamesRegistry.ts`, `npm run typecheck && npm run build`, audit `SECURITY.md` & `RULES.md`, finalisasi `[x] SELESAI` di `PROGRESS.md` | `MEDIUM` | Eskalasi ke `HIGH` jika ditemukan bug tipe/integrasi lintas modul |

## 3. Effort Matrix by Technical Complexity

### `[M]` — MEDIUM
- Metadata bilingual `meta.ts` dan `banner.svg` animasi CSS ringan.
- Timer, refleks, skor, grid puzzle deterministik sederhana, formulir tersanitasi, HUD standar, dan kartu hasil.
- Dataset statis berstruktur daftar (checklist, item belanja, kata baku, 10 skenario UI).

### `[H]` — HIGH
- Fisika 2D semi-implicit Euler (`gravity-slingshot`, `zero-g-lander`, `brick-breaker-overdrive`, `pendulum-stacker`), model dampak asteroid, circle-fit scorer.
- AI lawan responsif (`auction-bluff-duel`, `hex-territory-capture`), Minesweeper 3x3 safe-start + BFS, Raycast laser + cycle guard, Nonogram & Circuit Flow verifier, Sokoban 25 level.
- Web Audio synthesizer & AnalyserNode (`ambient-chaos`, `sound-wave-lab`), Boids flock, double-buffered Game of Life, pixel animator multi-frame + onion skin.
- Canvas/SVG interaktif skala besar dan orkestrasi `index.tsx` untuk game Gelombang C & D.

### `[XH]` — EXTRA HIGH
Khusus algoritma bernilai risiko tinggi dan tidak boleh mengandung cacat matematis:
1. **#51 `double-pendulum-chaos` (`rk4Physics.ts`):** Integrator Runge-Kutta orde 4 (RK4) dengan fixed clamped `dt` stabil energi.
2. **#52 `kinetic-sand-sandbox` (`simulation.ts`):** Cellular automata `Uint8Array` 160x120 ke `ImageData` 60 FPS + reaksi kimia antarelemen.
3. **#53 `micro-drift-circuit` (`carPhysics.ts`):** Fisika drift 2D lateral friction, validasi checkpoint, dan Ghost Car 50ms.
4. **#54 `rhythm-pulse-tapper` (`audioScheduler.ts`) & #55 `lofi-beat-sequencer` (`synthEngine.ts`):** Lookahead scheduler terkunci pada `AudioContext.currentTime` (zero timing drift).
5. **#56 `sudoku-smart-grid` (`generator.ts`):** Backtracking generator dengan uniqueness solver (jaminan tepat 1 solusi).
6. **#57 `static-alchemy-lab` (`data.ts`, `logic.ts`):** 150+ elemen, 260+ resep, $O(1)$ lookup, dan validator BFS reachability 100% dari 4 elemen dasar.
7. **#59 `the-password-game` (`rules.ts`):** 20 validator berjenjang tanpa nested regex (anti-ReDoS) + state timer api & anak ayam sinkron.
8. **#60 `size-of-space` (`engine.ts`, `SpaceObjectSvg.tsx`):** Kamera logaritmik kontinu 56 objek kosmik dengan rasio skala aktual real-time dan aset SVG presisi.
9. **#61 s.d. #70 (10 Game Marathon):** Seluruh core simulation/economy/RPG/deckbuilder/TD/hacking/dynasty engine lengkap dengan hardened save schema & clamping.

## 4. Strict File Reading Priority for New Sessions (Context Budget)

Setiap sesi baru wajib mengikuti urutan baca berikut agar konsumsi konteks tetap minimal:

1. **PRIORITAS 1 (Wajib Pertama — `< 200` baris):**
   - Jalankan `git status` dan `git log -n 5 --oneline`.
   - Baca **hanya** bagian atas `PROGRESS.md` (Header Status Live, daftar Blocked, dan baris `TUGAS PERSIS BERIKUTNYA`).
2. **PRIORITAS 2 (Aturan Inti — cukup 1x di awal sesi):**
   - Baca `GIT_WORKFLOW.md`, `AGENT_ROUTING.md`, dan `RULES.md`.
3. **PRIORITAS 3 (Blueprint Target Saja):**
   - Buka **HANYA 1 file** di `docs/specs/` yang sesuai dengan rentang nomor game target:
     - `#01`-`#20` -> `docs/specs/phase-a-01-20.md`
     - `#21`-`#50` -> `docs/specs/phase-b-21-50.md`
     - `#51`-`#60` -> `docs/specs/phase-c-51-60.md`
     - `#61`-`#70` -> `docs/specs/phase-d-61-70.md`
   - **DILARANG** membuka file `docs/specs/` milik gelombang lain.
4. **PRIORITAS 4 (On-Demand bila relevan):**
   - Baca bagian spesifik di `ARCHITECTURE.md`, `SECURITY.md`, `MOTION_SYSTEM.md`, atau `DESIGN_SYSTEM.md` hanya ketika mengerjakan kontrak baru di `src/engine/`, fitur keamanan/save, animasi baru, atau komponen UI baru.
5. **LARANGAN KERAS:**
   - **DILARANG** memindai atau membaca folder `src/games/*` milik game lain yang sudah berstatus `[x] SELESAI`, kecuali membuka maksimal 1 file referensi ringkas saat benar-benar perlu memverifikasi prop `GameShell` atau `ImmersiveShell`.

## 5. Collision Avoidance and Bottom-Up File Sequence

Aturan koordinasi file di dalam 1 game:
- **Zero Parallel Write on Same File:** Dua sub-agen tidak boleh mengedit file yang sama secara bersamaan.
- **Exclusive Ownership of Shared Files:** `PROGRESS.md` dan `src/registry/gamesRegistry.ts` hanya boleh diubah secara sekuensial oleh koordinator atau Sub-Agen E saat pencatatan commit.
- **Bottom-Up Order per Game:**
  1. `meta.ts` (Sub-Agen A)
  2. `banner.svg` (Sub-Agen A)
  3. `data.ts` / `levels.ts` / `puzzles.ts` (Sub-Agen B, jika ada)
  4. `logic.ts` / `engine.ts` / `physics.ts` (Sub-Agen C)
  5. `components/*.tsx` / `*Canvas.tsx` / `*Svg.tsx` (Sub-Agen D, jika ada)
  6. `index.tsx` (Sub-Agen D)
  7. Registrasi `src/registry/gamesRegistry.ts` + QA & Security Audit + `npm run typecheck && npm run build` (Sub-Agen E)

## 6. Two-Strike Escalation Rule (`2x Gagal Oper`)

Untuk mencegah pengulangan perbaikan yang tidak produktif:
1. Jika pelaksana pada level `MEDIUM` gagal menuntaskan 1 bug logika, error TypeScript, atau kegagalan layout sebanyak **2 kali percobaan berturut-turut**, hentikan percobaan ke-3 segera.
2. Catat status pada Header Status Live di `PROGRESS.md` dengan format:
   `[BLOCKED: butuh HIGH/EXTRA HIGH] #<id> <slug>/<file> — ringkasan penyebab singkat`
3. Serahkan file tersebut ke pelaksana dengan tingkat kapasitas `HIGH` atau `EXTRA HIGH` disertai ringkasan pesan error terakhir dan batasan spesifikasi dari `docs/specs/`.
4. Setelah teratasi, hapus entri dari daftar Blocked dan lanjutkan ke file berikutnya.
