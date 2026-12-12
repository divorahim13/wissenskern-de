import React from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export interface HinweisboxProps {
  variant?: 'info' | 'warning' | 'success';
  title: string;
  children: React.ReactNode;
}

export function Hinweisbox({ variant = 'info', title, children }: HinweisboxProps) {
  const styles: Record<'info' | 'warning' | 'success', { container: string; icon: React.ReactNode }> = {
    info: {
      container: 'bg-[var(--theme-info-bg)] border-[var(--theme-border)] border-l-[var(--theme-accent)]',
      icon: <Info className="w-4 h-4 shrink-0 text-[var(--theme-accent)]" aria-hidden="true" />,
    },
    warning: {
      container: 'bg-[var(--theme-warning-bg)] border-[var(--theme-border)] border-l-[var(--theme-warning)]',
      icon: <AlertTriangle className="w-4 h-4 shrink-0 text-[var(--theme-warning)]" aria-hidden="true" />,
    },
    success: {
      container: 'bg-[var(--theme-success-bg)] border-[var(--theme-border)] border-l-[var(--theme-success)]',
      icon: <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--theme-success)]" aria-hidden="true" />,
    },
  };

  const current = styles[variant];

  return (
    <aside
      role="note"
      aria-label={title}
      className={`border border-l-4 rounded-[2px] p-4 ${current.container}`}
    >
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5">{current.icon}</div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--theme-text)] m-0">{title}</p>
          <div className="mt-1 text-sm leading-relaxed text-[var(--theme-text)]">{children}</div>
        </div>
      </div>
    </aside>
  );
}
