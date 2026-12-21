import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant = 'default' | 'highlight' | 'restricted';

const BASE_CLASSES = 'rounded-[10px] p-[18px]';

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'border border-border-card bg-bg-surface text-text-primary',
  highlight: 'bg-gradient-card border-0 text-white',
  restricted: 'border border-dashed border-border-placeholder bg-bg-surface text-text-primary',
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
