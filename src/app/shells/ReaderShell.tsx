import type { ReactNode } from 'react';
import type { GameMeta } from '../../registry/types';
import { ShellTopBar } from './ShellTopBar';

interface ReaderShellProps {
  meta: GameMeta;
  paused: boolean;
  onTogglePause: () => void;
  children: ReactNode;
}

// Reading-first shell for editorial and reflection games; narrow measure, generous spacing.
export function ReaderShell({ meta, paused, onTogglePause, children }: ReaderShellProps) {
  return (
    <main id="main-content" className="shell shell-reader" data-cat={meta.category} tabIndex={-1}>
      <ShellTopBar meta={meta} paused={paused} onTogglePause={onTogglePause} />
      <article className="reader-body">{children}</article>
    </main>
  );
}
