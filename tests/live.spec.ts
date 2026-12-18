import { expect, test, type Page } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const offline = pathToFileURL(resolve('build/Muongozo-Live.html')).href;
const coach = (page: Page) => page.locator('[data-guide]');
const focus = (page: Page) => page.locator('[data-mz-focus]');
const start = async (page: Page, task = 'receipt', url = '/live') => {
  await page.goto(url);
  await expect(page.locator('.mz-live[data-ready=true]')).toBeVisible();
  await page.locator('[data-task="' + task + '"]').click();
};
const follow = async (page: Page, id: string) => {
  await expect(focus(page)).toHaveAttribute('data-mz-id', id);
  await focus(page).click();
};
async function aligned(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const box = document.querySelector('[data-mz-focus]')?.getBoundingClientRect();
        const cursor = document.querySelector('.mz-cursor')?.getBoundingClientRect();
        return box && cursor
          ? Math.abs(cursor.x - Math.min(innerWidth - 32, box.right - 8)) +
              Math.abs(cursor.y - (box.y + box.height * 0.65))
          : Infinity;
      }),
    )
    .toBeLessThan(2);
}

test('Academy opens the live portal and manual navigation can skip ahead', async ({ page }) => {
  await page.goto('/academy');
  await page.locator('.a-live').click();
  await expect(page).toHaveURL(/\/live$/);
  await expect(page.locator('.mz-live[data-ready=true]')).toBeVisible();
  await page.getByText('Office records').click();
  await page.getByText('October 2026').click();
  await page.locator('[data-task=receipt]').click();
  await expect(coach(page)).toContainText('Oktoba');
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await expect(coach(page)).toContainText('October');
  await follow(page, 'november');
  await page.reload();
  await follow(page, 'openReceipt');
  await expect(coach(page)).toHaveAttribute('data-guide', 'done');
  await expect(focus(page)).toHaveCount(0);
  await expect(page.locator('.mz-cursor')).toBeHidden();
});

for (const [task, steps] of Object.entries({
  report: ['work', 'edit', 'sample', 'save'],
  receipt: ['files', 'november', 'openReceipt'],
  training: ['courses', 'excel', 'bookmark'],
})) {
  test(
    'offline ' + task + ' tracks actual controls and makes no network requests',
    async ({ context, page }) => {
      const calls: string[] = [];
      page.on('request', (r) => {
        if (r.url().startsWith('http')) calls.push(r.url());
      });
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await context.setOffline(true);
      await page.setViewportSize({ width: 320, height: 690 });
      await start(page, task, offline);
      for (const id of steps) {
        await expect(focus(page)).toHaveAttribute('data-mz-id', id);
        await expect(page.locator('.mz-cursor')).toBeVisible();
        await aligned(page);
        await expect(focus(page)).toBeInViewport();
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        ).toBeTruthy();
        await follow(page, id);
      }
      await expect(coach(page)).toHaveAttribute('data-guide', 'done');
      expect(calls).toEqual([]);
      expect(errors).toEqual([]);
    },
  );
}

test('wrong section, reflow and explanation never advance the step', async ({ page }) => {
  await start(page, 'training');
  await page.locator('[data-mz-id=files]').click();
  await expect(page.locator('.mz-recover')).toBeVisible();
  await aligned(page);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByText('Kwa nini?').click();
  await expect(page.locator('.mz-why')).toBeVisible();
  await aligned(page);
  await follow(page, 'courses');
  await page.locator('[data-mz-id=safety]').click();
  await expect(coach(page)).toContainText('usalama');
  await follow(page, 'courses');
  await follow(page, 'excel');
  await expect(focus(page)).toHaveAttribute('data-mz-id', 'bookmark');
  await page.keyboard.press('Escape');
  await expect(focus(page)).toHaveCount(0);
  await page.locator('[data-mz-id=bookmark]').click();
  await expect(coach(page)).toHaveAttribute('data-guide', 'paused');
  await page.locator('[data-resume]').click();
  await expect(coach(page)).toHaveAttribute('data-guide', 'done');
});

