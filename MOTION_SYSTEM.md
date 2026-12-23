# Motion System and Game Feel Specification

## 1. Industry References and Design Philosophy

Gerak di platform ini terbagi menjadi dua lapisan dengan karakter yang jelas:
1. **Web Micro-Interactions (Hub, Filter, Modal, HUD):** Presisi gerak **Linear**, **Stripe**, **Apple HIG**, **Material 3**, dan **NN/g Doherty Threshold** (<= 320ms): responsif, interruptible, cepat selesai (`200-260ms`), dan tidak menghalangi input.
2. **Game Feel 60-144 FPS (Gameplay, Canvas, SVG Stage):** **Disney's 12 Principles of Animation**, **"Juice It or Lose It"**, **Jan Willem Nijman** ("The Art of Screenshake"), dan estetika eksplorasi taktil **Neal.fun**.

Prinsip utama: **gerak berfungsi menyampaikan feedback fisik dan hierarki, bukan sekadar hiasan.**
Arah visual resmi seluruh chrome UI adalah **Console Shelf x Soft Modern** (menggantikan seluruh warisan Neo-Brutalism).

## 2. Web Micro-Interactions (`src/engine/motionPresets.ts`)

### 2.1 Framer Motion Presets (Resmi)
```ts
export const SPRING_SNAPPY: Transition = { type: 'spring', stiffness: 450, damping: 34, mass: 0.8 };
export const SPRING_BOUNCY: Transition = { type: 'spring', stiffness: 380, damping: 22, mass: 0.9 };
export const SPRING_TACTILE_PAD: Transition = { type: 'spring', stiffness: 540, damping: 28, mass: 0.65 };
export const SPRING_DETENT: Transition = { type: 'spring', stiffness: 600, damping: 40, mass: 0.5 };
export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_OUT_QUINT: [number, number, number, number] = [0.23, 1, 0.32, 1];
export const TRANSITION_FAST: Transition = { duration: 0.2, ease: EASE_OUT_EXPO };
export const TRANSITION_PANEL: Transition = { duration: 0.26, ease: EASE_OUT_EXPO };
```

### 2.2 Aturan Ketat Gerak UI
- **Interruptible Springs:** `SPRING_SNAPPY` untuk kartu, tombol, perpindahan tab; `SPRING_TACTILE_PAD` untuk pad/ketukan; `SPRING_DETENT` untuk slider/fader; `SPRING_BOUNCY` hemat untuk selebrasi rekor/pop ubin.
- **Shared Layout Morphing (`layoutId`):** Tab kategori dan filter durasi di `CategoryFilterBar.tsx` memakai `layoutId` saat `reducedMotion` nonaktif.
- **Elevasi Soft Modern (BUKAN hard offset):**
  - Default kartu/tombol: `border: 1px solid var(--border-strong)` + `box-shadow: var(--shadow-sm)` / `var(--shadow-md)`.
  - Hover (hanya `@media (hover: hover) and (pointer: fine)`): kartu `translateY(-3px)` + `var(--shadow-lg)`; tombol `translateY(-1px)` + `var(--shadow-md)`.
  - Press / Active: `transform: scale(0.97)` atau `translateY(0)` dengan `shadow-sm`.
  - Pop-in mulai dari `scale(0.85)` menuju `0.97` lalu `1.0` (DILARANG `scale(0)`).
- **Larangan Mutlak:**
  - DILARANG `shadow-[Npx_Npx_0...]` dan `border-2` hitam tebal warisan Neo-Brutalism.
  - DILARANG `transition: all` dan `transition: linear` (sebutkan properti spesifik: `transform`, `opacity`, `background-color`, `box-shadow`, `border-color`).
  - DILARANG `ease-in` untuk interaksi UI.
  - DILARANG menganimasikan layout properties (`width`, `height`, `top`, `left`) terus-menerus.
  - DILARANG `animate-bounce` / `animate-pulse` dekoratif.
  - DILARANG efek hover sticky di perangkat sentuh: semua `hover:` dibungkus `[@media(hover:hover)_and_(pointer:fine)]`.
  - DILARANG transisi UI `> 320ms` yang menghalangi input pemain.

## 3. Frame-Rate Independent Exponential Damping (`src/engine/juice.ts`)

```ts
export function damp(curr: number, target: number, lambda: number, dt: number): number {
  return curr + (target - curr) * (1 - Math.exp(-lambda * Math.min(0.05, Math.max(0, dt))));
}
```
- **DILARANG KERAS** `curr += (target - curr) * 0.1` (2.4x lebih cepat di 144 Hz).
- `dt` selalu di-clamp maksimum `0.05` detik di `useGameLoop.ts`.
- **DILARANG `setState` React di dalam loop rAF 60-144 FPS:** perbarui transform langsung via DOM refs (`el.style.transform`) atau `useMotionValue`.

