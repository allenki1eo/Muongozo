import { plan, type Copy, type Screen, type Task, type Plan } from '../live/workflows';
import { portalId } from '../live/observer';

type Page = Exclude<Screen, 'private'>;
export type Frame = { from: Page; action: string; to: Page; text: Copy; why: Copy };
export type Lesson = { portal: string; title: Copy; frames: Frame[] };
export type Release = { version: number; when: string; lesson: Lesson };
export type Book = {
  id: string;
  revision: number;
  draft: Lesson;
  releases: Release[];
  active: number | null;
};
export type Change =
  | { kind: 'save'; draft: Lesson }
  | { kind: 'publish'; approved: true }
  | { kind: 'restore'; version: number }
  | { kind: 'withdraw' };
export const blank = (): Lesson => ({ portal: portalId, title: { sw: '', en: '' }, frames: [] });
export const newBook = (id: string): Book => ({
  id,
  revision: 0,
  draft: blank(),
  active: null,
  releases: [],
});
export const currentRelease = (b: Book) => b.releases.find((r) => r.version === b.active);
export const validId = (id: unknown): id is string =>
  typeof id === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id);

function edge(
  from: Page,
  action: string,
  to: Page,
  label: string,
  task: Task,
  custom?: Copy,
): Frame & { label: string } {
  const p = plan(task, from);
  if (p.kind !== 'step') throw Error('Invalid training edge');
  return { from, action, to, label, text: custom ?? p.step.text, why: p.step.why };
}

// Only transitions demonstrated in this test host may be recorded or published.
// Reuse the approved wording on shared controls. No DOM strings enter a lesson.
const graph = [
  edge('home', 'work', 'work', 'My work', 'report'),
  edge('home', 'quick-work', 'work', 'December stock count', 'report', {
    sw: 'Fungua “December stock count”.',
    en: 'Open “December stock count”.',
  }),
  edge('work', 'edit', 'edit', 'Update', 'report'),
  edge('edit', 'sample', 'ready', 'Use sample', 'report'),
  edge('ready', 'save', 'draft', 'Save draft', 'report'),
  edge('home', 'files', 'files', 'Documents', 'receipt', {
    sw: 'Fungua “Documents” kuona nyaraka za ofisi.',
    en: 'Open “Documents” to find the office records.',
  }),
  edge('home', 'quick-files', 'files', 'Office records', 'receipt', {
    sw: 'Fungua “Office records”.',
    en: 'Open “Office records”.',
  }),
  edge('files', 'october', 'october', 'October 2026', 'receipt', {
    sw: 'Chagua “October 2026” kuona nyaraka za Oktoba.',
    en: 'Select “October 2026” to see the October records.',
  }),
  edge('files', 'november', 'november', 'November 2026', 'receipt'),
  edge('october', 'november', 'november', 'November 2026', 'receipt', {
    sw: 'Badili mwezi uwe “November 2026”.',
    en: 'Switch to “November 2026”.',
  }),
  edge('november', 'openReceipt', 'receipt', 'View receipt', 'receipt'),
  edge('home', 'courses', 'courses', 'Training', 'training'),
  edge('home', 'quick-courses', 'courses', 'Learning centre', 'training', {
    sw: 'Fungua “Learning centre”.',
    en: 'Open “Learning centre”.',
  }),
  edge('courses', 'safety', 'safety', 'Workplace safety', 'training', {
    sw: 'Chagua “Workplace safety” kusoma kuhusu usalama kazini.',
    en: 'Choose “Workplace safety” for safety training.',
  }),
  edge('courses', 'excel', 'excel', 'Excel basics', 'training'),
  edge('excel', 'bookmark', 'bookmarked', 'Bookmark', 'training'),
];
export function transition(from: Page, action: string) {
  const row = graph.find((x) => x.from === from && x.action === action);
  if (!row) return;
  const { label, ...frame } = row;
  if (frame.to === 'safety')
    return {
      label,
      frame: {
        ...frame,
        why: {
          sw: 'Somo hili linaeleza jinsi ya kuripoti hatari.',
          en: 'This class covers reporting safety concerns.',
        },
      },
    };
  if (frame.from === 'october')
    return {
      label,
      frame: {
        ...frame,
        why: { sw: 'Kila mwezi una nyaraka zake.', en: 'Each month has its own records.' },
      },
    };
  return { label, frame };
}
export function labelOf(f: Frame) {
  return transition(f.from, f.action)?.label ?? '';
}
export const lastScreen = (lesson: Lesson) => lesson.frames.at(-1)?.to ?? 'home';
export const nextLabels = (page: Page) =>
  graph.filter((x) => x.from === page && !x.action.startsWith('quick-')).map((x) => x.label);
