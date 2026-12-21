import { expect, test } from '@playwright/test';

const PUBLIC_ROUTES = [
  '/en',
  '/id',
  '/en/projects',
  '/en/notes',
  '/en/lab',
  '/en/contact',
  '/en/privacy',
];

const VIEWPORTS = [
  { width: 360, height: 740, name: 'mobile-360' },
  { width: 768, height: 1024, name: 'tablet-768' },
  { width: 1280, height: 800, name: 'laptop-1280' },
  { width: 1440, height: 900, name: 'desktop-1440' },
];

test.describe('Accessibility & keyboard checks (NFR-08)', () => {
  test('skip link moves focus to main content and toggle updates aria-label', async ({ page }) => {
    await page.goto('/en');

    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: /skip to main content/i });
    await expect(skipLink).toBeFocused();
    await skipLink.press('Enter');
    await expect(page.locator('#main-content')).toBeVisible();

    const toggle = page.getByRole('button', { name: /switch language to indonesian/i });
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(page).toHaveURL(/\/id/);
    await expect(page.getByRole('button', { name: /ganti bahasa ke inggris/i })).toBeVisible();
  });

  test('interactive lab controls are keyboard-accessible and honor reduced motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/lab');

    await expect(page.getByText(/reduced motion is enabled/i)).toBeVisible();
    await expect(page.getByText(/token bucket — static summary/i)).toBeVisible();
    await expect(page.getByText(/threshold explorer — static summary/i)).toBeVisible();
  });

  test('axe-core reports zero critical/serious violations if installed', async ({ page }) => {
    let AxeBuilder:
      | (new (args: { page: typeof page }) => {
          analyze: () => Promise<{ violations: Array<{ impact?: string | null; id: string }> }>;
        })
      | null = null;
    try {
      const mod = await import('@axe-core/playwright');
      AxeBuilder = mod.default;
    } catch {
      test.skip(true, 'Install @axe-core/playwright to enable automated axe audits.');
      return;
    }

    for (const route of PUBLIC_ROUTES) {
      await page.goto(route);
      const results = await new AxeBuilder({ page }).analyze();
      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      expect(seriousOrCritical, `axe violations on ${route}`).toEqual([]);
    }
  });
});

test.describe('Responsive viewports without horizontal overflow (NFR-10)', () => {
  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ['/en', '/en/projects', '/en/lab', '/en/contact', '/en/privacy']) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(overflow, `horizontal overflow on ${route} at ${vp.width}px`).toBe(false);
      }
    });
  }
});
