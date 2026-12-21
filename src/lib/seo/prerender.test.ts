import { describe, expect, it } from 'vitest';
import {
  buildPrerenderRoutes,
  buildRobotsTxt,
  buildSitemapXml,
  renderPrerenderHtml,
  sanitizePrerenderProject,
} from '../../../scripts/prerender-core';

const TEMPLATE = `<!doctype html>
<html lang="en">
  <head>
    <title>Default</title>
    <!-- seo:start -->
    <meta name="description" content="Default" />
    <!-- seo:end -->
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

describe('Prerender core security & SEO (D1, D2, D4, NFR-06, NFR-09)', () => {
  it('strips restricted fields, metrics, links, and cover images for NDA projects', () => {
    const sanitized = sanitizePrerenderProject({
      slug: 'client-nda',
      domain: 'control-systems',
      status: 'restricted',
      cover_image_url: 'https://example.com/secret-cover.png',
      repo_url: 'https://github.com/private/repo',
      demo_url: 'https://secret.example.com',
      translations: {
        en: {
          title: 'Anonymous Control Project',
          summary: 'Public brief.',
          restricted_summary: 'NDA summary only.',
          context: 'TOP_SECRET_CONTEXT',
          architecture: 'TOP_SECRET_ARCH',
          tradeoffs: 'TOP_SECRET_TRADEOFFS',
          results: 'TOP_SECRET_RESULTS',
          metrics: [{ label: 'Revenue', value: '$99M' }],
        },
      },
    });

    expect(sanitized).not.toBeNull();
    expect(sanitized?.cover_image_url).toBeNull();
    const serialized = JSON.stringify(sanitized);
    expect(serialized).not.toContain('TOP_SECRET');
    expect(serialized).not.toContain('secret-cover.png');
    expect(serialized).not.toContain('private/repo');
    expect(serialized).not.toContain('$99M');
  });

  it('drops draft projects and escapes HTML/XSS payloads in prerendered HTML', () => {
    expect(
      sanitizePrerenderProject({
        slug: 'secret-draft',
        status: 'draft',
        translations: { en: { title: 'Draft', summary: 'Hidden' } },
      }),
    ).toBeNull();

    const routes = buildPrerenderRoutes(
      {
        generated_at: '2026-12-22T00:00:00Z',
        projects: [
          {
            slug: 'xss-case',
            domain: 'software-engineering',
            status: 'public',
            cover_image_url: null,
            translations: {
              en: {
                title: 'Safe <script>alert(1)</script> Title',
                summary: 'Quotes "here" & <img src=x onerror=alert(2)>',
              },
            },
          },
        ],
        notes: [],
      },
      'https://example.vercel.app',
    );

    const xssRoute = routes.find((r) => r.locale === 'en' && r.subpath === '/projects/xss-case');
    expect(xssRoute).toBeDefined();
    const html = renderPrerenderHtml(TEMPLATE, xssRoute!, 'https://example.vercel.app');

    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain('<img src=x onerror=alert(2)>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('hreflang="x-default"');
    expect(html).toContain('https://example.vercel.app/en/projects/xss-case');
  });

  it('generates sitemap.xml with hreflang alternates and robots.txt disallowing admin/api', () => {
    const routes = buildPrerenderRoutes(
      {
        generated_at: '2026-12-22T00:00:00Z',
        projects: [],
        notes: [],
      },
      'https://example.vercel.app',
    );

    const sitemap = buildSitemapXml(routes, 'https://example.vercel.app');
    expect(sitemap).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    expect(sitemap).toContain('<loc>https://example.vercel.app/en</loc>');
    expect(sitemap).toContain('<loc>https://example.vercel.app/id</loc>');
    expect(sitemap).toContain('hreflang="x-default"');

    const robots = buildRobotsTxt('https://example.vercel.app');
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Disallow: /api/');
    expect(robots).toContain('Sitemap: https://example.vercel.app/sitemap.xml');
  });
});
