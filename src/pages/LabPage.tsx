import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Reveal } from '@/components/ui/Reveal';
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
    <section className="flex flex-col gap-6 pb-8">
      <div className="relative -mx-4 border-b border-border-subtle px-4 pb-8 sm:-mx-8 sm:px-8">
        <div
          aria-hidden="true"
          className="bg-swiss-grid pointer-events-none absolute inset-0 -top-8 mask-[radial-gradient(ellipse_75%_90%_at_30%_20%,#000_30%,transparent_100%)]"
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3">
            <Tag>{t('pages.lab.eyebrow')}</Tag>
            <h1 className="font-heading m-0 text-[34px] font-bold leading-[1.1] tracking-[-0.03em] text-text-primary sm:text-[42px]">
              {t('pages.lab.title')}
            </h1>
            <p className="m-0 max-w-2xl text-[15px] leading-[1.6] text-text-muted">
              {t('pages.lab.description')}
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => setShowStatic((prev) => !prev)}
            className="shrink-0"
          >
            {showStatic ? t('lab.showInteractive') : t('lab.showStatic')}
          </Button>
        </div>
      </div>

      {prefersReducedMotion ? (
        <div
          role="status"
          className="rounded-[10px] border border-brand-signal/35 bg-bg-surface px-4 py-3 font-mono text-[12.5px] text-text-nav"
        >
          {t('lab.reducedMotionBanner')}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {showStatic ? (
          <>
            <Reveal>
              <RateLimiterStaticSummary />
            </Reveal>
            <Reveal delayMs={70}>
              <ThresholdStaticSummary />
            </Reveal>
          </>
        ) : (
          <>
            <Reveal>
              <RateLimiterSim />
            </Reveal>
            <Reveal delayMs={70}>
              <ThresholdExplorer />
            </Reveal>
          </>
        )}
      </div>

      <Card className="bg-bg-surface/70">
        <p className="m-0 font-mono text-[12px] text-text-muted">{t('lab.fallbackNote')}</p>
      </Card>
    </section>
  );
}
