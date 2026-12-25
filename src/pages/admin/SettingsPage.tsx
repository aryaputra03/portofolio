import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Field';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { AdminFeedbackBanner } from '@/features/admin/AdminFeedbackBanner';
import { AdminPageHeader } from '@/features/admin/AdminPageHeader';
import { AdminStatusBadge } from '@/features/admin/AdminStatusBadge';
import {
  downloadAdminExport,
  getAdminSettings,
  updateAdminSetting,
} from '@/lib/api/endpoints/admin';
import { translateApiError } from '@/lib/api/errors';
import type { ExportFormat, ExportResource } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';

const SYNC_COMMAND = 'SNAPSHOT_API_URL=http://127.0.0.1:8000 npm run sync:static';

function DownloadIcon() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-text-tag"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export function SettingsPage() {
  const { t } = useLocale();
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [copiedSync, setCopiedSync] = useState(false);

  const [cvEnUrl, setCvEnUrl] = useState('');
  const [cvEnVersion, setCvEnVersion] = useState('1');
  const [cvEnUpdated, setCvEnUpdated] = useState('2026-12-21');
  const [cvIdUrl, setCvIdUrl] = useState('');
  const [cvIdVersion, setCvIdVersion] = useState('1');
  const [cvIdUpdated, setCvIdUpdated] = useState('2026-12-21');
  const [savingCv, setSavingCv] = useState(false);

  const [availability, setAvailability] = useState<'open' | 'limited' | 'closed'>('open');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    getAdminSettings({ signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) {
          return;
        }
        const cv = res.data.cv;
        if (cv?.en) {
          setCvEnUrl(cv.en.url ?? '');
          setCvEnVersion(cv.en.version ?? '1');
          setCvEnUpdated(cv.en.updated_at ?? '2026-12-21');
        }
        if (cv?.id) {
          setCvIdUrl(cv.id.url ?? '');
          setCvIdVersion(cv.id.version ?? '1');
          setCvIdUpdated(cv.id.updated_at ?? '2026-12-21');
        }
        const profile = res.data.profile;
        if (profile) {
          setAvailability(profile.availability ?? 'open');
          setGithubUrl(profile.github_url ?? '');
          setLinkedinUrl(profile.linkedin_url ?? '');
          setContactEmail(profile.contact_email ?? '');
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setFeedback({ kind: 'err', text: translateApiError(err, t) });
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [t]);

  const handleSaveCv = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingCv(true);
    setFeedback(null);
    try {
      await updateAdminSetting('cv', {
        en: { url: cvEnUrl.trim(), version: cvEnVersion.trim(), updated_at: cvEnUpdated.trim() },
        id: { url: cvIdUrl.trim(), version: cvIdVersion.trim(), updated_at: cvIdUpdated.trim() },
      });
      setFeedback({ kind: 'ok', text: t('admin.common.saved') });
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    } finally {
      setSavingCv(false);
    }
  };

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingProfile(true);
    setFeedback(null);
    try {
      await updateAdminSetting('profile', {
        availability,
        github_url: githubUrl.trim(),
        linkedin_url: linkedinUrl.trim(),
        contact_email: contactEmail.trim(),
      });
      setFeedback({ kind: 'ok', text: t('admin.common.saved') });
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleExport = async (resource: ExportResource, format: ExportFormat) => {
    setFeedback(null);
    try {
      await downloadAdminExport(resource, format);
      setFeedback({ kind: 'ok', text: t('admin.settings.exportSuccess') });
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    }
  };

  const handleCopySync = async () => {
    try {
      await navigator.clipboard?.writeText(SYNC_COMMAND);
      setCopiedSync(true);
      window.setTimeout(() => setCopiedSync(false), 1800);
    } catch {
      // Clipboard unavailable in restricted browser contexts.
    }
  };

  if (loading) {
    return (
      <p role="status" className="py-6 font-mono text-[13px] text-text-muted">
        {t('common.loading')}
      </p>
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <AdminPageHeader eyebrow={t('admin.settings.eyebrow')} title={t('admin.settings.title')} />

      {feedback ? <AdminFeedbackBanner kind={feedback.kind} text={feedback.text} /> : null}

      <Reveal>
        <SpotlightCard className="p-6">
          <form onSubmit={handleSaveCv} className="flex flex-col gap-5">
            <SectionHeading index="01">{t('admin.settings.cvTitle')}</SectionHeading>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Field id="cv-en-url" label={t('admin.settings.cvEnUrl')} className="md:col-span-2">
                <Input
                  id="cv-en-url"
                  type="url"
                  value={cvEnUrl}
                  onChange={(e) => setCvEnUrl(e.target.value)}
                  required
                  className="font-mono text-[13px]"
                />
              </Field>
              <Field id="cv-en-ver" label={t('admin.settings.cvEnVersion')}>
                <Input
                  id="cv-en-ver"
                  value={cvEnVersion}
                  onChange={(e) => setCvEnVersion(e.target.value)}
                  required
                  className="font-mono text-[13px]"
                />
              </Field>
              <Field id="cv-en-date" label={t('admin.settings.cvEnUpdated')}>
                <Input
                  id="cv-en-date"
                  value={cvEnUpdated}
                  onChange={(e) => setCvEnUpdated(e.target.value)}
                  placeholder="2026-12-21"
                  required
                  className="font-mono text-[13px]"
                />
              </Field>

              <Field id="cv-id-url" label={t('admin.settings.cvIdUrl')} className="md:col-span-2">
                <Input
                  id="cv-id-url"
                  type="url"
                  value={cvIdUrl}
                  onChange={(e) => setCvIdUrl(e.target.value)}
                  required
                  className="font-mono text-[13px]"
                />
              </Field>
              <Field id="cv-id-ver" label={t('admin.settings.cvIdVersion')}>
                <Input
                  id="cv-id-ver"
                  value={cvIdVersion}
                  onChange={(e) => setCvIdVersion(e.target.value)}
                  required
                  className="font-mono text-[13px]"
                />
              </Field>
              <Field id="cv-id-date" label={t('admin.settings.cvIdUpdated')}>
                <Input
                  id="cv-id-date"
                  value={cvIdUpdated}
                  onChange={(e) => setCvIdUpdated(e.target.value)}
                  placeholder="2026-12-21"
                  required
                  className="font-mono text-[13px]"
                />
              </Field>
            </div>

            <div>
              <Button type="submit" variant="primary" disabled={savingCv}>
                {savingCv ? t('admin.common.saving') : t('admin.common.save')}
              </Button>
            </div>
          </form>
        </SpotlightCard>
      </Reveal>

      <Reveal delayMs={50}>
        <SpotlightCard className="p-6">
          <form onSubmit={handleSaveProfile} className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SectionHeading index="02">{t('admin.settings.profileTitle')}</SectionHeading>
              <AdminStatusBadge
                tone={availability}
                label={t(
                  availability === 'open'
                    ? 'admin.settings.availabilityOpen'
                    : availability === 'limited'
                      ? 'admin.settings.availabilityLimited'
                      : 'admin.settings.availabilityClosed',
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field id="prof-avail" label={t('admin.settings.availability')}>
                <Select
                  id="prof-avail"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value as 'open' | 'limited' | 'closed')}
                >
                  <option value="open">{t('admin.settings.availabilityOpen')}</option>
                  <option value="limited">{t('admin.settings.availabilityLimited')}</option>
                  <option value="closed">{t('admin.settings.availabilityClosed')}</option>
                </Select>
              </Field>

              <Field id="prof-email" label={t('admin.settings.contactEmail')}>
                <Input
                  id="prof-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  required
                  className="font-mono text-[13px]"
                />
              </Field>

              <Field id="prof-github" label={t('admin.settings.githubUrl')}>
                <Input
                  id="prof-github"
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  required
                  className="font-mono text-[13px]"
                />
              </Field>

              <Field id="prof-linkedin" label={t('admin.settings.linkedinUrl')}>
                <Input
                  id="prof-linkedin"
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  required
                  className="font-mono text-[13px]"
                />
              </Field>
            </div>

            <div>
              <Button type="submit" variant="primary" disabled={savingProfile}>
                {savingProfile ? t('admin.common.saving') : t('admin.common.save')}
              </Button>
            </div>
          </form>
        </SpotlightCard>
      </Reveal>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Reveal delayMs={80}>
          <SpotlightCard className="flex h-full flex-col gap-4 p-6">
            <SectionHeading index="03">{t('admin.settings.exportTitle')}</SectionHeading>
            <p className="m-0 text-[13.5px] leading-relaxed text-text-muted">
              {t('admin.settings.exportDescription')}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Button
                variant="secondary"
                onClick={() => handleExport('projects', 'json')}
                className="justify-start gap-2"
              >
                <DownloadIcon />
                <span>{t('admin.settings.exportProjectsJson')}</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleExport('notes', 'json')}
                className="justify-start gap-2"
              >
                <DownloadIcon />
                <span>{t('admin.settings.exportNotesJson')}</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleExport('inquiries', 'json')}
                className="justify-start gap-2"
              >
                <DownloadIcon />
                <span>{t('admin.settings.exportInquiriesJson')}</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleExport('inquiries', 'csv')}
                className="justify-start gap-2"
              >
                <DownloadIcon />
                <span>{t('admin.settings.exportInquiriesCsv')}</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleExport('settings', 'json')}
                className="justify-start gap-2 sm:col-span-2"
              >
                <DownloadIcon />
                <span>{t('admin.settings.exportSettingsJson')}</span>
              </Button>
            </div>
          </SpotlightCard>
        </Reveal>

        <Reveal delayMs={110}>
          <SpotlightCard variant="highlight" className="flex h-full flex-col gap-4 p-6">
            <SectionHeading index="04">{t('admin.settings.syncTitle')}</SectionHeading>
            <p className="m-0 text-[13.5px] leading-relaxed text-text-muted">
              {t('admin.settings.syncHint')}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-border-control bg-bg-input px-3.5 py-2.5">
              <code className="break-all font-mono text-[12px] text-text-tag">{SYNC_COMMAND}</code>
              <Button
                variant="secondary"
                onClick={handleCopySync}
                className="min-h-[32px] shrink-0 px-3 py-1 font-mono text-[11px]"
              >
                {copiedSync ? t('admin.settings.copied') : t('admin.settings.copyCommand')}
              </Button>
            </div>
            <p className="m-0 border-t border-border-subtle pt-3 text-[12.5px] text-text-muted">
              {t('admin.settings.rebuildNote')}
            </p>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
