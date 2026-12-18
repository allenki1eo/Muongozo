import { test, expect, type Page } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { lessons } from '../src/academy/lessons';
import { current, fresh, restore, update } from '../src/academy/engine';

const offline = pathToFileURL(resolve('build/Muongozo-Academy.html')).href;
const openLesson = async (page: Page, url = '/academy') => {
  await page.goto(url);
  await expect(page.locator('[data-ready=true]')).toHaveCount(1);
};
const pick = (page: Page, id: string) => page.locator('[data-choice="' + id + '"]').click();
const fit = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();

test('every step has a unique target and wrong actions never advance', () => {
  for (const [i, pair] of lessons.entries()) {
    for (const mode of ['guided', 'solo'] as const) {
      let s = { ...fresh, lesson: i, mode };
      for (const [index, step] of pair[mode].steps.entries()) {
        expect(step.choices.filter((c) => c.id === step.target)).toHaveLength(1);
        expect(update(s, 'pick', 'unknown')).toBe(s);
        for (const c of step.choices.filter((c) => c.id !== step.target)) {
          expect(current(update(s, 'pick', c.id)).attempt.step).toBe(index);
        }
        s = update(s, 'pick', step.target);
      }
      expect(current(s).done).toBeTruthy();
    }
  }
  expect(restore('{')).toEqual(fresh);
  expect(restore('{"lesson":900,"attempts":{"work/guided":{"step":999}}}')).toEqual(fresh);
});

for (const width of [320, 390, 1280]) {
  test('offline guided, solo, and mistake recovery at ' + width, async ({ page, context }) => {
    const requests: string[] = [];
    const errors: Error[] = [];
    page.on('pageerror', (e) => errors.push(e));
    page.on('request', (r) => {
      if (r.url().startsWith('http')) requests.push(r.url());
    });
    await page.setViewportSize({ width, height: 760 });
    await context.setOffline(true);
    await openLesson(page, offline);
    for (const pair of lessons) {
      await page.locator('[data-lesson="' + pair.guided.id + '"]').click();
      for (const step of pair.guided.steps) {
        await expect(page.locator('[data-target]')).toHaveAttribute('data-choice', step.target);
        await pick(page, step.choices.find((c) => c.id !== step.target)!.id);
        await expect(page.locator('.a-retry')).toBeVisible();
        await fit(page);
        await pick(page, step.target);
      }
      await expect(page.locator('.a-success')).toContainText('Makosa · 4');
      await page.locator('[data-continue]').click();
      for (const step of pair.solo.steps) {
        await expect(page.locator('[data-target]')).toHaveCount(0);
        await fit(page);
        await pick(page, step.target);
      }
      await expect(page.locator('.a-success')).toContainText('Umeweza mwenyewe');
    }
    expect(requests).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('resume, explain, change language, count hints and clear local progress', async ({ page }) => {
  await openLesson(page);
  await page.getByText('Kwa nini?').click();
  await expect(page.locator('.a-explain')).toBeVisible();
  await pick(page, 'tasks');
  await page.getByText('English', { exact: true }).click();
  await openLesson(page);
  await expect(page.locator('h1')).toHaveText('Save a progress draft');
  await expect(page.locator('[data-target]')).toHaveAttribute('data-choice', 'books');
  await page.locator('[data-mode=solo]').click();
  await page.locator('[data-hint]').click();
  for (const id of ['tasks', 'plans', '12', 'draft']) await pick(page, id);
  await expect(page.locator('.a-success')).toContainText('Hints · 1');
  await expect(page.locator('.a-success')).not.toContainText('on your own');
  await page.locator('[data-clear]').click();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await openLesson(page);
  await expect(page.locator('[data-target]')).toHaveAttribute('data-choice', 'tasks');
  await expect(page.locator('.academy')).toHaveAttribute('lang', 'sw');
});

test('works without browser storage or a speech engine', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('unavailable');
      },
    });
    Object.defineProperty(window, 'speechSynthesis', { value: undefined });
  });
  await openLesson(page);
  await page.getByText('Sikiliza').click();
  await expect(page.locator('.a-note')).toBeVisible();
  await pick(page, 'tasks');
  await expect(page.locator('[data-target]')).toHaveAttribute('data-choice', 'books');
});
