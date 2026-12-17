import { test, expect, type Page } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';
import { understand } from '../src/tutor/language';
const offline = pathToFileURL('build/Muongozo-Live.html').href;
const target = (p: Page) => p.locator('[data-mz-focus]');
const field = (p: Page) => p.locator('[data-question]');
async function ask(p: Page, question: string) {
  await field(p).fill(question);
  await field(p).press('Enter');
  await expect(field(p)).toHaveValue('');
}
test('Kiswahili, English and mixed-language requests select reviewed topics', () => {
  for (const [expected, questions] of Object.entries({
    training: [
      'Nahitaji mafunzo ya Excel',
      'Nataka kuhifadhi somo la Excel',
      'bookmark a class',
      'naomba kuona courses',
    ],
    receipt: [
      'Nifungulie risiti ya mafuta',
      'where is my November receipt',
      'nataka receipt yangu',
      'I need the office records',
      'tafuta resiti',
      'find the reciept',
    ],
    report: [
      'Nahitaji ripoti ya masanduku',
      'update my stock count',
      'hifadhi draft',
      'Naomba kuhifadhi rasimu ya Desemba',
      'Where are my work assignments?',
    ],
  })) {
    for (const q of questions)
      expect(understand(q), q).toEqual({ intent: 'scope', options: [expected] });
  }
  for (const q of [
    'Where is my payslip?',
    'ripoti ya TRA',
    'tuma pesa benki',
    'Nataka kuona risiti ya IDRAS',
    'please submit report',
    'Excel salary report',
  ])
    expect(understand(q).intent, q).toBe('outside');
  for (const q of [
    'Neno la siri',
    'pin 0000',
    'OTP',
    'my account number',
    'risiti 01234567',
    'nida',
    'sample@example.org',
  ])
    expect(understand(q).intent, q).toBe('unsafe');
  expect(understand('how many boxes?', 'report').fact?.en).toContain('42');
  expect(understand('nimejiandikisha?', 'training').fact?.sw).toContain('huja');
  expect(understand('kiasi gani', 'receipt').fact?.sw).toContain('64,000');
  expect(understand('What is the capital of Tanzania?').intent).toBe('unknown');
});

test('offline question, recovery and follow-up move the pointer only after learner actions', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 690 });
  const calls: string[] = [];
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) calls.push(r.url());
  });
  await page.context().setOffline(true);
  await page.goto(offline);
  await ask(page, 'Nataka kupata risiti yangu ya mwezi wa Novemba lakini sijui nianzie wapi.');
  await expect(target(page)).toHaveAttribute('data-mz-id', 'files');
  await ask(page, 'Sioni kitufe');
  await expect(page.locator('[data-answer=stuck]')).toContainText('kitufe cha tatu');
  await page.locator('[data-stuck]').click();
  await expect(page.locator('.mt-nudge')).toBeVisible();
  await page.locator('[data-locate]').click();
  await expect(target(page)).toBeFocused();
  await expect(page.locator('[data-mz-screen=home]')).toBeVisible();
  await target(page).click();
  await expect(page.locator('[data-answer]')).toHaveCount(0);
  await page.locator('[data-mz-id=october]').click();
  await ask(page, 'Kwa nini Novemba?');
  await expect(page.locator('[data-answer=fact]')).toContainText('18 Novemba');
  await expect(target(page)).toHaveAttribute('data-mz-id', 'november');
  await target(page).click();
  await ask(page, 'Na sasa?');
  await expect(page.locator('[data-answer=next]')).toContainText('View receipt');
  await target(page).click();
  await expect(page.locator('[data-guide=done]')).toBeVisible();
  await ask(page, 'Lita ngapi?');
  await expect(page.locator('[data-answer=fact]')).toContainText('lita 20');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(calls).toEqual([]);
});

test('ambiguous questions and changes of task require a choice', async ({ page }) => {
  await page.goto('/live');
  await page.getByText('English', { exact: true }).click();
  await ask(page, 'Find a report and a receipt');
  await expect(page.locator('[data-option]')).toHaveCount(2);
  await expect(target(page)).toHaveCount(0);
  await ask(page, 'Find the October receipt');
  await expect(page.locator('[data-answer=month]')).toContainText('November 2026 only');
  await expect(target(page)).toHaveCount(0);
  await ask(page, 'yes');
  await expect(target(page)).toHaveAttribute('data-mz-id', 'files');
  await ask(page, 'Show me Excel');
  await expect(target(page)).toHaveAttribute('data-mz-id', 'files');
  await page.locator('[data-option=training]').click();
  await expect(target(page)).toHaveAttribute('data-mz-id', 'courses');
  await ask(page, 'Why?');
  await expect(page.locator('[data-answer=why]')).toContainText('organised by subject');
  await ask(page, 'What is the capital of Tanzania?');
  await expect(page.locator('[data-answer=unknown]')).toBeVisible();
  await expect(target(page)).toHaveAttribute('data-mz-id', 'courses');
});

