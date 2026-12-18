import type { Workspace } from './model';

const day = 86400000;
const eastDay = (time: number) => Math.floor((time + 3 * 3600000) / day);
export function report(state: Workspace, days: number, now: number) {
  const today = eastDay(now);
  const learners = new Set(state.members.filter((m) => m.role === 'learner').map((m) => m.id));
  const series = Array.from({ length: days }, (_, i) => ({
    date: new Date((today - days + 1 + i) * day).toLocaleDateString('en-GB', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
    }),
    started: 0,
    completed: 0,
  }));
  const runs = state.runs.filter(
    (r) => learners.has(r.member) && eastDay(r.started) > today - days && r.started <= now,
  );
  for (const run of runs) {
    const bin = series[days - 1 + eastDay(run.started) - today];
    bin.started++;
    if (run.completed !== null) bin.completed++;
  }
  return {
    series,
    started: runs.length,
    completed: runs.filter((r) => r.completed !== null).length,
    learners: new Set(runs.map((r) => r.member)).size,
    steps: stepReport(state, runs),
  };
}
export function stepReport(state: Workspace, runs: Workspace['runs']) {
  const help = new Set(state.tickets.filter((t) => !t.knowledge).map((t) => t.run + '/' + t.step));
  const steps = new Map<
    string,
    {
      connector: string;
      version: number;
      index: number;
      name: string;
      reached: number;
      requests: number;
      hints: number;
      stopped: number;
    }
  >();
  for (const run of runs) {
    for (let i = 0; i <= run.step && i < run.total; i++) {
      const key = [run.connector, run.version, i].join('/');
      const item = steps.get(key) ?? {
        connector: run.connector,
        version: run.version,
        index: i,
        name: run.name + ' · v' + run.version + ' · Step ' + (i + 1),
        reached: 0,
        requests: 0,
        hints: 0,
        stopped: 0,
      };
      item.reached++;
      if (run.hints.includes(i)) item.hints++;
      if (help.has(run.id + '/' + i)) item.requests++;
      if (run.step === i && run.completed === null) item.stopped++;
      steps.set(key, item);
    }
  }
  return [...steps.entries()].sort(
    ([, a], [, b]) => b.requests - a.requests || b.stopped - a.stopped || b.hints - a.hints,
  );
}
export function currentDraft(a: Workspace['apps'][number]) {
  const { live, draft } = a;
  return (
    !!live &&
    !a.capture &&
    live.name === draft.name &&
    live.finish === draft.finish &&
    live.steps.length === draft.steps.length &&
    live.steps.every((s, i) =>
      (Object.keys(s) as (keyof typeof s)[]).every((k) => s[k] === draft.steps[i][k]),
    )
  );
}
export function checks(state: Workspace) {
  const staff = new Set(state.members.filter((m) => m.active && m.role !== 'learner').map((m) => m.id));
  return state.apps.map((a) => ({
    app: a,
    items: [
      { label: 'Published and enabled', pass: !!a.live && a.enabled },
      {
        label: 'Draft matches the release',
        pass: currentDraft(a),
      },
      { label: 'No reported control issues', pass: !a.issues?.length },
      {
        label: 'Staff completed this version in the connected app',
        pass: state.runs.some(
          (r) =>
            r.connector === a.id &&
            r.version === a.version &&
            staff.has(r.member) &&
            r.completed !== null,
        ),
      },
    ],
  }));
}