| Use Case | `lambda` | Karakter Gerak |
| :--- | :---: | :--- |
| Kamera logaritmik `#60 size-of-space` | `7.5` | Halus, megah, tanpa overshoot liar |
| Kamera naik menara `#33 pendulum-stacker` | `8.0` | Mengikuti tumpukan secara mantap |
| Rolling counter uang & skor (`#27`, `#61`) | `10.0` | Cepat namun masih terbaca perubahannya |
| Tooltip mengikuti kursor | `18.0` | Responsif tanpa terasa kaku |
| Caret mengetik (`#21 speed-typing-terminal`) | `24.0` | Instan, presisi, tetap mengalir |

## 4. Game Juice Primitives (`src/engine/juice.ts`)

### 4.1 Squash & Stretch
- Deformasi skala sementara saat kontak/klik/jatuh: `(1.08, 0.92)` atau `(0.92, 1.08)` kembali ke `(1.0, 1.0)` via `damp` `lambda = 16`.

### 4.2 Hit-Stop dan White Hit-Flash
- **Hit-Stop:** Jeda simulasi mikro `25-45ms` pada benturan besar (bata peledak `#34`, hantaman boss `#62`, ledakan tower `#64`, tumbukan meteor `#42`); hanya membekukan fisika, partikel & shake tetap jalan.
- **White Hit-Flash:** Overlay putih singkat `60ms` pada target yang terkena.

### 4.3 Directional Screen-Shake
- Amplitudo `2px` s.d. `6px`, decay `90-140ms`, bias arah tumbukan.
- **Aksesibilitas:** Saat `reducedMotion` aktif (toggle atau OS), amplitudo screen-shake = `0`.

## 5. Zero-GC Particles and Floating Text (`src/engine/particles.ts`)

- **`ParticlePool`:** Array tetap `MAX_PARTICLES = 280`, exp drag, ground bounce `e = 0.45`, velocity streak sparks, tanpa alokasi objek di loop render.
- **Preset Resmi:** `confettiBurst`, `sparkImpact`, `rippleRing`, `smokeTrail`, `starDust`, `bubbleRise`, `emberRise`, `debrisBurst`.
- **`FloatingTextPool`:** Kapasitas 32, outline gelap `rgba(15, 23, 42, 0.72)`, pop-in `0.85 -> 1.12 -> 1.0`, durasi `250-2000ms`, memakai ulang slot idle lebih dulu, guard `Number.isFinite`, teks dipotong 48 karakter.
- Pool dibersihkan (`clear()`) saat reset ronde dan saat unmount.

## 6. Harmonic Pitch-Up Web Audio (`src/engine/useSound.ts`)

- 100% Web Audio API (0 file MP3/WAV).
- **Harmonic Pitch-Up:** `f_n = f_0 * 2^(n/12)` dengan `n` di-clamp `-12..+12` semitone dan guard `Number.isFinite`.
- **Unlock & Lifecycle:** AudioContext dibuka pada gesture pertama (`pointerdown`/`keydown`/`touchstart`), di-`suspend()` saat `document.hidden === true`, dan di-`resume()` saat tab kembali aktif.
- **Envelope Anti-Klik:** Attack `>= 5ms`, release ke `0.0001` sebelum `.stop()`, termasuk `playExplosion` (attack ramp `8ms`).
- **Global Mute:** `pg70_sound_muted` dipatuhi di semua jalur (termasuk `playExplosion`).

## 7. Animated `banner.svg` Standard (All 70 Hub Cards)

- **Dimensi:** `viewBox="0 0 400 225"` (16:9), file `< 12 KB`.
- **CSS Animation Only:** `@keyframes` di `<style>` SVG; elemen berputar/berdenyut wajib `transform-box: fill-box; transform-origin: center;`.
- **Properti Diizinkan:** HANYA `transform`, `opacity`, `stroke-dashoffset`.
- **Larangan:** `feGaussianBlur`, filter berat, `<animate>` SMIL konflik, `<script>`, `<foreignObject>`, `<image href="http...">`, emoji mentah.
- **Reduced Motion di Dalam SVG:**
  ```css
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  ```

## 8. Performance and Reduced Motion Accessibility

1. **Auto-Pause on Hidden Tab:** `useGameLoop.ts` membekukan loop saat `document.hidden === true` (tanpa reschedule ganda, guard `disposed`), `useCanvas.ts` memantau perubahan DPR, dan `useSound.ts` men-suspend AudioContext.
2. **Global Reduced Motion Toggle:** default dari `prefers-reduced-motion`, toggle di Hub & Shell disimpan di `pg70_reduced_motion`, dan `html[data-reduced-motion="true"]` menghentikan animasi CSS dekoratif.
3. **Reduced Transparency & High Contrast:** `html[data-reduced-transparency="true"]` / `@media (prefers-reduced-transparency: reduce)` mematikan `backdrop-filter`; `html[data-contrast="more"]` / `@media (prefers-contrast: more)` meningkatkan kontras token.
4. **Auto-Advance > 5 detik (WCAG 2.2.2):** `HeroCarousel` wajib pause saat hover, fokus, dan tab hidden, serta menyediakan tombol Jeda/Putar `aria-pressed`.
