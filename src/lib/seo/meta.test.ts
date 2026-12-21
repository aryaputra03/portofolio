import { afterEach, describe, expect, it } from 'vitest';
import { applySeoMeta, buildSeoTags } from '@/lib/seo/meta';

describe('SEO metadata builder & DOM sync (D1, D2, D4, NFR-09)', () => {
  afterEach(() => {
    document.head.querySelectorAll('[data-seo-managed="true"]').forEach((n) => n.remove());
  });

  it('builds canonical, hreflang, x-default, OG, and Twitter tags from SITE_URL', () => {
    const tags = buildSeoTags({
      title: 'Case Study — Portfolio',
      description: 'Measured system architecture.',
      locale: 'id',
      path: '/projects/rate-limiter',
      ogType: 'article',
      ogImage: '/images/cover.png',
      siteUrl: 'https://example.vercel.app/',
    });

    expect(tags.canonical).toBe('https://example.vercel.app/id/projects/rate-limiter');
    expect(tags.ogUrl).toBe(tags.canonical);
    expect(tags.ogLocale).toBe('id_ID');
    expect(tags.ogAlternateLocale).toBe('en_US');
    expect(tags.ogImage).toBe('https://example.vercel.app/images/cover.png');
    expect(tags.twitterCard).toBe('summary_large_image');
    expect(tags.robots).toBe('index, follow');
    expect(tags.hreflang).toEqual([
      { hreflang: 'en', href: 'https://example.vercel.app/en/projects/rate-limiter' },
      { hreflang: 'id', href: 'https://example.vercel.app/id/projects/rate-limiter' },
      { hreflang: 'x-default', href: 'https://example.vercel.app/en/projects/rate-limiter' },
    ]);
  });

  it('rejects javascript: image URLs and marks private routes noindex', () => {
    const tags = buildSeoTags({
      title: 'Admin Panel',
      description: 'Private admin.',
      locale: 'en',
      path: '/admin',
      ogImage: 'javascript:alert(1)',
      noindex: true,
      siteUrl: 'https://example.vercel.app',
    });

    expect(tags.robots).toBe('noindex, nofollow');
    expect(tags.ogImage).toBeNull();
    expect(tags.twitterCard).toBe('summary');
    expect(tags.hreflang).toEqual([]);
  });

  it('updates head idempotently across route transitions', () => {
    applySeoMeta(
      buildSeoTags({
        title: 'First',
        description: 'Desc 1',
        locale: 'en',
        path: '/projects',
        siteUrl: 'https://example.vercel.app',
      }),
    );
    applySeoMeta(
      buildSeoTags({
        title: 'Second',
        description: 'Desc 2',
        locale: 'id',
        path: '/notes',
        siteUrl: 'https://example.vercel.app',
      }),
    );

    expect(document.title).toBe('Second');
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://example.vercel.app/id/notes',
    );
    expect(document.head.querySelectorAll('link[rel="alternate"][hreflang]')).toHaveLength(3);
  });
});
