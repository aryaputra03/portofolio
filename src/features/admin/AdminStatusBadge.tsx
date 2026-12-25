export type AdminBadgeTone =
  | 'draft'
  | 'public'
  | 'restricted'
  | 'new'
  | 'replied'
  | 'scheduled'
  | 'archived'
  | 'open'
  | 'limited'
  | 'closed';

const TONE_CLASSES: Record<AdminBadgeTone, { wrap: string; dot: string }> = {
  public: {
    wrap: 'border-brand-signal/35 bg-brand-signal/10 text-brand-signal',
    dot: 'bg-brand-signal',
  },
  replied: {
    wrap: 'border-brand-signal/35 bg-brand-signal/10 text-brand-signal',
    dot: 'bg-brand-signal',
  },
  open: {
    wrap: 'border-brand-signal/35 bg-brand-signal/10 text-brand-signal',
    dot: 'bg-brand-signal',
  },
  restricted: {
    wrap: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
    dot: 'bg-amber-400',
  },
  scheduled: {
    wrap: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
    dot: 'bg-amber-400',
  },
  limited: {
    wrap: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
    dot: 'bg-amber-400',
  },
  new: {
    wrap: 'border-border-secondary-btn/50 bg-brand-cobalt/15 text-text-tag',
    dot: 'bg-brand-violet',
  },
  draft: {
    wrap: 'border-border-control bg-bg-surface-alt text-text-muted',
    dot: 'bg-text-muted',
  },
  archived: {
    wrap: 'border-border-control bg-bg-surface-alt text-text-muted',
    dot: 'bg-text-muted',
  },
  closed: {
    wrap: 'border-border-control bg-bg-surface-alt text-text-muted',
    dot: 'bg-text-muted',
  },
};

export interface AdminStatusBadgeProps {
  tone: AdminBadgeTone;
  label: string;
}

export function AdminStatusBadge({ tone, label }: AdminStatusBadgeProps) {
  const style = TONE_CLASSES[tone];
  return (
    <span
      className={[
        'inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-[0.02em] whitespace-nowrap',
        style.wrap,
      ].join(' ')}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      <span>{label}</span>
    </span>
  );
}
