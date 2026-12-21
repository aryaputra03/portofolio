import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { RateLimiterSim } from '@/features/lab/rate-limiter/RateLimiterSim';
import { RateLimiterStaticSummary } from '@/features/lab/rate-limiter/StaticSummary';
import { usePrefersReducedMotion } from '@/features/lab/shared/usePrefersReducedMotion';
import { ThresholdStaticSummary } from '@/features/lab/threshold-explorer/StaticSummary';
import { ThresholdExplorer } from '@/features/lab/threshold-explorer/ThresholdExplorer';
import { useLocale } from '@/lib/i18n/useLocale';
import { useSeoMeta } from '@/lib/seo/useSeoMeta';

export default function LabPage() {
  const { locale, t } = useLocale();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [showStatic, setShowStatic] = useState(prefersReducedMotion);

  useSeoMeta({
    title: t('seo.labTitle'),
    description: t('seo.labDescription'),
    locale,
    path: '/lab',
  });

  useEffect(() => {
    setShowStatic(prefersReducedMotion);
  }, [prefersReducedMotion]);

  return (
    <section className="flex flex-col gap-5 pb-6">
      <Tag>{t('pages.lab.eyebrow')}</Tag>
      <h1 className="m-0 flex items-center gap-2.5 text-[32px] font-semibold leading-[1.15] text-text-primary sm:text-[36px]">
        <span
          aria-hidden="true"
          className="bg-gradient-icon inline-block h-[18px] w-[18px] shrink-0 rounded-[5px]"
        />
        <span>{t('pages.lab.title')}</span>
      </h1>
      <p className="m-0 max-w-2xl text-text-muted">{t('pages.lab.description')}</p>

      {prefersReducedMotion ? (
        <div
          role="status"
          className="rounded-[10px] border border-border-card bg-bg-surface px-4 py-2.5 text-[13px] text-text-nav"
        >
          {t('lab.reducedMotionBanner')}
        </div>
      ) : null}

      <div>
        <Button variant="secondary" onClick={() => setShowStatic((prev) => !prev)}>
          {showStatic ? t('lab.showInteractive') : t('lab.showStatic')}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {showStatic ? (
          <>
            <RateLimiterStaticSummary />
            <ThresholdStaticSummary />
          </>
        ) : (
          <>
            <RateLimiterSim />
            <ThresholdExplorer />
          </>
        )}
      </div>

      <Card>
        <p className="m-0 text-[13px] text-text-muted">{t('lab.fallbackNote')}</p>
      </Card>
    </section>
  );
}
