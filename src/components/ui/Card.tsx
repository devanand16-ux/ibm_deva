import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
  subtle?: boolean;
  children: ReactNode;
}

export function Card({
  glass = false,
  subtle = false,
  className = '',
  children,
  ...props
}: CardProps) {
  const baseClass = glass ? 'cv-glass-card' : subtle ? 'cv-card-subtle' : 'cv-card';
  return (
    <div className={`${baseClass} p-5 ${className}`} {...props}>
      {children}
    </div>
  );
}
