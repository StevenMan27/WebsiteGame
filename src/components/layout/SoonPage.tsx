import type { ReactNode } from 'react';

interface SoonPageProps {
  title: string;
  children: ReactNode;
}

// Placeholder for integration pages built in Fase 6.
export function SoonPage({ title, children }: SoonPageProps) {
  return (
    <main id="main-content" className="page" tabIndex={-1}>
      <section className="soon">
        <p className="eyebrow">Segera hadir</p>
        <h1 className="soon-title">{title}</h1>
        <p className="soon-text">{children}</p>
      </section>
    </main>
  );
}
