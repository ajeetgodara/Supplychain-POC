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
    <section className={clsx('card', className)}>
      <header className="mb-6 border-b-2 border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-1 w-1 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600"></div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
            {title}
          </h2>
        </div>
        {subtitle ? (
          <p className="mt-2 text-sm text-slate-600 font-medium">{subtitle}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}
