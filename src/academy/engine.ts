import { lessons, type Mode, type Language } from './lessons';

export interface Attempt {
  step: number;
  mistakes: number;
  hints: number;
  revealed: boolean;
}
export interface Session {
  lang: Language;
  lesson: number;
  mode: Mode;
  attempts: Record<string, Attempt>;
}

export const fresh: Session = { lang: 'sw', lesson: 0, mode: 'guided', attempts: {} };
const empty: Attempt = { step: 0, mistakes: 0, hints: 0, revealed: false };

function key(index: number, mode: Mode) {
  return lessons[index].guided.id + '/' + mode;
}

export function current(session: Session) {
  const { lesson, mode, attempts } = session;
  const course = lessons[lesson][mode];
  const attempt = attempts[key(lesson, mode)] ?? empty;
  const step = course.steps[attempt.step];
  const visible = mode === 'guided' || attempt.revealed;
  return { course, attempt, step, visible, done: !step };
}

export function update(session: Session, action: 'hint' | 'restart' | 'back' | 'pick', choice?: string) {
  const { step, attempt, visible } = current(session);
  let next = { ...attempt };
  if (action === 'restart') next = empty;
  else if (action === 'back' && step && next.step > 0) {
    next.step--;
    next.revealed = false;
  } else if (action === 'hint' && step && !visible) {
    next.revealed = true;
    next.hints++;
  } else if (action === 'pick' && step && step.choices.some((c) => c.id === choice)) {
    if (choice !== step.target) next.mistakes++;
    else {
      next.step++;
      next.revealed = false;
    }
  } else return session;
  return { ...session, attempts: { ...session.attempts, [key(session.lesson, session.mode)]: next } };
}

// Discard malformed, old or unrecognised fields. No learner names, free text,
// page content, credentials, audio or timestamps belong in browser storage.
export function restore(raw: string | null): Session {
  if (!raw) return fresh;
  try {
    const saved = JSON.parse(raw);
    const session: Session = {
      lang: saved.lang === 'en' ? 'en' : 'sw',
      lesson:
        Number.isInteger(saved.lesson) && saved.lesson >= 0 && saved.lesson < lessons.length
          ? saved.lesson
          : 0,
      mode: saved.mode === 'solo' ? 'solo' : 'guided',
      attempts: {},
    };
    lessons.forEach((lesson, i) => {
      for (const mode of ['guided', 'solo'] as const) {
        const id = key(i, mode);
        const a = saved.attempts?.[id];
        if (
          !a ||
          ![a.step, a.mistakes, a.hints].every((x) => Number.isSafeInteger(x) && x >= 0) ||
          a.step > lesson[mode].steps.length
        )
          continue;
        session.attempts[id] = {
          step: a.step,
          hints: a.hints,
          mistakes: a.mistakes,
          revealed: !!a.hints && a.revealed === true,
        };
      }
    });
    return session;
  } catch {
    return fresh;
  }
}
