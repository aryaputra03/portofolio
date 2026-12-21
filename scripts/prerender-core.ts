export type PrerenderLocale = 'en' | 'id';

export interface PrerenderProjectTranslation {
  title: string;
  summary: string;
  restricted_summary?: string | null;
}

export interface PrerenderProject {
  slug: string;
  domain: string;
  status: 'public' | 'restricted';
  cover_image_url: string | null;
  translations: Partial<Record<PrerenderLocale, PrerenderProjectTranslation>>;
}

export interface PrerenderNoteTranslation {
  title: string;
  excerpt: string;
}

export interface PrerenderNote {
  slug: string;
  published_at: string | null;
  translations: Partial<Record<PrerenderLocale, PrerenderNoteTranslation>>;
}

export interface PrerenderSnapshot {
  generated_at?: string;
  projects: PrerenderProject[];
  notes: PrerenderNote[];
}

export interface PrerenderRoute {
  locale: PrerenderLocale;
  /** Route path without locale prefix, e.g. "" or "/projects/slug". */
  subpath: string;
  title: string;
  description: string;
  ogType: 'website' | 'article';
  ogImage: string | null;
  lastmod?: string | null;
  heading: string;
  summary: string;
}

const LOCALES: readonly PrerenderLocale[] = ['en', 'id'];

const STATIC_PAGE_META: Record<
  PrerenderLocale,
  Array<{ subpath: string; title: string; description: string; heading: string }>
> = {
  en: [
    {
      subpath: '',
      title: 'Portfolio — Software Engineering, Data Science & Control Systems',
      description:
        'Software engineer with hands-on data science capabilities and an Electrical Engineering (Control Systems) background.',
      heading: 'Building reliable systems across software, data, and control systems',
    },
    {
      subpath: '/projects',
      title: 'Projects — Portfolio',
      description:
        'Filterable catalog of software engineering, data science, and control systems case studies.',
      heading: 'Projects',
    },
    {
      subpath: '/notes',
      title: 'Notes — Portfolio',
      description:
        'Technical engineering notes covering software, data pipelines, and control systems.',
      heading: 'Notes',
    },
    {
      subpath: '/lab',
      title: 'Interactive Lab — Portfolio',
      description:
        'Browser-only simulations for token bucket rate limiting and classifier threshold exploration.',
      heading: 'Interactive Lab',
    },
    {
      subpath: '/contact',
      title: 'Contact & Project Brief — Portfolio',
      description:
        'Get in touch regarding full-time roles, freelance builds, or NDA walkthrough requests.',
      heading: 'Contact & project brief',
    },
    {
      subpath: '/privacy',
      title: 'Privacy Policy — Portfolio',
      description:
        'How contact inquiries, hashed IP metadata, privacy-first analytics, and the 12-month retention policy work.',
      heading: 'Privacy Policy',
    },
  ],
  id: [
    {
      subpath: '',
      title: 'Portofolio — Software Engineering, Data Science & Sistem Kontrol',
      description:
        'Software engineer dengan kemampuan data science dan latar belakang S1 Teknik Elektro (Sistem Kontrol).',
      heading: 'Membangun sistem andal di bidang software, data, dan sistem kontrol',
    },
    {
      subpath: '/projects',
      title: 'Proyek — Portofolio',
      description:
        'Katalog studi kasus software engineering, data science, dan sistem kontrol dengan filter domain.',
      heading: 'Proyek',
    },
    {
      subpath: '/notes',
      title: 'Catatan Teknis — Portofolio',
      description: 'Catatan rekayasa seputar software, pipeline data, dan sistem kontrol.',
      heading: 'Catatan',
    },
    {
      subpath: '/lab',
      title: 'Lab Interaktif — Portofolio',
      description:
        'Simulasi sisi klien untuk token bucket rate limiter dan eksplorasi threshold klasifikasi.',
      heading: 'Lab Interaktif',
    },
    {
      subpath: '/contact',
      title: 'Kontak & Project Brief — Portofolio',
      description:
        'Hubungi untuk peluang kerja penuh waktu, proyek freelance, atau permintaan NDA walkthrough.',
      heading: 'Kontak & project brief',
    },
    {
      subpath: '/privacy',
      title: 'Kebijakan Privasi — Portofolio',
      description:
        'Pengelolaan data formulir kontak, hash IP satu arah, analitik ramah privasi, dan retensi lead 12 bulan.',
      heading: 'Kebijakan Privasi',
    },
  ],
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeXml(value: string): string {
  return escapeHtml(value);
}

export function normalizeSiteUrl(raw?: string): string {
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
    // Fallback when SITE_URL is malformed.
  }
  return 'http://localhost:5173';
}

