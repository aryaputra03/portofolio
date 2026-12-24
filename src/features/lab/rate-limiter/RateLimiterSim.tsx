import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import {
  DEFAULT_RATE_LIMITER_PARAMS,
  simulateTokenBucket,
} from '@/features/lab/rate-limiter/logic';
import { RangeControl } from '@/features/lab/shared/RangeControl';
import { useLocale } from '@/lib/i18n/useLocale';

const CHART_WIDTH = 400;
const CHART_HEIGHT = 150;
const PAD_BOTTOM = 16;

export function RateLimiterSim() {
  const { t } = useLocale();
  const [requestRate, setRequestRate] = useState(DEFAULT_RATE_LIMITER_PARAMS.requestRate);
  const [bucketSize, setBucketSize] = useState(DEFAULT_RATE_LIMITER_PARAMS.bucketSize);
  const [refillRate, setRefillRate] = useState(DEFAULT_RATE_LIMITER_PARAMS.refillRate);

  const result = useMemo(
    () => simulateTokenBucket({ requestRate, bucketSize, refillRate }),
    [requestRate, bucketSize, refillRate],
  );

  const handleReset = () => {
    setRequestRate(DEFAULT_RATE_LIMITER_PARAMS.requestRate);
    setBucketSize(DEFAULT_RATE_LIMITER_PARAMS.bucketSize);
    setRefillRate(DEFAULT_RATE_LIMITER_PARAMS.refillRate);
  };

  const innerHeight = CHART_HEIGHT - PAD_BOTTOM - 10;
  const barSlot = CHART_WIDTH / result.ticks.length;
  const barWidth = Math.max(6, barSlot - 4);

  return (
    <Card className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="font-heading m-0 text-[18px] font-semibold text-text-primary">
          {t('lab.rateLimiter.title')}
        </h3>
        <p className="m-0 text-[13px] text-text-muted">{t('lab.rateLimiter.subtitle')}</p>
      </div>

      <div className="flex flex-col gap-3">
        <RangeControl
          id="rl-request-rate"
          label={t('lab.rateLimiter.requestRate')}
          value={requestRate}
          min={1}
          max={30}
          valueText={t('lab.rateLimiter.requestRateUnit', { value: requestRate })}
          onChange={setRequestRate}
        />
        <RangeControl
          id="rl-bucket-size"
          label={t('lab.rateLimiter.bucketSize')}
          value={bucketSize}
          min={1}
          max={40}
          valueText={t('lab.rateLimiter.bucketSizeUnit', { value: bucketSize })}
          onChange={setBucketSize}
        />
        <RangeControl
          id="rl-refill-rate"
          label={t('lab.rateLimiter.refillRate')}
          value={refillRate}
          min={1}
          max={25}
          valueText={t('lab.rateLimiter.refillRateUnit', { value: refillRate })}
          onChange={setRefillRate}
        />
      </div>

      <div className="rounded-[8px] border border-border-card bg-bg-input p-3.5">
        <svg
          role="img"
          aria-label={t('lab.rateLimiter.chartAria')}
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="h-[150px] w-full"
        >
          <title>{t('lab.rateLimiter.chartAria')}</title>
          <line
            x1="0"
            y1={CHART_HEIGHT - PAD_BOTTOM}
            x2={CHART_WIDTH}
            y2={CHART_HEIGHT - PAD_BOTTOM}
            stroke="#303A52"
            strokeWidth="1"
          />
          {result.ticks.map((tick, idx) => {
            const acceptedH = (tick.accepted / result.maxSecondTotal) * innerHeight;
            const rejectedH = (tick.rejected / result.maxSecondTotal) * innerHeight;
            const x = idx * barSlot + 2;
            const acceptedY = CHART_HEIGHT - PAD_BOTTOM - acceptedH;
            const rejectedY = acceptedY - rejectedH;

            return (
              <g key={tick.second}>
                <rect
                  x={x}
                  y={acceptedY}
                  width={barWidth}
                  height={acceptedH}
                  rx="2"
                  fill="#3B82F6"
                  className="lab-bar"
                />
                {rejectedH > 0 ? (
                  <rect
                    x={x}
                    y={rejectedY}
                    width={barWidth}
                    height={rejectedH}
                    rx="2"
                    fill="#F87171"
                    className="lab-bar"
                  />
                ) : null}
              </g>
            );
          })}
        </svg>

        <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-[11.5px] text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-sm bg-[#3B82F6]" />
            {t('lab.rateLimiter.legendAccepted')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-sm bg-[#F87171]" />
            {t('lab.rateLimiter.legendRejected')}
          </span>
        </div>
      </div>

      <div aria-live="polite" aria-atomic="true" className="flex flex-wrap gap-2">
        <Chip>{t('lab.rateLimiter.accepted', { count: result.totalAccepted })}</Chip>
        <Chip>{t('lab.rateLimiter.rejected', { count: result.totalRejected })}</Chip>
        <Chip>{t('lab.rateLimiter.latency', { ms: result.avgLatencyMs })}</Chip>
      </div>

      <div>
        <Button variant="secondary" onClick={handleReset}>
          {t('lab.rateLimiter.reset')}
        </Button>
      </div>
    </Card>
  );
}
