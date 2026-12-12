import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ARTIFACT_DIR =
  'C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55';

const ROUTES = ['/', '/pdf-studio', '/design-system', '/api-workbench', '/barrierefreiheit'];

test.describe('WissensKern DE — E2E & BITV 2.0 / WCAG 2.1 AA Accessibility Suite', () => {
  for (const route of ROUTES) {
    test(`Route ${route} passes WCAG 2.1 AA (@axe-core) with 0 violations and 0 console errors`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => consoleErrors.push(String(err)));

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);

      if (route === '/') {
        await page.screenshot({ path: `${ARTIFACT_DIR}/wk_home_1440_light.png`, fullPage: false });
      }
      if (route === '/design-system') {
        await page.screenshot({ path: `${ARTIFACT_DIR}/wk_design_system_1440.png`, fullPage: false });
      }

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      const axeResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      expect(axeResults.violations).toEqual([]);
      expect(consoleErrors).toEqual([]);
    });
  }

  test('Tablet (768px) & Mobile (390px) Dark Mode maintain 0 WCAG 2.1 AA violations and 0px overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${ARTIFACT_DIR}/wk_home_768_tablet.png`, fullPage: false });
    const overflowTablet = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflowTablet).toBeLessThanOrEqual(1);

    await page.setViewportSize({ width: 390, height: 844 });
    // Switch to Dark Mode
    await page.getByTestId('theme-toggle-btn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${ARTIFACT_DIR}/wk_home_390_dark_mobile.png`, fullPage: false });

    const overflowMobile = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflowMobile).toBeLessThanOrEqual(1);

    const axeDark = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(axeDark.violations).toEqual([]);
  });

  test('Interactive workflows: ETag 304 cache hit, PDF/UA compilation, and Live Editorial save', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // 1. Switch to Dark Mode at 1440px and capture desktop dark preview
    await page.getByTestId('theme-toggle-btn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${ARTIFACT_DIR}/wk_home_1440_dark.png`, fullPage: false });
    await page.getByTestId('theme-toggle-btn').click();
    await page.waitForTimeout(200);

    // 2. Test HTTP 304 Cache Hit button
    await page.getByRole('button', { name: /If-None-Match/i }).click();
    await expect(page.getByText('HTTP 304')).toBeVisible();

    // 3. Test Live Editorial mode
    await page.getByRole('button', { name: /Live-Redaktion/i }).click();
    const titleInput = page.getByLabel(/Titel \(DE\)/i);
    await titleInput.fill('BITV 2.0 & WCAG 2.1 AA Leitfaden (Live-Update)');
    await page.getByRole('button', { name: /Änderungen speichern/i }).click();
    await expect(page.getByText(/ETag wurde neu berechnet/i)).toBeVisible();

    // Switch back to Read Mode & verify updated title
    await page.getByRole('button', { name: /Lesemodus/i }).click();
    await expect(
      page.getByRole('heading', { name: /BITV 2\.0 & WCAG 2\.1 AA Leitfaden \(Live-Update\)/i }),
    ).toBeVisible();

    // 4. Test PDF/UA Studio Report Compilation
    await page.goto('/pdf-studio', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Nur Strukturbaum/i }).click();
    await expect(page.getByText(/Matterhorn-Protokoll Prüfergebnis/i)).toBeVisible();
    await expect(page.getByText(/Generierter PDF StructTreeRoot/i)).toBeVisible();
    await page.screenshot({ path: `${ARTIFACT_DIR}/wk_pdf_studio_1440.png`, fullPage: false });

    // Verify real binary PDF API endpoint returns %PDF-
    const pdfResponse = await page.request.post('/api/export/pdf', {
      data: {
        scope: 'single',
        slug: 'bitv-2-0-web-richtlinien',
        locale: 'de',
        responseMode: 'binary',
      },
    });
    expect(pdfResponse.status()).toBe(200);
    expect(pdfResponse.headers()['content-type']).toBe('application/pdf');
    expect(pdfResponse.headers()['x-pdfua-standard']).toBe('ISO-14289-1');
    const bytes = await pdfResponse.body();
    expect(bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  });
});
