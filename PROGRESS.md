# Project Progress Tracker

## Fragmen v2 — Rewrite dari nol (aktif)

- **Fase Aktif:** FASE 0 - Fondasi Fragmen (persiapan tooling selesai, rewrite `src/` belum dimulai)
- **Total Game Target:** `0/71` (semua game lama akan dihapus dan ditulis ulang)
- **File Terakhir Di-Push:** `docs/AUDIT_BASELINE.md` (baseline audit tool keamanan)
- **Status Build & Security Audit:** tsc 0 error, build lulus, npm audit --omit=dev 0 vuln, gitleaks 0 leak (2 false positive di-whitelist), trivy 0 temuan, semgrep 0 temuan
- **TUGAS PERSIS BERIKUTNYA:** tulis `src/styles/tokens.css` sebagai file pertama Fase 0.

### Tooling terpasang (2026-12-26)

- [x] Skill OpenCode: `caveman`, `ultracave`, `impeccable`, `cast`, `paint`, `kai`, `bunshin`, `unslop`, `fragmen-audit`, `semgrep`, `sarif-parsing`, `codeql`, `differential-review`, `fp-check`, `sharp-edges`, `semgrep-rule-creator`, `supply-chain-risk-auditor`, `react-best-practices`, `web-design-guidelines`, modul `_jutsu`
- [x] MCP: `serena`, `semgrep`, `knip`, `image-search`, `context7` (di samping `browse`)
- [x] CLI: `gitleaks` 8.30.1, `trivy` 0.77.0, `semgrep` 1.190.0, `gh` 2.108.0, `repomix`, `knip`, `serena` 2.1.0, `pr-agent`, `image-search-mcp`
- [x] Python 3.13.15 di `C:\Users\Steven\AppData\Local\Programs\Python\Python313`
- [x] Arsip sumber + LICENSE di `Skill/`
- [x] `scripts/audit-all.mjs`, `knip.json`, `.gitleaksignore`, `docs/AUDIT_BASELINE.md`
- [ ] CodeQL CLI (dijadwalkan akhir Fase 8)
- [ ] `gh auth login` (butuh interaksi user, hanya untuk PR/issue)

---

## Live Status Header (arsip v1)

- **Fase Aktif:** FASE 4 - Multi-Agent Fix-All + Migrasi Console Shelf x Soft Modern (Tahap 0 & 1 SELESAI) -> Tahap 2 Re-Audit READ-ONLY
- **Total Game Selesai:** `70/70` (Tahap 1 migrasi per game berjalan)
- **File Terakhir Di-Push:** `.github/workflows/deploy-pages.yml` (workflow otomatis deploy GitHub Pages dari branch `phase-0-foundation`)
- **Status Build & Security Audit:** typecheck 0 error, build lulus, npm audit --omit=dev 0 vuln (final gate Tahap 1, 70/70 game)
- **Daftar Blocked:** Tidak ada
- **TUGAS PERSIS BERIKUTNYA:** Uji visual langsung di browser (`1920x1080`, `1280x720`, `390x844`) dan opsional ganti sisa `47 banner.svg` ke cover studio `.webp`.

---

## Fase 0 - Dokumentasi Pondasi (Approval Gate)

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

## Fase 1 - Scaffolding, Shared Engine, Hub & Shell

