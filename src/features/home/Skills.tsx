import { Chip } from '@/components/ui/Chip';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { useLocale } from '@/lib/i18n/useLocale';

const SKILL_GROUPS = [
  { index: '01', titleKey: 'domains.software-engineering', listKey: 'software' },
  { index: '02', titleKey: 'domains.data-science', listKey: 'data' },
  { index: '03', titleKey: 'domains.control-systems', listKey: 'control' },
] as const;

function SkillIcon({ kind }: { kind: 'software' | 'data' | 'control' }) {
  if (kind === 'software') {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
      </svg>
    );
  }
  if (kind === 'data') {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12h3l2.5-6 4 12 3-8 2 2H21" />
    </svg>
  );
}

export function Skills() {
  const { dictionary, t } = useLocale();

  return (
    <section className="flex flex-col gap-6 border-b border-border-subtle py-12 sm:py-14">
      <Reveal>
        <SectionHeading index="02">{t('home.skillsHeading')}</SectionHeading>
      </Reveal>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {SKILL_GROUPS.map((group, idx) => (
          <Reveal key={group.listKey} delayMs={idx * 60}>
            <SpotlightCard className="group flex h-full flex-col gap-4">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-border-control bg-bg-surface-alt text-text-tag transition-colors duration-200 group-hover:border-brand-cobalt/70 group-hover:text-white">
                  <SkillIcon kind={group.listKey} />
                </div>
                <span className="font-mono text-[11px] font-medium text-text-muted tabular-nums">
                  {group.index}
                </span>
              </div>

              <h3 className="font-heading m-0 text-[17px] font-semibold text-text-primary">
                {t(group.titleKey)}
              </h3>

              <div className="flex flex-wrap gap-2">
                {dictionary.home.skills[group.listKey].map((skill) => (
                  <Chip
                    key={skill}
                    className="transition-colors duration-150 hover:border-border-secondary-btn/70 hover:text-white"
                  >
                    {skill}
                  </Chip>
                ))}
              </div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
