import {
  media,
  privateText,
  search,
  verifiedText,
  type Source,
  type Answer,
  type Provider,
  type Question,
} from '../brain/knowledge';
import { explain, providers } from '../brain/providers';
import { templates } from './templates';
import { suggestedStep } from './teach';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
  colors,
  sample,
  type Member,
  type Brand,
  type Connector,
  type Guide,
  type Run,
  type Ticket,
  type Workspace,
} from './model';

type Account = Member & { key: string; session?: string; until?: number };
type Pair = {
  teach?: 'code' | 'session';
  revision?: number;
  hash: string;
  member: string;
  app: string;
  expires: number;
};
type Attempt = Run & { hash: string; expires: number };
type Org = {
  sources?: Source[];
  provider?: Provider;
  id: string;
  brand: Brand;
  members: Account[];
  apps: Connector[];
  pairs: Pair[];
  runs: Attempt[];
  tickets: Ticket[];
};
const dir = path.join(process.env.MUONGOZO_DATA_DIR || path.join(process.cwd(), 'data'), 'enterprise');
const file = path.join(dir, 'organizations.json');
export class Rejection extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
function check(ok: unknown, message = 'Invalid request.', code = 400): asserts ok {
  if (!ok) throw new Rejection(message, code);
}
const key = () => randomBytes(24).toString('base64url');
const hash = (value: unknown) =>
  createHash('sha256')
    .update(typeof value === 'string' ? value : '')
    .digest('hex');
