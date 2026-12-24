import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { useLocale } from '@/lib/i18n/useLocale';

export function Journey() {
  const { dictionary, t } = useLocale();

  return (
    <section className="flex flex-col gap-6 border-b border-border-subtle py-12 sm:py-14">
      <Reveal>
        <SectionHeading index="03">{t('home.journeyHeading')}</SectionHeading>
      </Reveal>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8">
        <div className="relative flex flex-col gap-4 pl-5 md:col-span-7">
          <span
            aria-hidden="true"
            className="absolute top-3 bottom-3 left-[7px] w-px bg-border-control"
          />
          {dictionary.home.experience.map((item, idx) => (
            <Reveal key={item.role} delayMs={idx * 70} className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-6 -left-[18px] z-10 h-2.5 w-2.5 rounded-full border-2 border-bg-page bg-brand-cobalt shadow-[0_0_0_3px_rgba(37,99,235,0.22)]"
              />
              <SpotlightCard className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <strong className="font-heading text-[16px] font-semibold text-text-primary">
                    {item.role}
                  </strong>
                  <span className="font-mono text-[12px] text-text-muted tabular-nums">
                    {item.period}
                  </span>
                </div>
                <p className="m-0 pt-0.5 text-[14px] leading-[1.6] text-text-muted">
                  {item.impact}
                </p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        <Reveal delayMs={100} className="md:col-span-5">
          <SpotlightCard variant="highlight" className="group flex h-fit flex-col gap-3">
            <div className="flex items-center justify-between border-b border-border-control/70 pb-3">
              <span className="font-mono text-[11px] font-semibold tracking-[0.05em] uppercase text-brand-signal">
                {dictionary.home.education.eyebrow}
              </span>
              <svg
                aria-hidden="true"
                width="36"
                height="16"
                viewBox="0 0 36 16"
                fill="none"
                className="text-text-tag transition-colors group-hover:text-brand-signal"
              >
                <path
                  d="M1 12h5l2.5-8 4 10 3-6 2.5 2H35"
                  pathLength={1}
                  className="trace-path"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <strong className="font-heading text-[17px] font-semibold leading-snug text-text-primary">
              {dictionary.home.education.degree}
            </strong>
            <span className="font-mono text-[12px] text-text-muted">
              {dictionary.home.education.institution}
            </span>
            <p className="m-0 pt-1 text-[14px] leading-[1.65] text-text-nav">
              {dictionary.home.education.bridge}
            </p>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
