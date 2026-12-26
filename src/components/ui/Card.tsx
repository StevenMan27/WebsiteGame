import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

export function Card({ className, children, ...rest }: CardProps) {
  const classes = ['card', className].filter(Boolean).join(' ');
  return (
    <article className={classes} {...rest}>
      {children}
    </article>
  );
}
