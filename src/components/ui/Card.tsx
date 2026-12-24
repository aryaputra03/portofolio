import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant = 'default' | 'highlight' | 'restricted';

const BASE_CLASSES = 'rounded-[12px] p-5';

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'border border-border-card bg-bg-surface text-text-primary',
  highlight:
    'border border-border-secondary-btn/45 bg-gradient-card text-text-primary shadow-[0_1px_0_0_rgba(96,165,250,0.22)_inset]',
  restricted: 'border border-dashed border-border-placeholder bg-bg-surface/80 text-text-primary',
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
}

export function Card({ variant = 'default', className = '', children, ...props }: CardProps) {
  return (
    <div
      className={[BASE_CLASSES, VARIANT_CLASSES[variant], className].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}
