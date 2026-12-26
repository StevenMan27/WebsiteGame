import type { HTMLAttributes, ReactNode } from 'react';

interface GameStageProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
}

// The playable area of a game. Sits between the top bar and the HUD.
export function GameStage({ children, padded = false, className, ...rest }: GameStageProps) {
  const classes = ['game-stage', padded ? 'game-stage-padded' : '', className].filter(Boolean).join(' ');
  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
