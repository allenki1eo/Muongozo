import { test, expect, type Page, type APIRequestContext } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { sample } from '../src/enterprise/model';
const demo = pathToFileURL('build/Muongozo-Copilot.html').href;
const press = (p: Page, name: string) => p.getByRole('button', { name, exact: true }).click();
const screen = (p: Page, name: string) =>
  expect(p.locator('#desk')).toHaveAttribute('data-mz-screen', name);
const action = (p: Page, id: string) => p.locator('[data-mz-control="' + id + '"]').click();
const ask = async (p: Page, line: string) => {
  const field = p.getByRole('textbox');
  await field.fill(line);
  await field.press('Enter');
};
test('offline phone asks in Kiswahili, makes a wrong turn and verifies the monthly draft', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.context().setOffline(true);
  const traffic: string[] = [];
  page.on('request', (r) => {
    if (r.url().startsWith('http')) traffic.push(r.url());
  });
  await page.goto(demo);
  await ask(page, 'Nataka kujua jinsi ya kuandaa taarifa yangu ya mwezi, lakini sijui nianzie wapi.');
  await expect(page.locator('.choice')).toHaveCount(1);
  await screen(page, 'home');
  await page.locator('.choice').click();
  await action(page, 'reports');
  await ask(page, 'Kwa nini Novemba?');
  await expect(page.locator('[data-stage=active]')).toContainText('Oktoba imekamilika');
  await action(page, 'october');
  await screen(page, 'old');
  await expect(page.getByRole('button', { name: 'Endelea', exact: true })).toBeDisabled();
  await press(page, 'Nionyeshe pa kurudi');
  await expect(page.locator('[data-mz-return=months]')).toBeFocused();
  await screen(page, 'old');
  await page.locator('[data-mz-return=months]').click();
  await press(page, 'Endelea');
  await ask(page, 'Nimefika wapi?');
  await expect(page.locator('p[role=status]')).toContainText('1 / 3');
  await action(page, 'november');
  await ask(page, 'Hatua iliyopita');
  await expect(page.locator('p[role=status]')).toContainText('Novemba');
  await action(page, 'review');
  await expect(page.locator('[data-stage=done]')).toBeVisible();
  await screen(page, 'draft');
  expect(traffic).toEqual([]);
  expect(
    await page.evaluate(() => [localStorage.length, document.documentElement.scrollWidth <= innerWidth]),
  ).toEqual([0, true]);
});

test('bilingual discovery distinguishes two goals, falls back safely and keeps all actions manual', async ({
  page,
}) => {
  await page.goto('/copilot.html');
  await press(page, 'English');
  await ask(page, 'pay my bills');
  await expect(page.locator('[data-stage=idle]')).toContainText('could not match');
  await ask(page, 'my PIN 5555 receipt');
  await expect(page.locator('[data-stage=idle]')).toContainText('personal details');
  await ask(page, 'I need a report and risiti ya mafuta');
  await expect(page.locator('.choice')).toHaveCount(2);
  await page.locator('.choice').filter({ hasText: 'fuel' }).click();
  await press(page, 'Minimize');
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await press(page, 'Muongozo · Open');
  await action(page, 'receipts');
  await screen(page, 'files');
  await press(page, 'Show me');
  await expect(page.locator('[data-mz-control=fuel]')).toBeFocused();
  await action(page, 'fuel');
  await expect(page.locator('[data-stage=done]')).toBeVisible();
  await press(page, 'Close');
  await ask(page, 'show my inventory');
  await page.locator('.choice').click();
  await screen(page, 'home');
  await action(page, 'inventory');
  await screen(page, 'stock');
  await expect(page.locator('[data-stage=done]')).toBeVisible();
});

