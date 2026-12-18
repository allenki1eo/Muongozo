import { readFile } from 'node:fs/promises';
import { test, expect, type APIRequestContext, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { sample, savings, colors } from '../src/enterprise/model';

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
test('sample works offline on a phone and refuses ambiguous, private and mismatched targets', async ({
  page,
}) => {
  const traffic: string[] = [];
  page.on('request', (r) => {
    if (r.url().startsWith('http')) traffic.push(r.url());
  });
  await page.context().setOffline(true);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(demo);
  await page.getByRole('button', { name: 'Anza mazoezi' }).click();
  await expect(stage(page, 'active')).toBeVisible();
  await page.getByText('Nionyeshe').click();
  await expect(page.locator('#deliveries')).toBeFocused();
  await page.locator('#private').click();
  await expect(stage(page, 'paused')).toBeVisible();
  await page.locator('#back').click();
  await expect(stage(page, 'paused')).toBeVisible();
  await page.getByText('Endelea').click();
  await page.locator('#deliveries').evaluate((el) => {
    const clone = el.cloneNode(true) as HTMLElement;
    clone.id = 'clone';
    el.after(clone);
  });
  await expect(stage(page, 'paused')).toBeVisible();
  await page.locator('#clone').evaluate((n) => n.remove());
  await page.getByText('Endelea').click();
  await page.locator('#deliveries').click();
  await expect(stage(page, 'active')).toContainText('Moshi');
  await page.locator('#warehouse').evaluate((el) => (el.dataset.mzApp = 'changed-v2'));
  await expect(stage(page, 'paused')).toBeVisible();
  await page.locator('#warehouse').evaluate((el) => (el.dataset.mzApp = 'warehouse-v1'));
  await page.getByText('Endelea').click();
  await page.locator('#view').click();
  await expect(stage(page, 'done')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(traffic).toEqual([]);
});
test('organization isolation, access roles, draft review, member revocation and stale edits', async ({
  request,
  playwright,
}) => {
  const op = await playwright.request.newContext({ httpCredentials: auth });
  expect((await request.post('/api/enterprise', { data: { action: 'list' } })).status()).toBe(401);
  expect(
    (await request.post(partner + '/workplace/session', { data: { action: 'read' } })).status(),
  ).toBe(404);
  expect((await post(request, { action: 'read' })).status()).toBe(401);
  const owner = await provision(op);
  const a = await signin(request, owner);
  expect(a.state.user.role).toBe('admin');
  expect(JSON.stringify(a)).not.toContain(owner);
  const other = await playwright.request.newContext();
  await signin(other, await provision(op));
  const trainer = await playwright.request.newContext(),
    learner = await playwright.request.newContext();
  const { secret: trainerCode } = await member(request, {
    action: 'member',
    label: 'Tutor',
    role: 'trainer',
  });
  await signin(trainer, trainerCode);
  const { secret: learnerCode } = await member(request, {
    action: 'member',
    label: 'Student',
    role: 'learner',
  });
  const student = await signin(learner, learnerCode);
  expect(student.state.members).toHaveLength(1);
  for (const origin of [
    'http://example.com',
    'https://example.org/records',
    'null',
    'https://user@example.org',
    'https://example.org/',
  ]) {
    expect((await post(request, { action: 'register', origin, app: 'warehouse-v1' })).status()).toBe(
      400,
    );
  }
  const id = await register(request);
  expect((await member(learner, { action: 'read' })).state.apps).toHaveLength(0);
  expect((await post(learner, { action: 'pair', id })).status()).toBe(404);
  for (const cmd of [
    'member',
    'register',
    'publish',
    'pause',
    'brand',
    'draft',
    'resolve',
    'rotate',
    'disable',
  ]) {
    expect((await post(learner, { action: cmd, id })).status(), cmd).toBe(403);
  }
  expect((await post(trainer, { action: 'publish', id, approved: true, revision: 1 })).status()).toBe(
    403,
  );
  expect((await post(other, { action: 'publish', id, approved: true, revision: 1 })).status()).toBe(404);
  expect((await post(request, { action: 'publish', id, approved: false, revision: 1 })).status()).toBe(
    400,
  );
  const save = { action: 'draft', id, revision: 1 };
  for (const bad of [
    { ...sample, finish: 'home' },
    { ...sample, steps: [] },
    { ...sample, steps: [{ ...sample.steps[0], target: 'button[type=submit]' }] },
    { ...sample, steps: [{ ...sample.steps[0], en: '' }] },
  ]) {
    expect((await post(trainer, { ...save, guide: bad })).status()).toBe(400);
  }
  await member(trainer, { ...save, guide: sample });
  expect((await post(trainer, { ...save, guide: sample })).status()).toBe(409);
  await publish(request, id, 2);
  await member(trainer, { ...save, revision: 3, guide: { ...sample, name: 'Unreleased lesson' } });
  const snapshot = await member(learner, { action: 'read' });
  expect(JSON.stringify(snapshot)).not.toContain('Unreleased lesson');
  expect((await member(other, { action: 'read' })).state.apps).toEqual([]);
  const token = await pair(learner, id);
  await member(request, { action: 'disable', id: student.state.user.id });
  expect((await post(learner, { action: 'read' })).status()).toBe(401);
  expect((await post(learner, { action: 'login', code: learnerCode })).status()).toBe(401);
  expect(
    (
      await request.post('/bridge', {
        headers: { origin: partner },
        data: { id, app: 'warehouse-v1', action: 'connect', token },
      })
    ).status(),
  ).toBe(403);
  for (const ctx of [trainer, learner, other, op]) await ctx.dispose();
});

test('single-use pairing, exact origins, ordered events and pause', async ({ playwright, request }) => {
  const op = await playwright.request.newContext({ httpCredentials: auth });
  await signin(request, await provision(op));
  const id = await register(request);
  await publish(request, id);
  const token = await pair(request, id);
  const bridge = (data: object, origin = partner) =>
    request.post('/bridge', {
      headers: { origin },
      data: { id, app: 'warehouse-v1', token, action: 'connect', ...data },
    });
  const denied = await bridge({}, 'https://unapproved.example');
  expect(denied.status()).toBe(403);
  expect(denied.headers()['access-control-allow-origin']).toBeUndefined();
  expect((await bridge({ app: 'wrong-version' })).status()).toBe(403);
  const connected = await bridge({});
  expect(connected.status()).toBe(200);
  expect(connected.headers()['access-control-allow-origin']).toBe(partner);
  expect(connected.headers()['access-control-allow-credentials']).toBeUndefined();
  expect((await bridge({})).status()).toBe(403);
  const session = (await connected.json()).token;
  const advance = { token: session, action: 'advance', target: 'deliveries', step: 0, to: 'list' };
  expect((await bridge({ ...advance, to: 'viewed' })).status()).toBe(409);
  expect((await bridge({ ...advance, step: 1 })).status()).toBe(409);
  expect((await bridge(advance)).status()).toBe(200);
  expect((await bridge(advance)).status()).toBe(409);
  const replacement = await pair(request, id);
  await member(request, { action: 'pause', id, revision: 2 });
  expect((await bridge({ token: session, action: 'hint', step: 1 })).status()).toBe(403);
  await publish(request, id, 3);
  expect((await bridge({ token: replacement })).status()).toBe(403);
  expect((await bridge({ token: session, action: 'hint', step: 1 })).status()).toBe(403);
  expect(
    (
      await request.post('/workplace/session', {
        headers: { origin: 'https://unapproved.example' },
        data: { action: 'logout' },
      })
    ).status(),
  ).toBe(403);
  await member(request, { action: 'logout' });
  expect((await post(request, { action: 'read' })).status()).toBe(401);
  await op.dispose();
});
test('cross-origin website, authenticated learner, tickets and completion metrics', async ({
  playwright,
  request,
  page,
}) => {
  const operator = await playwright.request.newContext({ httpCredentials: auth });
  await signin(request, await provision(operator));
  const id = await register(request);
  await publish(request, id);
  const student = await playwright.request.newContext();
  const { secret } = await member(request, { action: 'member', role: 'learner', label: 'Learner 1' });
  await signin(student, secret);
  const code = await pair(student, id);
  const events: string[] = [];
  page.on('request', (r) => {
    if (r.url() === base + '/bridge') events.push(r.postData() || '');
  });
  await page.route(partner + '/sample', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `
 <aside id="slot"></aside><main id="portal" data-mz-app="warehouse-v1" data-mz-screen="home">
 <input value="DO-NOT-LOG"><button type="button" data-mz-control="deliveries" id="one">First</button>
 <button type="button" data-mz-control="view" id="two">Second</button></main>
 <script src="/muongozo.js"></script><script>
 const root=document.getElementById("portal");
 document.getElementById('one').onclick=()=>root.dataset.mzScreen='list';
 document.getElementById('two').onclick=()=>root.dataset.mzScreen='viewed';
 Muongozo.mount({root,slot:document.getElementById('slot'),app:'warehouse-v1',id:'${id}',server:'${base}'});
 </script>`,
    }),
  );
  // Chromium treats route.fulfill documents as outside the loopback address space.
  await page.context().grantPermissions(['local-network-access'], { origin: partner });
  await page.goto(partner + '/sample');
  await page.getByText('English').click();
  await page.getByLabel('Pairing code').fill(code);
  await page.getByText('Connect', { exact: true }).click();
  await expect(stage(page, 'active')).toBeVisible();
  await page.getByText('Why?').click();
  await page.getByText('Request trainer help').click();
  await expect(page.getByText('Help request received.')).toBeVisible();
  await page.locator('#one').click();
  await expect(stage(page, 'active')).toContainText('Moshi');
  await page.locator('#two').click();
  await expect(stage(page, 'done')).toBeVisible();
  const { state } = await member(request, { action: 'read' });
  expect(state.runs).toHaveLength(1);
  expect(state.runs[0].completed).toBeGreaterThan(0);
  expect(state.runs[0].hints).toEqual([0]);
  expect(state.runs[0].hash).toBeUndefined();
  expect(state.tickets).toHaveLength(1);
  expect(events.join(' ')).not.toMatch(/DO-NOT-LOG|First|Second/);
  expect(events.join(' ')).not.toContain(secret);
  const ticket = state.tickets[0].id;
  expect((await post(student, { action: 'resolve', id: ticket })).status()).toBe(403);
  await member(request, { action: 'resolve', id: ticket });
  expect((await member(student, { action: 'read' })).state.tickets[0].resolved).toBeGreaterThan(0);
  expect(savings(10, 20, 4, 60, 15000)).toEqual({ minutes: 100, tzs: 25000 });
  expect(savings(1, 20, 4, 60, 15000).minutes).toBe(-44);
  await student.dispose();
  await operator.dispose();
});
test('administrator can install, publish and run the working sample from a narrow screen', async ({
  browser,
}) => {
  const context = await browser.newContext({
    httpCredentials: auth,
    viewport: { width: 360, height: 790 },
  });
  const page = await context.newPage();
  await page.goto(base + '/dashboard/enterprise');
  await page.getByLabel('Organization name').fill('Example ' + randomUUID());
  await page.getByLabel('Administrator label').fill('Admin');
  await page.getByText('Create workspace').click();
  const key = await page.getByLabel('New member key').inputValue();
  await page.goto(base + '/workplace');
  await page.getByLabel('Member key').fill(key);
  await page.getByText('Sign in', { exact: true }).click();
  await page.getByText('Connectors', { exact: true }).click();
  await page.getByText('Register connector').click();
  await page.getByText('Review and publish').click();
  await page.getByRole('checkbox').check();
  await page.getByText('Publish and enable').click();
  await page.getByText('Get pairing code').click();
  const code = await page.getByLabel('Pairing code').inputValue();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  const url = await page.getByText('Open warehouse').getAttribute('href');
  await page.goto(base + url);
  await page.getByLabel('Msimbo wa kuunganisha').fill(code);
  await page.getByText('Unganisha', { exact: true }).click();
  await expect(stage(page, 'active')).toBeVisible();
  await page.locator('#deliveries').click();
  await expect(stage(page, 'active')).toContainText('Moshi');
  await page.locator('#view').click();
  await expect(stage(page, 'done')).toBeVisible();
  await context.close();
});

