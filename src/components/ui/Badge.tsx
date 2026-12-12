import React from 'react';

export interface BadgeProps {
  tone?: 'neutral' | 'accent' | 'success' | 'warning';
  className?: string;
  children: React.ReactNode;
}

export function Badge({ tone = 'neutral', className = '', children }: BadgeProps) {
  const tones: Record<'neutral' | 'accent' | 'success' | 'warning', string> = {
    neutral:
      'bg-[var(--theme-elevation-50)] text-[var(--theme-text)] border-[var(--theme-border-strong)]',
    accent:
      'bg-[var(--theme-info-bg)] text-[var(--theme-text)] border-[var(--theme-accent)]',
    success:
      'bg-[var(--theme-success-bg)] text-[var(--theme-text)] border-[var(--theme-success)]',
    warning:
      'bg-[var(--theme-warning-bg)] text-[var(--theme-text)] border-[var(--theme-warning)]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono-code font-medium border rounded-[2px] whitespace-nowrap ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
