interface FinishOverlayProps {
  finishTimes: number[];
  isNewRecord: boolean;
  onRetry: () => void;
  onNext: () => void;
}

export function FinishOverlay({ finishTimes, isNewRecord, onRetry, onNext }: FinishOverlayProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0F172A]/82 p-5 text-white backdrop-blur-xs">
      <h2 className="font-display text-3xl font-extrabold">Garis Finish</h2>
      {isNewRecord && <span className="rounded-full bg-[#FACC15] px-3 py-0.5 font-mono text-xs font-extrabold text-[#0F172A]">REKOR LAP BARU</span>}
      <div className="flex flex-wrap justify-center gap-2.5 font-mono text-sm tabular-nums">
        {finishTimes.map((t, i) => (
          <span key={i} className="rounded-lg border border-white/25 bg-white/10 px-3 py-1">L{i + 1}: {t.toFixed(2)}s</span>
        ))}
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={onRetry} className="min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation select-none rounded-xl border border-white/40 bg-white/10 px-4 py-2 font-semibold transition-[background-color] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/20">Ulangi</button>
        <button type="button" onClick={onNext} className="min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation select-none rounded-xl border border-transparent bg-[#2563EB] px-4 py-2 font-semibold shadow-[var(--shadow-sm)] transition-[background-color] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1D4ED8]">Sirkuit Berikutnya</button>
      </div>
    </div>
  );
}
