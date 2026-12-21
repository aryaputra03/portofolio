import { expect, test } from '@playwright/test';

test('admin login -> create project -> publish -> visible on public catalog (P7-T09)', async ({
  page,
}) => {
  let loggedIn = false;
  const projects: Array<Record<string, unknown>> = [];

  await page.route('**/sanctum/csrf-cookie', async (route) => {
    await route.fulfill({ status: 204 });
  });

  await page.route('**/api/v1/admin/me', async (route) => {
    if (!loggedIn) {
      await route.fulfill({
        status: 401,
        json: {
          error: { code: 'UNAUTHENTICATED', message: 'Unauthenticated.' },
          meta: { request_id: 'm1' },
        },
      });
      return;
    }
    await route.fulfill({
      json: {
        data: { id: 1, name: 'Owner', email: 'owner@example.com' },
        meta: { request_id: 'm2' },
      },
    });
  });

  await page.route('**/api/v1/admin/login', async (route) => {
    loggedIn = true;
    await route.fulfill({
      json: {
        data: { id: 1, name: 'Owner', email: 'owner@example.com' },
        meta: { request_id: 'l1' },
      },
    });
  });

  await page.route('**/api/v1/admin/projects**', async (route) => {
    const method = route.request().method();
    if (method === 'GET') {
      await route.fulfill({
        json: {
          data: projects,
          meta: { request_id: 'ap1', page: 1, per_page: 50, total: projects.length, last_page: 1 },
        },
      });
      return;
    }
    if (method === 'POST') {
      const body = route.request().postDataJSON() as Record<string, unknown>;
      const created = {
        id: 101,
        ...body,
        published_at: body.status === 'public' ? '2026-12-22T00:00:00Z' : null,
        created_at: '2026-12-22T00:00:00Z',
        updated_at: '2026-12-22T00:00:00Z',
        deleted_at: null,
      };
      projects.push(created);
      await route.fulfill({ status: 201, json: { data: created, meta: { request_id: 'ap2' } } });
    }
  });

  await page.route('**/api/v1/projects**', async (route) => {
    await route.fulfill({
      json: {
        data: projects.filter((p) => p.status === 'public'),
        meta: { request_id: 'pub1' },
      },
    });
  });

  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);

  await page.getByLabel('Email').fill('owner@example.com');
  await page.getByLabel('Password').fill('strong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin\/projects/);

  await page.getByRole('link', { name: 'New project' }).click();
  await page.getByLabel('Slug (kebab-case)').fill('e2e-published-project');
  await page.getByLabel('Status').selectOption('public');
  await page.getByLabel('Title').fill('E2E Published Project');
  await page.getByLabel('Summary').fill('Created via Playwright admin flow.');
  await page.getByLabel('Context & Problem (Markdown)').fill('Context.');
  await page.getByLabel('Architecture / Technical Decisions (Markdown)').fill('Architecture.');
  await page.getByLabel('Trade-offs (Markdown)').fill('Trade-offs.');
  await page.getByLabel('Results / Metrics Narrative (Markdown)').fill('Results.');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page).toHaveURL(/\/admin\/projects/);
  await expect(page.getByText('E2E Published Project')).toBeVisible();

  await page.goto('/en/projects');
  await expect(page.getByText('E2E Published Project')).toBeVisible();
});
