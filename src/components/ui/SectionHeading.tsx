import type { HTMLAttributes, ReactNode } from 'react';

export interface SectionHeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Optional Swiss numeric index prefix, e.g. "01", "02". */
  index?: string;
  children: ReactNode;
}

export function SectionHeading({ index, className = '', children, ...props }: SectionHeadingProps) {
  return (
    <h2
      className={[
        'font-heading m-0 flex items-center gap-3 text-[24px] font-semibold leading-tight tracking-[-0.02em] text-text-primary sm:text-[26px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {index ? (
        <span
          aria-hidden="true"
          className="inline-flex h-6 items-center rounded-[4px] border border-border-control bg-bg-surface-alt px-1.5 font-mono text-[11px] font-medium text-brand-signal tabular-nums"
        >
          {index}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="inline-block h-5 w-[3px] shrink-0 rounded-full bg-brand-cobalt"
        />
      )}
      <span>{children}</span>
    </h2>
  );
}
