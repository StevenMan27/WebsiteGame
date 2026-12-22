import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MAX_SAVE_BYTES } from '../../engine/saveManager';
import { sanitizeExportFilename } from '../../engine/exportCanvasPng';
import { resolveTransition, TRANSITION_PANEL } from '../../engine/motionPresets';
import { useAppContext } from './AppContext';
import { CheckIcon, CloseIcon, CopyIcon, DownloadIcon, TrashIcon } from './Icons';

export interface SaveSlotBridge {
  schemaVersion: number;
  lastSavedAt: number | null;
  byteSize: number;
  exportCode: () => string;
  importCode: (code: string) => { ok: boolean; error?: string };
  resetSave: () => void;
}

interface SaveSlotModalProps {
  open: boolean;
  gameSlug: string;
  gameTitle: string;
  bridge: SaveSlotBridge | null;
  onClose: () => void;
}

export function SaveSlotModal({
  open,
  gameSlug,
  gameTitle,
  bridge,
  onClose,
}: SaveSlotModalProps) {
  const { reducedMotion } = useAppContext();
  const [tab, setTab] = useState<'export' | 'import'>('export');
  const [exportText, setExportText] = useState('');
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStatusMessage(null);
    setConfirmReset(false);
    setCopied(false);
    if (bridge) {
      setExportText(bridge.exportCode());
    } else {
      setExportText('');
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, bridge, onClose]);

  const handleCopy = async (): Promise<void> => {
    if (!exportText) return;
    try {
      await navigator.clipboard.writeText(exportText);
      setCopied(true);
      setStatusMessage({ kind: 'ok', text: 'Kode save disalin ke clipboard.' });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatusMessage({ kind: 'err', text: 'Gagal menyalin otomatis. Salin manual dari kotak teks.' });
    }
  };

  const handleDownloadTxt = (): void => {
    if (!exportText) return;
    const baseName = sanitizeExportFilename(`save-${gameSlug}`, 'save-slot').replace(/\.png$/, '');
    const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${baseName}.txt`;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 250);
  };

  const handleImport = (): void => {
    if (!bridge) return;
    const trimmed = importText.trim();
    if (trimmed.length === 0) {
      setStatusMessage({ kind: 'err', text: 'Tempel kode save Base64 terlebih dahulu.' });
      return;
    }
    if (trimmed.length > MAX_SAVE_BYTES) {
      setStatusMessage({ kind: 'err', text: `Ukuran kode melebihi batas ${MAX_SAVE_BYTES} byte.` });
      return;
    }
    const res = bridge.importCode(trimmed);
    if (res.ok) {
      setStatusMessage({ kind: 'ok', text: 'Progres berhasil divalidasi dan dimuat.' });
      setImportText('');
      setExportText(bridge.exportCode());
    } else {
      setStatusMessage({ kind: 'err', text: res.error ?? 'Kode save tidak valid atau rusak.' });
    }
  };

  const handleReset = (): void => {
    if (!bridge) return;
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    bridge.resetSave();
    setConfirmReset(false);
    setExportText(bridge.exportCode());
    setStatusMessage({ kind: 'ok', text: 'Save lokal berhasil dihapus bersih.' });
  };

  const savedTimeText =
    bridge?.lastSavedAt !== null && bridge?.lastSavedAt !== undefined
      ? new Date(bridge.lastSavedAt).toLocaleString('id-ID')
      : 'Belum tersimpan';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-slot-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={resolveTransition(TRANSITION_PANEL, reducedMotion)}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1120]/70 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={resolveTransition(TRANSITION_PANEL, reducedMotion)}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[var(--bg-surface)] text-[var(--text-primary)] border-2 border-[var(--border-strong)] rounded-[var(--radius-card)] shadow-[var(--shadow-lg)] p-5 sm:p-6 space-y-4 max-h-[88dvh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="save-slot-title" className="text-xl font-bold leading-tight">
                  Save Slot: {gameTitle}
                </h2>
                <p className="text-xs font-mono text-[var(--text-secondary)] mt-1 tabular-nums">
                  {bridge
                    ? `v${bridge.schemaVersion} • ${bridge.byteSize} byte • ${savedTimeText}`
                    : 'Auto-save lokal dikelola langsung oleh game ini.'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup Save Slot"
                onClick={onClose}
                className="tactile-btn-flat shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center bg-[var(--bg-subtle)]"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {bridge ? (
              <>
                <div role="tablist" className="flex gap-2">
                  {(['export', 'import'] as const).map((key) => {
                    const active = tab === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setTab(key);
                          setStatusMessage(null);
                        }}
                        className={`tactile-btn-flat min-h-[40px] px-4 text-sm font-bold ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                        }`}
                      >
                        {key === 'export' ? 'Export Save' : 'Import Save'}
                      </button>
                    );
                  })}
                </div>

                {tab === 'export' ? (
                  <div className="space-y-3">
                    <label htmlFor="save-export-code" className="block text-xs font-semibold text-[var(--text-secondary)]">
                      Kode Base64 terverifikasi checksum (simpan di tempat aman)
                    </label>
                    <textarea
                      id="save-export-code"
                      readOnly
                      value={exportText}
                      rows={5}
                      className="w-full p-3 text-xs font-mono rounded-[var(--radius-control)] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] resize-none break-all"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopy()}
                        className="tactile-btn inline-flex items-center gap-2 min-h-[44px] px-4 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
                      >
                        {copied ? <CheckIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
                        <span>{copied ? 'Tersalin' : 'Salin Kode Save'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadTxt}
                        className="tactile-btn-flat inline-flex items-center gap-2 min-h-[44px] px-4 text-sm font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)]"
                      >
                        <DownloadIcon className="w-4 h-4" />
                        <span>Unduh .txt</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label htmlFor="save-import-code" className="block text-xs font-semibold text-[var(--text-secondary)]">
                      Tempel kode save Base64 (maks 64 KB)
                    </label>
                    <textarea
                      id="save-import-code"
                      value={importText}
                      maxLength={MAX_SAVE_BYTES}
                      onChange={(e) => setImportText(e.target.value)}
                      placeholder="Tempel kode save Base64 di sini..."
                      rows={5}
                      className="w-full p-3 text-xs font-mono rounded-[var(--radius-control)] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] resize-none break-all"
                    />
                    <button
                      type="button"
                      onClick={handleImport}
                      className="tactile-btn min-h-[44px] px-4 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
                    >
                      Validasi &amp; Muat Save
                    </button>
                  </div>
                )}

                {statusMessage && (
                  <p
                    role="status"
                    className={`text-xs font-semibold px-3 py-2 rounded-[var(--radius-control)] border-2 ${
                      statusMessage.kind === 'ok'
                        ? 'border-[var(--status-success)] text-[var(--status-success)] bg-[var(--bg-subtle)]'
                        : 'border-[var(--status-danger)] text-[var(--status-danger)] bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {statusMessage.text}
                  </p>
                )}

                <div className="pt-3 border-t border-[var(--bg-subtle)] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[var(--text-secondary)]">
                    {confirmReset ? 'Klik sekali lagi untuk menghapus permanen.' : 'Reset seluruh progres slot ini:'}
                  </span>
                  <button
                    type="button"
                    onClick={handleReset}
                    className={`tactile-btn-flat inline-flex items-center gap-1.5 min-h-[40px] px-3 text-xs font-bold ${
                      confirmReset
                        ? 'bg-[var(--status-danger)] text-[#FFFFFF]'
                        : 'bg-[var(--bg-surface)] text-[var(--status-danger)] border-[var(--status-danger)]'
                    }`}
                  >
                    <TrashIcon className="w-4 h-4" />
                    <span>{confirmReset ? 'Konfirmasi Hapus Permanen' : 'Hapus Save'}</span>
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Slot export/import akan tersedia segera setelah game Marathon ini siap dimainkan.
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
