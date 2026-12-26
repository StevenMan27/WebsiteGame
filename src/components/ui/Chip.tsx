import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-pressed'> {
  pressed: boolean;
  children: ReactNode;
}

export function Chip({ pressed, className, children, type = 'button', ...rest }: ChipProps) {
  const classes = ['chip', className].filter(Boolean).join(' ');
  return (
    <button type={type} className={classes} aria-pressed={pressed} {...rest}>
      {children}
    </button>
  );
}
