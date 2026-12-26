# PROGRESS

## Fragmen v2: rewrite dari nol

- **Fase aktif:** Fase 0, fondasi Fragmen. Seluruh `src/` v1 sudah dihapus, kerangka v2 sudah berdiri.
- **Total game target:** 0/71 tertulis (71 entri registry sudah ada, semua masih placeholder).
- **File terakhir di-push:** `PROGRESS.md` (status Fase 0).
- **Status gate:** tsc 0 error, build lulus, unit 6/6, e2e 10/10, npm audit --omit=dev 0 vuln, lint:slop bersih, check:csp sinkron, check:contrast lulus.
- **Tugas persis berikutnya:** Fase 1, buat `.env` berisi `UNSPLASH_KEY` lalu tulis `src/data/asset-requests.json`.

### Fase 0, Fondasi

- [x] Design system: `tokens.css`, `base.css`, `utilities.css`, `layout.css`, `home.css`, `shell.css`, `ui.css`, `misc.css`, `index.css`, `fonts.ts`
- [x] Engine: `math`, `random`, `format`, `loop`, `canvas`, `input`, `audio`, `sound`, `save`, `storage`, `motion`, `perf`
- [x] Lib: `sanitize`, `env`, `analytics`, `useVisit`
- [x] Registry: `types`, `categories`, `gamesRegistry` (71 entri, lazy loader per game)
- [x] Provider: `AppProvider`, `SaveProvider`, `ToastProvider`, `SmoothScroll`
- [x] UI: `Button`, `Card`, `Chip`, `Field`, `Slider`, `Modal`, `Toast`, `Tooltip`
- [x] Layout: `Header`, `BottomNav`, `Footer`, `SkipLink`, `SoonPage`
- [x] Game kit: `GameStage`, `GameHud`, `GameOver`, `PauseButton`, `ControlHint`, `GameCard`
- [x] Shell: `ShellTopBar`, `StudioShell`, `ImmersiveShell`, `ReaderShell`
- [x] App: `router`, `AppLayout`, `App`, `main.tsx`, halaman stub (Meja, Arsip, Koleksi, Game, Kamu, Papan, Tentang, Kredit, 404)
- [x] Build: `vite.config.ts`, `tsconfig.json`, `package.json`, `index.html`, `.env.example`, `.gitignore`, `knip.json`
- [x] Brand: mark, wordmark, mask, favicon (svg/ico/png), apple touch, OG 1200x630, `manifest.webmanifest`, `robots.txt`
- [x] CI: `ci.yml`, `deploy-pages.yml` (base `/Fragmen/`), `staticwebapp.config.json`
- [x] Scripts: `check-slop`, `check-csp`, `check-contrast`, `gen-brand`, `audit-all`, `commit-one.ps1`
- [x] Test: `tests/unit/engine.test.ts`, `tests/e2e/smoke.spec.ts`, `playwright.config.ts`
- [x] Hapus seluruh kode v1: `src/games`, `src/app` lama, `src/engine` lama, `public/images`, dokumen root lama, `docs/specs`

### Fase 1, Aset (berikutnya)

- [ ] `.env` lokal dengan `UNSPLASH_KEY` (tidak boleh berawalan `VITE_`)
- [ ] `src/data/asset-requests.json` (Unsplash) dan `commons-requests.json` (Wikimedia/NASA)
- [ ] `scripts/fetch-unsplash.mjs`, `fetch-commons.mjs`, `optimize-images.mjs`, `check-assets.mjs`
- [ ] `src/data/assets.manifest.json`, `src/data/credits.json`, gambar di `public/images/`

### Fase 2-5, Game (0/71)

Batch mengikuti `plan/games/_INDEX.md`: B1 8, B2 8, B3 10, B4 9, B5 12, B6 13, B7 11. Satu game satu subagent, satu game satu commit.

### Gate akhir per tahap

- [ ] `npm run typecheck`
- [ ] `npm run build`
- [ ] `npm audit --omit=dev`
- [ ] `npm run lint:slop`
- [ ] `npm run test:unit`
- [ ] `npm run test:e2e`
