import { test, expect, type APIRequestContext, type Page } from '@playwright/test';
type Playwright = { request: import('playwright').APIRequest };
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { zipSync, strToU8 } from 'fflate';
import { verifiedText, passages } from '../src/brain/knowledge';
const base = 'http://127.0.0.1:3176';
const offline = pathToFileURL('build/Muongozo-Brain.html').href;
const click = (p: Page, name: string) => p.getByRole('button', { name, exact: true }).click();
const cmd = async (req: APIRequestContext, action: string, fields: object = {}, expected = 200) => {
  const r = await req.post(base + '/workplace/session', { data: { action, ...fields } });
  expect(r.status(), action + ': ' + (r.status() === expected ? '' : await r.text())).toBe(expected);
  return r.json();
};
async function owner(p: Playwright) {
  const op = await p.request.newContext({
    httpCredentials: { username: 'operator', password: 'test-only-operator-password', send: 'always' },
  });
  const r = await op.post(base + '/api/enterprise', {
    data: { action: 'create', name: 'Hanki ' + randomUUID(), admin: 'Owner', color: '#006656' },
  });
  const { secret } = await r.json();
  await op.dispose();
  const req = await p.request.newContext();
  await cmd(req, 'login', { code: secret });
  return req;
}
async function person(p: Playwright, req: APIRequestContext, role: string) {
  const { secret } = await cmd(req, 'member', { role, label: randomUUID() });
  const client = await p.request.newContext();
  await cmd(client, 'login', { code: secret });
  return client;
}
async function tab(page: Page, code: string) {
  await page.goto('/workplace');
  await page.getByLabel('Member key').fill(code);
  await click(page, 'Sign in');
  await click(page, 'Knowledge');
}
const draft = {
  title: 'Dispatch',
  content: 'Delivery records are stored in the Moshi office.',
  medium: 'Manual',
  language: 'en',
};
const ask = { query: 'Moshi delivery', lang: 'en', ai: false };
test('a phone finds cited answers offline, opens a real guide and declines unknown topics', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.context().setOffline(true);
  const traffic: string[] = [];
  page.on('request', (r) => {
    if (r.url().startsWith('http')) traffic.push(r.url());
  });
  await page.goto(offline);
  await page.locator('.bk-start button').first().click();
  await expect(page.locator('blockquote')).toContainText('GRN-017');
  await expect(page.locator('blockquote')).toContainText('Kitabu cha stoo');
  await click(page, 'Nionyeshe hatua');
  const app = page.frameLocator('iframe');
  await app.getByRole('button', { name: 'Anza mazoezi' }).click();
  await app.locator('#deliveries').click();
  await app.locator('#view').click();
  await expect(app.locator('[data-stage=done]')).toBeVisible();
  await page.locator('.bk-return').click();
  await click(page, 'English');
  await page.locator('.bk-start button').nth(1).click();
  await expect(page.locator('blockquote')).toContainText('November inventory');
  await click(page, 'Clear');
  await page.locator('.bk-start button').last().click();
  await expect(page.locator('.bk-miss')).toBeVisible();
  await click(page, 'Request trainer help');
  await expect(page.locator('.bk-help')).toContainText('No request was sent');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(traffic).toEqual([]);
});
test('Word body and video captions import as plain text, with explicit review and withdrawal', async ({
  page,
}) => {
  await page.goto(offline);
  await click(page, 'Sources');
  await click(page, 'Add source');
  const file = page.getByLabel('Import a document');
  await file.setInputFiles({
    name: 'Session.vtt',
    mimeType: 'text/vtt',
    buffer: Buffer.from('WEBVTT\n\n00:00:01.000 --> 00:00:05.000\n<b>Uhakiki wa taarifa ni muhimu.</b>'),
  });
  await expect(page.getByLabel('Training text')).toHaveValue(/Uhakiki wa taarifa/);
  await expect(page.getByLabel('Training text')).not.toHaveValue(/-->|<b>/);
  const zip = zipSync({
    'word/document.xml': strToU8(
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Omba likizo kupitia </w:t></w:r><w:r><w:t>ofisi ya utumishi.</w:t></w:r></w:p></w:body></w:document>',
    ),
  });
  await file.setInputFiles({
    name: 'Likizo.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    buffer: Buffer.from(zip),
  });
  await expect(page.getByLabel('Training text')).toHaveValue('Omba likizo kupitia ofisi ya utumishi.');
  await click(page, 'Save for review');
  await click(page, 'Ask');
  await page.locator('.bk-start button').last().click();
  await expect(page.locator('.bk-miss')).toBeVisible();
  await click(page, 'Sources');
  await page.locator('.bk-source summary').first().click();
  await page.locator('.bk-source').first().getByRole('checkbox').check();
  await click(page, 'Approve source');
  await click(page, 'Ask');
  await page.locator('.bk-start button').last().click();
  await expect(page.locator('blockquote')).toContainText('utumishi');
  await click(page, 'Sources');
  await page.locator('.bk-source summary').first().click();
  await click(page, 'Withdraw source');
  await click(page, 'Ask');
  await page.locator('.bk-start button').last().click();
  await expect(page.locator('.bk-miss')).toBeVisible();
});

