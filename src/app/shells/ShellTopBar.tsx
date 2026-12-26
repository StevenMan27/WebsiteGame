import { ArrowLeft, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { GameMeta } from '../../registry/types';
import { Button } from '../../components/ui/Button';

interface ShellChromeProps {
  meta: GameMeta;
  paused: boolean;
  onTogglePause: () => void;
}

// Shared top bar for all three game shells: back link, title, pause toggle.
export function ShellTopBar({ meta, paused, onTogglePause }: ShellChromeProps) {
  return (
    <div className="game-topbar">
      <Link to="/" className="btn btn-ghost game-back" aria-label={`Kembali ke daftar game dari ${meta.name}`}>
        <ArrowLeft size={20} aria-hidden="true" />
        <span className="game-back-label">Kembali</span>
      </Link>
      <h1 className="game-title">{meta.name}</h1>
      <Button
        variant="icon"
        className="btn-ghost"
        onClick={onTogglePause}
        aria-pressed={paused}
        aria-label={paused ? 'Lanjutkan permainan' : 'Jeda permainan'}
        title={paused ? 'Lanjutkan' : 'Jeda'}
      >
        {paused ? <Play size={20} aria-hidden="true" /> : <Pause size={20} aria-hidden="true" />}
      </Button>
    </div>
  );
}
