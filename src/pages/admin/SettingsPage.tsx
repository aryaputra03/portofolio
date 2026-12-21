import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input, Select } from '@/components/ui/Field';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
  downloadAdminExport,
  getAdminSettings,
  updateAdminSetting,
} from '@/lib/api/endpoints/admin';
import { translateApiError } from '@/lib/api/errors';
import type { ExportFormat, ExportResource } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';

export function SettingsPage() {
  const { t } = useLocale();
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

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

  if (loading) {
    return (
      <p role="status" className="text-text-muted">
        {t('common.loading')}
      </p>
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <h1 className="m-0 text-[28px] font-semibold text-text-primary">
        {t('admin.settings.title')}
      </h1>

      {feedback ? (
        <div
          role={feedback.kind === 'err' ? 'alert' : 'status'}
          className={
            feedback.kind === 'err'
              ? 'rounded-[10px] border border-brand-rose/60 bg-bg-surface px-4 py-3 text-[13px] text-brand-rose'
              : 'rounded-[10px] border border-border-secondary-btn/60 bg-bg-surface px-4 py-3 text-[13px] text-text-primary'
          }
        >
          {feedback.text}
        </div>
      ) : null}

      <Card>
        <form onSubmit={handleSaveCv} className="flex flex-col gap-4">
          <SectionHeading>{t('admin.settings.cvTitle')}</SectionHeading>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Field id="cv-en-url" label={t('admin.settings.cvEnUrl')} className="md:col-span-2">
              <Input
                id="cv-en-url"
                type="url"
                value={cvEnUrl}
                onChange={(e) => setCvEnUrl(e.target.value)}
                required
              />
            </Field>
            <Field id="cv-en-ver" label={t('admin.settings.cvEnVersion')}>
              <Input
                id="cv-en-ver"
                value={cvEnVersion}
                onChange={(e) => setCvEnVersion(e.target.value)}
                required
              />
            </Field>
            <Field id="cv-en-date" label={t('admin.settings.cvEnUpdated')}>
              <Input
                id="cv-en-date"
                value={cvEnUpdated}
                onChange={(e) => setCvEnUpdated(e.target.value)}
                placeholder="2026-12-21"
                required
              />
            </Field>

            <Field id="cv-id-url" label={t('admin.settings.cvIdUrl')} className="md:col-span-2">
              <Input
                id="cv-id-url"
                type="url"
                value={cvIdUrl}
                onChange={(e) => setCvIdUrl(e.target.value)}
                required
              />
            </Field>
            <Field id="cv-id-ver" label={t('admin.settings.cvIdVersion')}>
              <Input
                id="cv-id-ver"
                value={cvIdVersion}
                onChange={(e) => setCvIdVersion(e.target.value)}
                required
              />
            </Field>
            <Field id="cv-id-date" label={t('admin.settings.cvIdUpdated')}>
              <Input
                id="cv-id-date"
                value={cvIdUpdated}
                onChange={(e) => setCvIdUpdated(e.target.value)}
                placeholder="2026-12-21"
                required
              />
            </Field>
          </div>

          <div>
            <Button type="submit" variant="primary" disabled={savingCv}>
              {savingCv ? t('admin.common.saving') : t('admin.common.save')}
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
          <SectionHeading>{t('admin.settings.profileTitle')}</SectionHeading>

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
              />
            </Field>

            <Field id="prof-github" label={t('admin.settings.githubUrl')}>
              <Input
                id="prof-github"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                required
              />
            </Field>

            <Field id="prof-linkedin" label={t('admin.settings.linkedinUrl')}>
              <Input
                id="prof-linkedin"
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                required
              />
            </Field>
          </div>

          <div>
            <Button type="submit" variant="primary" disabled={savingProfile}>
              {savingProfile ? t('admin.common.saving') : t('admin.common.save')}
            </Button>
          </div>
        </form>
      </Card>

      <Card className="flex flex-col gap-4">
        <SectionHeading>{t('admin.settings.exportTitle')}</SectionHeading>
        <p className="m-0 text-[13px] text-text-muted">{t('admin.settings.exportDescription')}</p>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="secondary" onClick={() => handleExport('projects', 'json')}>
            {t('admin.settings.exportProjectsJson')}
          </Button>
          <Button variant="secondary" onClick={() => handleExport('notes', 'json')}>
            {t('admin.settings.exportNotesJson')}
          </Button>
          <Button variant="secondary" onClick={() => handleExport('inquiries', 'json')}>
            {t('admin.settings.exportInquiriesJson')}
          </Button>
          <Button variant="secondary" onClick={() => handleExport('inquiries', 'csv')}>
            {t('admin.settings.exportInquiriesCsv')}
          </Button>
          <Button variant="secondary" onClick={() => handleExport('settings', 'json')}>
            {t('admin.settings.exportSettingsJson')}
          </Button>
        </div>
      </Card>

      <Card className="flex flex-col gap-2">
        <SectionHeading>{t('admin.settings.rebuildTitle')}</SectionHeading>
        <p className="m-0 text-[13px] text-text-muted">{t('admin.settings.rebuildNote')}</p>
      </Card>
    </section>
  );
}
