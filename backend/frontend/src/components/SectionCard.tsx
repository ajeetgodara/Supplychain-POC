import type { ReactNode } from 'react';
import clsx from 'clsx';

type SectionCardProps = {
  title: string;
  subtitle?: string;
  className?: string;
  children: ReactNode;
};

export function SectionCard({ title, subtitle, className, children }: SectionCardProps) {
  return (
    <section
      className={clsx(
        'rounded-3xl border border-slate-200 bg-white p-6 shadow-sm',
        className
      )}
    >
      <header className="mb-4 space-y-1">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {subtitle ? <p className="text-sm text-slate-500">{subtitle}</p> : null}
      </header>
      {children}
    </section>
  );
}

