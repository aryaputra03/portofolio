import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useLocale } from '@/lib/i18n/useLocale';

const SKILL_GROUPS = [
  { titleKey: 'domains.software-engineering', listKey: 'software' },
  { titleKey: 'domains.data-science', listKey: 'data' },
  { titleKey: 'domains.control-systems', listKey: 'control' },
] as const;

export function Skills() {
  const { dictionary, t } = useLocale();

  return (
    <section className="flex flex-col gap-4 border-b border-border-subtle py-10">
      <SectionHeading>{t('home.skillsHeading')}</SectionHeading>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {SKILL_GROUPS.map((group) => (
          <Card key={group.listKey} className="flex flex-col gap-3">
            <h3 className="m-0 text-[16px] font-semibold text-text-primary">{t(group.titleKey)}</h3>
            <div className="flex flex-wrap gap-2">
              {dictionary.home.skills[group.listKey].map((skill) => (
                <Chip key={skill}>{skill}</Chip>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
