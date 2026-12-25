import { Link, useSearchParams } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Reveal } from '@/components/ui/Reveal';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { Tag } from '@/components/ui/Tag';
import { ContactForm } from '@/features/contact/ContactForm';
import { usePublicSettingsData } from '@/lib/api/usePublicData';
import { isStaticMode } from '@/lib/config/env';
import { useLocale } from '@/lib/i18n/useLocale';
import { useSeoMeta } from '@/lib/seo/useSeoMeta';
import { safeHttpUrl } from '@/lib/utils/format';

export function ContactPage() {
  const { locale, t, localizedPath } = useLocale();
  const [searchParams] = useSearchParams();
  const settings = usePublicSettingsData();
  const staticMode = isStaticMode();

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
  const availabilityKey = settings.profile?.availability ?? 'open';
  const requestedProject = searchParams.get('project')?.trim() || null;
  const requestedCategory = searchParams.get('category')?.trim() || null;
  const mailtoHref = (() => {
    if (!email) {
      return null;
    }
    const subject = requestedProject
      ? `NDA walkthrough request: ${requestedProject}`
      : requestedCategory === 'hiring'
        ? 'Hiring inquiry'
        : 'Project inquiry';
    return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  })();

  return (
    <section className="flex flex-col gap-6 pb-8">
      <div className="relative -mx-4 border-b border-border-subtle px-4 pb-8 sm:-mx-8 sm:px-8">
        <div
          aria-hidden="true"
          className="bg-swiss-grid pointer-events-none absolute inset-0 -top-8 mask-[radial-gradient(ellipse_70%_90%_at_25%_20%,#000_30%,transparent_100%)]"
        />
        <div className="relative flex flex-col gap-3">
          <Tag>{t('contact.eyebrow')}</Tag>
          <h1 className="font-heading m-0 text-[34px] font-bold leading-[1.1] tracking-[-0.03em] text-text-primary sm:text-[42px]">
            {t('contact.heading')}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.45fr_1fr] lg:gap-10">
        <Reveal>
          <Card className="p-6 sm:p-7">
            {staticMode ? (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <h2 className="font-heading m-0 text-[22px] font-semibold text-text-primary">
                    {t('contact.staticNoticeTitle')}
                  </h2>
                  <p className="m-0 text-[15px] leading-relaxed text-text-muted">
                    {t('contact.staticNoticeBody')}
                  </p>
                </div>

                {requestedProject ? (
                  <Chip className="w-fit">
                    {t('contact.staticNdaHint', { slug: requestedProject })}
                  </Chip>
                ) : null}

                <div className="flex flex-wrap gap-3 pt-1">
                  {mailtoHref ? (
                    <a href={mailtoHref} className={buttonClasses('primary')}>
                      {t('contact.staticEmailCta')}
                    </a>
                  ) : null}
                  {githubUrl ? (
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClasses(mailtoHref ? 'secondary' : 'primary')}
                    >
                      {t('home.github')}
                    </a>
                  ) : null}
                  {linkedinUrl ? (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClasses('secondary')}
                    >
                      {t('home.linkedin')}
                    </a>
                  ) : null}
                </div>

                <p className="m-0 border-t border-border-subtle pt-3 text-[13px] text-text-muted">
                  {t('contact.privacyLinkPrefix')}
                  <Link to={localizedPath('/privacy')}>{t('contact.privacyLinkText')}</Link>.
                </p>
              </div>
            ) : (
              <ContactForm />
            )}
          </Card>
        </Reveal>

        <Reveal delayMs={80} className="flex flex-col gap-4">
          <SpotlightCard variant="highlight" className="flex flex-col gap-3 p-6">
            <div className="flex flex-col gap-2 border-b border-border-control/70 pb-3">
              <strong className="font-heading text-[16px] font-semibold text-text-primary">
                {t('contact.directTitle')}
              </strong>
              <span className="inline-flex w-fit items-center gap-2 rounded-[6px] border border-border-control bg-bg-surface-alt px-2.5 py-1 font-mono text-[11px] font-medium text-text-nav">
                <span
                  aria-hidden="true"
                  className={
                    availabilityKey === 'open'
                      ? 'h-1.5 w-1.5 rounded-full bg-brand-signal'
                      : availabilityKey === 'limited'
                        ? 'h-1.5 w-1.5 rounded-full bg-amber-400'
                        : 'h-1.5 w-1.5 rounded-full bg-text-muted'
                  }
                />
                <span>{t(`availability.${availabilityKey}`)}</span>
              </span>
            </div>

            <p className="m-0 font-mono text-[13.5px] text-text-primary">
              {email ? (
                <a href={`mailto:${email}`}>{email}</a>
              ) : (
                <span className="text-text-muted">{t('contact.directEmailFallback')}</span>
              )}
            </p>

            <div className="flex flex-wrap gap-3 pt-1 text-[13.5px]">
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

            <span className="border-t border-border-subtle pt-3 font-mono text-[12px] text-text-muted">
              {t('contact.responseTime')}
            </span>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
