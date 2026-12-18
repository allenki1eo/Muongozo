import { test, expect, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { report, checks, currentDraft } from '../src/enterprise/metrics';
import { sample, colors, type Workspace } from '../src/enterprise/model';

const click = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();
test('EAT cohorts count learner retries, deduplicate help and keep release checks separate', () => {
  const now = Date.parse('2026-12-18T19:00:00Z');
  const first = Date.parse('2026-12-11T21:00:00Z');
  const user = { id: 'a', label: 'A', role: 'admin' as const, active: true };
  const run = {
    id: 'r',
    member: 'l',
    connector: 'c',
    name: 'Trip',
    version: 1,
    started: first,
    completed: now,
    total: 2,
    step: 2,
    hints: [1],
  };
  const ticket = { id: 't', run: 'r', member: 'l', name: 'Trip', step: 1, created: now, resolved: null };
  const app = {
    id: 'c',
    app: 'warehouse-v1',
    origin: 'https://example.org',
    enabled: true,
    version: 2,
    revision: 3,
    live: sample,
    draft: { name: sample.name, steps: sample.steps, finish: sample.finish },
  };
  const w: Workspace = {
    brand: { name: 'Example', color: colors[0] },
    user,
    members: [user, { ...user, id: 'l', role: 'learner' }],
    apps: [app],
    runs: [
      run,
      { ...run, id: '2', started: first - 1 },
      { ...run, id: '3', started: now, step: 0, completed: null, hints: [] },
      { ...run, id: '4', member: 'a' },
    ],
    tickets: [ticket, { ...ticket, id: 'u' }, { ...ticket, id: 'v', knowledge: true, step: 0 }],
  };
  const data = report(w, 7, now);
  expect(data).toMatchObject({ started: 2, completed: 1, learners: 1 });
  expect(data.series[0]).toMatchObject({ started: 1, completed: 1 });
  expect(data.steps[0][1]).toMatchObject({ requests: 1, hints: 1, reached: 1 });
  expect(data.steps[1][1]).toMatchObject({ requests: 0, stopped: 1, reached: 2 });
  expect(report(w, 30, now).started).toBe(3);
  expect(currentDraft(app)).toBe(true);
  expect(checks(w)[0].items.at(-1)?.pass).toBe(false);
  w.runs[3].version = 2;
  expect(checks(w)[0].items.every((i) => i.pass)).toBe(true);
});
test('offline preview at phone width closes a question, rehearses a draft and resets', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) requests.push(r.url());
  });
  await page.context().setOffline(true);
  await page.setViewportSize({ width: 320, height: 790 });
  await page.goto(pathToFileURL('build/Muongozo-Studio-9.html').href);
  await expect(page.locator('.en-stats')).toContainText('47 of 59 finished');
  await page.getByRole('button', { name: 'Edit step' }).first().click();
  await expect(page.locator('.en-step:focus')).toHaveCount(1);
  await click(page, 'Overview');
  await click(page, '30 days');
  await expect(page.locator('.ms-chart [role=img]')).toHaveCount(30);
  await page.getByRole('button', { name: /Unanswered questions/ }).click();
  await page.getByLabel('Reply to learner').fill('Chagua View stock.');
  await click(page, 'Reply and resolve');
  await click(page, 'Overview');
  await expect(page.getByText('Unanswered questions')).toHaveCount(0);
  await click(page, 'Catalog');
  await page.getByRole('button', { name: /Dispatch register/ }).click();
  await click(page, 'Create connector draft');
  await page.getByText('Edit bilingual guide').first().click();
  await click(page, 'Jaribu · trips');
  await click(page, 'Jaribu · view-trip');
  await expect(page.getByText(/Umemaliza mazoezi/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await click(page, 'Overview');
  await expect(page.locator('.en-stats')).toContainText('47 of 59 finished');
  await page.reload();
  await expect(page.getByText('Unanswered questions')).toBeVisible();
  expect(requests).toEqual([]);
});
test('hosted catalog, validation, reorder, review, branding and staff test of the published version', async ({
  page,
  playwright,
}) => {
  const operator = await playwright.request.newContext({
    httpCredentials: { username: 'operator', password: 'test-only-operator-password', send: 'always' },
  });
  const response = await operator.post('/api/enterprise', {
    data: { action: 'create', name: 'Example ' + randomUUID(), admin: 'Owner', color: colors[1] },
  });
  const key = (await response.json()).secret;
  await operator.dispose();
  await page.goto('/workplace');
  await page.getByLabel('Member key').fill(key);
  await click(page, 'Sign in');
  await click(page, 'People');
  await page.getByLabel('Tutor name').fill('Msaidizi');
  await click(page, 'Save branding');
  await expect(page.getByText(/Msaidizi · Example/)).toBeVisible();
  await click(page, 'Catalog');
  await click(page, 'Create connector draft');
  await page.getByText('Edit bilingual guide').click();
  await click(page, 'Move step 1 down');
  await expect(page.getByLabel('Control ID').first()).toHaveValue('view');
  await click(page, 'Move step 1 down');
  await page.getByLabel('Finish screen ID').fill('home');
  await expect(page.getByText(/Give each screen/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save draft' })).toBeDisabled();
  await page.getByLabel('Finish screen ID').fill('viewed');
  await page
    .getByRole('textbox', { name: 'Instruction', exact: true })
    .first()
    .fill('Find the delivery list.');
  await click(page, 'English');
  await expect(page.locator('.ms-rehearse h3')).toHaveText('Find the delivery list.');
  await click(page, 'Simulate · deliveries');
  await click(page, 'Simulate · view');
  await expect(page.getByText('Rehearsal complete · viewed')).toBeVisible();
  await click(page, 'Save draft');
  await page.getByText('Review and publish').click();
  await page.getByRole('checkbox').check();
  await click(page, 'Publish and enable');
  await click(page, 'Get pairing code');
  const code = await page.getByLabel('Pairing code').inputValue();
  const url = await page.getByText('Open warehouse').getAttribute('href');
  await click(page, 'Readiness');
  await expect(page.getByText('Pending')).toHaveCount(1);
  const site = await page.context().newPage();
  await site.goto(url!);
  await site.getByLabel('Msimbo wa kuunganisha').fill(code);
  await click(site, 'Unganisha');
  await expect(site.getByText(/Msaidizi · Example/)).toBeVisible();
  await site.locator('#deliveries').click();
  await site.locator('#view').click();
  await expect(site.locator('[data-stage=done]')).toBeVisible();
  await click(page, 'Refresh');
  await expect(page.getByText('Yes', { exact: true })).toHaveCount(4);
  await click(page, 'Overview');
  await expect(page.getByText(/No learner sessions/)).toBeVisible();
});
