import type { ReactNode } from 'react';

interface TooltipProps {
  text: string;
  children: ReactNode;
}

// CSS-only tooltip; the trigger keeps its own accessible name via aria-label.
export function Tooltip({ text, children }: TooltipProps) {
  return (
    <span className="tooltip-wrap">
      {children}
      <span className="tooltip" role="tooltip">
        {text}
      </span>
    </span>
  );
}
