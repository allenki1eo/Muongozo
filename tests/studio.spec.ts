import { test, expect, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { blank, transition } from '../src/studio/model';

const standalone = pathToFileURL('build/Muongozo-Studio.html').href;
const click = (page: Page, action: string) => page.locator('[data-mz-id="' + action + '"]').click();

async function recordSteps(page: Page, actions: string[]) {
  await page.locator('[data-new]').click();
  await page.locator('[data-record]').click();
  for (const action of actions) await click(page, action);
  await expect(page.locator('.st-steps li')).toHaveCount(actions.length);
  await page.locator('[data-edit]').click();
}

async function publish(page: Page, count: number) {
  await page.locator('[data-preview]').click();
  await expect(page.locator('[data-review]')).toBeDisabled();
  for (let i = 0; i < count; i++) await page.locator('[data-mz-focus]').click();
  await page.locator('[data-review]').click();
  await expect(page.locator('[data-publish]')).toBeDisabled();
  await page.getByRole('checkbox').check();
  await page.locator('[data-publish]').click();
  await expect(page.locator('[data-withdraw]')).toBeVisible();
}

test('offline trainer can distribute a bilingual, learner-only file on a narrow screen', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const network: string[] = [];
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) network.push(r.url());
  });
  await page.context().setOffline(true);
  await page.goto(standalone);
  await recordSteps(page, ['files', 'november', 'openReceipt']);
  const sw = page.locator('.st-form input').first();
  await sw.fill('Previous private draft');
  await page.locator('[data-save]').click();
  await expect(page.locator('[data-save]')).toBeDisabled();
  await sw.fill('Risiti ya mafuta');
  const en = page.locator('.st-form textarea').nth(1);
  await en.fill(' ');
  await expect(page.locator('[data-preview]')).toBeDisabled();
  const instruction = 'Open Documents </script><b>for records</b> $&';
  await en.fill(instruction);
  await page.locator('.st-form textarea').nth(3).fill('Trainer reviewed reason.');
  await publish(page, 3);
  const event = page.waitForEvent('download');
  await page.locator('[data-download]').click();
  const out = info.outputPath('student.html');
  await (await event).saveAs(out);
  await page.goto(pathToFileURL(out).href);
  await expect(page.locator('h1')).toHaveText('Risiti ya mafuta');
  expect(await page.content()).not.toContain('Previous private draft');
  await expect(page.locator('[data-new]')).toHaveCount(0);
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('.mz-copy')).toHaveText(instruction);
  await page.locator('[data-question]').fill('Why Documents?');
  await page.locator('[data-question]').press('Enter');
  await expect(page.locator('[data-answer] p')).toHaveText('Trainer reviewed reason.');
  await page.locator('[data-question]').fill('Excel');
  await page.locator('[data-question]').press('Enter');
  await expect(page.locator('[data-answer=unknown]')).toBeVisible();
  await expect(page.locator('[data-option]')).toHaveCount(0);
  await click(page, 'work');
  await expect(page.locator('[data-mz-focus]')).toHaveAttribute('data-mz-id', 'home');
  await click(page, 'home');
  await page.getByText('Private area', { exact: true }).click();
  await expect(page.locator('[data-guide=paused]')).toBeVisible();
  await click(page, 'return');
  await expect(page.locator('[data-mz-focus]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Resume' }).click();
  for (const action of ['files', 'november', 'openReceipt']) await click(page, action);
  await expect(page.locator('[data-guide=done]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(network).toEqual([]);
});

test('recording stops on protected or ambiguous controls and resumes from the last verified screen', async ({
  page,
}) => {
  await page.goto(standalone);
  await page.locator('[data-new]').click();
  await page.locator('[data-record]').click();
  await click(page, 'quick-files');
  await page.getByText('Private area', { exact: true }).click();
  await expect(page.locator('.st-steps li')).toHaveCount(1);
  await expect(page.locator('.st-steps .st-alert')).toBeVisible();
  await page.locator('[data-record]').click();
  await page.locator('[data-mz-id=november]').evaluate((node) => node.after(node.cloneNode(true)));
  await page.locator('[data-mz-id=november]').first().click();
  await expect(page.locator('[data-record]')).toBeVisible();
  await expect(page.locator('.st-steps li')).toHaveCount(1);
  await page.locator('[data-undo]').click();
  await page.locator('[data-record]').click();
  await click(page, 'courses');
  await click(page, 'safety');
  await expect(page.locator('.st-steps li')).toHaveCount(2);
  await page.locator('[data-edit]').click();
  await page.locator('[data-save]').click();
  await expect(page.locator('[data-save]')).toBeDisabled();
  await page.reload();
  await expect(page.getByText('Fungua Workplace safety', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('hanki.desk.demo.v1'))).toBeNull();
});