function isSafeAbsoluteOrRootImage(url: string | null | undefined, siteUrl: string): string | null {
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
 * Strict allowlist sanitizer for build-time prerendering (D1, NFR-06, NFR-09).
 * Restricted projects NEVER retain case-study bodies, metrics, repo/demo links, or cover images.
 */
export function sanitizePrerenderProject(raw: Record<string, unknown>): PrerenderProject | null {
  const status = raw.status;
  if (status !== 'public' && status !== 'restricted') {
    return null;
  }
  const slug = typeof raw.slug === 'string' ? raw.slug.trim() : '';
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return null;
  }

  const rawTranslations =
    raw.translations && typeof raw.translations === 'object'
      ? (raw.translations as Record<string, Record<string, unknown>>)
      : {};

  const translations: PrerenderProject['translations'] = {};
  for (const locale of LOCALES) {
    const t = rawTranslations[locale];
    if (t && typeof t.title === 'string' && typeof t.summary === 'string') {
      translations[locale] =
        status === 'restricted'
          ? {
              title: t.title,
              summary: t.summary,
              restricted_summary:
                typeof t.restricted_summary === 'string' ? t.restricted_summary : null,
            }
          : {
              title: t.title,
              summary: t.summary,
            };
    }
  }

  if (!translations.en && !translations.id) {
    return null;
  }

  return {
    slug,
    domain: typeof raw.domain === 'string' ? raw.domain : 'software-engineering',
    status,
    // Always omit cover images for restricted client work.
    cover_image_url:
      status === 'public' && typeof raw.cover_image_url === 'string' ? raw.cover_image_url : null,
    translations,
  };
}

export function sanitizePrerenderNote(raw: Record<string, unknown>): PrerenderNote | null {
  const slug = typeof raw.slug === 'string' ? raw.slug.trim() : '';
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return null;
  }

  const rawTranslations =
    raw.translations && typeof raw.translations === 'object'
      ? (raw.translations as Record<string, Record<string, unknown>>)
      : {};

  const translations: PrerenderNote['translations'] = {};
  for (const locale of LOCALES) {
    const t = rawTranslations[locale];
    if (t && typeof t.title === 'string' && typeof t.excerpt === 'string') {
      translations[locale] = {
        title: t.title,
        excerpt: t.excerpt,
      };
    }
  }

  if (!translations.en && !translations.id) {
    return null;
  }

  return {
    slug,
    published_at: typeof raw.published_at === 'string' ? raw.published_at : null,
    translations,
  };
}

function pickPrerenderTranslation<T>(
  translations: Partial<Record<PrerenderLocale, T>>,
  locale: PrerenderLocale,
): T | null {
  return translations[locale] ?? translations.en ?? translations.id ?? null;
}

export function buildPrerenderRoutes(
  snapshot: PrerenderSnapshot,
  siteUrl: string,
): PrerenderRoute[] {
  const routes: PrerenderRoute[] = [];
  const lastmod = snapshot.generated_at ? snapshot.generated_at.slice(0, 10) : null;

  for (const locale of LOCALES) {
    for (const page of STATIC_PAGE_META[locale]) {
      routes.push({
        locale,
        subpath: page.subpath,
        title: page.title,
        description: page.description,
        ogType: 'website',
        ogImage: null,
        lastmod,
        heading: page.heading,
        summary: page.description,
      });
    }

    for (const project of snapshot.projects) {
      const t = pickPrerenderTranslation(project.translations, locale);
      if (!t) {
        continue;
      }
      const isRestricted = project.status === 'restricted';
      const summary = isRestricted && t.restricted_summary ? t.restricted_summary : t.summary;
      const suffix = locale === 'id' ? 'Portofolio' : 'Portfolio';
      const ndaTag = isRestricted && !/\bnda\b/i.test(t.title) ? ' (NDA)' : '';

      routes.push({
        locale,
        subpath: `/projects/${project.slug}`,
        title: `${t.title}${ndaTag} — ${suffix}`,
        description: summary,
        ogType: 'article',
        ogImage: isRestricted ? null : isSafeAbsoluteOrRootImage(project.cover_image_url, siteUrl),
        lastmod,
        heading: t.title,
        summary,
      });
    }

    for (const note of snapshot.notes) {
      const t = pickPrerenderTranslation(note.translations, locale);
      if (!t) {
        continue;
      }
      const suffix = locale === 'id' ? 'Catatan Teknis' : 'Engineering Notes';
      routes.push({
        locale,
        subpath: `/notes/${note.slug}`,
        title: `${t.title} — ${suffix}`,
        description: t.excerpt,
        ogType: 'article',
        ogImage: null,
        lastmod: note.published_at ? note.published_at.slice(0, 10) : lastmod,
        heading: t.title,
        summary: t.excerpt,
      });
    }
  }

  return routes;
}

