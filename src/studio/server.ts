import { mkdirSync, readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { newBook, revise, validId, Invalid, type Book, type Change } from './model';

// Same single-process, persistent volume as the operator pilot. A single
// synchronous read/check/rename keeps overlapping requests from losing edits.
const dir = path.join(process.env.MUONGOZO_DATA_DIR || path.join(process.cwd(), 'data'), 'studio');
const file = path.join(dir, 'lessons.json');
export function library(): Book[] {
  if (!existsSync(file)) return [];
  const data = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(data)) throw new Error('Unreadable Studio library');
  return data;
}
export class Conflict extends Error {}
export function commit(id: string, expected: number, command: Change): Book {
  if (!validId(id)) throw new Invalid('Invalid lesson ID.');
  const books = library();
  const previous = books.find((b) => b.id === id) ?? newBook(id);
  if (previous.revision !== expected) throw new Conflict();
  const next = revise(previous, command);
  const temp = path.join(dir, randomUUID() + '.tmp');
  mkdirSync(dir, { recursive: true });
  writeFileSync(temp, JSON.stringify([next, ...books.filter((b) => b.id !== id)]), {
    flag: 'wx',
    mode: 0o600,
  });
  renameSync(temp, file);
  return next;
}
