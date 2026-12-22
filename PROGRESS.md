# Project Progress Tracker

## Live Status Header

- **Fase Aktif:** Fase 2 — Pembangunan 70 Game (Gelombang A: #01-#19 selesai)
- **Total Game Selesai:** `19/70`
- **File Terakhir Di-Push:** `src/games/dark-patterns-museum/index.tsx`
- **Status Build & Security Audit:** UI Dark Patterns UX Museum selesai (`tsc --noEmit` lulus), siap registrasi
- **Daftar Blocked:** Tidak ada
- **TUGAS PERSIS BERIKUTNYA:** Daftarkan `#20 dark-patterns-museum` ke `src/registry/gamesRegistry.ts`, jalankan `npm run typecheck && npm run build` + audit keamanan, tandai `[x]` (`20/70` — Gelombang A Tuntas!), commit tanpa `[skip ci]`, dan push.

---

## Fase 0 — Dokumentasi Pondasi (Approval Gate)

- [x] `ARCHITECTURE.md`
- [x] `SECURITY.md`
- [x] `AGENT_ROUTING.md`
- [x] `RULES.md`
- [x] `MOTION_SYSTEM.md`
- [x] `GIT_WORKFLOW.md`
- [x] `DESIGN_SYSTEM.md`
- [x] `AZURE_DEPLOY.md`
- [x] `GAME_CATALOG.md`
- [x] `docs/specs/phase-a-01-20.md`
- [x] `docs/specs/phase-b-21-50.md`
- [x] `docs/specs/phase-c-51-60.md`
- [x] `docs/specs/phase-d-61-70.md`
- [x] `PROGRESS.md` (diperbarui lengkap pada setiap file Fase 0)

---

## Fase 1 — Scaffolding, Shared Engine, Hub & Shell

- [x] Project setup (`.gitignore`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`)
- [x] Dual-hosting & security config (`public/staticwebapp.config.json`, `public/favicon.svg`)
- [x] Core styles & tokens (`src/vite-env.d.ts`, `src/index.css`, `src/main.tsx`)
- [x] Registry contracts (`src/registry/types.ts`, `src/registry/gamesRegistry.ts`)
- [x] Shared engine: security & persistence (`src/engine/security.ts`, `src/engine/saveManager.ts`, `src/engine/useStorage.ts`)
- [x] Shared engine: search & math (`src/engine/fuzzySearch.ts`, `src/engine/mathUtils.ts`, `src/engine/exportCanvasPng.ts`)
- [x] Shared engine — loop, canvas, pointer (`src/engine/useGameLoop.ts`, `src/engine/useCanvas.ts`, `src/engine/usePointer.ts`)
- [x] Shared engine — motion, juice, particles, audio (`src/engine/motionPresets.ts`, `src/engine/juice.ts`, `src/engine/particles.ts`, `src/engine/useSound.ts`)
- [x] App shell components (`FuzzySearchBar.tsx`, `GameCard.tsx`, `CategoryFilterBar.tsx`, `GameShell.tsx`, `ImmersiveShell.tsx`, `SaveSlotModal.tsx`, `InstructionModal.tsx`)
- [x] App pages (`src/app/App.tsx`, `src/app/HubPage.tsx`, `src/app/PlayPage.tsx`)
- [x] Fase 1 QA gate (`npm run typecheck && npm run build && npm audit --omit=dev`)

---

## Fase 2 — 70 Games Checklist (Urutan Ringan #01 -> Berat #70)

Legenda Effort: `[M]` = Medium, `[H]` = High, `[XH]` = Extra High

### Gelombang A: #01 s.d. #20 (`docs/specs/phase-a-01-20.md`)

- [x] **#01 `progress-bars`** — Progress of Time | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#02 `life-checklist`** — Life Checklist 66 Pencapaian | `meta[M]` `banner[M]` `data[M]` `index[M]` `qa&build[M]`
- [x] **#03 `blind-ten-seconds`** — 10-Second Blind Clock | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#04 `millisecond-reflex`** — Millisecond Reflex Test | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#05 `paper-fold-to-moon`** — Paper Fold to the Moon | `meta[M]` `banner[M]` `data[M]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#06 `earth-speed`** — Cosmic Speedometer | `meta[M]` `banner[M]` `logic[M]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#07 `where-does-the-day-go`** — Where Does the Day Go? | `meta[M]` `banner[M]` `logic[M]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#08 `life-stats`** — Life Stats | `meta[M]` `banner[M]` `data[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#09 `odd-hue-spotter`** — Odd Hue Spotter | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#10 `stroop-color-clash`** — Stroop Color Clash | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#11 `chimp-memory-grid`** — Chimp Memory Test | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#12 `sequence-echo`** — Sequence Echo | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#13 `mental-math-blitz`** — Mental Math Blitz | `meta[M]` `banner[M]` `engine[M]` `index[M]` `qa&build[M]`
- [x] **#14 `peripheral-vision-radar`** — Peripheral Vision Radar | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#15 `lights-out-grid`** — Lights Out Grid | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#16 `mastermind-codebreaker`** — Mastermind Codebreaker | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#17 `tower-of-hanoi-speedrun`** — Tower of Hanoi 3-8 Cakram | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#18 `life-in-weeks`** — Life in Weeks | `meta[M]` `banner[M]` `logic[M]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#19 `printing-money`** — Printing Money Visualizer | `meta[M]` `banner[M]` `data[M]` `ui[M]` `index[M]` `qa&build[M]`
- [ ] **#20 `dark-patterns-museum`** — Dark Patterns UX 10 Level | `meta[M]` `banner[M]` `data[M]` `index[M]` `qa&build[M]`

### Gelombang B: #21 s.d. #50 (`docs/specs/phase-b-21-50.md`)

- [ ] **#21 `speed-typing-terminal`** — Speed Typing Terminal | `meta[M]` `banner[M]` `data[M]` `index[M]` `qa&build[M]`
- [ ] **#22 `aim-trainer-micro`** — Aim Trainer Micro | `meta[M]` `banner[M]` `logic[M]` `ui[M]` `index[M]` `qa&build[M]`
- [ ] **#23 `sliding-2048-plus`** — 2048 Tactical 4x4 & 5x5 | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [ ] **#24 `minesweeper-tactical`** — Minesweeper Tactical | `meta[M]` `banner[M]` `engine[H]` `index[M]` `qa&build[M]`
- [ ] **#25 `kata-lima-huruf`** — Kata 5 Huruf (ID & EN) | `meta[M]` `banner[M]` `data[M]` `logic[M]` `index[M]` `qa&build[M]`
- [ ] **#26 `absurd-trolley-problems`** — Absurd Trolley Problems 28 Level | `meta[M]` `banner[M]` `data[M]` `ui[M]` `logic[M]` `index[M]` `qa&build[M]`
- [ ] **#27 `spend-one-trillion`** — Spend Rp 1 Triliun / $100B | `meta[M]` `banner[M]` `data[M]` `ui[M]` `index[M]` `qa&build[M]`
- [ ] **#28 `design-next-phone`** — Design the Next Phone | `meta[M]` `banner[M]` `data[M]` `ui[H]` `index[M]` `qa&build[M]`
- [ ] **#29 `stimulation-clicker`** — Stimulation Clicker 26 Upgrade | `meta[M]` `banner[M]` `data[M]` `ui[H]` `logic[M]` `index[M]` `qa&build[M]`
- [ ] **#30 `auction-bluff-duel`** — The Auction Game + 3 AI Bot | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [ ] **#31 `mini-market-panic`** — Mini Market Panic Trading Sim | `meta[M]` `banner[M]` `data[M]` `engine[H]` `ui[M]` `index[M]` `qa&build[M]`
- [ ] **#32 `draw-a-perfect-circle`** — Draw a Perfect Circle | `meta[M]` `banner[M]` `engine[H]` `ui[H]` `index[M]` `qa&build[M]`
- [ ] **#33 `pendulum-stacker`** — Pendulum Stacker | `meta[M]` `banner[M]` `engine[H]` `index[M]` `qa&build[M]`
- [ ] **#34 `brick-breaker-overdrive`** — Brick Breaker 20 Stage + Endless | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [ ] **#35 `gravity-slingshot`** — Gravity Slingshot 15 Level | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [ ] **#36 `zero-g-lander`** — Zero-G Asteroid Lander 10 Level | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [ ] **#37 `laser-mirror-labyrinth`** — Laser Mirror Labyrinth 20 Level | `meta[M]` `banner[M]` `data[H]` `engine[H]` `index[M]` `qa&build[M]`
- [ ] **#38 `nonogram-matrix`** — Nonogram Matrix 25 Puzzle | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [ ] **#39 `circuit-flow-connect`** — Circuit Flow Connect 30 Level | `meta[M]` `banner[M]` `data[H]` `engine[H]` `index[M]` `qa&build[M]`
- [ ] **#40 `sokoban-warehouse`** — Sokoban Warehouse 25 Level | `meta[M]` `banner[M]` `data[H]` `logic[M]` `index[M]` `qa&build[M]`
- [ ] **#41 `hex-territory-capture`** — Hex Territory Capture | `meta[M]` `banner[M]` `engine[H]` `ui[M]` `index[M]` `qa&build[M]`
- [ ] **#42 `asteroid-impact-lab`** — Asteroid Impact Simulator | `meta[M]` `banner[M]` `engine[H]` `ui[H]` `index[M]` `qa&build[M]`
- [ ] **#43 `ambient-chaos`** — Ambient Sound Mixer Web Audio | `meta[M]` `banner[M]` `engine[H]` `ui[M]` `index[M]` `qa&build[M]`
- [ ] **#44 `sound-wave-lab`** — Sound Wave Synth & Oscilloscope | `meta[M]` `banner[M]` `engine[H]` `ui[M]` `index[M]` `qa&build[M]`
- [ ] **#45 `pixel-canvas-animator`** — Pixel Canvas Animator | `meta[M]` `banner[M]` `engine[H]` `ui[H]` `index[M]` `qa&build[M]`
- [ ] **#46 `game-of-life-studio`** — Conway's Game of Life | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [ ] **#47 `boids-flock-simulator`** — Boids Flock Simulator | `meta[M]` `banner[M]` `engine[H]` `ui[M]` `index[M]` `qa&build[M]`
- [ ] **#48 `the-deep-sea`** — The Deep Sea | `meta[M]` `banner[M]` `data[M]` `logic[M]` `ui[H]` `index[H]` `qa&build[M]`
- [ ] **#49 `space-elevator`** — Space Elevator | `meta[M]` `banner[M]` `data[M]` `logic[M]` `ui[H]` `index[H]` `qa&build[M]`
- [ ] **#50 `universe-forecast`** — Universe Forecast | `meta[M]` `banner[M]` `data[M]` `ui[H]` `index[M]` `qa&build[M]`

### Gelombang C: #51 s.d. #60 (`docs/specs/phase-c-51-60.md`)

- [ ] **#51 `double-pendulum-chaos`** — Double Pendulum Chaos RK4 | `meta[M]` `banner[M]` `engine[XH]` `ui[H]` `index[M]` `qa&build[M]`
- [ ] **#52 `kinetic-sand-sandbox`** — Falling Sand & Alchemy Physics | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `index[H]` `qa&build[M]`
- [ ] **#53 `micro-drift-circuit`** — Micro Drift Circuit 5 Sirkuit + Ghost | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `index[H]` `qa&build[M]`
- [ ] **#54 `rhythm-pulse-tapper`** — Rhythm Pulse Tapper 4 Track | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `ui[H]` `index[M]` `qa&build[M]`
- [ ] **#55 `lofi-beat-sequencer`** — Lo-Fi Beat Sequencer | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `index[H]` `qa&build[M]`
- [ ] **#56 `sudoku-smart-grid`** — Sudoku Smart Grid | `meta[M]` `banner[M]` `engine[XH]` `logic[H]` `index[H]` `qa&build[M]`
- [ ] **#57 `static-alchemy-lab`** — Static Alchemy Lab 150+ Elemen | `meta[M]` `banner[M]` `data[XH]` `engine[XH]` `ui[M]` `index[H]` `qa&build[M]`
- [ ] **#58 `im-not-a-robot`** — Escape the CAPTCHA 15 Tahap | `meta[M]` `banner[M]` `logic[M]` `ui[H]` `index[H]` `qa&build[M]`
- [ ] **#59 `the-password-game`** — The Password Game 20 Aturan | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `ui[M]` `index[H]` `qa&build[M]`
- [ ] **#60 `size-of-space`** — The Size of Space (Flagship #1 di Hub) | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[XH]` `index[H]` `qa&build[M]`

### Gelombang D: #61 s.d. #70 Marathon (`docs/specs/phase-d-61-70.md`)

- [ ] **#61 `orbital-factory-idle`** — Orbital Factory & Dyson Swarm Tycoon | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [ ] **#62 `abyssal-rogue-crawler`** — Abyssal Dungeon 50-Floor Roguelike RPG | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [ ] **#63 `micro-civilization-era`** — Micro Civilization: Stone to Stars | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [ ] **#64 `bastion-tower-defense`** — Bastion TD 50 Waves + Endless | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [ ] **#65 `arcane-deckbuilder-spire`** — Arcane Spire 3-Act Deckbuilder | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [ ] **#66 `galactic-merchant-odyssey`** — Galactic Merchant Space Trading & Fleet | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [ ] **#67 `pixel-valley-sim`** — Pixel Valley 4-Season Farming & Town Sim | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [ ] **#68 `netrunner-cyber-campaign`** — NetRunner 30-Mission Cyber Sim | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [ ] **#69 `synthmon-league`** — SynthMon 48 Spesies & 8 Gym League | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[XH]` `index[H]` `qa&build[M]`
- [ ] **#70 `kingdom-chronicles-rpg`** — Kingdom Chronicles 100-Year Dynasty | `meta[M]` `banner[M]` `data[XH]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`

---

## Recent Activity Log (Max 15 Entries)

- `2026-12-22` — Menambahkan `src/engine/fuzzySearch.ts` (multi-layer scoring, Damerau-Levenshtein anti-typo, subsequence, acronym, highlight JSX aman).
- `2026-12-22` — Menambahkan `src/engine/useStorage.ts` (prefix `pg70_`, fallback memori, `readBestScore`/`updateBestScore`, `useStorageState`).
- `2026-12-22` — Menambahkan `src/engine/saveManager.ts` (encode/decode Base64 UTF-8 aman, cap 64 KB, cek checksum & validator).
- `2026-12-22` — Menambahkan `src/engine/security.ts` (sanitasi teks, `safeJsonParse` anti-prototype-pollution, `clampFinite`, canonical JSON, dual FNV-1a checksum).
- `2026-12-22` — Menambahkan `src/registry/gamesRegistry.ts` (`GAMES_REGISTRY`, `getGameBySlug`, `sortGames` dengan pin `featuredOrder`).
- `2026-12-22` — Menambahkan `src/registry/types.ts` (kontrak tipe `GameMeta`, `GameRegistryEntry`, `SaveEnvelope`, label kategori & durasi).
- `2026-12-22` — Menambahkan `src/index.css` (Tailwind v4, token Light/Dark lolos WCAG AA, dark border `#64748B`, dark accent ink `#0F172A`, tactile states & reduced-motion).
- `2026-12-22` — Menambahkan `src/vite-env.d.ts` untuk deklarasi tipe aset Vite dan SVG.
- `2026-12-22` — Menambahkan `public/favicon.svg` (ikon vektor Neo-Brutalist cobalt, bersih dari script/foreignObject).
- `2026-12-22` — Menambahkan `public/staticwebapp.config.json` (header CSP ketat, anti-clickjacking, SPA fallback Azure SWA, MIME types).
- `2026-12-22` — Menambahkan `index.html` (CSP GitHub Pages, Google Fonts Space Grotesk/Plus Jakarta Sans/JetBrains Mono, tanpa inline script).
- `2026-12-22` — Menambahkan `vite.config.ts` (`base: './'`, Tailwind v4, chunking vendor React/Router/Motion, SVG banner tidak di-inline).
- `2026-12-22` — Menambahkan `tsconfig.json` (strict, noUnusedLocals, noUnusedParameters, noUncheckedIndexedAccess, noImplicitReturns, noFallthroughCasesInSwitch).
- `2026-12-22` — Menambahkan `package-lock.json` hasil `npm install` (48 paket).
- `2026-12-22` — Menambahkan `package.json` (React 19, Router 7, Framer Motion 15, Vite 8, Tailwind CSS 4, TypeScript 7 strict).
