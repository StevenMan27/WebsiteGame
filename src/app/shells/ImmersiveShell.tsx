import type { ReactNode } from 'react';
import type { GameMeta } from '../../registry/types';
import { ShellTopBar } from './ShellTopBar';

interface ImmersiveShellProps {
  meta: GameMeta;
  paused: boolean;
  onTogglePause: () => void;
  children: ReactNode;
}

// Full-viewport shell for canvas-led games; the top bar floats over the stage.
export function ImmersiveShell({ meta, paused, onTogglePause, children }: ImmersiveShellProps) {
  return (
    <main id="main-content" className="shell shell-immersive" data-cat={meta.category} tabIndex={-1}>
      <div className="immersive-topbar">
        <ShellTopBar meta={meta} paused={paused} onTogglePause={onTogglePause} />
      </div>
      <div className="immersive-body">{children}</div>
    </main>
  );
}