test('drafts, approvals, citation context and guide versions are scoped to the signed-in organization', async ({
  playwright,
  request,
}) => {
  const admin = await owner(playwright),
    other = await owner(playwright);
  const trainer = await person(playwright, admin, 'trainer'),
    student = await person(playwright, admin, 'learner');
  await cmd(request, 'askKnowledge', ask, 401);
  await cmd(student, 'addSource', draft, 403);
  await cmd(trainer, 'brainProvider', { provider: 'compatible', confirmed: true }, 403);
  const guide = (await cmd(admin, 'register', { app: 'warehouse-v1', origin: base })).state.apps[0].id;
  await cmd(admin, 'publish', { id: guide, revision: 1, approved: true });
  const src = (await cmd(trainer, 'addSource', { ...draft, guide, version: 1 })).state.sources[0];
  const ref = { id: src.id, revision: 1, reviewed: true };
  expect((await cmd(student, 'askKnowledge', ask)).kind).toBe('missing');
  await cmd(trainer, 'approveSource', ref, 403);
  await cmd(other, 'approveSource', ref, 404);
  await cmd(admin, 'approveSource', { ...ref, reviewed: false }, 400);
  await cmd(admin, 'approveSource', ref);
  await cmd(admin, 'approveSource', ref, 409);
  expect((await cmd(student, 'read')).state.sources).toBeUndefined();
  const answer = await cmd(student, 'askKnowledge', ask);
  expect(answer.citations[0]).toMatchObject({
    source: src.id,
    revision: 2,
    guide,
    quote: draft.content,
  });
  const follow = { previous: answer.citations[0], query: 'What next?', lang: 'en' };
  expect((await cmd(student, 'askKnowledge', follow)).kind).toBe('match');
  expect((await cmd(other, 'askKnowledge', { ...follow, orgId: src.id })).kind).toBe('missing');
  const pair = { id: guide, source: src.id, sourceRevision: 2 };
  expect((await cmd(student, 'pair', pair)).secret).toBeTruthy();
  await cmd(admin, 'publish', { id: guide, revision: 2, approved: true });
  await cmd(student, 'pair', pair, 409);
  expect((await cmd(student, 'askKnowledge', ask)).citations[0].guide).toBeUndefined();
  await cmd(admin, 'withdrawSource', { id: src.id, revision: 2 });
  expect((await cmd(student, 'askKnowledge', follow)).kind).toBe('missing');
  await cmd(admin, 'removeSource', { id: src.id, revision: 3 });
  expect((await cmd(trainer, 'read')).state.sources).toHaveLength(0);
  await Promise.all([admin, other, trainer, student].map((r) => r.dispose()));
});

test('staff extracts a two-page PDF, approves it and a learner cites page two', async ({
  playwright,
  page,
  browser,
}) => {
  const admin = await owner(playwright);
  const { secret } = await cmd(admin, 'member', { role: 'trainer', label: 'Writer' });
  await tab(page, secret);
  await click(page, 'Sources');
  await click(page, 'Add source');
  const doc = await browser.newPage();
  await doc.setContent(
    '<p>Office hours start at eight.</p><div style="break-before:page">The Moshi delivery book is on shelf 28.</div>',
  );
  const pdf = await doc.pdf();
  await doc.close();
  await page
    .getByLabel('Import a document')
    .setInputFiles({ name: 'Depot.pdf', mimeType: 'application/pdf', buffer: pdf });
  await expect(page.getByLabel('Training text')).toHaveValue(/shelf 28/);
  await page.getByLabel('Source language').selectOption('en');
  await click(page, 'Save for review');
  await expect(page.locator('.bk-source')).toHaveCount(1);
  const src = (await cmd(admin, 'read')).state.sources[0];
  await cmd(admin, 'approveSource', { id: src.id, revision: 1, reviewed: true });
  const learner = await person(playwright, admin, 'learner');
  const answer = await cmd(learner, 'askKnowledge', ask);
  expect(answer.citations[0]).toMatchObject({ title: 'Depot', page: 2, section: 1 });
  expect(
    (
      await learner.post(base + '/workplace/import', {
        data: pdf,
        headers: { origin: base, 'Content-Type': 'application/pdf' },
      })
    ).status(),
  ).toBe(403);
  await admin.dispose();
  await learner.dispose();
});

test('knowledge support omits questions by default and routes a trainer reply only to its learner', async ({
  page,
  playwright,
}) => {
  const admin = await owner(playwright),
    other = await person(playwright, admin, 'learner');
  const { secret } = await cmd(admin, 'member', { label: 'Member', role: 'learner' });
  await tab(page, secret);
  await page.locator('.bk-entry input').fill('Confidential query about parking');
  await click(page, 'Uliza');
  await click(page, 'Omba msaada wa mkufunzi');
  await click(page, 'Tuma ombi');
  await expect(page.locator('.bk-help')).toContainText('Ombi limepokelewa');
  const ticket = (await cmd(admin, 'read')).state.tickets[0];
  expect(ticket.question).toBeUndefined();
  await cmd(page.request, 'knowledgeHelp', {}, 409);
  await cmd(other, 'resolve', { id: ticket.id, reply: 'Invalid' }, 403);
  await cmd(admin, 'resolve', { id: ticket.id, reply: 'Visit the training desk.' });
  await click(page, 'Refresh');
  await click(page, 'Support');
  await expect(page.getByText('Visit the training desk.', { exact: false })).toBeVisible();
  expect((await cmd(other, 'read')).state.tickets).toHaveLength(0);
  await cmd(page.request, 'knowledgeHelp', { question: 'What is my PIN 1234?' }, 400);
  await admin.dispose();
  await other.dispose();
});

