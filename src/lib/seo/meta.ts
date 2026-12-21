import type { Locale } from '@/lib/i18n/types';

export interface SeoAlternate {
  hreflang: 'en' | 'id' | 'x-default';
  href: string;
}

export interface SeoInput {
  title: string;
  description: string;
  locale: Locale;
  /** Route path without locale prefix, e.g. `/` or `/projects/my-slug`. */
  path: string;
  ogType?: 'website' | 'article';
  ogImage?: string | null;
  noindex?: boolean;
  siteUrl?: string;
}

export interface SeoTags {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  ogType: 'website' | 'article';
  ogUrl: string;
  ogLocale: string;
  ogAlternateLocale: string;
  ogImage: string | null;
  twitterCard: 'summary_large_image' | 'summary';
  hreflang: SeoAlternate[];
}

export function normalizeBaseUrl(raw?: string): string {
  const cleaned = (raw ?? '').trim().replace(/\/+$/, '');
  if (cleaned === '') {
    return 'http://localhost:5173';
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
    }
  } catch {
    // Fall back to safe default when misconfigured.
  }
  return 'http://localhost:5173';
}

export function getSiteUrl(): string {
  const envUrl = import.meta.env.VITE_SITE_URL as string | undefined;
  if (envUrl && envUrl.trim() !== '') {
    return normalizeBaseUrl(envUrl);
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return normalizeBaseUrl(window.location.origin);
  }
  return 'http://localhost:5173';
}

function normalizePath(path: string): string {
  const trimmed = path.trim();
  if (trimmed === '' || trimmed === '/') {
    return '';
  }
  return trimmed.startsWith('/') ? trimmed.replace(/\/+$/, '') : `/${trimmed.replace(/\/+$/, '')}`;
}

export function toAbsoluteSafeImageUrl(
  url: string | null | undefined,
  siteUrl: string,
): string | null {
  if (!url) {
    return null;
  }
  const trimmed = url.trim();
  if (trimmed === '' || trimmed.includes('TODO-owner')) {
    return null;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return `${siteUrl}${trimmed}`;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Build deterministic SEO metadata tags using SITE_URL (D1, D2, D4, NFR-09).
 */
export function buildSeoTags(input: SeoInput): SeoTags {
  const siteUrl = normalizeBaseUrl(input.siteUrl ?? getSiteUrl());
  const subpath = normalizePath(input.path);
  const enUrl = `${siteUrl}/en${subpath}`;
  const idUrl = `${siteUrl}/id${subpath}`;
  const canonical = input.noindex
    ? `${siteUrl}${subpath || '/'}`
    : input.locale === 'id'
      ? idUrl
      : enUrl;
  const ogImage = toAbsoluteSafeImageUrl(input.ogImage, siteUrl);

  return {
    title: input.title,
    description: input.description,
    canonical,
    robots: input.noindex ? 'noindex, nofollow' : 'index, follow',
    ogType: input.ogType ?? 'website',
    ogUrl: canonical,
    ogLocale: input.locale === 'id' ? 'id_ID' : 'en_US',
    ogAlternateLocale: input.locale === 'id' ? 'en_US' : 'id_ID',
    ogImage,
    twitterCard: ogImage ? 'summary_large_image' : 'summary',
    hreflang: input.noindex
      ? []
      : [
          { hreflang: 'en', href: enUrl },
          { hreflang: 'id', href: idUrl },
          { hreflang: 'x-default', href: enUrl },
        ],
  };
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    el.setAttribute('data-seo-managed', 'true');
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string): void {
  document.head.querySelectorAll(`meta[${attr}="${key}"]`).forEach((node) => node.remove());
}

/**
 * Synchronize <head> metadata on client-side navigation (idempotent).
 */
export function applySeoMeta(tags: SeoTags): void {
  document.title = tags.title;

  // Remove previously managed link elements so route transitions never accumulate stale hreflang tags.
  document.head
    .querySelectorAll(
      'link[data-seo-managed="true"], link[rel="canonical"], link[rel="alternate"][hreflang]',
    )
    .forEach((node) => node.remove());

  upsertMeta('name', 'description', tags.description);
  upsertMeta('name', 'robots', tags.robots);

  upsertMeta('property', 'og:type', tags.ogType);
  upsertMeta('property', 'og:title', tags.title);
  upsertMeta('property', 'og:description', tags.description);
  upsertMeta('property', 'og:url', tags.ogUrl);
  upsertMeta('property', 'og:locale', tags.ogLocale);
  upsertMeta('property', 'og:locale:alternate', tags.ogAlternateLocale);

  if (tags.ogImage) {
    upsertMeta('property', 'og:image', tags.ogImage);
    upsertMeta('name', 'twitter:image', tags.ogImage);
  } else {
    removeMeta('property', 'og:image');
    removeMeta('name', 'twitter:image');
  }

  upsertMeta('name', 'twitter:card', tags.twitterCard);
  upsertMeta('name', 'twitter:title', tags.title);
  upsertMeta('name', 'twitter:description', tags.description);

  const canonicalLink = document.createElement('link');
  canonicalLink.setAttribute('rel', 'canonical');
  canonicalLink.setAttribute('href', tags.canonical);
  canonicalLink.setAttribute('data-seo-managed', 'true');
  document.head.appendChild(canonicalLink);

  for (const alt of tags.hreflang) {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', alt.hreflang);
    link.setAttribute('href', alt.href);
    link.setAttribute('data-seo-managed', 'true');
    document.head.appendChild(link);
  }
}
