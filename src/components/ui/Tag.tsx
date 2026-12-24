import type { HTMLAttributes, ReactNode } from 'react';

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
}

export function Tag({ className = '', children, ...props }: TagProps) {
  return (
    <span
      className={[
        'inline-flex w-fit items-center rounded-[4px] border border-brand-cobalt/30 bg-bg-tag px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.04em] uppercase text-text-tag',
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
