import { expect, test } from '@playwright/test';

const MOCK_PROJECTS = [
  {
    id: 1,
    slug: 'sample-swe',
    domain: 'software-engineering',
    status: 'public',
    is_featured: true,
    year: 2026,
    tech_stack: ['Laravel', 'React'],
    cover_image_url: null,
    translations: {
      en: { title: 'Sample SWE Platform', summary: 'Public summary.' },
      id: { title: 'Contoh Platform SWE', summary: 'Ringkasan publik.' },
    },
  },
  {
    id: 2,
    slug: 'sample-ds',
    domain: 'data-science',
    status: 'public',
    is_featured: true,
    year: 2026,
    tech_stack: ['Python'],
    cover_image_url: null,
    translations: {
      en: { title: 'Sample ML Pipeline', summary: 'EN only summary.' },
    },
  },
  {
    id: 3,
    slug: 'sample-nda',
    domain: 'control-systems',
    status: 'restricted',
    is_featured: true,
    year: 2025,
    tech_stack: ['MATLAB'],
    cover_image_url: null,
    translations: {
      en: { title: 'Sample Control NDA', summary: 'Anonymous NDA summary.' },
    },
  },
];

test.describe('Public pages smoke (P5-T08, NFR-10)', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/v1/projects**', async (route) => {
      const url = new URL(route.request().url());
      const domain = url.searchParams.get('domain');
      const data = domain ? MOCK_PROJECTS.filter((p) => p.domain === domain) : MOCK_PROJECTS;
      await route.fulfill({ json: { data, meta: { request_id: 'e2e-p' } } });
    });
    await page.route('**/api/v1/notes**', async (route) => {
      await route.fulfill({ json: { data: [], meta: { request_id: 'e2e-n' } } });
    });
    await page.route('**/api/v1/settings/public', async (route) => {
      await route.fulfill({
        json: { data: { cv: null, profile: null }, meta: { request_id: 'e2e-s' } },
      });
    });
    await page.route('**/api/v1/inquiries', async (route) => {
      await route.fulfill({
        status: 201,
        json: { data: { received: true }, meta: { request_id: 'e2e-i' } },
      });
    });
  });

  test('filters catalog, toggles language preserving form, and submits inquiry', async ({
    page,
  }) => {
    await page.goto('/en/projects');
    await page.getByRole('button', { name: 'Data Science' }).click();
    await expect(page).toHaveURL(/domain=data-science/);
    await expect(page.getByText('Sample ML Pipeline')).toBeVisible();

    await page.goto('/en/projects');
    await page.getByRole('link', { name: 'Request NDA walkthrough' }).click();
    await expect(page).toHaveURL(/category=nda&project=sample-nda/);

    await page.getByLabel('Name').fill('Rina Putri');
    await page.getByRole('button', { name: /Switch language/i }).click();
    await expect(page).toHaveURL(/\/id\/contact\?category=nda&project=sample-nda/);
    await expect(page.getByLabel('Nama')).toHaveValue('Rina Putri');

    await page.getByLabel('Email').fill('rina@example.com');
    await page.getByLabel('Pesan').fill('Saya ingin menjadwalkan NDA walkthrough.');
    await page.getByRole('button', { name: 'Kirim' }).click();
    await expect(page.getByText('Pesan diterima')).toBeVisible();
  });

  for (const width of [360, 768, 1280, 1440]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['/en', '/en/projects', '/en/notes', '/en/contact']) {
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(overflow, `Overflow detected on ${path} at ${width}px`).toBe(false);
      }
    });
  }
});
