import Console from './Console';
import type { Guide, Workspace, Run } from './model';
import { templates } from './templates';

const now = Date.now();
const user = { id: 'admin', role: 'admin' as const, label: 'Studio admin', active: true };
const learners = Array.from({ length: 12 }, (_, i) => ({
  id: String(i),
  role: 'learner' as const,
  label: 'Learner ' + (i + 1),
  active: true,
}));
const apps = templates.slice(0, 2).map(({ app, guide }, i) => ({
  app,
  id: app,
  origin: i ? 'https://inventory.example.org' : 'https://warehouse.example.org',
  version: 1,
  revision: 2,
  enabled: true,
  live: guide,
  draft: guide,
}));
const runs: Run[] = [];
for (const [day, count] of [6, 9, 5, 11, 7, 13, 8].entries()) {
  for (let i = 0; i < count; i++) {
    const index = runs.length,
      app = apps[index % 2],
      total = app.live.steps.length;
    const started = now - (6 - day) * 86400000;
    const done = index % 5 !== 0;
    runs.push({
      id: String(index),
      member: learners[index % learners.length].id,
      connector: app.id,
      name: app.live.name,
      version: 1,
      started,
      completed: done ? started : null,
      total,
      step: done ? total : total - 1,
      hints: index % 3 === 0 ? [total - 1] : [],
    });
  }
}
const history = runs.slice(0, 46).map((r, i) => {
  const started = now - (7 + Math.floor(i / 2)) * 86400000;
  return { ...r, started, completed: r.completed ? started : null, id: 'old-' + i };
});
const initial: Workspace = {
  user,
  brand: { name: 'Hanki Logistics', color: '#006656' },
  members: [
    user,
    { id: 'trainer', label: 'Warehouse trainer', role: 'trainer', active: true },
    ...learners,
  ],
  apps,
  runs: [...history, ...runs, { ...runs[2], id: 'test', member: 'trainer' }],
  tickets: [
    {
      id: 'q',
      run: '',
      member: '5',
      name: 'Stock lookup',
      step: 0,
      knowledge: true,
      question: 'Ninawezaje kuona idadi ya katoni zilizobaki?',
      created: now,
      resolved: null,
    },
    ...[0, 10, 15].map((i) => ({
      id: String(i),
      run: runs[i].id,
      member: runs[i].member,
      name: runs[i].name,
      step: runs[i].step,
      created: runs[i].started,
      resolved: i === 0 ? null : now,
    })),
  ],
  sources: [
    {
      title: 'Mizigo ya Moshi',
      language: 'sw',
      medium: 'FAQ',
      content: 'Chagua Deliveries kisha View record kwenye mstari wa Moshi ili kuona rekodi ya mzigo.',
      id: 'source',
      approved: false,
      author: 'trainer',
      revision: 1,
    },
  ],
};
// Only bundled by the offline preview. Every mutation is discarded on reload.
function apply(w: Workspace, d: Record<string, unknown>): Workspace {
  const id = String(Date.now());
  switch (d.action) {
    case 'register': {
      const t = templates.find((t) => t.app === d.template)!;
      const origin = String(d.origin);
      if (new URL(origin).origin !== origin || !origin.startsWith('https://'))
        throw Error('Use an exact HTTPS origin without a path or trailing slash.');
      if (w.apps.some((a) => a.app === t.app && a.origin === origin))
        throw Error('This connector is already registered. Open Connectors.');
      return {
        ...w,
        apps: [
          ...w.apps,
          {
            app: t.app,
            id,
            origin,
            version: 0,
            revision: 1,
            enabled: false,
            live: null,
            draft: t.guide,
          },
        ],
      };
    }
    case 'draft':
    case 'publish':
    case 'pause':
      return {
        ...w,
        apps: w.apps.map((a) =>
          a.id !== d.id
            ? a
            : {
                ...a,
                revision: a.revision + 1,
                ...(d.action === 'publish'
                  ? { live: a.draft, version: a.version + 1, enabled: true }
                  : d.action === 'draft'
                    ? { draft: d.guide as Guide }
                    : { enabled: false }),
              },
        ),
      };
    case 'resolve':
      return {
        ...w,
        tickets: w.tickets.map((t) =>
          t.id !== d.id
            ? t
            : { ...t, resolved: Date.now(), reply: d.reply ? String(d.reply) : undefined },
        ),
      };
    case 'brand':
      return {
        ...w,
        brand: { name: String(d.name), color: String(d.color), assistant: String(d.assistant) },
      };
    case 'addSource':
      return {
        ...w,
        sources: [
          ...(w.sources || []),
          {
            id,
            title: String(d.title),
            language: d.language === 'sw' ? 'sw' : 'en',
            medium: String(d.medium),
            content: String(d.content),
            author: user.id,
            approved: false,
            revision: 1,
            guide: d.guide as string,
            version: d.version as number,
          },
        ],
      };
    case 'removeSource':
      return { ...w, sources: w.sources?.filter((s) => s.id !== d.id) };
    case 'approveSource':
    case 'withdrawSource':
      return {
        ...w,
        sources: w.sources?.map((s) =>
          s.id !== d.id
            ? s
            : {
                ...s,
                approved: d.action === 'approveSource',
                revision: s.revision + 1,
                reviewer: user.id,
                reviewed: Date.now(),
              },
        ),
      };
    default:
      throw Error('Available only in hosted Workplace.');
  }
}
export default function Demo() {
  return <Console preview={{ initial, apply }} />;
}