test('opt-in memory contains only counters, resumes the correct step and can be erased', async ({
  page,
}) => {
  await page.goto('/copilot.html');
  await page.getByRole('checkbox').check();
  await ask(page, 'ripoti unique-question');
  await page.locator('.choice').click();
  await action(page, 'reports');
  await action(page, 'november');
  await expect(page.locator('[data-stage=active]')).toContainText('3 / 3');
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('muongozo.practice.v1.desk-v1')!)),
  ).toEqual({ 'task-report': { finished: 0, reached: 2 } });
  await page.reload();
  await page.locator('.choice').filter({ hasText: 'Endelea' }).click();
  await screen(page, 'preview');
  await action(page, 'review');
  await press(page, 'Funga');
  await expect(page.locator('.choice').first()).toContainText('Umekamilisha mara 1');
  await press(page, 'Futa historia');
  await page.reload();
  await expect(page.getByRole('checkbox')).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('a duplicated return marker and a private view never advance or leak a question', async ({ page }) => {
  await page.goto(demo);
  await page.locator('.choice').first().click();
  await action(page, 'receipts');
  await expect(page.getByText('Nionyeshe pa kurudi')).toBeVisible();
  await page.locator('[data-mz-return=home]').evaluate((el) => el.after(el.cloneNode(true)));
  await expect(page.getByText('Nionyeshe pa kurudi')).toHaveCount(0);
  await page.locator('[data-mz-return=home]').first().click();
  await press(page, 'Endelea');
  await page.getByRole('textbox').fill('private words');
  await press(page, 'Sehemu binafsi');
  await expect(page.locator('[data-stage=paused]')).toContainText('sehemu binafsi');
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await page.locator('[data-mz-return=home]').click();
  await press(page, 'Endelea');
  await expect(page.getByRole('textbox')).toHaveValue('');
  await screen(page, 'home');
});

test('voice is local, reviewed before searching, and interrupted on privacy and language changes', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const log: string[] = [];
    class Mock {
      static async available() {
        return 'available';
      }
      get processLocally() {
        return true;
      }
      set processLocally(_v: boolean) {}
      lang = '';
      onresult?: Function;
      start() {
        log.push('listen ' + this.lang);
        Object.assign(window, {
          respond: () => this.onresult?.({ results: [[{ transcript: 'Nahitaji risiti' }]] }),
        });
      }
      abort() {
        log.push('abort');
      }
    }
    Object.assign(window, {
      log,
      SpeechRecognition: Mock,
      SpeechSynthesisUtterance: class {
        constructor(public text: string) {}
      },
    });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [
          { lang: 'sw-TZ', localService: false },
          { lang: 'sw-TZ', localService: true },
        ],
        speak: (v: SpeechSynthesisUtterance) =>
          log.push('speak ' + v.voice?.localService + ' ' + v.text),
        cancel: () => log.push('stop'),
      },
    });
  });
  await page.goto(demo);
  await press(page, 'Ongea');
  await expect(page.getByText('Nakusikiliza…')).toBeVisible();
  await page.evaluate('window.respond()');
  await expect(page.getByRole('textbox')).toHaveValue('Nahitaji risiti');
  await expect(page.locator('.choice')).toHaveCount(3);
  await press(page, 'Tafuta');
  await page.locator('.choice').click();
  await press(page, 'Sikiliza');
  await press(page, 'English');
  await press(page, 'Speak');
  await expect(page.getByText('Listening…')).toBeVisible();
  await press(page, 'Private area');
  await page.evaluate('window.respond()');
  await expect(page.getByRole('textbox')).toHaveCount(0);
  expect(await page.evaluate('window.log')).toEqual([
    'listen sw-TZ',
    'abort',
    expect.stringContaining('speak true Chagua'),
    'stop',
    'listen en-US',
    'abort',
  ]);
});

test('missing local recognition falls back to typing without starting the microphone', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.assign(window, {
      SpeechRecognition: class {
        static async available() {
          return 'downloadable';
        }
        get processLocally() {
          return false;
        }
        start() {
          Object.assign(window, { started: true });
        }
      },
    });
  });
  await page.goto(demo);
  await press(page, 'Ongea');
  await expect(page.getByText('Sauti haipatikani. Andika hapa.')).toBeVisible();
  expect(await page.evaluate('!!window.started')).toBe(false);
  await ask(page, 'stoo');
  await expect(page.locator('.choice')).toHaveCount(1);
});