- [x] Project setup (`.gitignore`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`)
- [x] Dual-hosting & security config (`public/staticwebapp.config.json`, `public/favicon.svg`)
- [x] Core styles & tokens (`src/vite-env.d.ts`, `src/index.css`, `src/main.tsx`)
- [x] Registry contracts (`src/registry/types.ts`, `src/registry/gamesRegistry.ts`)
- [x] Shared engine: security & persistence (`src/engine/security.ts`, `src/engine/saveManager.ts`, `src/engine/useStorage.ts`)
- [x] Shared engine: search & math (`src/engine/fuzzySearch.ts`, `src/engine/mathUtils.ts`, `src/engine/exportCanvasPng.ts`)
- [x] Shared engine - loop, canvas, pointer (`src/engine/useGameLoop.ts`, `src/engine/useCanvas.ts`, `src/engine/usePointer.ts`)
- [x] Shared engine - motion, juice, particles, audio (`src/engine/motionPresets.ts`, `src/engine/juice.ts`, `src/engine/particles.ts`, `src/engine/useSound.ts`)
- [x] App shell components (`FuzzySearchBar.tsx`, `GameCard.tsx`, `CategoryFilterBar.tsx`, `GameShell.tsx`, `ImmersiveShell.tsx`, `SaveSlotModal.tsx`, `InstructionModal.tsx`)
- [x] App pages (`src/app/App.tsx`, `src/app/HubPage.tsx`, `src/app/PlayPage.tsx`)
- [x] Fase 1 QA gate (`npm run typecheck && npm run build && npm audit --omit=dev`)

---

## Fase 2 - 70 Games Checklist (Urutan Ringan #01 -> Berat #70)

Legenda Effort: `[M]` = Medium, `[H]` = High, `[XH]` = Extra High

### Gelombang A: #01 s.d. #20 (`docs/specs/phase-a-01-20.md`)

- [x] **#01 `progress-bars`** - Progress of Time | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#02 `life-checklist`** - Life Checklist 66 Pencapaian | `meta[M]` `banner[M]` `data[M]` `index[M]` `qa&build[M]`
- [x] **#03 `blind-ten-seconds`** - 10-Second Blind Clock | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#04 `millisecond-reflex`** - Millisecond Reflex Test | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#05 `paper-fold-to-moon`** - Paper Fold to the Moon | `meta[M]` `banner[M]` `data[M]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#06 `earth-speed`** - Cosmic Speedometer | `meta[M]` `banner[M]` `logic[M]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#07 `where-does-the-day-go`** - Where Does the Day Go? | `meta[M]` `banner[M]` `logic[M]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#08 `life-stats`** - Life Stats | `meta[M]` `banner[M]` `data[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#09 `odd-hue-spotter`** - Odd Hue Spotter | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#10 `stroop-color-clash`** - Stroop Color Clash | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#11 `chimp-memory-grid`** - Chimp Memory Test | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#12 `sequence-echo`** - Sequence Echo | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#13 `mental-math-blitz`** - Mental Math Blitz | `meta[M]` `banner[M]` `engine[M]` `index[M]` `qa&build[M]`
- [x] **#14 `peripheral-vision-radar`** - Peripheral Vision Radar | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#15 `lights-out-grid`** - Lights Out Grid | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#16 `mastermind-codebreaker`** - Mastermind Codebreaker | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#17 `tower-of-hanoi-speedrun`** - Tower of Hanoi 3-8 Cakram | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#18 `life-in-weeks`** - Life in Weeks | `meta[M]` `banner[M]` `logic[M]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#19 `printing-money`** - Printing Money Visualizer | `meta[M]` `banner[M]` `data[M]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#20 `dark-patterns-museum`** - Dark Patterns UX 10 Level | `meta[M]` `banner[M]` `data[M]` `index[M]` `qa&build[M]`

### Gelombang B: #21 s.d. #50 (`docs/specs/phase-b-21-50.md`)

- [x] **#21 `speed-typing-terminal`** - Speed Typing Terminal | `meta[M]` `banner[M]` `data[M]` `index[M]` `qa&build[M]`
- [x] **#22 `aim-trainer-micro`** - Aim Trainer Micro | `meta[M]` `banner[M]` `logic[M]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#23 `sliding-2048-plus`** - 2048 Tactical 4x4 & 5x5 | `meta[M]` `banner[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#24 `minesweeper-tactical`** - Minesweeper Tactical | `meta[M]` `banner[M]` `engine[H]` `index[M]` `qa&build[M]`
- [x] **#25 `kata-lima-huruf`** - Kata 5 Huruf (ID & EN) | `meta[M]` `banner[M]` `data[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#26 `absurd-trolley-problems`** - Absurd Trolley Problems 28 Level | `meta[M]` `banner[M]` `data[M]` `ui[M]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#27 `spend-one-trillion`** - Spend Rp 1 Triliun / $100B | `meta[M]` `banner[M]` `data[M]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#28 `design-next-phone`** - Design the Next Phone | `meta[M]` `banner[M]` `data[M]` `ui[H]` `index[M]` `qa&build[M]`
- [x] **#29 `stimulation-clicker`** - Stimulation Clicker 26 Upgrade | `meta[M]` `banner[M]` `data[M]` `ui[H]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#30 `auction-bluff-duel`** - The Auction Game + 3 AI Bot | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [x] **#31 `mini-market-panic`** - Mini Market Panic Trading Sim | `meta[M]` `banner[M]` `data[M]` `engine[H]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#32 `draw-a-perfect-circle`** - Draw a Perfect Circle | `meta[M]` `banner[M]` `engine[H]` `ui[H]` `index[M]` `qa&build[M]`
- [x] **#33 `pendulum-stacker`** - Pendulum Stacker | `meta[M]` `banner[M]` `engine[H]` `index[M]` `qa&build[M]`
- [x] **#34 `brick-breaker-overdrive`** - Brick Breaker 20 Stage + Endless | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [x] **#35 `gravity-slingshot`** - Gravity Slingshot 15 Level | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [x] **#36 `zero-g-lander`** - Zero-G Asteroid Lander 10 Level | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [x] **#37 `laser-mirror-labyrinth`** - Laser Mirror Labyrinth 20 Level | `meta[M]` `banner[M]` `data[H]` `engine[H]` `index[M]` `qa&build[M]`
- [x] **#38 `nonogram-matrix`** - Nonogram Matrix 25 Puzzle | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [x] **#39 `circuit-flow-connect`** - Circuit Flow Connect 30 Level | `meta[M]` `banner[M]` `data[H]` `engine[H]` `index[M]` `qa&build[M]`
- [x] **#40 `sokoban-warehouse`** - Sokoban Warehouse 25 Level | `meta[M]` `banner[M]` `data[H]` `logic[M]` `index[M]` `qa&build[M]`
- [x] **#41 `hex-territory-capture`** - Hex Territory Capture | `meta[M]` `banner[M]` `engine[H]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#42 `asteroid-impact-lab`** - Asteroid Impact Simulator | `meta[M]` `banner[M]` `engine[H]` `ui[H]` `index[M]` `qa&build[M]`
- [x] **#43 `ambient-chaos`** - Ambient Sound Mixer Web Audio | `meta[M]` `banner[M]` `engine[H]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#44 `sound-wave-lab`** - Sound Wave Synth & Oscilloscope | `meta[M]` `banner[M]` `engine[H]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#45 `pixel-canvas-animator`** - Pixel Canvas Animator | `meta[M]` `banner[M]` `engine[H]` `ui[H]` `index[M]` `qa&build[M]`
- [x] **#46 `game-of-life-studio`** - Conway's Game of Life | `meta[M]` `banner[M]` `data[M]` `engine[H]` `index[M]` `qa&build[M]`
- [x] **#47 `boids-flock-simulator`** - Boids Flock Simulator | `meta[M]` `banner[M]` `engine[H]` `ui[M]` `index[M]` `qa&build[M]`
- [x] **#48 `the-deep-sea`** - The Deep Sea | `meta[M]` `banner[M]` `data[M]` `logic[M]` `ui[H]` `index[H]` `qa&build[M]`
- [x] **#49 `space-elevator`** - Space Elevator | `meta[M]` `banner[M]` `data[M]` `logic[M]` `ui[H]` `index[H]` `qa&build[M]`
- [x] **#50 `universe-forecast`** - Universe Forecast | `meta[M]` `banner[M]` `data[M]` `ui[H]` `index[M]` `qa&build[M]`

### Gelombang C: #51 s.d. #60 (`docs/specs/phase-c-51-60.md`)

- [x] **#51 `double-pendulum-chaos`** - Double Pendulum Chaos RK4 | `meta[M]` `banner[M]` `engine[XH]` `ui[H]` `index[M]` `qa&build[M]`
- [x] **#52 `kinetic-sand-sandbox`** - Falling Sand & Alchemy Physics | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `index[H]` `qa&build[M]`
- [x] **#53 `micro-drift-circuit`** - Micro Drift Circuit 5 Sirkuit + Ghost | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `index[H]` `qa&build[M]`
- [x] **#54 `rhythm-pulse-tapper`** - Rhythm Pulse Tapper 4 Track | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `ui[H]` `index[M]` `qa&build[M]`
- [x] **#55 `lofi-beat-sequencer`** - Lo-Fi Beat Sequencer | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `index[H]` `qa&build[M]`
- [x] **#56 `sudoku-smart-grid`** - Sudoku Smart Grid | `meta[M]` `banner[M]` `engine[XH]` `logic[H]` `index[H]` `qa&build[M]`
- [x] **#57 `static-alchemy-lab`** - Static Alchemy Lab 150+ Elemen | `meta[M]` `banner[M]` `data[XH]` `engine[XH]` `ui[M]` `index[H]` `qa&build[M]`
- [x] **#58 `im-not-a-robot`** - Escape the CAPTCHA 15 Tahap | `meta[M]` `banner[M]` `logic[M]` `ui[H]` `index[H]` `qa&build[M]`
- [x] **#59 `the-password-game`** - The Password Game 20 Aturan | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `ui[M]` `index[H]` `qa&build[M]`
- [x] **#60 `size-of-space`** - The Size of Space (Flagship #1 di Hub) | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[XH]` `index[H]` `qa&build[M]`

### Gelombang D: #61 s.d. #70 Marathon (`docs/specs/phase-d-61-70.md`)

- [x] **#61 `orbital-factory-idle`** - Orbital Factory & Dyson Swarm Tycoon | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [x] **#62 `abyssal-rogue-crawler`** - Abyssal Dungeon 50-Floor Roguelike RPG | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [x] **#63 `micro-civilization-era`** - Micro Civilization: Stone to Stars | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [x] **#64 `bastion-tower-defense`** - Bastion TD 50 Waves + Endless | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [x] **#65 `arcane-deckbuilder-spire`** - Arcane Spire 3-Act Deckbuilder | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [x] **#66 `galactic-merchant-odyssey`** - Galactic Merchant Space Trading & Fleet | `meta[M]` `banner[M]` `data[M]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [x] **#67 `pixel-valley-sim`** - Pixel Valley 4-Season Farming & Town Sim | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [x] **#68 `netrunner-cyber-campaign`** - NetRunner 30-Mission Cyber Sim | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`
- [x] **#69 `synthmon-league`** - SynthMon 48 Spesies & 8 Gym League | `meta[M]` `banner[M]` `data[H]` `engine[XH]` `ui[XH]` `index[H]` `qa&build[M]`
- [x] **#70 `kingdom-chronicles-rpg`** - Kingdom Chronicles 100-Year Dynasty | `meta[M]` `banner[M]` `data[XH]` `engine[XH]` `ui[H]` `index[H]` `qa&build[M]`

---

## Fase 3 - Visual Polish, Foto Asli & Soft Modern Overhaul

- [x] **Standar Anti-AI-Slop**: `ANTI_AI_SLOP.md` (`d7be0bf`) & tautan di `RULES.md` (`114eb14`) - arah aktif **Console Shelf × Soft Modern**
- [x] **Landing Page (`Console Shelf × Soft Modern`)**: `src/index.css`, `GameCard.tsx`, `HeroCarousel.tsx` (auto-rotate 5s, swipe/drag/wheel scroll), `HubPage.tsx`
- [x] **Media Asli & Painted Cover (Self-Hosted)**: 36 foto NASA/ESA/JWST/EHT (`public/images/space/`), 17 foto NOAA/Wikimedia (`public/images/ocean/`), 14 painted cover (`public/images/banners/`), terdaftar di `gamesRegistry.ts` (`51f398a`) & diprioritaskan di `HeroCarousel.tsx` (`e708e4a`)
- [x] **Shared Modal & Shell**: `GameShell.tsx`, `ImmersiveShell.tsx`, `InstructionModal.tsx` (`da6f1a9`), `SaveSlotModal.tsx` (`d293e22`)
- [x] **Redesain SVG In-Game**: `SpaceSvgCosmic.tsx` (`fe25a58`), `CreatureSvg.tsx`, `CabinSvg.tsx`, `PaperStackSvg.tsx`, `MonsterSvg.tsx`, `TrackSceneSvg.tsx` (`ce5619e`), `WorldMapSvg.tsx` (`0771466`), `ArtworkFrame` (`c9b7887`), `ItemSvg.tsx` (`f2fc65f`), `HexBoardSvg.tsx` (`a777fa0`), `circuit-flow-connect` (`12155fc`), `laser-mirror-labyrinth` (`7311ba5`), `im-not-a-robot` Stages 01–15 (`96114f7`, `d4df4d6`, `54716df`), `PhoneCanvas.tsx` (`3c8aed0`), `networkMap.tsx` (`5a7b2ac`)
- [x] **Soft Modern UI Overhaul (Batch 1–2)**: hard-offset shadow turun dari `60 file / 210 titik` → `38 file / 88 titik` (**-122 titik dihapus**)
- [ ] **Sisa**: `35 file / 73 titik` shadow minor & `47 banner.svg` tersisa

---

## Recent Activity Log (Max 15 Entries)

- `2026-12-23` - `fix(shell)`: `GameShell.tsx` target tombol header >= 44px + reset 2 langkah konfirmasi dengan cleanup timer.
- `2026-12-23` - `fix(engine)`: `floatingText.ts` acquire slot idle dulu, guard NaN, clamp teks 48 char, cache `ctx.font`.
- `2026-12-23` - `fix(engine)`: `useCanvas.ts` (DPR change listener, skip redundant reset, opt-in `touchNone`) dan `useGameLoop.ts` (freeze saat hidden + guard disposed).
- `2026-12-23` - `fix(audio)`: `useSound.ts` unlock AudioContext pada gesture pertama + auto-suspend saat tab hidden, anti-pop ramp `playExplosion`, guard `Number.isFinite`, cap harmonik +-12 semitone.
- `2026-12-23` - `style(ui)`: sinkron `data-contrast` & `data-reduced-transparency` di `AppContext.tsx`, tambah `<meta name="color-scheme">`, rapikan aturan kontras/reduced-motion di `src/index.css`.
- `2026-12-23` - `style(css)`: token badge solid status (`--status-*-solid` + `--status-solid-ink`), `data-reduced-transparency`, `prefers-contrast: more`, aturan global reduced-motion (`html[data-reduced-motion]` & `@media`), hapus border `2px` pada skip-link.
- `2026-12-23` - `114eb14` `docs(rules)`: tautkan `ANTI_AI_SLOP.md` & arah visual Soft Modern di `RULES.md`.
- `2026-12-23` - `d7be0bf` `docs`: tambahkan `ANTI_AI_SLOP.md` (filter gambar Nano Banana, foto asli, SVG, UI, copywriting, a11y, mobile, motion, kode).
- `2026-12-23` - `f58ecec` `docs(progress)`: catat log lengkap Fase 3 di `PROGRESS.md`.
- `2026-12-23` - `e7c906a` `style(rhythm-pulse-tapper)`: upgrade track cards, grade badge, dan Soft Modern UI (`typecheck` + `build` lulus).
- `2026-12-23` - `01af826` `style(tower-of-hanoi-speedrun)`: upgrade metallic pegs, glossy disks, dan Soft Modern UI.
- `2026-12-23` - `78b75ce` `style(mastermind-codebreaker)`: upgrade glossy pegs dan Soft Modern UI.
- `2026-12-23` - `ce66406` `style(mini-market-panic)`: upgrade trading cards dan action pills ke Soft Modern.
- `2026-12-23` - `a972c3d` `style(lights-out-grid)`: upgrade glowing tiles dan Soft Modern UI.
- `2026-12-23` - `5a7b2ac` `feat(netrunner-cyber-campaign)`: upgrade `networkMap.tsx` neon glow dan node halos.
- `2026-12-23` - `8c52cad` `style(minesweeper-tactical)`: polish `FlagSvg`/`MineSvg` dan Soft Modern UI.
- `2026-12-23` - `3c8aed0` `feat(design-next-phone)`: upgrade `PhoneCanvas.tsx` optics, fan, solar, dan chassis.
- `2026-12-23` - `54716df` `d4df4d6` `96114f7` `feat(im-not-a-robot)`: redesain visual Stages 01–15 (traffic, bike, cat, triangle, faces).
- `2026-12-23` - `7311ba5` `12155fc` `a777fa0` `f2fc65f`: upgrade SVG glow/shading di `laser-mirror-labyrinth`, `circuit-flow-connect`, `hex-territory-capture`, `spend-one-trillion`.
- `2026-12-23` - `c9b7887` `0771466` `ce5619e` `5e2b4c7`: upgrade `auction-bluff-duel`, `WorldMapSvg.tsx`, `TrackSceneSvg.tsx`, dan UI/PNG card `absurd-trolley-problems`.
- `2026-12-23` - `fa53e9e` `4da68b4` `540ed4b` `a29ec5c` `6c662f5` `3e08aa9`: Soft Modern UI di `sudoku-smart-grid`, `life-in-weeks`, `peripheral-vision-radar`, `dark-patterns-museum`, `mental-math-blitz`, `chimp-memory-grid`.
