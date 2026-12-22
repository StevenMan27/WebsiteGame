# Motion System and Game Feel Specification

## 1. Industry References and Design Philosophy

Gerak di platform ini terbagi menjadi dua lapisan dengan karakter yang jelas:
1. **Web Micro-Interactions (Hub, Filter, Modal, HUD):** Mengacu pada presisi gerak **Linear**, **Stripe**, **Apple HIG**, **Rauno Freiberg**, dan **Emil Kowalski** — responsif, interruptible, cepat selesai (`180-260ms`), dan tidak menghalangi interaksi pengguna.
2. **Game Feel 60-144 FPS (Gameplay, Canvas, SVG Stage):** Mengacu pada **Disney's 12 Principles of Animation** (anticipation, squash & stretch, follow-through), **"Juice It or Lose It"** (Martin Jonasson & Petri Purho), **Jan Willem Nijman** ("The Art of Screenshake"), dan estetika eksplorasi taktil **Neal.fun**.

Prinsip utama: **gerak berfungsi menyampaikan feedback fisik dan hierarki, bukan sekadar hiasan yang memperlambat pemain.**

## 2. Web Micro-Interactions (`src/engine/motionPresets.ts`)

### 2.1 Framer Motion Presets
```ts
export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 450,
  damping: 34,
  mass: 0.8,
};

export const SPRING_BOUNCY = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 22,
  mass: 0.9,
};

export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const TRANSITION_FAST = {
  duration: 0.2,
  ease: EASE_OUT_EXPO,
};

export const TRANSITION_PANEL = {
  duration: 0.26,
  ease: EASE_OUT_EXPO,
};
```

### 2.2 Aturan Ketat Gerak UI
- **Interruptible Springs:** Gunakan `SPRING_SNAPPY` untuk kartu, tombol, dan perpindahan tab; gunakan `SPRING_BOUNCY` secara hemat untuk selebrasi badge, angka rekor baru, dan pop ubin puzzle.
- **Shared Layout Morphing (`layoutId`):** Tab kategori dan filter durasi di `CategoryFilterBar.tsx` wajib memakai `layoutId` agar indikator aktif meluncur mulus antar tombol.
- **Tactile Neo-Brutalist Elevation:**
  - Default kartu/tombol utama: `box-shadow: 4px 4px 0px #0F172A`, `transform: translate(0, 0)`.
  - Hover: `transform: translate(-2px, -2px)`, `box-shadow: 6px 6px 0px #0F172A`.
  - Active / Pressed: `transform: translate(2px, 2px)`, `box-shadow: 2px 2px 0px #0F172A`.
- **Larangan Mutlak:**
  - DILARANG `transition: linear` untuk perpindahan elemen UI.
  - DILARANG `transition: all` (sebutkan properti spesifik `transform`, `box-shadow`, `background-color`, `border-color`, `opacity`).
  - DILARANG menganimasikan layout properties (`width`, `height`, `top`, `left`) secara terus-menerus; gunakan `transform` dan `opacity`.
  - DILARANG memakai kelas `animate-bounce` atau `animate-pulse` serampangan di UI Hub.

## 3. Frame-Rate Independent Exponential Damping (`src/engine/juice.ts`)

Seluruh interpolasi kamera, skor berjalan, posisi caret, tooltip, dan smoothing animasi di loop 60-144 FPS **WAJIB** menggunakan exponential damping:

```ts
export function damp(curr: number, target: number, lambda: number, dt: number): number {
  return curr + (target - curr) * (1 - Math.exp(-lambda * dt));
}
```

- **DILARANG KERAS** memakai lerp bergantung frame rate seperti `curr += (target - curr) * 0.1`, karena pada layar 144 Hz gerak akan 2.4x lebih cepat dibanding layar 60 Hz.
- `dt` selalu di-clamp pada maksimum `0.05` detik di `useGameLoop.ts`.

### Panduan Nilai `lambda` Standar
| Use Case | `lambda` | Karakter Gerak |
| :--- | :---: | :--- |
| Kamera logaritmik `#60 size-of-space` | `7.5` | Halus, megah, tanpa overshoot liar |
| Kamera naik menara `#33 pendulum-stacker` | `8.0` | Mengikuti tumpukan secara mantap |
| Rolling counter uang & skor (`#27`, `#61`) | `10.0` | Cepat namun masih terbaca perubahannya |
| Tooltip mengikuti kursor (`#18 life-in-weeks`) | `18.0` | Responsif tanpa terasa kaku |
| Caret mengetik (`#21 speed-typing-terminal`) | `24.0` | Instan, presisi, tetap mengalir |

## 4. Game Juice Primitives (`src/engine/juice.ts`)

### 4.1 Squash & Stretch
- Deformasi skala sementara saat kontak/klik/jatuh: `(scaleX, scaleY)` bergeser ke `(1.08, 0.92)` atau `(0.92, 1.08)` lalu kembali mulus ke `(1.0, 1.0)` melalui `damp` dengan `lambda = 16`.
- Dipakai di: tombol `#29 stimulation-clicker`, ubin merge `#23 sliding-2048-plus`, cakram `#17 tower-of-hanoi-speedrun`, balok `#33 pendulum-stacker`, dan monster `#69 synthmon-league`.