test('Workplace searches published guides locally and shows only this learner’s current-version history', async ({
  playwright,
  page,
  request,
}) => {
  const base = 'http://127.0.0.1:3176';
  const op = await playwright.request.newContext({
    httpCredentials: { username: 'operator', password: 'test-only-operator-password', send: 'always' },
  });
  const created = await op.post(base + '/api/enterprise', {
    data: { action: 'create', name: 'Pilot ' + randomUUID(), admin: 'Manager', color: '#006656' },
  });
  const cmd = async (req: APIRequestContext, action: string, extra: object = {}) => {
    const r = await req.post(base + '/workplace/session', { data: { action, ...extra } });
    expect(r.status()).toBe(200);
    return r.json();
  };
  await cmd(request, 'login', { code: (await created.json()).secret });
  const id = (await cmd(request, 'register', { origin: base, app: 'warehouse-v1' })).state.apps[0].id;
  await cmd(request, 'publish', { id, revision: 1, approved: true });
  await cmd(request, 'draft', { id, revision: 2, guide: { ...sample, name: 'Hidden draft' } });
  await cmd(request, 'register', { origin: base, app: 'other-v1', name: 'Unpublished receipt' });
  const key = (await cmd(request, 'member', { role: 'learner', label: 'Student' })).secret;
  const other = (await cmd(request, 'member', { role: 'learner', label: 'Second' })).secret;
  const signIn = async (code: string) => {
    await page.goto('/workplace');
    await page.getByLabel('Member key').fill(code);
    await press(page, 'Sign in');
    await expect(page.getByText('Muongozo Copilot')).toBeVisible();
  };
  await signIn(key);
  const traffic: string[] = [];
  page.on('request', (r) => traffic.push(r.url() + (r.postData() ?? '')));
  await expect(page.locator('body')).not.toContainText('Hidden draft');
  await expect(page.locator('body')).not.toContainText('Unpublished receipt');
  await page.getByLabel('Unataka kufanya nini?').fill('Nataka kuona mizigo TEST-ONLY-TEXT');
  await press(page, 'Tafuta');
  await expect(page.getByText('Nimepata mwongozo huu.')).toBeVisible();
  await press(page, 'Pata msimbo');
  const code = await page.getByLabel('Pairing code').inputValue();
  const site = await page.context().newPage();
  await site.goto(base + '/connector-example.html#' + id);
  await site.getByLabel('Msimbo wa kuunganisha').fill(code);
  await press(site, 'Unganisha');
  await expect(site.locator('.dock[data-stage=active]')).toBeVisible();
  await action(site, 'deliveries');
  await expect(site.locator('[data-stage=active]')).toContainText('Moshi');
  await press(page, 'Refresh');
  await expect(page.getByText(/Uliishia hatua ya 2/)).toBeVisible();
  await action(site, 'view');
  await expect(site.locator('[data-stage=done]')).toBeVisible();
  await press(page, 'Refresh');
  await expect(page.getByText('Jaribu tena bila vidokezo.')).toBeVisible();
  await press(page, 'Sign out');
  await signIn(other);
  await expect(page.getByText('Anza hapa')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('Jaribu tena bila vidokezo.');
  expect(traffic.join('')).not.toContain('TEST-ONLY-TEXT');
  await op.dispose();
});

test('changing goals requires confirmation, keeps progress and answers a question about the current record', async ({
  page,
}) => {
  await page.goto(demo);
  await page.locator('.choice').first().click();
  await action(page, 'reports');
  await ask(page, 'Nataka risiti ya mafuta');
  await screen(page, 'months');
  await press(page, 'Baki hapa');
  await screen(page, 'months');
  await ask(page, 'Nataka risiti ya mafuta');
  await press(page, 'Badili kazi');
  await screen(page, 'home');
  await action(page, 'receipts');
  await ask(page, 'Kiasi gani?');
  await expect(page.locator('p[role=status]')).toContainText('84,000');
  await ask(page, 'Nataka taarifa ya mwezi');
  await press(page, 'Badili kazi');
  await screen(page, 'months');
  await action(page, 'november');
  await ask(page, 'Kwa nini 42?');
  await expect(page.locator('p[role=status]')).toContainText('Moshi ina 18');
  await ask(page, 'Je, itatuma taarifa?');
  await expect(page.locator('p[role=status]')).toContainText('Hakuna taarifa inayotumwa.');
  await screen(page, 'preview');
});