test('sensitive view stops the observer until explicit resume', async ({ page }) => {
  await start(page);
  await follow(page, 'files');
  await page.getByText('Private area', { exact: true }).click();
  await expect(coach(page)).toContainText('faragha');
  await expect(focus(page)).toHaveCount(0);
  await page.locator('[data-resume]').click();
  await expect(coach(page)).toHaveAttribute('data-guide', 'paused');
  await page.getByText('Return to workspace').click();
  await expect(focus(page)).toHaveCount(0);
  await page.reload();
  await expect(coach(page)).toHaveAttribute('data-guide', 'paused');
  await page.locator('[data-resume]').click();
  await expect(focus(page)).toHaveAttribute('data-mz-id', 'november');
  await page.locator('.mz-close').click();
  await expect(focus(page)).toHaveCount(0);
  await page.reload();
  await expect(coach(page)).toHaveAttribute('data-guide', 'idle');
});

for (const change of [
  'duplicate',
  'unknown',
  'missing',
  'hidden',
  'password',
  'otp',
  'disabled',
  'wrong-version',
  'submit',
]) {
  test('stop on ' + change, async ({ page }) => {
    await start(page);
    await expect(focus(page)).toHaveCount(1);
    await focus(page).evaluate((item, change) => {
      const root = item.closest('[data-mz-portal]')!;
      if (change === 'duplicate') item.after(item.cloneNode(true));
      if (change === 'unknown') root.setAttribute('data-mz-screen', 'unexpected');
      if (change === 'wrong-version') root.setAttribute('data-mz-portal', 'hanki-desk@2');
      if (change === 'missing') item.removeAttribute('data-mz-id');
      if (change === 'hidden') item.style.display = 'none';
      if (change === 'disabled') item.setAttribute('disabled', '');
      if (change === 'submit') item.setAttribute('type', 'submit');
      if (change === 'password' || change === 'otp') {
        const el = document.createElement('input');
        if (change === 'password') el.type = 'password';
        else el.autocomplete = 'one-time-code';
        Object.defineProperty(el, 'value', {
          get() {
            throw new Error('The guide must never read a value');
          },
        });
        root.append(el);
      }
    }, change);
    await expect(coach(page)).toHaveAttribute('data-guide', 'paused');
    await expect(focus(page)).toHaveCount(0);
    await expect(page.locator('.mz-cursor')).toBeHidden();
  });
}

test('only local voices may speak and a privacy pause stops playback', async ({ page }) => {
  await page.addInitScript(() => {
    // Keep both halves of the test double together. A native utterance
    // rejects non-native SpeechSynthesisVoice objects.
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        constructor(public text: string) {}
      },
    });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [
          { lang: 'sw-TZ', localService: true },
          { lang: 'en-US', localService: false },
        ],
        speak: (line: SpeechSynthesisUtterance) => {
          document.body.dataset.voice = line.text;
        },
        cancel: () => {
          delete document.body.dataset.voice;
        },
      },
    });
  });
  await start(page);
  await page.locator('[data-listen]').click();
  await expect(page.locator('body')).toHaveAttribute('data-voice', /Documents/);
  await page.getByText('Private area', { exact: true }).click();
  await expect(page.locator('body')).not.toHaveAttribute('data-voice', /./);
  await page.getByText('Return to workspace').click();
  await page.locator('[data-resume]').click();
  await page.getByText('English', { exact: true }).click();
  await page.locator('[data-listen]').click();
  await expect(page.locator('.mz-speech')).toContainText('No local English voice');
});

test('done is terminal and closing removes session guidance', async ({ page }) => {
  await start(page);
  for (const id of ['files', 'november', 'openReceipt']) await follow(page, id);
  await page.locator('[data-mz-id=home]').click();
  await expect(coach(page)).toHaveAttribute('data-guide', 'done');
  await expect(focus(page)).toHaveCount(0);
  await page.reload();
  await expect(coach(page)).toHaveAttribute('data-guide', 'idle');
});

test('missing session storage never blocks a task', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw new Error('blocked');
      },
    }),
  );
  await start(page, 'report');
  for (const id of ['work', 'edit', 'sample', 'save']) await follow(page, id);
  await expect(coach(page)).toHaveAttribute('data-guide', 'done');
});
