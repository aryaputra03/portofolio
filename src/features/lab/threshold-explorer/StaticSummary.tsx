import { Card } from '@/components/ui/Card';
import {
  evaluateThreshold,
  generateSyntheticDataset,
} from '@/features/lab/threshold-explorer/logic';
import { useLocale } from '@/lib/i18n/useLocale';

const SAMPLE_DATA = generateSyntheticDataset();
const EXAMPLE_THRESHOLDS = [0.3, 0.5, 0.7] as const;

export function ThresholdStaticSummary() {
  const { t } = useLocale();

  return (
    <Card className="flex min-w-0 flex-col gap-3">
      <h3 className="font-heading m-0 text-[18px] font-semibold text-text-primary">
        {t('lab.threshold.staticTitle')}
      </h3>
      <p className="m-0 text-[13.5px] text-text-muted">{t('lab.threshold.staticScenario')}</p>
      <p className="m-0 rounded-[8px] border border-border-card bg-bg-input px-3.5 py-2.5 font-mono text-[12px] text-text-tag">
        {t('lab.threshold.staticFormula')}
      </p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-border-card text-text-muted">
              <th className="py-2 pr-3 font-semibold">{t('lab.threshold.colThreshold')}</th>
              <th className="py-2 pr-3 font-semibold">{t('lab.threshold.colPrecision')}</th>
              <th className="py-2 pr-3 font-semibold">{t('lab.threshold.colRecall')}</th>
              <th className="py-2 font-semibold">{t('lab.threshold.colF1')}</th>
            </tr>
          </thead>
          <tbody>
            {EXAMPLE_THRESHOLDS.map((th) => {
              const m = evaluateThreshold(SAMPLE_DATA, th);
              return (
                <tr key={th} className="border-b border-border-subtle last:border-b-0">
                  <td className="py-2 pr-3 font-mono text-text-primary tabular-nums">
                    {th.toFixed(2)}
                  </td>
                  <td className="py-2 pr-3 font-mono text-text-primary tabular-nums">
                    {m.precision.toFixed(2)}
                  </td>
                  <td className="py-2 pr-3 font-mono text-text-primary tabular-nums">
                    {m.recall.toFixed(2)}
                  </td>
                  <td className="py-2 font-mono text-text-tag tabular-nums">{m.f1.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
