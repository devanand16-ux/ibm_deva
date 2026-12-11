import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'teal' | 'danger' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

const VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary: 'cv-gradient-btn',
  secondary:
    'border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] text-[var(--cv-text-primary)] hover:bg-[var(--cv-surface-alt)]',
  teal: 'bg-[#13C6B1] text-[#10172A] hover:brightness-110 shadow-md shadow-[#13C6B1]/20',
  danger:
    'border border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-300 hover:bg-rose-500/25',
  ghost:
    'text-[var(--cv-text-secondary)] hover:bg-[var(--cv-surface-alt)] hover:text-[var(--cv-text-primary)]',
};

export function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  ref,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
