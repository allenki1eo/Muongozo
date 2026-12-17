import { expect, test } from '@playwright/test';

test('anonymous access is confined to the academy', async ({ request }) => {
  for (const [base, expected] of [
    ['http://127.0.0.1:3177', 404],
    ['http://127.0.0.1:3176', 401],
  ] as const) {
    const home = await request.get(base);
    expect(home.status()).toBe(200);
    expect(await home.text()).not.toContain('data-api-key');
    for (const path of [
      'dashboard',
      'dashboard/knowledge',
      'embed',
      'api/settings',
      'api/analytics',
      'api/knowledge',
    ]) {
      expect((await request.get(base + '/' + path)).status()).toBe(expected);
    }
    for (const path of ['chat', 'analytics', 'knowledge']) {
      expect((await request.post(base + '/api/' + path, { data: {} })).status()).toBe(expected);
    }
    expect((await request.put(base + '/api/settings', { data: {} })).status()).toBe(expected);
    expect((await request.delete(base + '/api/knowledge?id=sample')).status()).toBe(expected);
  }
});

test.describe('operator pilot', () => {
  test.use({
    httpCredentials: { username: 'operator', password: 'test-only-operator-password', send: 'always' },
  });
  test('settings omit the legacy key and block writes from other origins', async ({ request }) => {
    const settings = await request.get('/api/settings');
    expect(settings.status()).toBe(200);
    expect(await settings.json()).not.toHaveProperty('apiKey');
    const write = await request.put('/api/settings', {
      data: { name: 'test' },
      headers: { origin: 'https://example.org' },
    });
    expect(write.status()).toBe(403);
    expect((await request.post('/api/chat', { data: {} })).status()).toBe(503);
  });
  test('coach follows real form state and waits for a successful save', async ({ page }) => {
    await page.goto('/dashboard/knowledge');
    await page.getByText('Niongoze · Guide me').click();
    const cue = page.locator('[data-coach]');
    await expect(cue).toHaveAttribute('data-coach', 'open');
    await cue.click();
    await expect(cue).toHaveAttribute('data-coach', 'title');
    await page.getByLabel('Title', { exact: true }).fill('Sample lesson');
    await expect(cue).toHaveAttribute('data-coach', 'content');
    await page.getByLabel('Content', { exact: true }).fill('Sample lesson content');
    await expect(cue).toHaveAttribute('data-coach', 'save');
    await page.route('**/api/knowledge', (route) => route.fulfill({ status: 500 }), { times: 1 });
    await cue.click();
    await expect(page.locator('p[role=alert]')).toContainText('Save unconfirmed');
    await expect(cue).toHaveAttribute('data-coach', 'save');
    await cue.click();
    await expect(page.locator('#guide-copy')).toContainText('imehifadhiwa');
    await expect(page.getByText('Sample lesson', { exact: true })).toBeVisible();
  });
});
