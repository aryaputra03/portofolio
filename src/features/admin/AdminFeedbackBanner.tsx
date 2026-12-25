export interface AdminFeedbackBannerProps {
  kind: 'ok' | 'err' | 'warn';
  text: string;
}

export function AdminFeedbackBanner({ kind, text }: AdminFeedbackBannerProps) {
  const styles =
    kind === 'err'
      ? 'border-brand-rose/50 bg-brand-rose/8 text-brand-rose'
      : kind === 'warn'
        ? 'border-amber-400/45 bg-amber-400/8 text-amber-200'
        : 'border-brand-signal/40 bg-brand-signal/8 text-text-primary';

  return (
    <div
      role={kind === 'err' ? 'alert' : 'status'}
      className={[
        'page-enter flex items-center gap-2.5 rounded-[10px] border px-4 py-3 text-[13px] font-medium',
        styles,
      ].join(' ')}
    >
      {kind === 'ok' ? (
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0 text-brand-signal"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
      )}
      <span>{text}</span>
    </div>
  );
}