function field(value: unknown, max = 80) {
  check(
    typeof value === 'string' && value.trim() && value.length <= max && !/[\u0000-\u001f<>]/.test(value),
    'Check the required text fields.',
  );
  return value.trim();
}
function identifier(value: unknown) {
  check(
    typeof value === 'string' && /^[a-z][a-z0-9-]{0,39}$/.test(value),
    'Use lower-case identifiers, digits and hyphens.',
  );
  return value;
}
function originOf(value: unknown) {
  const origin = field(value, 240);
  try {
    const url = new URL(origin);
    check(
      url.origin === origin &&
        (url.protocol === 'https:' ||
          (url.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(url.hostname))),
    );
    return origin;
  } catch {
    throw new Rejection(
      'Enter an exact HTTPS origin without a path or trailing slash. Localhost also works for testing.',
    );
  }
}
function guide(input: Guide) {
  check(
    Array.isArray(input?.steps) && input.steps.length > 0 && input.steps.length <= 12,
    'Use 1 to 12 steps.',
  );
  const finish = identifier(input.finish);
  const seen = new Set([finish]);
  const steps = input.steps.map((s) => {
    const screen = identifier(s?.screen);
    check(!seen.has(screen), 'Every screen and the finish screen must be distinct.');
    seen.add(screen);
    return {
      screen,
      target: identifier(s.target),
      sw: field(s.sw, 200),
      en: field(s.en, 200),
      whySw: field(s.whySw, 300),
      whyEn: field(s.whyEn, 300),
    };
  });
  return { name: field(input.name), steps, finish };
}
function load(): Org[] {
  check(/^[!-~]{20,128}$/.test(process.env.MUONGOZO_OPERATOR_PASSWORD ?? ''), 'Pilot disabled.', 404);
  if (!existsSync(file)) return [];
  return JSON.parse(readFileSync(file, 'utf8'));
}
// One persistent server process. Each command evaluates and commits synchronously.
function save(orgs: Org[]) {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const temp = path.join(dir, randomUUID() + '.tmp');
  writeFileSync(temp, JSON.stringify(orgs), { flag: 'wx', mode: 0o600 });
  renameSync(temp, file);
}
function account(label: unknown, role: unknown) {
  check(role === 'admin' || role === 'trainer' || role === 'learner');
  const code = key();
  const user: Account = {
    id: randomUUID(),
    label: field(label, 40),
    role,
    active: true,
    key: hash(code),
  };
  return { user, code };
}
function brand(name: unknown, color: unknown): Brand {
  check(typeof color === 'string' && colors.includes(color));
  return { name: field(name, 60), color };
}
type Input = Record<string, unknown>;
export function provision(data: Input) {
  const orgs = load();
  let secret;
  if (data.action === 'create') {
    const label = brand(data.name, data.color);
    check(
      !orgs.some((o) => o.brand.name.toLowerCase() === label.name.toLowerCase()),
      'Name already in use.',
    );
    const { user, code } = account(data.admin, 'admin');
    secret = code;
    orgs.push({
      id: randomUUID(),
      brand: label,
      members: [user],
      apps: [],
      runs: [],
      tickets: [],
      pairs: [],
    });
    save(orgs);
  } else check(data.action === 'list');
  return {
    secret,
    organizations: orgs.map((o) => ({
      name: o.brand.name,
      members: o.members.filter((m) => m.active).length,
      apps: o.apps.length,
    })),
  };
}
function publicMember({ id, label, role, active }: Account): Member {
  return { id, label, role, active };
}
function project(org: Org, user: Account): Workspace {
  const staff = user.role !== 'learner';
  const runs = org.runs
    .filter((r) => staff || r.member === user.id)
    .map(({ id, member, connector, name, version, started, completed, step, total, hints }) => ({
      id,
      member,
      connector,
      name,
      version,
      started,
      completed,
      step,
      total,
      hints,
    }));
  return {
    sources: staff ? (org.sources ?? []) : undefined,
    provider: org.provider ?? 'local',
    providers: user.role === 'admin' ? providers() : undefined,
    aiEnabled: staff && !!process.env.ANTHROPIC_API_KEY && !!process.env.MUONGOZO_TEACH_MODEL,
    brand: org.brand,
    user: publicMember(user),
    members: (staff ? org.members : [user]).map(publicMember),
    runs,
    apps: staff
      ? org.apps
      : org.apps
          .filter((a) => a.enabled && a.live)
          .map((a) => ({ ...a, capture: undefined, issues: undefined, draft: a.live! })),
    tickets: org.tickets.filter((t) => staff || t.member === user.id),
  };
}
function invalidate(member: Account, org: Org) {
  delete member.session;
  delete member.until;
  org.pairs = org.pairs.filter((p) => p.member !== member.id);
  org.runs.filter((r) => r.member === member.id).forEach((r) => (r.expires = 0));
}
export function workplace(data: Input, cookie?: string) {
  const orgs = load();
  const login = data.action === 'login';
  const digest = hash(login ? data.code : cookie);
  const now = Date.now();
  const match = (m: Account) =>
    m.active && (login ? m.key === digest : m.session === digest && (m.until ?? 0) > now);
  const org = orgs.find((o) => o.members.some(match));
  const user = org?.members.find(match);
  check(org && user, 'Sign in with a valid member key.', 401);
  const admin = user.role === 'admin';
  const staff = user.role !== 'learner';
  const deny = 'This action requires a different role.';
  let session: string | undefined;
  let secret: string | undefined;
  const app = org.apps.find((a) => a.id === data.id);
  switch (data.action) {
    case 'login':
      invalidate(user, org);
      session = key();
      user.session = hash(session);
      user.until = now + 8 * 3600000;
      break;
    case 'logout':
      invalidate(user, org);
      save(orgs);
      return { session: '', state: null };
    case 'read':
      return { state: project(org, user) };
    case 'brand':
      check(admin, deny, 403);
      org.brand = brand(data.name, data.color);
      if (data.assistant) org.brand.assistant = field(data.assistant, 32);
      break;
    case 'member': {
      check(admin, deny, 403);
      const { user: member, code } = account(data.label, data.role);
      check(
        !org.members.some((m) => m.active && m.label.toLowerCase() === member.label.toLowerCase()),
        'Choose a unique member label.',
      );
      org.members.push(member);
      secret = code;
      break;
    }
    case 'disable':
    case 'rotate': {
      check(admin, deny, 403);
      const member = org.members.find((m) => m.id === data.id && m.active);
      check(member && member !== user, 'Select another active member.');
      invalidate(member, org);
      if (data.action === 'disable') member.active = false;
      else {
        secret = key();
        member.key = hash(secret);
      }
      break;
    }
    case 'register': {
      check(admin, deny, 403);
      const origin = originOf(data.origin),
        contract = identifier(data.app);
      check(
        !org.apps.some((a) => a.origin === origin && a.app === contract),
        'This app version already exists for this origin.',
      );
      const starter = templates.find((t) => t.app === contract && t.app === data.template);
      if (data.template !== undefined) check(starter, 'Unknown connector template.');
      const draft = starter
        ? guide(starter.guide)
        : contract === 'warehouse-v1'
          ? sample
          : {
              name: field(data.name),
              finish: 'done',
              steps: [{ screen: 'home', target: 'open', sw: '', en: '', whySw: '', whyEn: '' }],
            };
      org.apps.push({
        id: randomUUID(),
        origin,
        app: contract,
        draft,
        revision: 1,
        version: 0,
        enabled: false,
        live: null,
      });
      break;
    }
    case 'teach': {
      check(staff, deny, 403);
      check(app, 'Unknown connector.', 404);
      check(
        data.revision === app.revision && !app.capture,
        'Review the existing recording or refresh first.',
        409,
      );
      secret = randomBytes(16).toString('base64url');
      org.pairs = org.pairs.filter(
        (p) => p.expires > now && !(p.teach && p.member === user.id && p.app === app.id),
      );
      org.pairs.push({
        hash: hash(secret),
        member: user.id,
        app: app.id,
        expires: now + 300000,
        teach: 'code',
        revision: app.revision,
      });
      break;
    }
    case 'discard':
    case 'draft':
    case 'publish':
    case 'pause': {
      check(staff && (data.action === 'draft' || data.action === 'discard' || admin), deny, 403);
      check(app, 'Unknown connector.', 404);
      check(
        app.revision === data.revision,
        'Another tab changed this guide. Refresh before editing.',
        409,
      );
      if (data.action === 'discard') delete app.capture;
      else if (data.action === 'draft') {
        app.draft = guide(data.guide as Guide);
        if (data.fromCapture === true) delete app.capture;
      } else {
        if (data.action === 'publish') {
          check(data.approved === true, 'Review both languages first.');
          app.live = guide(app.draft);
          app.enabled = true;
          app.version++;
          delete app.issues;
        } else app.enabled = false;
        org.pairs = org.pairs.filter((p) => p.app !== app.id);
        org.runs.filter((r) => r.connector === app.id).forEach((r) => (r.expires = 0));
      }
      app.revision++;
      break;
    }
    case 'pair': {
      check(app?.enabled && app.live, 'Connector unavailable.', 404);
      if (data.source !== undefined) {
        const cited = org.sources?.find(
          (s) => s.id === data.source && s.approved && s.revision === data.sourceRevision,
        );
        check(
          cited?.guide === app.id && cited.version === app.version,
          'The source or guide changed. Ask again.',
          409,
        );
      }
      secret = randomBytes(16).toString('base64url');
      org.pairs = org.pairs.filter(
        (p) => p.expires > now && !(p.member === user.id && p.app === app.id && !p.teach),
      );
      org.pairs.push({ hash: hash(secret), member: user.id, app: app.id, expires: now + 5 * 60000 });
      break;
    }
    case 'addSource': {
      check(staff, deny, 403);
      const sources = (org.sources ??= []);
      check(sources.length < 30, 'Remove a source before adding another.');
      const title = field(data.title, 100);
      check(
        !sources.some(
          (s) => s.title.toLowerCase() === title.toLowerCase() && s.language === data.language,
        ),
        'That title already exists in this language.',
      );
      check(data.language === 'sw' || data.language === 'en');
      const medium = field(data.medium);
      check(media.includes(medium));
      const content = data.content;
      check(
        typeof content === 'string' &&
          content.trim().length >= 15 &&
          content.length <= 30000 &&
          !/[\x00-\x08\x0b\x0e-\x1f]/.test(content),
        'Use 15–30,000 characters of plain text.',
      );
      const linked = org.apps.find((a) => a.id === data.guide && a.enabled && a.live);
      check(
        !data.guide || (linked && linked.version === data.version),
        'The selected guide changed. Refresh first.',
        409,
      );
      sources.push({
        title,
        medium,
        language: data.language,
        content: content.replace(/\r\n?/g, '\n'),
        id: randomUUID(),
        author: user.id,
        revision: 1,
        approved: false,
        guide: linked?.id,
        version: linked?.version,
      });
      break;
    }
    case 'approveSource':
    case 'withdrawSource':
    case 'removeSource': {
      check(admin, deny, 403);
      const s = org.sources?.find((d) => d.id === data.id);
      check(s, 'Source not found.', 404);
      check(s.revision === data.revision, 'Source changed. Refresh first.', 409);
      if (data.action === 'removeSource') {
        check(!s.approved, 'Withdraw the source first.');
        org.sources = org.sources!.filter((d) => d.id !== s.id);
      } else {
        const approve = data.action === 'approveSource';
        check(
          approve !== s.approved && (!approve || data.reviewed === true),
          'Review the source first.',
        );
        if (approve && s.guide)
          check(
            org.apps.some((a) => a.id === s.guide && a.enabled && a.version === s.version),
            'Linked guide changed. Create a new draft.',
            409,
          );
        s.approved = approve;
        s.reviewer = user.id;
        s.reviewed = now;
        s.revision++;
      }
      break;
    }
    case 'brainProvider': {
      check(admin, deny, 403);
      const provider = providers().find((p) => p === data.provider);
      check(
        provider && (provider === 'local' || data.confirmed === true),
        'Select an available provider and confirm processing.',
      );
      org.provider = provider;
      break;
    }
    case 'knowledgeHelp': {
      const question = data.question ? field(data.question, 260) : undefined;
      check(!question || !privateText(question), 'Remove private details before asking for help.');
      check(
        !org.tickets.some((t) => t.knowledge && t.member === user.id && !t.resolved),
        'You already have an open knowledge request.',
        409,
      );
      org.tickets.push({
        id: randomUUID(),
        run: 'knowledge',
        knowledge: true,
        member: user.id,
        question,
        name: 'Knowledge help',
        step: 0,
        created: now,
        resolved: null,
      });
      break;
    }
    case 'resolve': {
      check(staff, deny, 403);
      const ticket = org.tickets.find((t) => t.id === data.id && !t.resolved);
      check(ticket, 'Open ticket not found.', 404);
      if (ticket.knowledge) {
        const reply = field(data.reply, 480);
        check(!privateText(reply), 'Use a reply without personal details or links.');
        ticket.reply = reply;
      }
      ticket.resolved = now;
      break;
    }
    default:
      throw new Rejection('Unknown action.');
  }
  save(orgs);
  return { session, secret, state: project(org, user) };
}

