import type { InquiryCategory } from '@/lib/api/types';
import type { TranslationVars } from '@/lib/i18n/context';

export interface FieldErrorDescriptor {
  key: string;
  vars?: TranslationVars;
  raw?: string;
}

export type InquiryFieldName = 'name' | 'email' | 'category' | 'budget_range' | 'message';

export type InquiryFieldErrors = Partial<Record<InquiryFieldName, FieldErrorDescriptor>>;

export interface InquiryFormValues {
  name: string;
  email: string;
  category: InquiryCategory;
  budget_range: string;
  message: string;
  project_slug: string;
  website: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseInquiryCategory(raw: string | null): InquiryCategory {
  if (raw === 'freelance' || raw === 'nda' || raw === 'hiring') {
    return raw;
  }
  return 'hiring';
}

export function validateInquiryForm(values: InquiryFormValues): InquiryFieldErrors {
  const errors: InquiryFieldErrors = {};

  const name = values.name.trim();
  if (name.length === 0) {
    errors.name = { key: 'validation.required' };
  } else if (name.length < 2) {
    errors.name = { key: 'validation.minLength', vars: { min: 2 } };
  } else if (name.length > 100) {
    errors.name = { key: 'validation.maxLength', vars: { max: 100 } };
  }

  const email = values.email.trim();
  if (email.length === 0) {
    errors.email = { key: 'validation.required' };
  } else if (email.length > 255) {
    errors.email = { key: 'validation.maxLength', vars: { max: 255 } };
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = { key: 'validation.invalidEmail' };
  }

  if (values.category === 'freelance' && values.budget_range.trim().length > 100) {
    errors.budget_range = { key: 'validation.maxLength', vars: { max: 100 } };
  }

  const message = values.message.trim();
  if (message.length === 0) {
    errors.message = { key: 'validation.required' };
  } else if (message.length < 10) {
    errors.message = { key: 'validation.minLength', vars: { min: 10 } };
  } else if (message.length > 2000) {
    errors.message = { key: 'validation.maxLength', vars: { max: 2000 } };
  }

  return errors;
}
