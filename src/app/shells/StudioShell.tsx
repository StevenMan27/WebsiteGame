import type { ReactNode } from 'react';
import type { GameMeta } from '../../registry/types';
import { ShellTopBar } from './ShellTopBar';

interface StudioShellProps {
  meta: GameMeta;
  paused: boolean;
  onTogglePause: () => void;
  children: ReactNode;
}

// Default shell: framed panel with breathing room around the game board.
export function StudioShell({ meta, paused, onTogglePause, children }: StudioShellProps) {
  return (
    <main id="main-content" className="shell shell-studio" data-cat={meta.category} tabIndex={-1}>
      <ShellTopBar meta={meta} paused={paused} onTogglePause={onTogglePause} />
      <div className="studio-body">{children}</div>
    </main>
  );
}