### 4.2 Hit-Stop dan White Hit-Flash
- **Hit-Stop:** Jeda simulasi mikro `30-45ms` pada momen benturan berdampak besar (bata peledak `#34`, hantaman boss `#62`, ledakan tower `#64`, tumbukan meteor `#42`). Timer hit-stop hanya membekukan update fisika sambil tetap mengizinkan screen-shake dan partikel berjalan.
- **White Hit-Flash:** Overlay putih singkat `60ms` pada target yang terkena serangan/benturan untuk membaca dampak tanpa perlu efek rumit.

### 4.3 Directional Screen-Shake
- Amplitudo terkontrol `2px` s.d. `6px`, decay `90-140ms`, dengan bias arah tumbukan `(dirX, dirY)`.
- **Aturan Aksesibilitas:** Saat mode **Reduced Motion** aktif, amplitudo screen-shake otomatis `0` (diganti flash border lembut atau indikator teks).

## 5. Zero-GC Particles and Floating Text (`src/engine/particles.ts`)

Untuk menjaga 60-144 FPS tanpa pause Garbage Collector:
- **`ParticlePool`:** Menggunakan array berukuran tetap yang dialokasikan sekali saat inisialisasi dengan batas keras `MAX_PARTICLES = 150`. Partikel mati ditandai `active = false` dan dipakai ulang tanpa `new Object()` di dalam loop render.
- **5 Preset Resmi:**
  1. `confettiBurst(x, y, count)` — selebrasi rekor baru, menang puzzle, milestone besar.
  2. `sparkImpact(x, y, color, count)` — benturan bola, pantulan laser, blok PERFECT, serangan RPG.
  3. `rippleRing(x, y, color, maxRadius)` — klik target `#04`, `#22`, `#33`, ketukan ritme `#54`.
  4. `smokeTrail(x, y, vx, vy)` — asap ban drift `#53`, debu trem `#26`, pendarat bulan `#36`.
  5. `starDust(x, y, vx, vy)` — latar kosmik `#60 size-of-space`, `#49 space-elevator`, `#50 universe-forecast`.
- **`FloatingTextPool`:** Pool pre-allocated (kapasitas 32) untuk popup `+100`, `PERFECT!`, `CRIT 42`, `+1s`, `-2s`, `-$500` yang bergerak naik dengan `ease-out` dan memudar halus dalam `550-750ms`.

## 6. Harmonic Pitch-Up Web Audio (`src/engine/useSound.ts`)

Seluruh suara permainan disintesis 100% di browser lewat Web Audio API (0 file MP3/WAV):
- **Harmonic Pitch-Up Formula:** Setiap kenaikan kombo/streak `n` (di-clamp misal `0..16`) menaikkan frekuensi secara musikal berdasarkan tangga nada 12-TET:
  $$f_n = f_0 \cdot 2^{n / 12}$$
- **Envelope Anti-Klik:** Setiap oscillator wajib memakai gain ramp attack `>= 5ms` dan release `>= 15ms` menuju `0.0001` sebelum `.stop()` agar speaker tidak mengeluarkan bunyi letupan kasar.
- **Global Mute:** Terintegrasi penuh dengan tombol mute di `GameShell` / `ImmersiveShell` (`pg70_sound_muted`).

## 7. Animated `banner.svg` Standard (All 70 Hub Cards)

Setiap `src/games/<slug>/banner.svg` wajib memenuhi standar ketat berikut agar 70 kartu di Hub tetap halus dan ringan:
- **Dimensi:** `viewBox="0 0 400 225"` (rasio 16:9).
- **Ukuran File:** Wajib `< 12 KB` per file SVG.
- **CSS Animation Only:** Tulis `@keyframes` di dalam tag `<style>` SVG; setiap elemen berputar/berdenyut wajib menetapkan `transform-box: fill-box; transform-origin: center;`.
- **Properti Diizinkan:** **HANYA** animasikan `transform`, `opacity`, dan `stroke-dashoffset`.
- **Larangan Performa & Keamanan:**
  - Dilarang `feGaussianBlur`, filter SVG berat, `<animate>` SMIL yang konflik, `<script>`, `<foreignObject>`, atau `<image href="http...">`.
  - Dilarang emoji mentah sebagai elemen ilustrasi utama.
- **Dukungan Reduced Motion di Dalam SVG:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    * { animation: none !important; }
  }
  ```

## 8. Performance and Reduced Motion Accessibility

1. **Auto-Pause on Hidden Tab:** `useGameLoop.ts` memantau `visibilitychange` dan membekukan delta waktu saat `document.hidden === true`, mencegah lonjakan fisika atau pengurangan timer yang tidak adil saat pengguna berpindah tab.
2. **Global Reduced Motion Toggle:**
   - Default membaca `window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
   - Pengguna dapat men-toggle secara eksplisit dari header Hub maupun `GameShell` (disimpan ke `pg70_reduced_motion`).
   - Saat aktif: Framer Motion berpindah ke `MotionConfig reducedMotion="user"` / durasi instan `0.01s`, screen-shake = `0`, partikel dekoratif berkurang minimal, dan kelas `data-reduced-motion="true"` pada `<html>` menghentikan animasi dekoratif CSS.