export const suggest = (lesson: Lesson): Copy => {
  const end = lastScreen(lesson);
  if (end === 'draft') return { sw: 'Hifadhi rasimu ya ripoti', en: 'Save a report draft' };
  if (end === 'receipt') return { sw: 'Tafuta risiti ya Novemba', en: 'Find the November receipt' };
  if (end === 'bookmarked') return { sw: 'Hifadhi somo la Excel', en: 'Bookmark the Excel class' };
  const label = labelOf(lesson.frames[lesson.frames.length - 1]);
  return { sw: 'Fungua ' + label, en: 'Open ' + label };
};

export function replay(lesson: Lesson, screen: Page, next: number): Plan {
  if (screen === lastScreen(lesson) && next === lesson.frames.length)
    return {
      kind: 'done',
      result: { sw: 'Umefika mwisho wa somo.', en: 'You reached the end of the lesson.' },
    };
  const index = lesson.frames.findIndex((f) => f.from === screen);
  const frame = index <= next ? lesson.frames[index] : undefined;
  const step = frame
    ? { target: frame.action, text: frame.text, why: frame.why, position: index + 1 }
    : {
        target: 'home',
        position: 1,
        text: { sw: 'Rudi “Overview” ili uanze tena.', en: 'Return to “Overview” to start again.' },
        why: { sw: 'Uko nje ya hatua za somo hili.', en: 'This screen is outside the recorded route.' },
      };
  return { kind: 'step', step, total: lesson.frames.length, recover: !frame };
}

export class Invalid extends Error {}
function copy(input: Copy, limit: number, strict: boolean): Copy {
  const clean = (s: string) => {
    if (typeof s !== 'string' || s.length > limit || (strict && !s.trim()))
      throw new Invalid('Check the text in both languages.');
    return strict ? s.trim() : s;
  };
  return { sw: clean(input?.sw), en: clean(input?.en) };
}
// Rebuild from the allowlist on both sides of the trust boundary. The caller
// can change plain text, never selectors, instructions for the host or markup.
export function validated(input: Lesson, strict = true): Lesson {
  if (
    input?.portal !== portalId ||
    !Array.isArray(input.frames) ||
    input.frames.length < 1 ||
    input.frames.length > 8
  )
    throw new Invalid('Record at least one supported step.');
  let page: Page = 'home';
  const frames: Frame[] = input.frames.map((f) => {
    const edge = transition(page, f?.action);
    if (!edge || f.from !== page || edge.frame.to !== f.to)
      throw new Invalid('Record this route again in Hanki Desk.');
    page = edge.frame.to;
    return { ...edge.frame, text: copy(f.text, 240, strict), why: copy(f.why, 360, strict) };
  });
  return { portal: portalId, title: copy(input.title, 90, strict), frames };
}
export function revise(previous: Book, command: Change): Book {
  const next = { ...previous, revision: previous.revision + 1 };
  switch (command?.kind) {
    case 'save':
      return { ...next, draft: validated(command.draft, false) };
    case 'publish': {
      if (command.approved !== true) throw new Invalid('Review both languages first.');
      const lesson = validated(previous.draft);
      const version = previous.releases.length + 1;
      const release = { version, when: new Date().toISOString(), lesson };
      return { ...next, releases: [...previous.releases, release], active: version };
    }
    case 'restore': {
      const chosen = previous.releases.find((r) => r.version === command.version);
      if (!chosen) throw new Invalid('Unknown release.');
      validated(chosen.lesson);
      return { ...next, active: chosen.version };
    }
    case 'withdraw':
      if (!previous.active) throw new Invalid('No active release.');
      return { ...next, active: null };
    default:
      throw new Invalid('Unsupported operation.');
  }
}
