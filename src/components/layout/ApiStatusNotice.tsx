import { Button } from '@/components/ui/Button';
import { useLocale } from '@/lib/i18n/useLocale';

export type ApiNoticeStatus = 'connecting' | 'snapshot' | 'hidden';

export interface ApiStatusNoticeProps {
  status: ApiNoticeStatus;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export function ApiStatusNotice({
  status,
  onRetry,
  onDismiss,
  className = '',
}: ApiStatusNoticeProps) {
  const { t } = useLocale();

  if (status === 'hidden') {
    return null;
  }

  const message =
    status === 'connecting' ? t('apiStatus.connecting') : t('apiStatus.usingSnapshot');

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-brand-cobalt/35 bg-bg-surface px-4 py-2.5 text-[13px] text-text-nav',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span>{message}</span>
      <div className="flex items-center gap-2">
        {onRetry ? (
          <Button variant="secondary" onClick={onRetry} className="px-3 py-1.5 text-[12px]">
            {t('apiStatus.retry')}
          </Button>
        ) : null}
        {onDismiss ? (
          <Button variant="ghost" onClick={onDismiss} className="px-2.5 py-1.5 text-[12px]">
            {t('apiStatus.dismiss')}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
