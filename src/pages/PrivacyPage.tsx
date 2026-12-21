import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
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
      <div className="flex flex-col gap-3 border-b border-border-subtle pb-6">
        <Tag>{privacy.eyebrow}</Tag>
        <h1 className="m-0 text-[32px] font-semibold leading-[1.15] text-text-primary sm:text-[36px]">
          {privacy.title}
        </h1>
        <p className="m-0 text-[13px] text-text-muted">{privacy.updatedLabel}</p>
        <p className="m-0 text-[15px] leading-relaxed text-text-nav">{privacy.summary}</p>
      </div>

      <div className="flex flex-col gap-4">
        {privacy.sections.map((section) => (
          <Card key={section.heading} className="flex flex-col gap-3 p-6">
            <SectionHeading>{section.heading}</SectionHeading>
            <ul className="m-0 flex list-disc flex-col gap-2 pl-5 text-[14px] leading-relaxed text-text-nav">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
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
