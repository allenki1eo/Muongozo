import { type Book, type Change, type Release, revise, validated, newBook } from './model';

const storageKey = 'muongozo.studio.v1';
let memory: Book[] = [];
export function canStore() {
  try {
    localStorage.setItem(storageKey + '.check', '1');
    localStorage.removeItem(storageKey + '.check');
    return true;
  } catch {
    return false;
  }
}
export type Source = 'browser' | 'server' | 'memory';
export async function books(source: Source): Promise<Book[]> {
  if (source === 'memory') return memory;
  if (source === 'browser') {
    const data = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(data)) throw new Error('Local library unavailable.');
    for (const item of data) {
      item.draft = validated(item.draft, false);
      for (const r of item.releases) r.lesson = validated(r.lesson);
    }
    return data;
  }
  const res = await fetch('/api/studio', { cache: 'no-store' });
  if (!res.ok) throw new Error('Please sign in again.');
  return res.json();
}
export async function write(source: Source, book: Book, command: Change): Promise<Book> {
  if (source === 'server') {
    const res = await fetch('/api/studio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: book.id, revision: book.revision, command }),
    });
    if (!res.ok)
      throw new Error(
        res.status === 409
          ? 'A newer edit exists. Reload before saving.'
          : 'Save failed. Your work is still here.',
      );
    return res.json();
  }
  const all = await books(source);
  const prev = all.find((b) => b.id === book.id) ?? newBook(book.id);
  if (prev.revision !== book.revision) throw new Error('A newer edit exists. Reload before saving.');
  const next = revise(prev, command);
  const updated = [next, ...all.filter((b) => b.id !== book.id)];
  if (source === 'memory') memory = updated;
  else localStorage.setItem(storageKey, JSON.stringify(updated));
  return next;
}

// esbuild supplies a separate learner bundle to the standalone edition only.
// Interpolate data as escaped JSON. Never embed the Studio UI or draft history.
declare const LEARNER_TEMPLATE: string;
export function download(release: Release) {
  const json = JSON.stringify({ lesson: validated(release.lesson), version: release.version }).replace(
    /</g,
    '\\u003c',
  );
  const html = LEARNER_TEMPLATE.replace('<!--LESSON_JSON-->', () => json);
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Muongozo-Lesson-v' + release.version + '.html';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
