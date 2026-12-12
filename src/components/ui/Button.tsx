import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const sizeStyles: Record<'sm' | 'md' | 'lg', string> = {
    sm: 'h-8 px-2.5 text-xs',
    md: 'h-9 px-3.5 text-sm',
    lg: 'h-11 px-5 text-sm',
  };

  const variantStyles: Record<'primary' | 'secondary' | 'ghost' | 'outline', string> = {
    primary:
      'bg-[var(--theme-accent-bg)] text-[var(--theme-accent-ink)] border border-[var(--theme-accent-bg)] hover:bg-[var(--theme-accent-hover)] font-medium',
    secondary:
      'bg-[var(--theme-elevation-50)] text-[var(--theme-text)] border border-[var(--theme-border-strong)] hover:bg-[var(--theme-elevation-100)] font-medium',
    outline:
      'bg-transparent text-[var(--theme-text)] border border-[var(--theme-border-strong)] hover:bg-[var(--theme-elevation-50)] font-medium',
    ghost:
      'bg-transparent text-[var(--theme-muted)] border border-transparent hover:text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)]',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[2px] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
