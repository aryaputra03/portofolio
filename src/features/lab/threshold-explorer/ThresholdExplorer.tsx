import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { RangeControl } from '@/features/lab/shared/RangeControl';
import {
  buildScoreHistogram,
  DEFAULT_THRESHOLD,
  evaluateThreshold,
  generateSyntheticDataset,
} from '@/features/lab/threshold-explorer/logic';
import { useLocale } from '@/lib/i18n/useLocale';

const CHART_WIDTH = 400;
const CHART_HEIGHT = 120;
const PAD_BOTTOM = 16;

// Precompute deterministic dataset once per lazy chunk load.
const DATASET = generateSyntheticDataset();
const HISTOGRAM = buildScoreHistogram(DATASET, 10);
const MAX_BIN = Math.max(1, ...HISTOGRAM.map((bin) => Math.max(bin.negatives, bin.positives)));

export function ThresholdExplorer() {
  const { t } = useLocale();
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD);

  const metrics = useMemo(() => evaluateThreshold(DATASET, threshold), [threshold]);

  const innerHeight = CHART_HEIGHT - PAD_BOTTOM - 10;
  const binSlot = CHART_WIDTH / HISTOGRAM.length;
  const halfBar = Math.max(6, binSlot / 2 - 4);
  const thresholdX = threshold * CHART_WIDTH;

  return (
    <Card className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="m-0 text-[16px] font-semibold text-text-primary">
          {t('lab.threshold.title')}
        </h3>
        <p className="m-0 text-[13px] text-text-muted">{t('lab.threshold.subtitle')}</p>
      </div>

      <RangeControl
        id="ml-threshold"
        label={t('lab.threshold.sliderLabel')}
        value={threshold}
        min={0}
        max={1}
        step={0.01}
        valueText={threshold.toFixed(2)}
        onChange={setThreshold}
      />

      <div className="rounded-[10px] border border-border-card bg-bg-input p-3">
        <svg
          role="img"
          aria-label={t('lab.threshold.chartAria')}
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="h-[120px] w-full"
        >
          <title>{t('lab.threshold.chartAria')}</title>
          <line
            x1="0"
            y1={CHART_HEIGHT - PAD_BOTTOM}
            x2={CHART_WIDTH}
            y2={CHART_HEIGHT - PAD_BOTTOM}
            stroke="#3A3660"
            strokeWidth="1"
          />
          {HISTOGRAM.map((bin, idx) => {
            const x = idx * binSlot + 2;
            const negH = (bin.negatives / MAX_BIN) * innerHeight;
            const posH = (bin.positives / MAX_BIN) * innerHeight;
            return (
              <g key={bin.start}>
                <rect
                  x={x}
                  y={CHART_HEIGHT - PAD_BOTTOM - negH}
                  width={halfBar}
                  height={negH}
                  rx="2"
                  fill="#7C63FF"
                  fillOpacity="0.8"
                />
                <rect
                  x={x + halfBar + 2}
                  y={CHART_HEIGHT - PAD_BOTTOM - posH}
                  width={halfBar}
                  height={posH}
                  rx="2"
                  fill="#F0587A"
                  fillOpacity="0.85"
                />
              </g>
            );
          })}
          <line
            x1={thresholdX}
            y1="2"
            x2={thresholdX}
            y2={CHART_HEIGHT - PAD_BOTTOM}
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
        </svg>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-[12px] text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-sm bg-[#7C63FF]" />
            {t('lab.threshold.legendNegative')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-sm bg-[#F0587A]" />
            {t('lab.threshold.legendPositive')}
          </span>
        </div>
      </div>

      <div aria-live="polite" aria-atomic="true" className="grid grid-cols-2 gap-2">
        <div className="flex h-[60px] flex-col items-center justify-center rounded-[8px] border border-border-secondary-btn/70 bg-bg-surface-alt">
          <span className="text-[11px] font-semibold text-text-tag">{t('lab.threshold.tp')}</span>
          <strong data-testid="cm-tp" className="font-mono text-[18px] text-white">
            {metrics.tp}
          </strong>
        </div>
        <div className="flex h-[60px] flex-col items-center justify-center rounded-[8px] border border-dashed border-brand-rose/70 bg-bg-surface-alt">
          <span className="text-[11px] font-semibold text-brand-rose">{t('lab.threshold.fp')}</span>
          <strong data-testid="cm-fp" className="font-mono text-[18px] text-white">
            {metrics.fp}
          </strong>
        </div>
        <div className="flex h-[60px] flex-col items-center justify-center rounded-[8px] border border-dashed border-brand-rose/70 bg-bg-surface-alt">
          <span className="text-[11px] font-semibold text-brand-rose">{t('lab.threshold.fn')}</span>
          <strong data-testid="cm-fn" className="font-mono text-[18px] text-white">
            {metrics.fn}
          </strong>
        </div>
        <div className="flex h-[60px] flex-col items-center justify-center rounded-[8px] border border-border-secondary-btn/70 bg-bg-surface-alt">
          <span className="text-[11px] font-semibold text-text-tag">{t('lab.threshold.tn')}</span>
          <strong data-testid="cm-tn" className="font-mono text-[18px] text-white">
            {metrics.tn}
          </strong>
        </div>
      </div>

      <div aria-live="polite" aria-atomic="true" className="flex flex-wrap gap-2">
        <Chip>{t('lab.threshold.precision', { value: metrics.precision.toFixed(2) })}</Chip>
        <Chip>{t('lab.threshold.recall', { value: metrics.recall.toFixed(2) })}</Chip>
        <Chip>{t('lab.threshold.f1', { value: metrics.f1.toFixed(2) })}</Chip>
      </div>
    </Card>
  );
}
