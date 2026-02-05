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
      <header className="mb-6 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-1 w-1 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
          <h2 className="text-2xl font-bold text-white">
            {title}
          </h2>
        </div>
        {subtitle ? (
          <p className="mt-2 text-sm text-gray-400 font-medium">{subtitle}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}