test('the configured provider is optional, receives one excerpt, falls back and rechecks during withdrawal', async ({
  playwright,
}) => {
  const admin = await owner(playwright);
  const learner = await person(playwright, admin, 'learner');
  const received: string[] = [];
  let release!: () => void;
  const wait = new Promise<void>((resolve) => (release = resolve));
  const server = createServer(async (req, res) => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    received.push(raw);
    if (received.length === 3) await wait;
    const content = JSON.stringify({
      answer: received.length === 2 ? 'Use shelf 99.' : 'Check the Moshi office.',
      evidence: draft.content,
    });
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ choices: [{ message: { content } }] }));
  });
  await new Promise<void>((r) => server.listen(3195, '127.0.0.1', r));
  try {
    const src = (await cmd(admin, 'addSource', draft)).state.sources[0];
    await cmd(admin, 'approveSource', { id: src.id, revision: 1, reviewed: true });
    await cmd(admin, 'brainProvider', { provider: 'compatible', confirmed: true });
    const use = { ...ask, ai: true, provider: 'compatible' };
    await cmd(learner, 'askKnowledge', ask);
    expect((await cmd(learner, 'askKnowledge', { ...use, query: 'PIN 1122' })).kind).toBe('private');
    expect((await cmd(learner, 'askKnowledge', { ...use, query: 'Unsupported travel' })).kind).toBe(
      'missing',
    );
    expect(received).toHaveLength(0);
    const answer = await cmd(learner, 'askKnowledge', use);
    expect(answer.generated).toBe('Check the Moshi office.');
    const payload = JSON.parse(received[0]);
    expect(JSON.parse(payload.messages[1].content)).toEqual({
      question: ask.query,
      passage: draft.content,
    });
    expect((await cmd(learner, 'askKnowledge', use)).fallback).toBe(true);
    const pending = cmd(learner, 'askKnowledge', use, 409);
    await expect.poll(() => received.length).toBe(3);
    await cmd(admin, 'withdrawSource', { id: src.id, revision: 2 });
    release();
    await pending;
  } finally {
    release();
    server.closeAllConnections();
    server.close();
    await admin.dispose();
    await learner.dispose();
  }
});
test('source splitting and model guard reject unrelated quotes, links and unsupported numbers', () => {
  expect(passages('one\f\ntwo\n\nthree')[2]).toMatchObject({ page: 2, section: 2, quote: 'three' });
  expect(passages('a'.repeat(2200)).every((p) => p.quote.length <= 850)).toBe(true);
  for (const item of [
    { answer: 'Visit https://example.test', evidence: draft.content },
    { answer: 'Try 72', evidence: draft.content },
    { answer: 'OK', evidence: 'not in this document' },
  ])
    expect(() => verifiedText(JSON.stringify(item), draft.content)).toThrow();
});

test('a learner moves from a published FAQ to a paired warehouse without revealing a draft', async ({
  playwright,
  page,
  browser,
}) => {
  const admin = await owner(playwright);
  const guide = (await cmd(admin, 'register', { app: 'warehouse-v1', origin: base })).state.apps[0].id;
  await cmd(admin, 'publish', { id: guide, revision: 1, approved: true });
  const src = (await cmd(admin, 'addSource', { ...draft, guide, version: 1 })).state.sources[0];
  await cmd(admin, 'approveSource', { id: src.id, revision: 1, reviewed: true });
  const { secret } = await cmd(admin, 'member', { label: 'New staff', role: 'learner' });
  await page.setViewportSize({ width: 360, height: 740 });
  await tab(page, secret);
  await click(page, 'English');
  await page.getByLabel('Ask about your work').fill('Moshi delivery');
  await click(page, 'Ask');
  await expect(page.locator('blockquote')).toContainText(draft.content);
  await expect(page.getByText('Sources', { exact: true })).toHaveCount(0);
  await click(page, 'Get pairing code');
  const code = await page.getByLabel('Pairing code').inputValue();
  const site = await browser.newPage();
  await site.goto(base + (await page.getByText('Open warehouse').getAttribute('href')!));
  await site.getByLabel('Msimbo wa kuunganisha').fill(code);
  await click(site, 'Unganisha');
  await expect(site.locator('[data-stage=active]')).toBeVisible();
  await site.locator('#deliveries').click();
  await expect(site.locator('[data-stage=active]')).toContainText('Moshi');
  await site.locator('#view').click();
  await expect(site.locator('[data-stage=done]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await site.close();
  await admin.dispose();
});