export function allowedOrigin(origin: string) {
  return (
    !!origin &&
    load().some((o) =>
      o.apps.some(
        (a) =>
          a.origin === origin &&
          (a.enabled || o.pairs.some((p) => p.teach && p.app === a.id && p.expires > Date.now())),
      ),
    )
  );
}
export function bridge(data: Input, origin: string) {
  const orgs = load();
  const now = Date.now();
  const org = orgs.find((o) => o.apps.some((a) => a.id === data.id));
  const app = org?.apps.find((a) => a.id === data.id);
  const denied = 'Pairing expired or unavailable. Request another code.';
  check(org && app && app.origin === origin && app.app === data.app, denied, 403);
  const digest = hash(data.token);
  const teaching = org.pairs.find(
    (p) => p.app === app.id && p.hash === digest && p.teach && p.expires > now,
  );
  if (teaching) {
    check(
      org.members.some((m) => m.id === teaching.member && m.active && m.role !== 'learner'),
      denied,
      403,
    );
    if (data.action === 'end' && teaching.teach === 'session') {
      org.pairs = org.pairs.filter((p) => p !== teaching);
      save(orgs);
      return { ok: true };
    }
    check(
      teaching.revision === app.revision && !app.capture,
      'Recording conflict. Refresh Workplace.',
      409,
    );
    if (data.action === 'connect' && teaching.teach === 'code') {
      const token = key();
      teaching.teach = 'session';
      teaching.hash = hash(token);
      teaching.expires = now + 1800000;
      save(orgs);
      return { token, teach: true, brand: org.brand };
    }
    check(teaching.teach === 'session' && data.action === 'record', denied, 403);
    const edges = data.edges;
    check(Array.isArray(edges) && edges.length >= 1 && edges.length <= 12);
    const seen = new Set<string>();
    let finish = '';
    const steps = edges.map((edge) => {
      check(
        edge &&
          typeof edge === 'object' &&
          Object.keys(edge).every((k) => ['screen', 'target', 'to'].includes(k)),
      );
      const screen = identifier(edge?.screen),
        target = identifier(edge.target),
        to = identifier(edge.to);
      check(!finish || finish === screen);
      seen.add(screen);
      check(
        !seen.has(to) &&
          ![screen, to, target].some((id) =>
            /(^|-)(private|payment|password|otp|pin|submit|delete|approve|pay|transfer|login)(-|$)/.test(
              id,
            ),
          ),
        'Unsupported transition.',
      );
      finish = to;
      return suggestedStep(app.app, { screen, target, to });
    });
    app.capture = { name: app.draft.name, finish, steps };
    app.revision++;
    org.pairs = org.pairs.filter((p) => p !== teaching);
    save(orgs);
    return { ok: true };
  }
  check(app.enabled && app.live, denied, 403);
  const guide = app.live;
  if (data.action === 'connect') {
    const pair = org.pairs.find((p) => p.app === app.id && p.hash === digest && p.expires > now);
    check(pair && org.members.some((m) => m.id === pair.member && m.active), denied, 403);
    org.pairs = org.pairs.filter((p) => p !== pair);
    const token = key();
    org.runs.push({
      id: randomUUID(),
      member: pair.member,
      connector: app.id,
      name: guide.name,
      version: app.version,
      started: now,
      completed: null,
      step: 0,
      total: guide.steps.length,
      hints: [],
      hash: hash(token),
      expires: now + 30 * 60000,
    });
    save(orgs);
    return { token, guide, brand: org.brand };
  }
  const run = org.runs.find(
    (r) => r.connector === app.id && r.hash === digest && r.version === app.version && r.expires > now,
  );
  check(run && org.members.some((m) => m.id === run.member && m.active), denied, 403);
  check(!run.completed && run.step === data.step, 'Out of sequence.', 409);
  if (data.action === 'drift') {
    check(data.reason === 'missing' || data.reason === 'duplicate' || data.reason === 'changed');
    const candidate = data.candidate ? identifier(data.candidate) : undefined;
    const issues = (app.issues ??= []);
    if (!issues.some((i) => i.step === run.step)) {
      issues.push({ step: run.step, reason: data.reason, candidate });
      app.revision++;
    }
    run.expires = 0;
  } else if (data.action === 'advance') {
    const step = guide.steps[run.step];
    check(
      step.target === data.target && (guide.steps[run.step + 1]?.screen ?? guide.finish) === data.to,
      'Unexpected transition.',
      409,
    );
    run.step++;
    if (run.step === run.total) run.completed = now;
  } else if (data.action === 'hint') {
    if (!run.hints.includes(run.step)) run.hints.push(run.step);
  } else if (data.action === 'help') {
    if (!org.tickets.some((t) => t.run === run.id && t.step === run.step && !t.resolved)) {
      org.tickets.push({
        id: randomUUID(),
        run: run.id,
        member: run.member,
        name: run.name,
        step: run.step,
        created: now,
        resolved: null,
      });
    }
  } else if (data.action === 'end') run.expires = 0;
  else throw new Rejection('Unknown event.');
  save(orgs);
  return { ok: true };
}
// Never use the legacy single-organization knowledge store or a client-supplied tenant ID.
export async function answerQuestion(data: Input, cookie?: string): Promise<Answer> {
  const query = field(data.query, 260);
  check(data.lang === 'sw' || data.lang === 'en');
  const q: Question = {
    query,
    lang: data.lang,
    ai: data.ai === true,
    previous: data.previous as Question['previous'],
  };
  const read = () => {
    const digest = hash(cookie);
    const org = load().find((o) =>
      o.members.some((m) => m.active && m.session === digest && (m.until ?? 0) > Date.now()),
    );
    check(org, 'Sign in again.', 401);
    const answer = search(org.sources ?? [], q);
    for (const item of answer.citations) {
      if (
        !org.apps.some((a) => a.enabled && a.live && a.id === item.guide && a.version === item.version)
      ) {
        delete item.guide;
        delete item.version;
      }
    }
    return { answer, provider: org.provider ?? 'local', id: org.id };
  };
  const before = read();
  const { answer, provider } = before;
  if (!q.ai || answer.citations.length !== 1 || provider === 'local') return answer;
  check(
    data.provider === provider && providers().includes(provider),
    'The AI setting changed. Refresh before continuing.',
    409,
  );
  const quote = answer.citations[0].quote;
  if (privateText(quote)) return { ...answer, fallback: true };
  let generated: string | undefined;
  try {
    generated = verifiedText(await explain(provider, query, quote, q.lang), quote);
  } catch {
    /* Preserve the source passage when the provider declines or fails. */
  }
  const current = read();
  check(
    current.id === before.id &&
      current.provider === provider &&
      JSON.stringify(current.answer) === JSON.stringify(answer),
    'Sources changed. Ask again.',
    409,
  );
  return generated ? { ...answer, generated } : { ...answer, fallback: true };
}