export function renderPrerenderHtml(
  templateHtml: string,
  route: PrerenderRoute,
  siteUrl: string,
): string {
  const baseUrl = normalizeSiteUrl(siteUrl);
  const enUrl = `${baseUrl}/en${route.subpath}`;
  const idUrl = `${baseUrl}/id${route.subpath}`;
  const canonical = route.locale === 'id' ? idUrl : enUrl;
  const ogLocale = route.locale === 'id' ? 'id_ID' : 'en_US';
  const altLocale = route.locale === 'id' ? 'en_US' : 'id_ID';
  const twitterCard = route.ogImage ? 'summary_large_image' : 'summary';

  const seoLines = [
    `<meta name="description" content="${escapeHtml(route.description)}" data-seo-managed="true" />`,
    `<meta name="robots" content="index, follow" data-seo-managed="true" />`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" data-seo-managed="true" />`,
    `<link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" data-seo-managed="true" />`,
    `<link rel="alternate" hreflang="id" href="${escapeHtml(idUrl)}" data-seo-managed="true" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(enUrl)}" data-seo-managed="true" />`,
    `<meta property="og:type" content="${escapeHtml(route.ogType)}" data-seo-managed="true" />`,
    `<meta property="og:title" content="${escapeHtml(route.title)}" data-seo-managed="true" />`,
    `<meta property="og:description" content="${escapeHtml(route.description)}" data-seo-managed="true" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" data-seo-managed="true" />`,
    `<meta property="og:locale" content="${ogLocale}" data-seo-managed="true" />`,
    `<meta property="og:locale:alternate" content="${altLocale}" data-seo-managed="true" />`,
    `<meta name="twitter:card" content="${twitterCard}" data-seo-managed="true" />`,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" data-seo-managed="true" />`,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" data-seo-managed="true" />`,
  ];

  if (route.ogImage) {
    seoLines.push(
      `<meta property="og:image" content="${escapeHtml(route.ogImage)}" data-seo-managed="true" />`,
    );
    seoLines.push(
      `<meta name="twitter:image" content="${escapeHtml(route.ogImage)}" data-seo-managed="true" />`,
    );
  }

  let html = templateHtml.replace(/<html\s+lang="[^"]*"/i, `<html lang="${route.locale}"`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);

  const seoBlock = `<!-- seo:start -->\n    ${seoLines.join('\n    ')}\n    <!-- seo:end -->`;
  if (/<!--\s*seo:start\s*-->[\s\S]*?<!--\s*seo:end\s*-->/i.test(html)) {
    html = html.replace(/<!--\s*seo:start\s*-->[\s\S]*?<!--\s*seo:end\s*-->/i, seoBlock);
  } else {
    html = html.replace(/<\/head>/i, `  ${seoBlock}\n  </head>`);
  }

  const fallbackMarkup = `<div id="root"><main style="max-width:720px;margin:0 auto;padding:40px 24px;color:#edebf5;font-family:sans-serif"><h1>${escapeHtml(route.heading)}</h1><p>${escapeHtml(route.summary)}</p></main></div>`;
  html = html.replace(/<div\s+id="root"><\/div>/i, fallbackMarkup);

  return html;
}

export function buildSitemapXml(routes: PrerenderRoute[], siteUrl: string): string {
  const baseUrl = normalizeSiteUrl(siteUrl);
  const urlEntries = routes.map((route) => {
    const loc = `${baseUrl}/${route.locale}${route.subpath}`;
    const enUrl = `${baseUrl}/en${route.subpath}`;
    const idUrl = `${baseUrl}/id${route.subpath}`;
    const lastmodTag = route.lastmod ? `\n    <lastmod>${escapeXml(route.lastmod)}</lastmod>` : '';

    return [
      '  <url>',
      `    <loc>${escapeXml(loc)}</loc>${lastmodTag}`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enUrl)}" />`,
      `    <xhtml:link rel="alternate" hreflang="id" href="${escapeXml(idUrl)}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(enUrl)}" />`,
      '  </url>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urlEntries,
    '</urlset>',
    '',
  ].join('\n');
}

export function buildRobotsTxt(siteUrl: string): string {
  const baseUrl = normalizeSiteUrl(siteUrl);
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    'Disallow: /sanctum/',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n');
}
