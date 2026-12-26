import { Pause, Play } from 'lucide-react';
import { Button } from '../ui/Button';

interface PauseButtonProps {
  paused: boolean;
  onToggle: () => void;
}

export function PauseButton({ paused, onToggle }: PauseButtonProps) {
  return (
    <Button
      variant="icon"
      className="btn-ghost"
      onClick={onToggle}
      aria-pressed={paused}
      aria-label={paused ? 'Lanjutkan permainan' : 'Jeda permainan'}
      title={paused ? 'Lanjutkan' : 'Jeda'}
    >
      {paused ? <Play size={20} aria-hidden="true" /> : <Pause size={20} aria-hidden="true" />}
    </Button>
  );
}
