import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Tag } from '@/components/ui/Tag';

export interface AdminPageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  backTo?: string;
  backLabel?: string;
  badge?: ReactNode;
  actions?: ReactNode;
}

/**
 * Unified Swiss Grid atmospheric header banner shared across all /admin pages
 * so the CMS matches the public Dark Bento + Swiss Grid identity (D8).
 */
export function AdminPageHeader({
  eyebrow,
  title,
  subtitle,
  backTo,
  backLabel,
  badge,
  actions,
}: AdminPageHeaderProps) {
  return (
    <div className="relative -mx-4 border-b border-border-subtle px-4 pb-6 pt-1 sm:-mx-6 sm:px-6">
      <div
        aria-hidden="true"
        className="bg-swiss-grid pointer-events-none absolute inset-0 -top-8 mask-[radial-gradient(ellipse_75%_95%_at_20%_15%,#000_25%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-8 h-32 w-64 rounded-full bg-brand-cobalt/10 blur-3xl"
      />

      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2.5">
          {backTo && backLabel ? (
            <Link
              to={backTo}
              className="group inline-flex w-fit items-center gap-1.5 font-mono text-[12px] text-text-muted no-underline transition-colors hover:text-text-accent"
            >
              <span
                aria-hidden="true"
                className="transition-transform duration-150 group-hover:-translate-x-0.5"
              >
                ←
              </span>
              <span>{backLabel}</span>
            </Link>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <Tag>{eyebrow}</Tag>
            {badge}
          </div>

          <h1 className="font-heading m-0 text-[30px] font-bold leading-[1.1] tracking-[-0.03em] text-text-primary sm:text-[36px]">
            {title}
          </h1>

          {subtitle ? (
            <p className="m-0 max-w-2xl text-[14px] text-text-muted">{subtitle}</p>
          ) : null}
        </div>

        {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
      </div>
    </div>
  );
}
