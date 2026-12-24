import { Card } from '@/components/ui/Card';
import { simulateTokenBucket } from '@/features/lab/rate-limiter/logic';
import { useLocale } from '@/lib/i18n/useLocale';

const SCENARIOS = [
  { key: 'profileDefault', requestRate: 12, bucketSize: 10, refillRate: 8 },
  { key: 'profileGenerous', requestRate: 10, bucketSize: 20, refillRate: 12 },
  { key: 'profileStrict', requestRate: 20, bucketSize: 6, refillRate: 6 },
] as const;

export function RateLimiterStaticSummary() {
  const { t } = useLocale();

  return (
    <Card className="flex min-w-0 flex-col gap-3">
      <h3 className="font-heading m-0 text-[18px] font-semibold text-text-primary">
        {t('lab.rateLimiter.staticTitle')}
      </h3>
      <p className="m-0 text-[13.5px] text-text-muted">{t('lab.rateLimiter.staticScenario')}</p>
      <p className="m-0 rounded-[8px] border border-border-card bg-bg-input px-3.5 py-2.5 font-mono text-[12px] text-text-tag">
        {t('lab.rateLimiter.staticFormula')}
      </p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-border-card text-text-muted">
              <th className="py-2 pr-3 font-semibold">{t('lab.rateLimiter.colSetting')}</th>
              <th className="py-2 pr-3 font-semibold">{t('lab.rateLimiter.colAccepted')}</th>
              <th className="py-2 pr-3 font-semibold">{t('lab.rateLimiter.colRejected')}</th>
              <th className="py-2 font-semibold">{t('lab.rateLimiter.colLatency')}</th>
            </tr>
          </thead>
          <tbody>
            {SCENARIOS.map((scenario) => {
              const result = simulateTokenBucket(scenario);
              return (
                <tr key={scenario.key} className="border-b border-border-subtle last:border-b-0">
                  <td className="py-2 pr-3 text-text-primary">
                    {t(`lab.rateLimiter.${scenario.key}`)}
                  </td>
                  <td className="py-2 pr-3 font-mono text-text-primary tabular-nums">
                    {result.totalAccepted}
                  </td>
                  <td className="py-2 pr-3 font-mono text-brand-rose tabular-nums">
                    {result.totalRejected}
                  </td>
                  <td className="py-2 font-mono text-text-muted tabular-nums">
                    {result.avgLatencyMs}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
