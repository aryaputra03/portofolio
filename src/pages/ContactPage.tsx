import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { ContactForm } from '@/features/contact/ContactForm';
import { usePublicSettingsData } from '@/lib/api/usePublicData';
import { useLocale } from '@/lib/i18n/useLocale';
import { useSeoMeta } from '@/lib/seo/useSeoMeta';
import { safeHttpUrl } from '@/lib/utils/format';

export function ContactPage() {
  const { locale, t } = useLocale();
  const settings = usePublicSettingsData();

  useSeoMeta({
    title: t('seo.contactTitle'),
    description: t('seo.contactDescription'),
    locale,
    path: '/contact',
  });

  const email =
    settings.profile?.contact_email && !settings.profile.contact_email.includes('TODO-owner')
      ? settings.profile.contact_email
      : null;
  const githubUrl = safeHttpUrl(settings.profile?.github_url);
  const linkedinUrl = safeHttpUrl(settings.profile?.linkedin_url);

  return (
    <section className="flex flex-col gap-5 pb-6">
      <Tag>{t('contact.eyebrow')}</Tag>
      <h1 className="m-0 flex items-center gap-2.5 text-[30px] font-semibold leading-[1.15] text-text-primary sm:text-[34px]">
        <span
          aria-hidden="true"
          className="bg-gradient-icon inline-block h-[18px] w-[18px] shrink-0 rounded-[5px]"
        />
        <span>{t('contact.heading')}</span>
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
        <ContactForm />

        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-2">
            <strong className="text-text-primary">{t('contact.directTitle')}</strong>
            <p className="m-0 text-text-primary">
              {email ? (
                <a href={`mailto:${email}`}>{email}</a>
              ) : (
                <span className="text-text-muted">{t('contact.directEmailFallback')}</span>
              )}
            </p>
            <div className="flex flex-wrap gap-3 text-[13px]">
              {githubUrl ? (
                <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                  {t('home.github')}
                </a>
              ) : (
                <span className="text-text-muted">{t('home.github')}</span>
              )}
              <span aria-hidden="true" className="text-text-muted">
                ·
              </span>
              {linkedinUrl ? (
                <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                  {t('home.linkedin')}
                </a>
              ) : (
                <span className="text-text-muted">{t('home.linkedin')}</span>
              )}
            </div>
            <span className="pt-1 text-[13px] text-text-muted">{t('contact.responseTime')}</span>
          </Card>
        </div>
      </div>
    </section>
  );
}