test('a shortcut to the end of a longer route cannot approve an incomplete preview', async ({
  page,
}) => {
  await page.goto(standalone);
  await recordSteps(page, ['files', 'october', 'november']);
  await page.locator('[data-preview]').click();
  await click(page, 'files');
  await click(page, 'november');
  await expect(page.locator('[data-review]')).toBeDisabled();
  await expect(page.locator('[data-mz-focus]')).toHaveAttribute('data-mz-id', 'home');
  for (const action of ['home', 'files', 'october', 'november']) await click(page, action);
  await expect(page.locator('[data-review]')).toBeEnabled();
});

test('operator access is required to read drafts or write lessons', async ({ request }) => {
  for (const [port, status] of [
    [3176, 401],
    [3177, 404],
  ]) {
    const base = 'http://127.0.0.1:' + port;
    for (const path of ['/api/studio', '/dashboard/studio'])
      expect((await request.get(base + path)).status()).toBe(status);
    expect((await request.post(base + '/api/studio', { data: {} })).status()).toBe(status);
  }
});

test.describe('Hosted Studio', () => {
  test.use({
    httpCredentials: { username: 'operator', password: 'test-only-operator-password', send: 'always' },
  });
  test('operator can publish a real learner route using the dashboard', async ({ page, browser }) => {
    await page.goto('/dashboard/studio');
    await recordSteps(page, ['work', 'edit', 'sample', 'save']);
    await publish(page, 4);
    const url = await page.locator('a[href^="/learn/"]').evaluate((a: HTMLAnchorElement) => a.href);
    const student = await browser.newPage({ httpCredentials: undefined });
    await student.goto(url);
    await expect(student.locator('h1')).toHaveText('Hifadhi rasimu ya ripoti');
    await expect(student.locator('[data-mz-focus]')).toHaveAttribute('data-mz-id', 'work');
    await student.close();
  });
  test('server validates every change, detects stale saves and releases only the selected version', async ({
    request,
    playwright,
  }) => {
    const guest = await playwright.request.newContext();
    const id = randomUUID();
    const publicLesson = () => guest.get('http://127.0.0.1:3176/learn/' + id);
    const post = (revision: number, command: unknown) =>
      request.post('/api/studio', { data: { id, revision, command } });
    const step = transition('home', 'courses')!.frame;
    const draft = { ...blank(), title: { sw: 'Mafunzo', en: 'Lesson one' }, frames: [step] };
    for (const frame of [
      { ...step, to: 'private' },
      { ...step, action: 'unknown' },
      { ...step, from: 'files' },
    ]) {
      expect((await post(0, { kind: 'save', draft: { ...draft, frames: [frame] } })).status()).toBe(400);
    }
    const publish = { kind: 'publish', approved: true };
    expect(
      (await post(0, { kind: 'save', draft: { ...draft, title: { sw: '', en: 'Draft' } } })).status(),
    ).toBe(200);
    expect((await post(1, publish)).status()).toBe(400);
    expect((await post(1, { kind: 'save', draft })).status()).toBe(200);
    expect((await post(1, { kind: 'save', draft })).status()).toBe(409);
    expect((await publicLesson()).status()).toBe(404);
    expect((await post(2, { kind: 'publish', approved: false })).status()).toBe(400);
    expect((await post(2, publish)).status()).toBe(200);
    const v2 = { ...draft, title: { sw: 'Mafunzo mapya', en: 'Lesson two' } };
    expect((await post(3, { kind: 'save', draft: v2 })).status()).toBe(200);
    const html = await (await publicLesson()).text();
    expect(html).toContain('Lesson one');
    expect(html).not.toContain('Lesson two');
    expect((await post(4, publish)).status()).toBe(200);
    expect(await (await publicLesson()).text()).toContain('Lesson two');
    const restored = await (await post(5, { kind: 'restore', version: 1 })).json();
    expect(restored.draft.title.en).toBe('Lesson two');
    const rolledBack = await (await publicLesson()).text();
    expect(rolledBack).toContain('Lesson one');
    expect(rolledBack).not.toContain('Lesson two');
    expect((await post(6, { kind: 'withdraw' })).status()).toBe(200);
    const gone = await publicLesson();
    expect(gone.status()).toBe(404);
    expect(await gone.text()).not.toContain('Lesson one');
    await guest.dispose();
  });
});
