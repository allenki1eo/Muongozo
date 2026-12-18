import { expect, test } from '@playwright/test';

for (const [label, viewport] of [
  ['desktop', { width: 1440, height: 900 }],
  ['mobile', { width: 390, height: 844 }],
] as const) {
  test('landing page renders cleanly with zero overflow on ' + label, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.locator('[data-landing="true"]')).toBeVisible();
    await expect(page.locator('h1')).toContainText('Kiswahili and English');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);

    // Hanki Technologies attribution link is visible in footer on all viewports
    const footerHanki = page.locator('footer a[href="https://hanki.co.tz"]').first();
    await expect(footerHanki).toBeVisible();

    expect(errors).toEqual([]);
  });
}

test('bilingual toggle, interactive hero coach, and module tabs work', async ({ page }) => {
  await page.goto('/');

  // Switch to Kiswahili
  await page.locator('[data-lang-btn="sw"]').click();
  await expect(page.locator('h1')).toContainText('Fundisha mifumo halisi');

  // Interactive Hero Coach: wrong choice -> recovery -> right choices -> completion
  await page.locator('[data-demo-choice="reports"]').click();
  await expect(page.locator('[data-demo-recovery="true"]')).toBeVisible();
  await page.locator('[data-demo-choice="records"]').click();
  await page.locator('[data-demo-choice="oct"]').click();
  await expect(page.locator('[data-demo-recovery="true"]')).toContainText('Oktoba 2026');
  await page.locator('[data-demo-choice="nov"]').click();
  await page.locator('[data-demo-choice="receipt"]').click();
  await expect(page.locator('[data-demo-complete="true"]')).toBeVisible();

  // Switch back to English and cycle module tabs
  await page.locator('[data-lang-btn="en"]').click();
  await page.locator('[data-module-tab="knowledge"]').click();
  await expect(page.getByText('Ninawezaje kuona rekodi ya mzigo wa Moshi?')).toBeVisible();
  await page.locator('[data-module-tab="studio"]').click();
  await expect(page.getByText('Hanki Warehouse', { exact: true })).toBeVisible();
});
