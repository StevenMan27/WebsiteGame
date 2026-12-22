# Master Game Catalog (70 Client-Side Games)

## 1. Build Order vs Hub Display Order

- **Build Order (Urutan Pengerjaan):** Seluruh 70 game dibangun satu per satu secara berurutan dari `#01` (paling ringan) menuju `#70` (paling berat / Marathon).
- **Default Hub Display Order:** Flagship **`#60 size-of-space` (The Size of Space)** dipin di posisi pertama sebagai **Featured #1** (`featuredOrder: 1`), diikuti game lain yang sudah terdaftar.
- **Legenda Effort Per File:** `[M]` = MEDIUM, `[H]` = HIGH, `[XH]` = EXTRA HIGH.
- **Legenda Flags:** `IMM` = `immersive: true` (`ImmersiveShell`), `SAVE` = `supportsSaveExport: true` (Hardened Base64 Save).

## 2. Portfolio Summary

| Gelombang | Rentang | Jumlah | Dokumen Blueprint | Karakteristik Utama |
| :--- | :---: | :---: | :--- | :--- |
| Gelombang A | `#01` - `#20` | 20 | `docs/specs/phase-a-01-20.md` | Eksplorasi cepat, refleks, puzzle deterministik, eksperimen UX |
| Gelombang B | `#21` - `#50` | 30 | `docs/specs/phase-b-21-50.md` | Arcade, fisika 2D, AI lawan, puzzle logika, Web Audio synth, eksplorasi imersif |
| Gelombang C | `#51` - `#60` | 10 | `docs/specs/phase-c-51-60.md` | Engine `[XH]` (RK4, cellular automata, drift, audio scheduler, Sudoku unik, Alchemy BFS, CAPTCHA, Password, Flagship `#60`) |
| Gelombang D | `#61` - `#70` | 10 | `docs/specs/phase-d-61-70.md` | 10 Game Marathon penuh (`duration: 'marathon'`, `supportsSaveExport: true`) |

---

## 3. Gelombang A: #01 s.d. #20 (`docs/specs/phase-a-01-20.md`)

| # | Slug | Judul | Kategori | Flags | Peta File & Effort |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 01 | `progress-bars` | Progress of Time | Eksplorasi | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 02 | `life-checklist` | Life Checklist 66 Pencapaian | Eksperimen | `Std` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `index.tsx[M]` |
| 03 | `blind-ten-seconds` | 10-Second Blind Clock | Refleks | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 04 | `millisecond-reflex` | Millisecond Reflex Test | Refleks | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 05 | `paper-fold-to-moon` | Paper Fold to the Moon | Eksplorasi | `Std` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `PaperStackSvg.tsx[M]`, `index.tsx[M]` |
| 06 | `earth-speed` | Cosmic Speedometer | Eksplorasi | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `SpeedLaneCanvas.tsx[M]`, `index.tsx[M]` |
| 07 | `where-does-the-day-go` | Where Does the Day Go? | Eksplorasi | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `DonutChartSvg.tsx[M]`, `index.tsx[M]` |
| 08 | `life-stats` | Life Stats | Eksplorasi | `Std` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 09 | `odd-hue-spotter` | Odd Hue Spotter | Refleks | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 10 | `stroop-color-clash` | Stroop Color Clash | Refleks | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 11 | `chimp-memory-grid` | Chimp Memory Test | Refleks | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 12 | `sequence-echo` | Sequence Echo | Refleks | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 13 | `mental-math-blitz` | Mental Math Blitz | Refleks | `Std` | `meta.ts[M]`, `banner.svg[M]`, `generator.ts[M]`, `index.tsx[M]` |
| 14 | `peripheral-vision-radar` | Peripheral Vision Radar | Refleks | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 15 | `lights-out-grid` | Lights Out Grid | Puzzle | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 16 | `mastermind-codebreaker` | Mastermind Codebreaker | Puzzle | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 17 | `tower-of-hanoi-speedrun` | Tower of Hanoi 3-8 Cakram | Puzzle | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 18 | `life-in-weeks` | Life in Weeks | Eksplorasi | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `WeeksGridCanvas.tsx[M]`, `index.tsx[M]` |
| 19 | `printing-money` | Printing Money Visualizer | Eksperimen | `Std` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `MoneyCanvas.tsx[M]`, `index.tsx[M]` |
| 20 | `dark-patterns-museum` | Dark Patterns UX 10 Level | Eksperimen | `Std` | `meta.ts[M]`, `banner.svg[M]`, `levels.ts[M]`, `index.tsx[M]` |

---

