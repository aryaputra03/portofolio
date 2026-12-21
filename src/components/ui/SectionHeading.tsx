import type { HTMLAttributes, ReactNode } from 'react';

export interface SectionHeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
}

export function SectionHeading({ className = '', children, ...props }: SectionHeadingProps) {
  return (
    <h2
      className={[
        'm-0 flex items-center gap-2.5 text-[22px] font-semibold leading-tight text-text-primary',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      <span
        aria-hidden="true"
        className="bg-gradient-icon inline-block h-[18px] w-[18px] shrink-0 rounded-[5px]"
      />
      <span>{children}</span>
    </h2>
  );
}
