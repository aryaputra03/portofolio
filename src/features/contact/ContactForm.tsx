import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ApiStatusNotice } from '@/components/layout/ApiStatusNotice';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import {
  parseInquiryCategory,
  validateInquiryForm,
  type FieldErrorDescriptor,
  type InquiryFieldErrors,
  type InquiryFieldName,
  type InquiryFormValues,
} from '@/features/contact/validation';
import { submitInquiry } from '@/lib/api/endpoints/public';
import { ApiError, translateApiError } from '@/lib/api/errors';
import type { InquiryCategory } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';

type SubmitState = 'idle' | 'submitting' | 'success';

export function ContactForm() {
  const { locale, t, localizedPath } = useLocale();
  const [searchParams] = useSearchParams();

  const [values, setValues] = useState<InquiryFormValues>(() => ({
    name: '',
    email: '',
    category: parseInquiryCategory(searchParams.get('category')),
    budget_range: '',
    message: '',
    project_slug: (searchParams.get('project') ?? '').trim(),
    website: '',
  }));

  const [fieldErrors, setFieldErrors] = useState<InquiryFieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [slowNotice, setSlowNotice] = useState(false);
  const [serverError, setServerError] = useState<ApiError | null>(null);

  const resolveFieldError = (descriptor?: FieldErrorDescriptor): string | undefined => {
    if (!descriptor) {
      return undefined;
    }
    if (descriptor.raw) {
      return descriptor.raw;
    }
    return t(descriptor.key, descriptor.vars);
  };

  const updateField = <K extends keyof InquiryFormValues>(key: K, value: InquiryFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (key in fieldErrors) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key as InquiryFieldName];
        return next;
      });
    }
    if (serverError) {
      setServerError(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitState === 'submitting') {
      return;
    }

    const clientErrors = validateInquiryForm(values);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setServerError(null);
      return;
    }

    setFieldErrors({});
    setServerError(null);
    setSlowNotice(false);
    setSubmitState('submitting');

    try {
      await submitInquiry(
        {
          name: values.name.trim(),
          email: values.email.trim(),
          category: values.category,
          budget_range:
            values.category === 'freelance' && values.budget_range.trim() !== ''
              ? values.budget_range.trim()
              : null,
          message: values.message.trim(),
          project_slug: values.project_slug || null,
          locale,
          website: values.website,
        },
        {
          onSlow: () => setSlowNotice(true),
        },
      );

      setSlowNotice(false);
      setSubmitState('success');
    } catch (err) {
      setSlowNotice(false);
      setSubmitState('idle');

      if (err instanceof ApiError) {
        setServerError(err);
        if (err.code === 'VALIDATION_ERROR' && err.details) {
          const mapped: InquiryFieldErrors = {};
          for (const key of ['name', 'email', 'category', 'budget_range', 'message'] as const) {
            const messages = err.details[key];
            if (messages && messages.length > 0) {
              mapped[key] = { key: 'errors.VALIDATION_ERROR', raw: messages[0] };
            }
          }
          setFieldErrors(mapped);
        }
      } else {
        setServerError(
          new ApiError({
            code: 'INTERNAL_ERROR',
            status: 500,
            message: 'Unexpected error',
          }),
        );
      }
    }
  };

  const handleReset = () => {
    setValues({
      name: '',
      email: '',
      category: 'hiring',
      budget_range: '',
      message: '',
      project_slug: '',
      website: '',
    });
    setFieldErrors({});
    setServerError(null);
    setSlowNotice(false);
    setSubmitState('idle');
  };

  if (submitState === 'success') {
    return (
      <Card role="status" aria-live="polite" className="flex flex-col gap-4 p-6">
        <h2 className="m-0 text-[20px] font-semibold text-white">{t('contact.successTitle')}</h2>
        <p className="m-0 text-text-muted">{t('contact.successBody')}</p>
        <div>
          <Button variant="secondary" onClick={handleReset}>
            {t('contact.sendAnother')}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {slowNotice ? <ApiStatusNotice status="connecting" /> : null}

      {serverError ? (
        <div
          role="alert"
          className="rounded-[10px] border border-brand-rose/60 bg-bg-surface px-4 py-3 text-[13px] text-brand-rose"
        >
          {translateApiError(serverError, t)}
        </div>
      ) : null}

      {values.project_slug ? (
        <div className="flex flex-wrap items-center gap-2">
          <Chip>{t('contact.ndaProjectLabel', { slug: values.project_slug })}</Chip>
          <Button
            variant="ghost"
            onClick={() => updateField('project_slug', '')}
            className="px-2.5 py-1 text-[12px]"
          >
            {t('contact.clearProject')}
          </Button>
        </div>
      ) : null}

      <Field
        id="contact-name"
        label={t('contact.nameLabel')}
        error={resolveFieldError(fieldErrors.name)}
      >
        <Input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(e) => updateField('name', e.target.value)}
          placeholder={t('contact.namePlaceholder')}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
          required
        />
      </Field>

      <Field
        id="contact-email"
        label={t('contact.emailLabel')}
        error={resolveFieldError(fieldErrors.email)}
      >
        <Input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(e) => updateField('email', e.target.value)}
          placeholder={t('contact.emailPlaceholder')}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
          required
        />
      </Field>

      <Field
        id="contact-category"
        label={t('contact.categoryLabel')}
        error={resolveFieldError(fieldErrors.category)}
      >
        <Select
          id="contact-category"
          name="category"
          value={values.category}
          onChange={(e) => updateField('category', e.target.value as InquiryCategory)}
          aria-invalid={Boolean(fieldErrors.category)}
        >
          <option value="hiring">{t('contact.categories.hiring')}</option>
          <option value="freelance">{t('contact.categories.freelance')}</option>
          <option value="nda">{t('contact.categories.nda')}</option>
        </Select>
      </Field>

      {values.category === 'freelance' ? (
        <Field
          id="contact-budget"
          label={t('contact.budgetLabel')}
          error={resolveFieldError(fieldErrors.budget_range)}
        >
          <Input
            id="contact-budget"
            name="budget_range"
            type="text"
            value={values.budget_range}
            onChange={(e) => updateField('budget_range', e.target.value)}
            placeholder={t('contact.budgetPlaceholder')}
            aria-invalid={Boolean(fieldErrors.budget_range)}
            aria-describedby={fieldErrors.budget_range ? 'contact-budget-error' : undefined}
          />
        </Field>
      ) : null}

      <Field
        id="contact-message"
        label={t('contact.messageLabel')}
        hint={t('contact.messageCount', { count: values.message.length })}
        error={resolveFieldError(fieldErrors.message)}
      >
        <Textarea
          id="contact-message"
          name="message"
          rows={5}
          value={values.message}
          onChange={(e) => updateField('message', e.target.value)}
          placeholder={t('contact.messagePlaceholder')}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={
            fieldErrors.message
              ? 'contact-message-error contact-message-hint'
              : 'contact-message-hint'
          }
          required
        />
      </Field>

      {/* Honeypot field: hidden from humans and assistive tech; must remain empty (FR-13, NFR-06) */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">{t('contact.websiteLabel')}</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => updateField('website', e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" variant="primary" disabled={submitState === 'submitting'}>
          {submitState === 'submitting' ? t('contact.submitting') : t('contact.submit')}
        </Button>
        <span className="text-[12px] text-text-muted">{t('contact.antiSpamNote')}</span>
      </div>

      <p className="m-0 text-[12px] text-text-muted">
        {t('contact.privacyLinkPrefix')}
        <Link to={localizedPath('/privacy')} className="underline underline-offset-2">
          {t('contact.privacyLinkText')}
        </Link>
        .
      </p>
    </form>
  );
}