## 4. Gelombang B: #21 s.d. #50 (`docs/specs/phase-b-21-50.md`)

| # | Slug | Judul | Kategori | Flags | Peta File & Effort |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 21 | `speed-typing-terminal` | Speed Typing Terminal | Refleks | `Std` | `meta.ts[M]`, `banner.svg[M]`, `wordBanks.ts[M]`, `index.tsx[M]` |
| 22 | `aim-trainer-micro` | Aim Trainer Micro | Refleks | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `AimCanvas.tsx[M]`, `index.tsx[M]` |
| 23 | `sliding-2048-plus` | 2048 Tactical 4x4 & 5x5 | Puzzle | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 24 | `minesweeper-tactical` | Minesweeper Tactical | Puzzle | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[H]`, `index.tsx[M]` |
| 25 | `kata-lima-huruf` | Kata 5 Huruf (ID & EN) | Sandbox | `Std` | `meta.ts[M]`, `banner.svg[M]`, `wordsId.ts[M]`, `wordsEn.ts[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 26 | `absurd-trolley-problems` | Absurd Trolley Problems 28 Level | Eksperimen | `Std` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `TrackSceneSvg.tsx[M]`, `logic.ts[M]`, `index.tsx[M]` |
| 27 | `spend-one-trillion` | Spend Rp 1 Triliun / $100B | Eksperimen | `Std` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `ItemSvg.tsx[M]`, `ReceiptPanel.tsx[M]`, `index.tsx[M]` |
| 28 | `design-next-phone` | Design the Next Phone | Eksperimen | `Std` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `PhoneCanvas.tsx[H]`, `KeynoteModal.tsx[M]`, `index.tsx[M]` |
| 29 | `stimulation-clicker` | Stimulation Clicker 26 Upgrade | Eksperimen | `Std` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `ChaosOverlay.tsx[H]`, `logic.ts[M]`, `index.tsx[M]` |
| 30 | `auction-bluff-duel` | The Auction Game + 3 AI Bot | Sandbox | `Std` | `meta.ts[M]`, `banner.svg[M]`, `artworks.ts[M]`, `botAi.ts[H]`, `index.tsx[M]` |
| 31 | `mini-market-panic` | Mini Market Panic Trading Sim | Sandbox | `Std` | `meta.ts[M]`, `banner.svg[M]`, `newsData.ts[M]`, `marketEngine.ts[H]`, `ChartCanvas.tsx[M]`, `index.tsx[M]` |
| 32 | `draw-a-perfect-circle` | Draw a Perfect Circle | Fisika | `IMM` | `meta.ts[M]`, `banner.svg[M]`, `engine.ts[H]`, `CircleCanvas.tsx[H]`, `index.tsx[M]` |
| 33 | `pendulum-stacker` | Pendulum Stacker | Fisika | `Std` | `meta.ts[M]`, `banner.svg[M]`, `engine.ts[H]`, `index.tsx[M]` |
| 34 | `brick-breaker-overdrive` | Brick Breaker 20 Stage + Endless | Fisika | `Std` | `meta.ts[M]`, `banner.svg[M]`, `stages.ts[M]`, `engine.ts[H]`, `index.tsx[M]` |
| 35 | `gravity-slingshot` | Gravity Slingshot 15 Level | Fisika | `Std` | `meta.ts[M]`, `banner.svg[M]`, `levels.ts[M]`, `physics.ts[H]`, `index.tsx[M]` |
| 36 | `zero-g-lander` | Zero-G Asteroid Lander 10 Level | Fisika | `Std` | `meta.ts[M]`, `banner.svg[M]`, `levels.ts[M]`, `physics.ts[H]`, `index.tsx[M]` |
| 37 | `laser-mirror-labyrinth` | Laser Mirror Labyrinth 20 Level | Fisika | `Std` | `meta.ts[M]`, `banner.svg[M]`, `levels.ts[H]`, `raycast.ts[H]`, `index.tsx[M]` |
| 38 | `nonogram-matrix` | Nonogram Matrix 25 Puzzle | Puzzle | `Std` | `meta.ts[M]`, `banner.svg[M]`, `puzzles.ts[M]`, `logic.ts[H]`, `index.tsx[M]` |
| 39 | `circuit-flow-connect` | Circuit Flow Connect 30 Level | Puzzle | `Std` | `meta.ts[M]`, `banner.svg[M]`, `levels.ts[H]`, `logic.ts[H]`, `index.tsx[M]` |
| 40 | `sokoban-warehouse` | Sokoban Warehouse 25 Level | Puzzle | `Std` | `meta.ts[M]`, `banner.svg[M]`, `levels.ts[H]`, `logic.ts[M]`, `index.tsx[M]` |
| 41 | `hex-territory-capture` | Hex Territory Capture | Puzzle | `Std` | `meta.ts[M]`, `banner.svg[M]`, `hexMath.ts[H]`, `ai.ts[H]`, `HexBoardSvg.tsx[M]`, `index.tsx[M]` |
| 42 | `asteroid-impact-lab` | Asteroid Impact Simulator | Fisika | `Std` | `meta.ts[M]`, `banner.svg[M]`, `physics.ts[H]`, `WorldMapSvg.tsx[H]`, `index.tsx[M]` |
| 43 | `ambient-chaos` | Ambient Sound Mixer Web Audio | Eksperimen | `Std` | `meta.ts[M]`, `banner.svg[M]`, `audioEngine.ts[H]`, `VisualizerCanvas.tsx[M]`, `index.tsx[M]` |
| 44 | `sound-wave-lab` | Sound Wave Synth & Oscilloscope | Sandbox | `Std` | `meta.ts[M]`, `banner.svg[M]`, `synthLab.ts[H]`, `OscilloscopeCanvas.tsx[M]`, `index.tsx[M]` |
| 45 | `pixel-canvas-animator` | Pixel Canvas Animator | Sandbox | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[H]`, `PixelGridCanvas.tsx[H]`, `index.tsx[M]` |
| 46 | `game-of-life-studio` | Conway's Game of Life | Sandbox | `Std` | `meta.ts[M]`, `banner.svg[M]`, `presets.ts[M]`, `lifeEngine.ts[H]`, `index.tsx[M]` |
| 47 | `boids-flock-simulator` | Boids Flock Simulator | Sandbox | `Std` | `meta.ts[M]`, `banner.svg[M]`, `boidsEngine.ts[H]`, `BoidsCanvas.tsx[M]`, `index.tsx[M]` |
| 48 | `the-deep-sea` | The Deep Sea | Eksplorasi | `IMM` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `logic.ts[M]`, `CreatureSvg.tsx[H]`, `index.tsx[H]` |
| 49 | `space-elevator` | Space Elevator | Eksplorasi | `IMM` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `logic.ts[M]`, `CabinSvg.tsx[H]`, `index.tsx[H]` |
| 50 | `universe-forecast` | Universe Forecast | Eksplorasi | `IMM` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `CanvasCosmos.tsx[H]`, `index.tsx[M]` |

---

## 5. Gelombang C: #51 s.d. #60 (`docs/specs/phase-c-51-60.md`)

| # | Slug | Judul | Kategori | Flags | Peta File & Effort |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 51 | `double-pendulum-chaos` | Double Pendulum Chaos RK4 | Sandbox | `Std` | `meta.ts[M]`, `banner.svg[M]`, `rk4Physics.ts[XH]`, `PendulumCanvas.tsx[H]`, `index.tsx[M]` |
| 52 | `kinetic-sand-sandbox` | Falling Sand & Alchemy Physics | Fisika | `Std` | `meta.ts[M]`, `banner.svg[M]`, `elements.ts[M]`, `simulation.ts[XH]`, `index.tsx[H]` |
| 53 | `micro-drift-circuit` | Micro Drift Circuit 5 Sirkuit + Ghost | Fisika | `Std` | `meta.ts[M]`, `banner.svg[M]`, `tracks.ts[H]`, `carPhysics.ts[XH]`, `index.tsx[H]` |
| 54 | `rhythm-pulse-tapper` | Rhythm Pulse Tapper 4 Track | Fisika | `Std` | `meta.ts[M]`, `banner.svg[M]`, `tracks.ts[M]`, `audioScheduler.ts[XH]`, `RhythmCanvas.tsx[H]`, `index.tsx[M]` |
| 55 | `lofi-beat-sequencer` | Lo-Fi Beat Sequencer | Sandbox | `Std` | `meta.ts[M]`, `banner.svg[M]`, `presets.ts[M]`, `synthEngine.ts[XH]`, `index.tsx[H]` |
| 56 | `sudoku-smart-grid` | Sudoku Smart Grid | Puzzle | `Std` | `meta.ts[M]`, `banner.svg[M]`, `generator.ts[XH]`, `logic.ts[H]`, `index.tsx[H]` |
| 57 | `static-alchemy-lab` | Static Alchemy Lab 150+ Elemen | Sandbox | `Std` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[XH]`, `logic.ts[XH]`, `ElementTile.tsx[M]`, `index.tsx[H]` |
| 58 | `im-not-a-robot` | Escape the CAPTCHA 15 Tahap | Eksperimen | `Std` | `meta.ts[M]`, `banner.svg[M]`, `logic.ts[M]`, `stages/*.tsx[H]` (3 file grup), `index.tsx[H]` |
| 59 | `the-password-game` | The Password Game 20 Aturan | Eksperimen | `Std` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[M]`, `rules.ts[XH]`, `RuleCard.tsx[M]`, `index.tsx[H]` |
| 60 | `size-of-space` | The Size of Space (**Featured #1**) | Eksplorasi | `IMM` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[H]`, `engine.ts[XH]`, `SpaceSvgSmall.tsx[XH]`, `SpaceSvgCosmic.tsx[XH]`, `components/{TimelineScrubber,ComparisonHud}.tsx[M]`, `index.tsx[H]` |

---

## 6. Gelombang D: #61 s.d. #70 Marathon (`docs/specs/phase-d-61-70.md`)

Seluruh game Gelombang D wajib `duration: 'marathon'` dan `supportsSaveExport: true` (auto-save berkala + hardened Base64 SaveSlotModal).

| # | Slug | Judul | Kategori | Flags | Peta File & Effort |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 61 | `orbital-factory-idle` | Orbital Factory & Dyson Swarm Tycoon | Marathon | `SAVE` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[H]`, `engine.ts[XH]`, `components/FactoryTabs.tsx[M]`, `components/DysonCanvas.tsx[H]`, `index.tsx[H]` |
| 62 | `abyssal-rogue-crawler` | Abyssal Dungeon 50-Floor Roguelike RPG | Marathon | `SAVE` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[H]`, `dungeonGen.ts[XH]`, `combat.ts[XH]`, `DungeonCanvas.tsx[H]`, `index.tsx[H]` |
| 63 | `micro-civilization-era` | Micro Civilization: Stone to Stars | Marathon | `SAVE` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[H]`, `simEngine.ts[XH]`, `MapGridCanvas.tsx[H]`, `TechTreeModal.tsx[M]`, `index.tsx[H]` |
| 64 | `bastion-tower-defense` | Bastion TD 50 Waves + Endless | Marathon | `SAVE` | `meta.ts[M]`, `banner.svg[M]`, `maps.ts[M]`, `towers.ts[M]`, `enemies.ts[M]`, `tdEngine.ts[XH]`, `TdCanvas.tsx[H]`, `index.tsx[H]` |
| 65 | `arcane-deckbuilder-spire` | Arcane Spire 3-Act Deckbuilder | Marathon | `SAVE` | `meta.ts[M]`, `banner.svg[M]`, `cards.ts[H]`, `relics.ts[M]`, `enemies.ts[M]`, `mapGen.ts[H]`, `battleEngine.ts[XH]`, `index.tsx[H]` |
| 66 | `galactic-merchant-odyssey` | Galactic Merchant Space Trading & Fleet | Marathon | `SAVE` | `meta.ts[M]`, `banner.svg[M]`, `galaxy.ts[M]`, `ships.ts[M]`, `economy.ts[XH]`, `combat.ts[H]`, `StarMapCanvas.tsx[H]`, `index.tsx[H]` |
| 67 | `pixel-valley-sim` | Pixel Valley 4-Season Farming & Town Sim | Marathon | `SAVE` | `meta.ts[M]`, `banner.svg[M]`, `data.ts[H]`, `farmEngine.ts[XH]`, `FarmCanvas.tsx[H]`, `FishingMiniGame.tsx[M]`, `index.tsx[H]` |
| 68 | `netrunner-cyber-campaign` | NetRunner 30-Mission Cyber Sim | Marathon | `SAVE` | `meta.ts[M]`, `banner.svg[M]`, `missions.ts[H]`, `commands.ts[H]`, `hackingPuzzles.ts[XH]`, `networkMap.tsx[H]`, `index.tsx[H]` |
| 69 | `synthmon-league` | SynthMon 48 Spesies & 8 Gym League | Marathon | `SAVE` | `meta.ts[M]`, `banner.svg[M]`, `monsters.ts[H]`, `worldData.ts[M]`, `MonsterSvg.tsx[XH]`, `battleEngine.ts[XH]`, `index.tsx[H]` |
| 70 | `kingdom-chronicles-rpg` | Kingdom Chronicles 100-Year Dynasty | Marathon | `SAVE` | `meta.ts[M]`, `banner.svg[M]`, `events.ts[XH]`, `mapProvinces.ts[H]`, `dynastyEngine.ts[XH]`, `index.tsx[H]` |
