import { applySuggestions } from '../src/enterprise/teach';
import { test, expect, type APIRequestContext, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { sample, colors } from '../src/enterprise/model';

const base = 'http://127.0.0.1:3176',
  partner = 'http://127.0.0.1:3177';
const auth = { username: 'operator', password: 'test-only-operator-password', send: 'always' } as const;
const post = (req: APIRequestContext, data: object) => req.post(base + '/workplace/session', { data });
async function member(req: APIRequestContext, data: object) {
  const res = await post(req, data);
  expect(res.status(), await res.text()).toBe(200);
  return res.json();
}
async function provision(req: APIRequestContext) {
  const res = await req.post(base + '/api/enterprise', {
    data: { action: 'create', name: 'Hanki ' + randomUUID(), admin: 'Owner', color: colors[1] },
  });
  expect(res.status()).toBe(200);
  return (await res.json()).secret as string;
}
const signin = (req: APIRequestContext, code: string) => member(req, { action: 'login', code });
async function register(req: APIRequestContext, origin = partner) {
  const { state } = await member(req, { action: 'register', app: 'warehouse-v1', origin });
  return state.apps[0].id as string;
}
async function publish(req: APIRequestContext, id: string, revision = 1) {
  return member(req, { action: 'publish', id, revision, approved: true });
}
const pair = async (req: APIRequestContext, id: string) =>
  (await member(req, { action: 'pair', id })).secret as string;
const demo = pathToFileURL('build/Muongozo-Connector.html').href;
const stage = (p: Page, name: string) => p.locator('[data-stage=' + name + ']');
const click = (p: Page, name: string) => p.getByRole('button', { name, exact: true }).click();

test('offline trainer edits a bilingual walkthrough and a learner asks for help on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.context().setOffline(true);
  await page.goto(demo);
  await click(page, 'Teach Muongozo');
  await click(page, 'Anza kurekodi');
  await page.locator('#deliveries').click();
  await page.locator('#view').click();
  await click(page, 'Hakiki');
  await click(page, 'Hariri');
  const fields = page.locator('textarea');
  await expect(fields).toHaveCount(8);
  await fields.nth(0).fill('Chagua mizigo.');
  await fields.nth(2).fill('Hapa kuna mizigo yote.');
  await click(page, 'Jaribu kama mwanafunzi');
  await expect(stage(page, 'active')).toContainText('Chagua mizigo.');
  const input = page.getByRole('textbox');
  await input.fill('Kwa nini?');
  await input.press('Enter');
  await expect(stage(page, 'active')).toContainText('Hapa kuna mizigo yote.');
  await input.fill('Sioni');
  await input.press('Enter');
  await expect(stage(page, 'active')).toContainText('zambarau');
  await click(page, 'English');
  await expect(stage(page, 'active')).toContainText('Choose');
  await page.locator('#deliveries').click();
  await expect(stage(page, 'active')).toContainText('Moshi');
  await page.locator('#view').click();
  await expect(stage(page, 'done')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});

test('training refuses private screens, hidden OTPs, wrong destinations and unconfirmed clicks', async ({
  page,
}) => {
  await page.goto(demo);
  await click(page, 'Teach Muongozo');
  await click(page, 'Anza kurekodi');
  await page.locator('#private').click();
  await expect(stage(page, 'interrupted')).toBeVisible();
  await page.locator('#back').click();
  await click(page, 'Anza kurekodi');
  await page
    .locator('#warehouse')
    .evaluate((el) => el.insertAdjacentHTML('beforeend', '<input hidden autocomplete="one-time-code">'));
  await expect(stage(page, 'interrupted')).toBeVisible();
  await page.locator('input[hidden]').evaluate((el) => el.remove());
  await click(page, 'Anza kurekodi');
  await page.locator('#deliveries').evaluate((el) => (el.dataset.mzNext = 'wrong'));
  await page.locator('#deliveries').click();
  await expect(stage(page, 'interrupted')).toBeVisible();
  await expect(page.getByText('Hakiki', { exact: true })).toHaveCount(0);
  await page.reload();
  await click(page, 'Teach Muongozo');
  await click(page, 'Anza kurekodi');
  await page.locator('#deliveries').evaluate((el) => (el.onclick = null));
  await page.locator('#deliveries').click();
  await expect(stage(page, 'recording')).toContainText('0 / 12');
  await page.keyboard.press('Escape');
  await expect(stage(page, 'interrupted')).toBeVisible();
});

test('model text can never change targets and malformed suggestions are rejected', () => {
  const output = sample.steps.map((s) => ({ ...s, target: 'other', en: 'Choose this button.' }));
  const result = applySuggestions(sample, JSON.stringify(output));
  expect(result.steps[0]).toEqual({ ...sample.steps[0], en: 'Choose this button.' });
  for (const raw of [
    '[]',
    '{}',
    'null',
    ...['', 'Enter your PIN', '<b>Hello</b>', 'https://example.org', 'a'.repeat(201)].map((en) =>
      JSON.stringify(output.map((s) => ({ ...s, en }))),
    ),
  ])
    expect(() => applySuggestions(sample, raw)).toThrow();
});

test('trainer capability is scoped, revision-bound and single use, with a separate staff proposal', async ({
  playwright,
  request,
}) => {
  const op = await playwright.request.newContext({ httpCredentials: auth });
  await signin(request, await provision(op));
  const id = await register(request);
  await publish(request, id);
  const learner = await playwright.request.newContext(),
    trainer = await playwright.request.newContext();
  for (const [c, role] of [
    [learner, 'learner'],
    [trainer, 'trainer'],
  ] as const)
    await signin(c, (await member(request, { action: 'member', label: role, role })).secret);
  for (const action of ['teach', 'discard', 'suggest'])
    expect((await post(learner, { action, id, revision: 2 })).status()).toBe(403);
  const call = (token: string, action = 'connect', edges?: object[], origin = partner) =>
    request.post('/bridge', {
      headers: { origin },
      data: { id, app: 'warehouse-v1', token, action, edges },
    });
  const issue = async (revision: number) =>
    (await member(trainer, { action: 'teach', id, revision })).secret;
  const code = await issue(2);
  expect((await call(code, 'connect', undefined, 'https://other.example.org')).status()).toBe(403);
  const { token, teach } = await (await call(code)).json();
  expect(teach).toBe(true);
  expect((await call(code)).status()).toBe(403);
  await member(request, { action: 'draft', id, revision: 2, guide: sample });
  const edge = { screen: 'home', target: 'open', to: 'done' };
  expect((await call(token, 'record', [edge])).status()).toBe(409);
  const session = (await (await call(await issue(3))).json()).token;
  for (const edges of [
    [],
    [edge, edge],
    [{ ...edge, value: 'unexpected' }],
    [{ ...edge, to: 'home' }],
    [{ ...edge, target: 'submit' }],
    Array(13).fill(edge),
  ])
    expect((await call(session, 'record', edges)).status()).toBe(400);
  expect((await call(session, 'record', [edge])).status()).toBe(200);
  expect((await call(session, 'record', [edge])).status()).toBe(403);
  const snapshot = (await member(trainer, { action: 'read' })).state;
  expect(snapshot.apps[0].capture.steps[0].target).toBe('open');
  expect(snapshot.apps[0].draft).toEqual(sample);
  expect(snapshot.runs).toHaveLength(0);
  expect((await member(learner, { action: 'read' })).state.apps[0].capture).toBeUndefined();
  expect((await post(trainer, { action: 'suggest', id, revision: 4 })).status()).toBe(503);
  expect((await (await call(await pair(learner, id))).json()).guide).toEqual(sample);
  const cleared = await member(trainer, { action: 'discard', id, revision: 4 });
  expect(cleared.state.apps[0].capture).toBeUndefined();
  await Promise.all([op, learner, trainer].map((c) => c.dispose()));
});

test('Workplace UI records before publication, reviews, publishes and flags a renamed button', async ({
  page,
  playwright,
}) => {
  const op = await playwright.request.newContext({ httpCredentials: auth });
  await page.goto('/workplace');
  await page.getByLabel('Member key').fill(await provision(op));
  await op.dispose();
  await click(page, 'Sign in');
  await click(page, 'Connectors');
  await click(page, 'Register connector');
  await click(page, 'Get training code');
  const code = await page.getByLabel('Training code').inputValue();
  const url = await page.getByText('Open warehouse').getAttribute('href');
  const site = await page.context().newPage();
  const requests: string[] = [];
  site.on('request', (r) => {
    if (r.url().endsWith('/bridge') && r.postData()) requests.push(r.postData()!);
  });
  const connect = async (token: string) => {
    if (site.url() === base + url) await site.reload();
    else await site.goto(base + url);
    await click(site, 'English');
    await site.getByLabel('Pairing code').fill(token);
    await click(site, 'Connect');
  };
  await connect(code);
  await click(site, 'Start recording');
  await site
    .locator('#warehouse')
    .evaluate((el) => el.insertAdjacentHTML('beforeend', '<input value="NEVER-SEND-ME">'));
  await site.locator('#deliveries').click();
  await site.locator('#view').click();
  await click(site, 'Review');
  await click(site, 'Send to Workplace');
  await expect(stage(site, 'sent')).toBeVisible();
  expect(JSON.parse(requests.at(-1)!).edges).toEqual([
    { screen: 'home', target: 'deliveries', to: 'list' },
    { screen: 'list', target: 'view', to: 'viewed' },
  ]);
  await click(page, 'Refresh');
  await click(page, 'Review in editor');
  await page
    .getByRole('textbox', { name: 'Instruction', exact: true })
    .first()
    .fill('Review the deliveries.');
  await click(page, 'Save draft');
  await page.getByText('Review and publish').click();
  await page.getByRole('checkbox').check();
  await click(page, 'Publish and enable');
  await click(page, 'Get pairing code');
  await connect(await page.getByLabel('Pairing code').inputValue());
  await expect(stage(site, 'active')).toContainText('Review the deliveries.');
  await site.getByRole('textbox').fill('why NEVER-SEND-ME');
  await site.getByRole('textbox').press('Enter');
  const report = site.waitForResponse(
    (r) => r.url().endsWith('/bridge') && r.request().postDataJSON()?.action === 'drift',
  );
  await site.locator('#deliveries').evaluate((el) => {
    el.dataset.mzReplaces = 'deliveries';
    el.dataset.mzControl = 'shipments';
  });
  await expect(stage(site, 'changed')).toBeVisible();
  expect((await report).status()).toBe(200);
  expect(requests.join('')).not.toContain('NEVER-SEND-ME');
  await click(page, 'Refresh');
  await expect(page.locator('.en-warning')).toContainText('shipments');
});

test('inventory kit resets for replay and refuses a new button destination', async ({ page }) => {
  await page.goto(pathToFileURL('build/connector-kit/inventory.html').href);
  await click(page, 'English');
  await click(page, 'Teach Muongozo');
  await click(page, 'Start recording');
  await click(page, 'View stock');
  await click(page, 'Review');
  await click(page, 'Edit');
  await click(page, 'Try as learner');
  await expect(stage(page, 'active')).toBeVisible();
  await page.locator('#open').evaluate((el) => (el.dataset.mzNext = 'other'));
  await expect(stage(page, 'paused')).toBeVisible();
  await page.locator('#open').evaluate((el) => (el.dataset.mzNext = 'done'));
  await click(page, 'Resume');
  await click(page, 'View stock');
  await expect(stage(page, 'done')).toBeVisible();
});
