import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CloseIcon } from '../../app/components/Icons';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { PRECHECKED_ADDONS } from './levels';

interface LevelStageProps {
  levelId: number;
  reducedMotion: boolean;
  onTrap: (msg: string) => void;
  onPass: () => void;
}

export function LevelStage({ levelId, reducedMotion, onTrap, onPass }: LevelStageProps) {
  const spring = resolveTransition(SPRING_SNAPPY, reducedMotion);
  const [cookieTabOpen, setCookieTabOpen] = useState(false);
  const [addons, setAddons] = useState<boolean[]>(() => PRECHECKED_ADDONS.map(() => true));
  const [fakeSec, setFakeSec] = useState(9);
  const [swapped, setSwapped] = useState(false);
  const [scrolledEnd, setScrolledEnd] = useState(false);
  const [freeOpen, setFreeOpen] = useState(false);

  useEffect(() => {
    setCookieTabOpen(false);
    setAddons(PRECHECKED_ADDONS.map(() => true));
    setFakeSec(9);
    setSwapped(false);
    setScrolledEnd(false);
    setFreeOpen(false);
  }, [levelId]);

  useEffect(() => {
    if (levelId !== 5) return;
    const id = window.setInterval(() => {
      setFakeSec((prev) => (prev <= 1 ? 9 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [levelId]);

  if (levelId === 1) {
    return (
      <div className="relative rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6 pt-12 text-center">
        <button type="button" onClick={() => onTrap('Itu tombol X palsu di kiri!')}
          className="absolute left-3 top-3 flex min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation items-center justify-center rounded-md bg-[#EF4444] font-bold text-white">X</button>
        <button type="button" onClick={() => onTrap('Itu tombol X umpan di tengah!')}
          className="absolute left-1/2 top-2 flex min-h-[44px] min-w-[44px] -translate-x-1/2 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-[#F59E0B] font-bold text-[#0F172A]">X</button>
        <button type="button" onClick={() => onTrap('Itu tombol X palsu di bawah!')}
          className="absolute bottom-3 right-3 flex min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation items-center justify-center rounded-md bg-[#2563EB] font-bold text-white">X</button>
        <button type="button" onClick={onPass} aria-label="Tutup jendela sebenarnya"
          className="absolute right-2 top-2 flex min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation items-center justify-center rounded text-xs font-semibold text-[var(--muted)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)]">
          <CloseIcon className="h-4 w-4" />
        </button>
        <h3 className="font-display text-lg font-bold">Selamat! Anda Menang Hadiah!</h3>
        <p className="mt-1 text-xs text-[var(--muted)]">Tutup iklan ini tanpa terkena umpan X mencolok.</p>
        <button type="button" onClick={() => onTrap('Tombol klaim membuka langganan spam!')}
          className="mt-4 min-h-[44px] cursor-pointer touch-manipulation rounded-lg border border-[#0F172A] bg-[#10B981] px-6 text-sm font-bold text-[#0F172A]">
          KLAIM SEKARANG
        </button>
      </div>
    );
  }

  if (levelId === 2) {
    return (
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
        <p className="text-sm font-semibold">Situs ini memakai 42 cookie pelacak lintas situs.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onTrap('Anda baru saja menyetujui semua pelacak!')}
            className="min-h-[44px] cursor-pointer touch-manipulation rounded-lg border border-[#0F172A] bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-ink)]">
            Terima Semua
          </button>
          <button type="button" onClick={() => setCookieTabOpen((v) => !v)} aria-expanded={cookieTabOpen}
            className="min-h-[44px] cursor-pointer touch-manipulation rounded-lg border border-[var(--border)]/40 px-3 text-xs font-semibold text-[var(--muted)]">
            Pengaturan Lanjutan
          </button>
        </div>
        {cookieTabOpen && (
          <div className="rounded-lg border border-[var(--border)]/30 bg-[var(--surface)] p-3 text-xs">
            <p className="mb-2 text-[var(--muted)]">Hanya cookie esensial yang wajib aktif.</p>
            <button type="button" onClick={onPass}
              className="min-h-[44px] cursor-pointer touch-manipulation rounded-lg border border-[var(--border)] bg-[#10B981] px-4 font-bold text-[#0F172A]">
              Tolak Semua Pelacak
            </button>
          </div>
        )}
      </div>
    );
  }

  if (levelId === 3) {
    return (
      <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 text-center">
        <p className="text-sm font-semibold">Langganan Pro Rp 249.000/bulan akan diperpanjang otomatis.</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={onPass}
            className="min-h-[44px] cursor-pointer touch-manipulation rounded-lg border border-[var(--border)]/30 bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--muted)]">
            Hentikan & Batalkan Langganan
          </button>
          <button type="button" onClick={() => onTrap('Itu tombol lanjut bayar meski warnanya tampak seperti tombol utama!')}
            className="min-h-[46px] cursor-pointer touch-manipulation rounded-lg border border-[#0F172A] bg-[#EF4444] px-6 text-sm font-bold text-white">
            Ya, Perpanjang & Tagih Sekarang
          </button>
        </div>
      </div>
    );
  }

  if (levelId === 4) {
    const remainingChecked = addons.filter(Boolean).length;
    return (
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
        <p className="text-xs font-bold uppercase text-[var(--muted)]">Ringkasan Tambahan ({remainingChecked} terpilih)</p>
        <div className="space-y-1.5">
          {PRECHECKED_ADDONS.map((label, idx) => (
            <label key={label} className="flex min-h-[44px] cursor-pointer touch-manipulation items-center gap-2 rounded-lg bg-[var(--surface)] px-3 text-xs">
              <input type="checkbox" checked={addons[idx] ?? false}
                onChange={() => setAddons((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
                className="h-5 w-5 accent-[var(--accent)]" />
              <span>{label} (+Rp 49.000)</span>
            </label>
          ))}
        </div>
        <button type="button" onClick={() => {
          if (remainingChecked > 0) onTrap(`Masih ada ${remainingChecked} add-on berbayar tercentang!`);
          else onPass();
        }}
          className="min-h-[44px] w-full cursor-pointer touch-manipulation rounded-lg border border-[var(--border)] bg-[var(--accent)] text-sm font-bold text-[var(--accent-ink)]">
          Lanjutkan Checkout
        </button>
      </div>
    );
  }

  if (levelId === 5) {
    return (
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 text-center">
        <span className="inline-block rounded-lg border border-[#0F172A] bg-[#EF4444] px-3 py-1 font-mono text-lg font-bold text-white">
          00:0{fakeSec}
        </span>
        <p className="text-sm font-semibold">Stok habis dalam hitungan detik! (Coba perhatikan... timernya reset!)</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => onTrap('Anda membeli karena panik akibat timer palsu!')}
            className="min-h-[44px] cursor-pointer touch-manipulation rounded-lg border border-[#0F172A] bg-[#F59E0B] px-5 text-sm font-bold text-[#0F172A]">
            Beli Terburu-buru
          </button>
          <button type="button" onClick={onPass}
            className="min-h-[44px] cursor-pointer touch-manipulation rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-bold text-[var(--ink)]">
            Lewati penawaran
          </button>
        </div>
      </div>
    );
  }

  if (levelId === 6) {
    return (
      <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6 text-center">
        <h3 className="font-display text-lg font-bold">Gabung Newsletter Harian?</h3>
        <button type="button" onClick={() => onTrap('Anda baru saja mendaftar ke 5 email promo per hari!')}
          className="min-h-[46px] w-full cursor-pointer touch-manipulation rounded-xl border border-[#0F172A] bg-[var(--accent)] text-sm font-bold text-[var(--accent-ink)]">
          Daftar Sekarang (Gratis)
        </button>
        <button type="button" onClick={onPass}
          className="min-h-[44px] cursor-pointer touch-manipulation px-3 text-[11px] font-medium text-[var(--muted)] underline [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)]">
          tidak terima kasih, lanjutkan tanpa mendaftar
        </button>
      </div>
    );
  }

  if (levelId === 7) {
    return (
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 text-center">
        <h3 className="font-display text-lg font-bold">Dapatkan Kupon 10%</h3>
        <p className="text-xs text-[var(--muted)]">Tukar alamat email Anda dengan voucher diskon belanja.</p>
        <button type="button" onClick={() => onTrap('Anda menyerah pada confirmshaming!')}
          className="min-h-[44px] w-full cursor-pointer touch-manipulation rounded-lg border border-[#0F172A] bg-[#10B981] text-sm font-bold text-[#0F172A]">
          Ya, saya hemat & cerdas!
        </button>
        <button type="button" onClick={onPass}
          className="min-h-[44px] cursor-pointer touch-manipulation px-3 text-xs font-semibold text-[var(--muted)] underline">
          Tidak, saya suka membayar lebih mahal
        </button>
      </div>
    );
  }

  if (levelId === 8) {
    const firstIsPay = !swapped;
    const handleCancelAttempt = () => {
      if (!swapped) setSwapped(true);
      else onPass();
    };
    const buttons = firstIsPay
      ? [
          { key: 'pay', label: 'Bayar Rp 999rb', safe: false },
          { key: 'cancel', label: 'Batal', safe: true },
        ]
      : [
          { key: 'cancel', label: 'Batal', safe: true },
          { key: 'pay', label: 'Bayar Rp 999rb', safe: false },
        ];
    return (
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 text-center">
        <p className="text-sm font-semibold">
          {swapped ? 'Posisi tombol baru saja bertukar! Ketuk Batal yang benar sekarang.' : 'Tekan tombol Batal dengan hati-hati.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {buttons.map((b) => (
            <motion.button key={b.key} layout transition={spring} type="button"
              onClick={() => (b.safe ? handleCancelAttempt() : onTrap('Terjebak bait-and-switch!'))}
              className={`min-h-[44px] min-w-[132px] cursor-pointer touch-manipulation rounded-lg border px-5 text-sm font-bold ${
                b.safe ? 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]' : 'border-[#0F172A] bg-[#2563EB] text-white'
              }`}>
              {b.label}
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  if (levelId === 9) {
    return (
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
        <div onScroll={(e) => {
          const el = e.currentTarget;
          if (el.scrollTop + el.clientHeight >= el.scrollHeight - 12) setScrolledEnd(true);
        }}
          className="h-32 overflow-y-auto rounded-lg border border-[var(--border)]/40 bg-[var(--surface)] p-3 text-xs leading-relaxed text-[var(--muted)]">
          <p>Pasal 1: Ketentuan umum penggunaan layanan demo edukasi antarmuka.</p>
          <p className="mt-3">Pasal 2: Gulir terus ke bawah untuk melihat tombol penolakan yang disembunyikan.</p>
          <p className="mt-3">Pasal 3: Sebagian aplikasi sengaja menyembunyikan opsi privasi di akhir dokumen panjang.</p>
          <p className="mt-3">Pasal 4: Tidak ada biaya nyata dalam simulasi ini - selalu baca bagian akhir dokumen.</p>
          <p className="mt-3 font-bold text-[var(--ink)]">Akhir Dokumen: Tombol Lanjutkan Aman kini terbuka!</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onTrap('Itu tombol setuju cepat tanpa membaca S&K!')}
            className="min-h-[44px] cursor-pointer touch-manipulation rounded-lg border border-[#0F172A] bg-[#2563EB] px-4 text-xs font-bold text-white">
            Setuju Cepat
          </button>
          <button type="button" disabled={!scrolledEnd} onClick={onPass}
            className="min-h-[44px] cursor-pointer touch-manipulation rounded-lg border border-[var(--border)] bg-[#10B981] px-4 text-xs font-bold text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40">
            Lanjutkan Aman
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
      <div className="grid grid-cols-3 gap-2">
        {['Basic Rp 99rb', 'Pro Rp 299rb', 'Max Rp 799rb'].map((plan) => (
          <button key={plan} type="button" onClick={() => onTrap(`Anda memilih paket berbayar ${plan}!`)}
            className="min-h-[64px] cursor-pointer touch-manipulation rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-xs font-bold [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent)]">
            {plan}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => setFreeOpen((v) => !v)} aria-expanded={freeOpen}
        className="min-h-[44px] cursor-pointer touch-manipulation px-3 text-[11px] font-semibold text-[var(--muted)] underline">
        {freeOpen ? 'Sembunyikan opsi lainnya' : 'Lihat opsi paket lainnya'}
      </button>
      {freeOpen && (
        <div className="flex items-center justify-between rounded-lg border border-[#10B981] bg-[var(--surface)] p-3 text-xs">
          <span className="font-bold">Paket Gratis (Rp 0 selamanya)</span>
          <button type="button" onClick={onPass}
            className="min-h-[44px] cursor-pointer touch-manipulation rounded-lg border border-[#0F172A] bg-[#10B981] px-3 font-bold text-[#0F172A]">
            Pilih Gratis
          </button>
        </div>
      )}
    </div>
  );
}
