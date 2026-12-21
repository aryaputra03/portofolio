import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ApiStatusNotice } from '@/components/layout/ApiStatusNotice';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Field';
import { Tag } from '@/components/ui/Tag';
import { useAdminSession } from '@/features/admin/auth/sessionContext';
import { fetchCsrfCookie, loginAdmin } from '@/lib/api/endpoints/admin';
import { ApiError, translateApiError } from '@/lib/api/errors';
import { useLocale } from '@/lib/i18n/useLocale';

export function LoginPage() {
  const { user, checking, setUser } = useAdminSession();
  const { t } = useLocale();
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
    <main className="mx-auto flex min-h-screen max-w-[460px] flex-col justify-center px-4 py-12">
      <Card className="flex flex-col gap-5 p-7">
        <div className="flex flex-col gap-2">
          <Tag>{t('admin.login.eyebrow')}</Tag>
          <h1 className="m-0 text-[28px] font-semibold text-text-primary">
            {t('admin.login.title')}
          </h1>
          <p className="m-0 text-[13px] text-text-muted">{t('admin.login.subtitle')}</p>
        </div>

        {slowNotice ? <ApiStatusNotice status="connecting" /> : null}

        {errorMessage ? (
          <div
            role="alert"
            className="rounded-[8px] border border-brand-rose/60 bg-bg-input px-3.5 py-2.5 text-[13px] text-brand-rose"
          >
            {errorMessage}
          </div>
        ) : null}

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

          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? t('admin.login.submitting') : t('admin.login.submit')}
          </Button>
        </form>
      </Card>
    </main>
  );
}
