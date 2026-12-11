import type { ReactNode } from 'react';

export type BadgeVariant = 'neutral' | 'purple' | 'blue' | 'teal' | 'warning' | 'danger';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const BADGE_CLASSES: Readonly<Record<BadgeVariant, string>> = {
  neutral:
    'border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] text-[var(--cv-text-secondary)]',
  purple: 'border-[#7048E8]/35 bg-[#7048E8]/15 text-[#7048E8] dark:text-[#C4B5FD]',
  blue: 'border-[#367BFA]/35 bg-[#367BFA]/15 text-[#2563EB] dark:text-[#93C5FD]',
  teal: 'border-[#13C6B1]/35 bg-[#13C6B1]/15 text-[#0F9F8E] dark:text-[#5EEAD4]',
  warning: 'border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-300',
  danger: 'border-rose-500/35 bg-rose-500/15 text-rose-700 dark:text-rose-300',
};

export function Badge({ variant = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
