import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { Tag } from '@/components/ui/Tag';
import { useLocale } from '@/lib/i18n/useLocale';
import { useSeoMeta } from '@/lib/seo/useSeoMeta';

export function PrivacyPage() {
  const { dictionary, locale, t, localizedPath } = useLocale();
  const privacy = dictionary.privacy;

  useSeoMeta({
    title: t('seo.privacyTitle'),
    description: t('seo.privacyDescription'),
    locale,
    path: '/privacy',
  });

  return (
    <article className="flex max-w-3xl flex-col gap-6 pb-8">
      <div className="relative -mx-4 border-b border-border-subtle px-4 pb-6 sm:-mx-8 sm:px-8">
        <div
          aria-hidden="true"
          className="bg-swiss-grid pointer-events-none absolute inset-0 -top-8 mask-[radial-gradient(ellipse_70%_90%_at_25%_20%,#000_30%,transparent_100%)]"
        />
        <div className="relative flex flex-col gap-3">
          <Tag>{privacy.eyebrow}</Tag>
          <h1 className="font-heading m-0 text-[34px] font-bold leading-[1.1] tracking-[-0.03em] text-text-primary sm:text-[40px]">
            {privacy.title}
          </h1>
          <p className="m-0 font-mono text-[12px] text-text-muted">{privacy.updatedLabel}</p>
          <p className="m-0 text-[15.5px] leading-[1.65] text-text-nav">{privacy.summary}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {privacy.sections.map((section, idx) => (
          <Reveal key={section.heading} delayMs={idx * 45}>
            <SpotlightCard interactive={false} className="flex flex-col gap-3 p-6">
              <SectionHeading>{section.heading}</SectionHeading>
              <ul className="m-0 flex list-disc flex-col gap-2 pl-5 text-[14.5px] leading-[1.65] text-text-nav">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <ButtonLink to={localizedPath('/contact')} variant="secondary">
          {privacy.contactCta}
        </ButtonLink>
        <ButtonLink to={localizedPath('/')} variant="ghost">
          {t('common.backHome')}
        </ButtonLink>
      </div>
    </article>
  );
}