test('private content is cleared and a trainer note contains no learner input', async ({ page }) => {
  await page.goto(offline);
  await ask(page, 'my PIN 9327');
  await expect(page.locator('[data-answer=unsafe]')).toBeVisible();
  await expect(target(page)).toHaveCount(0);
  await ask(page, 'Nataka risiti ya TRA');
  await expect(page.locator('[data-answer=outside]')).toBeVisible();
  await expect(target(page)).toHaveCount(0);
  await ask(page, 'Nahitaji ripoti');
  await target(page).click();
  await ask(page, 'Nahitaji msaada wa mkufunzi violet-marker');
  const ready = page.waitForEvent('download');
  await page.locator('[data-note]').click();
  const note = await readFile(await (await ready).path(), 'utf8');
  expect(note).toContain('Hatua 2 / 4');
  expect(note).not.toMatch(/9327|violet|marker/);
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toMatch(
    /9327|violet|marker/,
  );
  await field(page).fill('unsent text');
  await page.getByText('Private area', { exact: true }).click();
  await expect(field(page)).toHaveCount(0);
  await expect(page.locator('[data-note]')).toHaveCount(0);
  await page.getByText('Return to workspace').click();
  await expect(field(page)).toHaveCount(0);
  await page.locator('[data-resume]').click();
  await expect(field(page)).toHaveValue('');
});

test('no microphone starts without an installed offline language pack', async ({ page }) => {
  await page.addInitScript(() => {
    class Fake {
      static async available() {
        return 'downloadable';
      }
      get processLocally() {
        return true;
      }
      start() {
        document.body.dataset.started = 'yes';
      }
    }
    Object.defineProperty(window, 'SpeechRecognition', { value: Fake });
  });
  await page.goto(offline);
  await page.locator('[data-dictate]').click();
  await expect(page.locator('.mt-voice')).toContainText('Andika');
  await expect(page.locator('body')).not.toHaveAttribute('data-started', 'yes');
  await ask(page, 'Nahitaji mafunzo ya Excel');
  await expect(target(page)).toHaveAttribute('data-mz-id', 'courses');
});

test('on-device dictation requires review and aborts in private areas, including before a task starts', async ({
  page,
}) => {
  await page.addInitScript(() => {
    class Fake {
      local = false;
      get processLocally() {
        return this.local;
      }
      set processLocally(flag: boolean) {
        this.local = flag;
      }
      static async available(options: SpeechRecognitionOptions) {
        return options.processLocally && options.langs[0] === 'sw-TZ' ? 'available' : 'unavailable';
      }
      onresult?: (e: object) => void;
      start() {
        document.body.dataset.listening = String(this.local);
        document.addEventListener(
          'test-speech',
          () => this.onresult?.({ results: [[{ transcript: 'Natafuta risiti' }]] }),
          { once: true },
        );
      }
      abort() {
        delete document.body.dataset.listening;
      }
    }
    Object.defineProperty(window, 'SpeechRecognition', { value: Fake });
  });
  await page.goto('/live');
  const body = page.locator('body');
  await expect(body).not.toHaveAttribute('data-listening', /./);
  await page.locator('[data-dictate]').click();
  await expect(body).toHaveAttribute('data-listening', 'true');
  await page.getByText('Private area', { exact: true }).click();
  await expect(body).not.toHaveAttribute('data-listening', /./);
  await page.evaluate(() => document.dispatchEvent(new Event('test-speech')));
  await page.getByText('Return to workspace').click();
  await expect(field(page)).toHaveValue('');
  await page.locator('[data-dictate]').click();
  await expect(body).toHaveAttribute('data-listening', 'true');
  await page.evaluate(() => document.dispatchEvent(new Event('test-speech')));
  await expect(field(page)).toHaveValue('Natafuta risiti');
  await expect(target(page)).toHaveCount(0);
  await field(page).press('Enter');
  await expect(target(page)).toHaveAttribute('data-mz-id', 'files');
  await page.locator('[data-dictate]').click();
  await expect(body).toHaveAttribute('data-listening', 'true');
  await page.keyboard.press('Escape');
  await expect(body).not.toHaveAttribute('data-listening', /./);
  await expect(field(page)).toHaveCount(0);
});
