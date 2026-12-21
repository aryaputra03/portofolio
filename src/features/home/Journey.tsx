import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useLocale } from '@/lib/i18n/useLocale';

export function Journey() {
  const { dictionary, t } = useLocale();

  return (
    <section className="flex flex-col gap-4 border-b border-border-subtle py-10">
      <SectionHeading>{t('home.journeyHeading')}</SectionHeading>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        <div className="flex flex-col gap-4">
          {dictionary.home.experience.map((item) => (
            <Card key={item.role} className="flex flex-col gap-1">
              <strong className="text-text-primary">{item.role}</strong>
              <span className="text-[13px] text-text-muted">{item.period}</span>
              <p className="m-0 pt-1 text-[13px] text-text-muted">{item.impact}</p>
            </Card>
          ))}
        </div>

        <Card className="flex h-fit flex-col gap-1.5">
          <strong className="text-text-primary">{dictionary.home.education.degree}</strong>
          <span className="text-[13px] text-text-muted">
            {dictionary.home.education.institution}
          </span>
          <p className="m-0 pt-2 text-[14px] leading-relaxed text-text-primary">
            {dictionary.home.education.bridge}
          </p>
        </Card>
      </div>
    </section>
  );
}
