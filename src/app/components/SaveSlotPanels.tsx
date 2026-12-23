import { MAX_SAVE_BYTES } from '../../engine/saveManager';
import { CheckIcon, CopyIcon, DownloadIcon } from './Icons';

export type SaveSlotTab = 'export' | 'import';

interface SaveTabsProps {
  tab: SaveSlotTab;
  onTabChange: (next: SaveSlotTab) => void;
}

export function SaveSlotTabs({ tab, onTabChange }: SaveTabsProps) {
  return (
    <div role="tablist" aria-label="Mode save slot" className="flex gap-2">
      {(['export', 'import'] as const).map((key) => {
        const active = tab === key;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
              e.preventDefault();
              const next: SaveSlotTab = key === 'export' ? 'import' : 'export';
              onTabChange(next);
              const buttons = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
              buttons?.[next === 'export' ? 0 : 1]?.focus();
            }}
            onClick={() => onTabChange(key)}
            className={`tactile-btn-flat min-h-[44px] px-4 text-sm font-bold ${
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
  );
}

interface ExportPanelProps {
  exportText: string;
  copied: boolean;
  onCopy: () => void;
  onDownload: () => void;
}

export function SaveExportPanel({ exportText, copied, onCopy, onDownload }: ExportPanelProps) {
  return (
    <div className="space-y-3">
      <label htmlFor="save-export-code" className="block text-xs font-semibold text-[var(--text-secondary)]">
        Kode Base64 terverifikasi checksum (simpan di tempat aman)
      </label>
      <textarea
        id="save-export-code"
        readOnly
        value={exportText}
        rows={5}
        className="w-full p-3 text-xs font-mono rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] resize-none break-all"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onCopy}
          className="tactile-btn inline-flex items-center gap-2 min-h-[44px] px-4 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
        >
          {copied ? <CheckIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
          <span>{copied ? 'Tersalin' : 'Salin Kode Save'}</span>
        </button>
        <button
          type="button"
          onClick={onDownload}
          className="tactile-btn-flat inline-flex items-center gap-2 min-h-[44px] px-4 text-sm font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)]"
        >
          <DownloadIcon className="w-4 h-4" />
          <span>Unduh .txt</span>
        </button>
      </div>
    </div>
  );
}

interface ImportPanelProps {
  importText: string;
  onImportTextChange: (next: string) => void;
  onImport: () => void;
}

export function SaveImportPanel({ importText, onImportTextChange, onImport }: ImportPanelProps) {
  return (
    <div className="space-y-3">
      <label htmlFor="save-import-code" className="block text-xs font-semibold text-[var(--text-secondary)]">
        Tempel kode save Base64 (maks 64 KB)
      </label>
      <textarea
        id="save-import-code"
        value={importText}
        maxLength={MAX_SAVE_BYTES}
        onChange={(e) => onImportTextChange(e.target.value)}
        placeholder="Tempel kode save Base64 di sini..."
        rows={5}
        className="w-full p-3 text-xs font-mono rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] resize-none break-all"
      />
      <button
        type="button"
        onClick={onImport}
        className="tactile-btn min-h-[44px] px-4 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
      >
        Validasi &amp; Muat Save
      </button>
    </div>
  );
}
