import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ApiStatusNotice } from '@/components/layout/ApiStatusNotice';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { Tag } from '@/components/ui/Tag';
import { AdminFeedbackBanner } from '@/features/admin/AdminFeedbackBanner';
import { useAdminSession } from '@/features/admin/auth/sessionContext';
import { fetchCsrfCookie, loginAdmin } from '@/lib/api/endpoints/admin';
import { ApiError, translateApiError } from '@/lib/api/errors';
import { useLocale } from '@/lib/i18n/useLocale';

export function LoginPage() {
  const { user, checking, setUser } = useAdminSession();
  const { t, localizedPath } = useLocale();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [slowNotice, setSlowNotice] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!checking && user) {
    const redirectTo = (location.state as { from?: string } | null)?.from ?? '/admin/projects';
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) {
      return;
    }

    setErrorMessage(null);
    setSlowNotice(false);
    setSubmitting(true);

    try {
      await fetchCsrfCookie();
      const response = await loginAdmin(email.trim(), password, {
        onSlow: () => setSlowNotice(true),
      });
      setSlowNotice(false);
      setUser(response.data);
      const redirectTo = (location.state as { from?: string } | null)?.from ?? '/admin/projects';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setSlowNotice(false);
      setSubmitting(false);

      if (err instanceof ApiError && err.code === 'UNAUTHENTICATED') {
        setErrorMessage(t('admin.login.invalidCredentials'));
      } else {
        setErrorMessage(translateApiError(err, t));
      }
    }
  };

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden="true"
        className="bg-swiss-grid hero-grid-ambient pointer-events-none absolute inset-0 mask-[radial-gradient(ellipse_65%_65%_at_50%_45%,#000_25%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-72 w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-cobalt/12 blur-[110px]"
      />

      <div className="hero-stagger relative flex w-full max-w-[440px] flex-col gap-5">
        <div className="flex items-center justify-center gap-2.5">
          <svg
            aria-hidden="true"
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0"
          >
            <rect
              x="2"
              y="2"
              width="20"
              height="20"
              rx="5"
              className="fill-bg-surface stroke-border-control"
              strokeWidth="1.5"
            />
            <path
              d="M8 9.5L11 12L8 14.5M12.5 14.5H16"
              stroke="#93C5FD"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="17" cy="7" r="2" fill="#34D399" />
          </svg>
          <span className="font-heading text-[20px] font-bold tracking-[-0.02em] text-white">
            Admin<span className="text-brand-signal">.</span>
            <span className="font-medium text-text-nav">Panel</span>
          </span>
        </div>

        <SpotlightCard variant="highlight" className="flex flex-col gap-5 p-7 sm:p-8">
          <div className="flex flex-col gap-2 border-b border-border-subtle pb-4">
            <Tag>{t('admin.login.eyebrow')}</Tag>
            <h1 className="font-heading m-0 text-[28px] font-bold tracking-[-0.03em] text-text-primary">
              {t('admin.login.title')}
            </h1>
            <p className="m-0 text-[13.5px] leading-relaxed text-text-muted">
              {t('admin.login.subtitle')}
            </p>
          </div>

          {slowNotice ? <ApiStatusNotice status="connecting" /> : null}

          {errorMessage ? <AdminFeedbackBanner kind="err" text={errorMessage} /> : null}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field id="admin-email" label={t('admin.login.emailLabel')}>
              <Input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>

            <Field id="admin-password" label={t('admin.login.passwordLabel')}>
              <Input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Field>

            <Button type="submit" variant="primary" disabled={submitting} className="mt-1 w-full">
              {submitting ? t('admin.login.submitting') : t('admin.login.submit')}
            </Button>
          </form>
        </SpotlightCard>

        <div className="flex justify-center">
          <Link
            to={localizedPath('/')}
            className="font-mono text-[12px] text-text-muted no-underline transition-colors hover:text-white"
          >
            ← {t('admin.nav.viewSite')}
          </Link>
        </div>
      </div>
    </main>
  );
}
