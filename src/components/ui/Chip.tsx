import type { HTMLAttributes, ReactNode } from 'react';

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
}

export function Chip({ className = '', children, ...props }: ChipProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-[12px] border border-border-control bg-bg-surface-alt px-2.5 py-0.5 text-[12px] text-text-nav',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </span>
  );
}