test('generated installer pairs a separate inventory site using a custom bilingual guide', async ({
  playwright,
  page,
}) => {
  const operator = await playwright.request.newContext({ httpCredentials: auth });
  const key = await provision(operator);
  await page.goto('/workplace');
  await page.getByLabel('Member key').fill(key);
  await page.getByText('Sign in', { exact: true }).click();
  await page.getByText('Connectors', { exact: true }).click();
  await page.locator('select').selectOption('true');
  await page.getByLabel('Guide name', { exact: true }).fill('Check stock');
  await page.getByLabel('Exact app origin').fill(partner);
  await page.getByLabel('Workflow ID and version').fill('inventory-v1');
  await page.getByText('Register connector').click();
  await page.getByText('Edit bilingual guide', { exact: false }).click();
  await page.getByLabel('Maelekezo').fill('Chagua “View stock”.');
  await page.getByLabel('Instruction', { exact: true }).fill('Choose “View stock”.');
  await page.getByLabel('Kwa nini?').fill('Angalia idadi ya katoni zilizopo.');
  await page.getByLabel('Why?', { exact: true }).fill('Check how many cartons are available.');
  await page.getByText('Save draft', { exact: true }).click();
  await expect(page.locator('.en-step textarea').first()).toBeHidden();
  await page.getByText('Installation and screen map').click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByText('Download muongozo-setup.js').click(),
  ]);
  const script = await readFile(await download.path(), 'utf8');
  expect(script).toContain('inventory-v1');
  expect(script).not.toContain(key);
  await page.getByText('Review and publish').click();
  await page.getByRole('checkbox').check();
  await page.getByText('Publish and enable').click();
  await page.getByText('Get pairing code').click();
  const code = await page.getByLabel('Pairing code').inputValue();
  await page.route(partner + '/inventory.html', (r) =>
    r.fulfill({ path: 'examples/inventory.html', contentType: 'text/html' }),
  );
  await page.route(partner + '/muongozo-setup.js', (r) =>
    r.fulfill({ contentType: 'application/javascript', body: script }),
  );
  // Chromium treats route.fulfill documents as outside the loopback address space.
  await page.context().grantPermissions(['local-network-access'], { origin: partner });
  await page.goto(partner + '/inventory.html');
  await page.getByLabel('Msimbo wa kuunganisha').fill(code);
  await page.getByText('Unganisha', { exact: true }).click();
  await expect(stage(page, 'active')).toContainText('Chagua “View stock”');
  await page.getByText('Kwa nini?').click();
  await expect(stage(page, 'active')).toContainText('katoni');
  await page.getByText('English').click();
  await expect(stage(page, 'active')).toContainText('Check how many');
  await page.getByText('View stock', { exact: true }).click();
  await expect(stage(page, 'done')).toContainText('Task complete');
  await operator.dispose();
});

test('unpacked partner starter runs without a server and blocks private controls', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) requests.push(r.url());
  });
  await page.context().setOffline(true);
  await page.goto(pathToFileURL('build/connector-kit/inventory.html').href);
  await page.getByRole('button', { name: 'Anza mazoezi' }).click();
  await expect(stage(page, 'active')).toContainText('View stock');
  await page.locator('#workspace').evaluate((root) => {
    const secret = document.createElement('input');
    secret.autocomplete = 'one-time-code';
    Object.defineProperty(secret, 'value', {
      get() {
        throw Error('Never read the OTP');
      },
    });
    root.append(secret);
  });
  await expect(stage(page, 'paused')).toBeVisible();
  await page.locator('#workspace input').evaluate((el) => el.remove());
  await page.getByText('Endelea').click();
  await page.locator('#open').click();
  await expect(stage(page, 'done')).toBeVisible();
  expect(requests).toEqual([]);
});
