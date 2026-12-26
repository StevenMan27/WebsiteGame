import type { ReactNode } from 'react';
import { Button } from '../ui/Button';

interface GameOverProps {
  title: string;
  score?: string;
  best?: string;
  message?: string;
  onRestart: () => void;
  restartLabel?: string;
  children?: ReactNode;
}

// Shared end-of-round panel; announce score changes through aria-live.
export function GameOver({
  title,
  score,
  best,
  message,
  onRestart,
  restartLabel = 'Main lagi',
  children,
}: GameOverProps) {
  return (
    <div className="game-over" role="dialog" aria-modal="false" aria-label={title}>
      <div className="game-over-card">
        <h2 className="game-over-title">{title}</h2>
        {score ? (
          <p className="game-over-score num" aria-live="polite">
            {score}
          </p>
        ) : null}
        {best ? <p className="game-over-best">Terbaik: {best}</p> : null}
        {message ? <p className="game-over-msg">{message}</p> : null}
        {children}
        <Button variant="primary" onClick={onRestart}>
          {restartLabel}
        </Button>
      </div>
    </div>
  );
}
