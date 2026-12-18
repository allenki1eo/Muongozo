'use client';
import Brain from '../brain/Brain';
import { Overview, Readiness, Catalog, Rehearsal, Move } from './Studio';
import { stepReport } from './metrics';
import { draftProblem } from './templates';
import { Library } from '../brain/Library';
import { BookOpen, LayoutGrid, ListChecks } from 'lucide-react';
import Learner from './Learner';
import { useState, useEffect, useRef, type FormEvent, type ReactNode, type CSSProperties } from 'react';
import {
  ArrowRight,
  Check,
  Plug,
  Users,
  LifeBuoy,
  ChartNoAxesCombined,
  RefreshCw,
  LogOut,
  Copy,
  KeyRound,
  ShieldCheck,
  Boxes,
} from 'lucide-react';
import { colors, type Workspace, type Connector, type Guide, type Step, type Role } from './model';

type Command = Record<string, unknown>;
type Result = {
  state?: Workspace;
  secret?: string;
  organizations?: { name: string; members: number; apps: number }[];
  error?: string;
};
type Send = (cmd: Command) => Promise<boolean>;
function values(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
}
function CopyText({ text, label }: { text: string; label: string }) {
  const [copied, set] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="en-copy">
      <input ref={ref} aria-label={label} readOnly value={text} onFocus={(e) => e.target.select()} />
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            set(true);
            setTimeout(() => set(false), 2000);
          } catch {
            ref.current?.focus();
            ref.current?.select();
          }
        }}
      >
        {copied ? <Check /> : <Copy />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}
function Field({
  name,
  label,
  placeholder,
  value,
  max = 60,
}: {
  name: string;
  label: string;
  placeholder?: string;
  value?: string;
  max?: number;
}) {
  return (
    <label>
      {label}
      <input name={name} placeholder={placeholder} defaultValue={value} required maxLength={max} />
    </label>
  );
}
function Palette({ color }: { color?: string }) {
  return (
    <div className="en-colors">
      {colors.map((c, i) => (
        <label key={c} style={{ background: c }}>
          <input
            type="radio"
            name="color"
            aria-label={'Brand colour ' + (i + 1)}
            value={c}
            defaultChecked={c === (color || colors[0])}
          />
          <Check />
        </label>
      ))}
    </div>
  );
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="en-card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
const tabs = [
  ['Overview', ChartNoAxesCombined],
  ['Catalog', LayoutGrid],
  ['Connectors', Plug],
  ['Knowledge', BookOpen],
  ['People', Users],
  ['Support', LifeBuoy],
  ['Readiness', ListChecks],
] as const;

type Preview = { initial: Workspace; apply: (w: Workspace, cmd: Command) => Workspace };
export default function Console({
  operator = false,
  preview,
}: {
  operator?: boolean;
  preview?: Preview;
}) {
  const [state, set] = useState<Workspace | undefined>(preview?.initial);
  const [orgs, setOrgs] = useState<Result['organizations']>([]);
  const [busy, lock] = useState(false);
  const [notice, tell] = useState('');
  const [error, fail] = useState('');
  const [secret, show] = useState<{ key: string; pair: boolean; teach: boolean }>();
  const [tab, open] = useState('Overview');
  const [ready, loaded] = useState(!!preview);
  const box = useRef<HTMLDivElement>(null);
  const staff = state?.user.role !== 'learner',
    admin = state?.user.role === 'admin';
  const endpoint = operator ? '/api/enterprise' : '/workplace/session';
  function clear() {
    show(undefined);
    tell('');
    fail('');
  }
  const [target, select] = useState<string>();
  useEffect(() => {
    if (!target || tab !== 'Connectors') return;
    const item = document.getElementById(target);
    const details = item?.closest('details');
    if (details) details.open = true;
    item?.focus();
    item?.scrollIntoView({ block: 'start' });
  }, [tab, target]);
  function go(page: string, target?: string) {
    select(target);
    clear();
    open(page);
    window.scrollTo(0, 0);
  }
  async function send(cmd: Command) {
    clear();
    lock(true);
    try {
      if (preview) {
        set(preview.apply(state!, cmd));
        tell('Preview updated on this page only.');
        return true;
      }
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cmd),
        cache: 'no-store',
      });
      if (r.status === 401) {
        set(undefined);
        open('Overview');
        if (cmd.action === 'read' && !ready) return false;
      }
      if (!r.headers.get('content-type')?.includes('application/json'))
        throw Error('The private pilot is unavailable.');
      const data: Result = await r.json();
      if (!r.ok) throw Error(data.error || 'Request failed.');
      if (operator) setOrgs(data.organizations);
      else set(data.state || undefined);
      if (cmd.action === 'login') open(data.state?.user.role === 'learner' ? 'Connectors' : 'Overview');
      if (cmd.action === 'logout') open('Overview');
      if (data.secret)
        show({ key: data.secret, pair: cmd.action === 'pair', teach: cmd.action === 'teach' });
      else if (!['read', 'list', 'login', 'logout'].includes(String(cmd.action))) tell('Changes saved.');
      return true;
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Could not save.');
      return false;
    } finally {
      loaded(true);
      lock(false);
    }
  }
  useEffect(() => {
    if (!preview) void send({ action: operator ? 'list' : 'read' });
    // The entry route determines the session kind for the lifetime of this page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (secret || error || notice) box.current?.scrollIntoView({ block: 'nearest' });
  }, [secret, error, notice]);
  const title = operator ? 'Organizations' : (state?.brand.name ?? 'Muongozo Workplace');
  return (
    <div
      className="en-app"
      lang="en"
      style={{ '--accent': state?.brand.color || colors[0] } as CSSProperties}
    >
      <div className="en-main">
        <header className="en-row">
          <div className="en-word">
            <span>
              <Boxes />
            </span>{' '}
            Muongozo <small>{state && staff ? 'STUDIO' : 'WORKPLACE'}</small>
          </div>
          {preview ? (
            <small className="ms-preview">Offline preview · Fictional data · Reload to reset</small>
          ) : state ? (
            <div className="en-row">
              <small>
                {state.user.label} · {state.user.role}
              </small>
              <button disabled={busy} onClick={() => send({ action: 'read' })}>
                <RefreshCw />
                Refresh
              </button>
              <button disabled={busy} onClick={() => send({ action: 'logout' })}>
                <LogOut />
                Sign out
              </button>
            </div>
          ) : operator ? (
            <a href="/workplace" target="_blank" rel="noreferrer">
              Member sign-in <ArrowRight />
            </a>
          ) : null}
        </header>
        <h1>{title}</h1>
        {state && (
          <nav>
            {tabs.map(([name, Icon]) =>
              (name === 'People' && !admin) ||
              (!staff && ['Readiness', 'Catalog'].includes(name)) ? null : (
                <button
                  key={name}
                  disabled={busy}
                  aria-pressed={name === tab}
                  onClick={() => {
                    select(undefined);
                    open(name);
                    clear();
                  }}
                >
                  <Icon />
                  {name}
                </button>
              ),
            )}
          </nav>
        )}
        <div ref={box}>
          {error && (
            <p className="en-error" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="en-success" role="status">
              {notice}
            </p>
          )}
          {secret && (
            <section className="en-secret">
              <div className="en-row">
                <b>
                  {secret.teach
                    ? 'Single-use training code · 5 minutes'
                    : secret.pair
                      ? 'Single-use pairing code · 5 minutes'
                      : 'Private member key · shown once'}
                </b>
                <button onClick={() => show(undefined)}>Dismiss</button>
              </div>
              <p>
                {secret.teach
                  ? 'Paste this code in the approved app. Choose Start recording and demonstrate the task. Send to Workplace, then refresh here.'
                  : secret.pair
                    ? 'Paste this code into the approved app. Connecting shares step progress and support requests with your organization.'
                    : 'Give this key privately to the account owner. It grants access at /workplace. Keep it out of the connected app.'}
              </p>
              <CopyText
                text={secret.key}
                label={secret.teach ? 'Training code' : secret.pair ? 'Pairing code' : 'New member key'}
              />
            </section>
          )}
        </div>
        {!ready ? (
          <p>Loading…</p>
        ) : (
          <fieldset disabled={busy}>
            {operator ? (
              <div className="en-two">
                <Section title="Create an organization">
                  <form
                    onSubmit={async (e) => {
                      const form = e.currentTarget;
                      if (await send({ ...values(e), action: 'create' })) form.reset();
                    }}
                  >
                    <Field name="name" label="Organization name" placeholder="Hanki Logistics" />
                    <Field
                      name="admin"
                      max={40}
                      label="Administrator label"
                      placeholder="Office admin"
                    />
                    <Palette />
                    <button className="en-primary">Create workspace</button>
                  </form>
                </Section>
                <Section title="Workspaces">
                  {!orgs?.length && (
                    <p>Start with a test organization. Use sample data throughout the pilot.</p>
                  )}
                  {orgs?.map((org) => (
                    <div key={org.name} className="en-list">
                      <b>{org.name}</b>
                      <small>
                        {org.members} members · {org.apps} connectors
                      </small>
                    </div>
                  ))}
                </Section>
              </div>
            ) : !state ? (
              <div className="en-login">
                <Section title="Sign in to your organization">
                  <form onSubmit={(e) => send({ ...values(e), action: 'login' })}>
                    <p>Use the member key given to you by your administrator.</p>
                    <label>
                      Member key
                      <input
                        required
                        name="code"
                        type="password"
                        maxLength={64}
                        autoComplete="current-password"
                      />
                    </label>
                    <button className="en-primary">
                      <KeyRound />
                      Sign in
                    </button>
                  </form>
                </Section>
              </div>
            ) : (
              <>
                {tab === 'Overview' &&
                  (staff ? <Overview state={state} go={go} /> : <Progress state={state} />)}
                {staff && tab === 'Catalog' && (
                  <Catalog state={state} go={go} send={send} offline={!!preview} />
                )}
                {staff && tab === 'Readiness' && <Readiness state={state} go={go} />}
                {tab === 'Connectors' && <Connectors state={state} send={send} offline={!!preview} />}
                {tab === 'Knowledge' &&
                  (preview ? (
                    <div className="bk">
                      <Library state={state} send={send} offline />
                    </div>
                  ) : (
                    <Brain
                      startWithSources={staff && target === 'sources'}
                      key={state.user.id}
                      state={state}
                      send={send}
                    />
                  ))}
                {tab === 'People' && admin && <People state={state} send={send} offline={!!preview} />}
                {tab === 'Support' && (
                  <Section title={staff ? 'Support queue' : 'My help requests'}>
                    <p>
                      Guide requests show the lesson, account and step. Knowledge requests include the
                      question only when the learner chooses to share it.
                    </p>
                    {!state.tickets.length && <p>No requests yet.</p>}
                    {[...state.tickets]
                      .reverse()
                      .sort((a, b) => Number(!!a.resolved) - Number(!!b.resolved))
                      .map((t) => (
                        <div className="en-list" key={t.id}>
                          <div>
                            <b>
                              {t.name}
                              {!t.knowledge && ' · Step ' + (t.step + 1)}
                            </b>
                            {t.knowledge && (
                              <p>
                                {t.question || 'The learner requested help without sharing a question.'}
                              </p>
                            )}
                            {t.reply && (
                              <p>
                                <b>Trainer reply</b> {t.reply}
                              </p>
                            )}
                            <small>
                              {state.members.find((m) => m.id === t.member)?.label} ·{' '}
                              {new Date(t.created).toLocaleString()}
                            </small>
                          </div>
                          {t.resolved ? (
                            <span className="en-pill">Resolved</span>
                          ) : staff && t.knowledge ? (
                            <form onSubmit={(e) => send({ ...values(e), action: 'resolve', id: t.id })}>
                              <label>
                                Reply to learner
                                <textarea name="reply" maxLength={480} required />
                              </label>
                              <button type="submit">Reply and resolve</button>
                            </form>
                          ) : staff ? (
                            <button onClick={() => send({ action: 'resolve', id: t.id })}>
                              Mark resolved
                            </button>
                          ) : (
                            <b>Open</b>
                          )}
                        </div>
                      ))}
                  </Section>
                )}
              </>
            )}
          </fieldset>
        )}
        <footer>
          <ShieldCheck /> Hanki Technologies · Training pilot · Use sample data
        </footer>
      </div>
    </div>
  );
}

function People({ state, send, offline }: { state: Workspace; send: Send; offline: boolean }) {
  return (
    <>
      <div className="en-two">
        {offline ? (
          <Section title="Preview accounts">
            <p>
              Member invitations and key changes are available in hosted Workplace. Try changing the
              organization identity here.
            </p>
          </Section>
        ) : (
          <Section title="New member">
            <form
              onSubmit={async (e) => {
                const form = e.currentTarget;
                if (await send({ ...values(e), action: 'member' })) form.reset();
              }}
            >
              <Field name="label" max={40} label="Member label" placeholder="Learner 01" />
              <label>
                Access level
                <select name="role">
                  <option value="learner">Learner</option>
                  <option value="trainer">Trainer</option>
                  <option value="admin">Administrator</option>
                </select>
              </label>
              <button className="en-primary">Issue member key</button>
            </form>
          </Section>
        )}
        <Section title="Organization identity">
          <form onSubmit={(e) => send({ ...values(e), action: 'brand' })}>
            <Field name="name" label="Display name" value={state.brand.name} />
            <label>
              Tutor name (optional)
              <input
                name="assistant"
                defaultValue={state.brand.assistant || ''}
                maxLength={32}
                placeholder="Msaidizi"
              />
            </label>
            <Palette color={state.brand.color} />
            {state.brand.assistant && (
              <b>
                {state.brand.assistant} · {state.brand.name}
              </b>
            )}
            <p>Your name and colour appear in the connected guide.</p>
            <button>Save branding</button>
          </form>
        </Section>
      </div>
      <Section title="Members">
        {state.members.map((m) => (
          <div className="en-list" key={m.id}>
            <div>
              <b>{m.label}</b>
              <small>{m.role}</small>
            </div>
            {!m.active ? (
              'Disabled'
            ) : m.id === state.user.id ? (
              'You'
            ) : offline ? (
              'Preview'
            ) : (
              <div className="en-row">
                {['rotate', 'disable'].map((action) => (
                  <button
                    key={action}
                    onClick={() => {
                      if (confirm('Invalidate this member’s existing access and active guides?'))
                        send({ action, id: m.id });
                    }}
                  >
                    {action === 'rotate' ? 'Replace key' : 'Disable'}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </Section>
    </>
  );
}

function Progress({ state }: { state: Workspace }) {
  const { runs, tickets } = state;
  const completed = runs.filter((r) => r.completed !== null).length;
  return (
    <>
      <div className="en-stats">
        {[
          ['Sessions', runs.length],
          ['Completed', completed],
          ['Completion rate', runs.length ? Math.round((100 * completed) / runs.length) + '%' : '—'],
          ['Open tickets', tickets.filter((t) => !t.resolved).length],
        ].map(([label, value]) => (
          <section key={label} className="en-card">
            <small>{label}</small>
            <b>{value}</b>
          </section>
        ))}
      </div>
      <div className="en-two">
        <Section title="My progress">
          {!runs.length && (
            <p>Open Connectors and start a paired session. Refresh this page to see your results.</p>
          )}
          {stepReport(state, runs).map(([key, item]) => (
            <div key={key} className="en-line">
              <b>{item.name}</b>
              <small>
                Reached {item.reached} · Asked why {item.hints} · Requested help {item.requests}
              </small>
              <progress aria-label="Sessions requesting help" value={item.requests} max={item.reached} />
            </div>
          ))}
        </Section>

        <Section title="Recent sessions">
          {runs
            .slice(-6)
            .reverse()
            .map((r) => (
              <div className="en-list" key={r.id}>
                <b>{r.name}</b>
                <span>{r.completed ? 'Completed' : r.step + ' / ' + r.total}</span>
              </div>
            ))}
        </Section>
      </div>
    </>
  );
}

function Connectors({ state, send, offline }: { state: Workspace; send: Send; offline: boolean }) {
  const admin = state.user.role === 'admin';
  const [custom, change] = useState(false);
  if (state.user.role === 'learner' && state.apps.length)
    return <Learner state={state} pair={(id) => send({ action: 'pair', id })} />;
  return (
    <>
      {admin && !offline && (
        <Section title="Connect a web app">
          <p>
            Use an app you have permission to edit. Each connector covers one workflow and one exact
            origin.
          </p>
          <form
            onSubmit={(e) =>
              send({
                ...values(e),
                action: 'register',
                ...(!custom ? { origin: location.origin, app: 'warehouse-v1' } : {}),
              })
            }
          >
            <label>
              Setup
              <select value={String(custom)} onChange={(e) => change(e.target.value === 'true')}>
                <option value="false">Try Hanki Warehouse on this server</option>
                <option value="true">Connect my own web app</option>
              </select>
            </label>
            {custom && (
              <>
                <Field name="name" label="Guide name" placeholder="Check stock" />
                <div className="en-fields">
                  <Field
                    name="origin"
                    label="Exact app origin"
                    placeholder="https://training.example.org"
                    max={240}
                  />
                  <Field
                    name="app"
                    label="Workflow ID and version"
                    placeholder="inventory-v1"
                    max={40}
                  />
                </div>
              </>
            )}
            <button className="en-primary">
              <Plug />
              Register connector
            </button>
          </form>
        </Section>
      )}
      {!state.apps.length && (
        <Section title="No connectors yet">
          <p>Ask your administrator to enable an app for this workspace.</p>
        </Section>
      )}
      {[...state.apps].reverse().map((a) => (
        <AppCard
          key={a.id + ':' + a.revision}
          app={a}
          offline={offline}
          aiEnabled={state.aiEnabled}
          role={state.user.role}
          send={send}
        />
      ))}
    </>
  );
}
function AppCard({
  app: a,
  offline,
  role,
  send,
  aiEnabled,
}: {
  app: Connector;
  offline: boolean;
  role: Role;
  send: Send;
  aiEnabled?: boolean;
}) {
  const editor = useRef<HTMLDetailsElement>(null);
  const [fromCapture, importing] = useState(false);
  const [suggestion, suggest] = useState<Guide>();
  const [failure, report] = useState('');
  const [waiting, wait] = useState(false);
  async function askAI() {
    wait(true);
    report('');
    try {
      const r = await fetch('/workplace/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(command('suggest')),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      suggest(data.proposal);
    } catch (e) {
      report(e instanceof Error ? e.message : 'Use the local proposal.');
    } finally {
      wait(false);
    }
  }
  const [draft, set] = useState<Guide>(a.draft);
  const [approved, approve] = useState(false);
  const demo = a.origin === location.origin && a.app === 'warehouse-v1';
  const dirty = JSON.stringify(a.draft) !== JSON.stringify(draft);
  const command = (action: string) => ({ action, id: a.id, revision: a.revision });
  const staff = role !== 'learner';
  const setup = `const guide = Muongozo.mount({
  floating: true,
  root: document.getElementById("workspace"),
  slot: document.getElementById("guide"),
  app: "${a.app}",
  id: "${a.id}",
  server: "${location.origin}"
});`;
  const snippet = `<script defer src="/muongozo.js"></script>
<script defer src="/muongozo-setup.js"></script>`;
  const ready = !draftProblem(draft);
  const buildConfig = () => {
    const blob = new Blob(['(() => {\n' + setup + '\n})();\n'], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'muongozo-setup.js';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  return (
    <section id={'app-' + a.id} tabIndex={-1} className="en-card">
      <div className="en-row">
        <h2>{a.live?.name ?? draft.name}</h2>
        <span className={a.enabled ? 'en-pill' : 'en-muted'}>
          {a.enabled ? 'Enabled · v' + a.version : a.live ? 'Paused' : 'Draft'}
        </span>
      </div>
      <p>
        {a.origin} · {a.app}
      </p>
      {a.enabled && !offline && (
        <div className="en-row">
          <button className="en-primary" onClick={() => send(command('pair'))}>
            Get pairing code
          </button>
          {demo ? (
            <a target="_blank" rel="noreferrer" href={'/connector-example.html#' + a.id}>
              Open warehouse <ArrowRight />
            </a>
          ) : (
            <small>Open the guide in your approved app and paste the pairing code there.</small>
          )}
        </div>
      )}
      {staff && (
        <>
          {!offline && (
            <div className="en-teach">
              <h3>Teach Muongozo</h3>
              {a.capture ? (
                <>
                  <p>
                    {a.capture.steps.length} recorded steps ·{' '}
                    {suggestion ? 'AI text for review' : 'Local bilingual proposal'}. Review the route
                    before using it. Learners still see only the published guide.
                  </p>
                  {(suggestion ?? a.capture).steps.map((s, i) => (
                    <div className="en-proposal" key={s.screen}>
                      <b>
                        {i + 1}. {s.screen} · {s.target} →{' '}
                        {a.capture?.steps[i + 1]?.screen ?? a.capture?.finish}
                      </b>
                      <div className="en-fields">
                        <p lang="sw">
                          {s.sw} {s.whySw}
                        </p>
                        <p lang="en">
                          {s.en} {s.whyEn}
                        </p>
                      </div>
                    </div>
                  ))}
                  {aiEnabled ? (
                    <>
                      <p>
                        Optional AI drafting sends only the displayed screen and control IDs to
                        Anthropic. Check that these contain no personal information.
                      </p>
                      <button disabled={waiting} onClick={suggestion ? () => suggest(undefined) : askAI}>
                        {waiting
                          ? 'Drafting…'
                          : suggestion
                            ? 'Show local text'
                            : 'Suggest bilingual text with AI'}
                      </button>
                    </>
                  ) : (
                    <small>AI is off. Use the local text or write your own instructions.</small>
                  )}
                  {failure && <p role="alert">{failure}</p>}
                  <div className="en-row">
                    <button
                      className="en-primary"
                      onClick={() => {
                        if (dirty && !confirm('Replace unsaved changes in the editor?')) return;
                        set(suggestion ?? a.capture!);
                        importing(true);
                        approve(false);
                        if (editor.current) {
                          editor.current.open = true;
                          editor.current.scrollIntoView({ block: 'start' });
                        }
                      }}
                    >
                      Review in editor
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Discard the recording and keep the saved draft?'))
                          send(command('discard'));
                      }}
                    >
                      Discard recording
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    Get a training code, connect inside the approved app and demonstrate the task. Send
                    the steps, then refresh here. The recording stays separate from your draft.
                  </p>
                  <div className="en-row">
                    <button disabled={dirty} onClick={() => send(command('teach'))}>
                      Get training code
                    </button>
                    {demo && !a.enabled && (
                      <a target="_blank" rel="noreferrer" href={'/connector-example.html#' + a.id}>
                        Open warehouse <ArrowRight />
                      </a>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
          {a.issues?.map((issue) => (
            <div key={issue.step} className="en-warning">
              <b>
                Review needed · Step {issue.step + 1} · {issue.reason}
              </b>
              <p>
                The published control “{a.live?.steps[issue.step]?.target}” could not be verified.{' '}
                {issue.candidate
                  ? 'The app suggested “' +
                    issue.candidate +
                    '”. Verify this in the host before updating your draft.'
                  : 'Check the host and record the route again.'}{' '}
                Publishing a reviewed version clears this warning.
              </p>
            </div>
          ))}
          <details ref={editor}>
            <summary>Edit bilingual guide · {draft.steps.length} steps</summary>
            <Rehearsal key={JSON.stringify(draft)} guide={draft} />
            <p>
              Use distinct screen IDs and tag only safe buttons. Start with the current screen, then give
              the next step its destination screen ID. Use lower-case letters, digits and hyphens.
            </p>
            <label>
              Guide name
              <input
                value={draft.name}
                maxLength={80}
                onChange={(e) => set({ ...draft, name: e.target.value })}
              />
            </label>
            {draft.steps.map((step, i) => (
              <div id={'step-' + a.id + '-' + i} tabIndex={-1} className="en-step" key={i}>
                <div className="en-row">
                  <b>Step {i + 1}</b>
                  <Move guide={draft} index={i} change={set} />
                  {draft.steps.length > 1 && (
                    <button
                      onClick={() => set({ ...draft, steps: draft.steps.filter((_, j) => j !== i) })}
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="en-fields">
                  {(
                    Object.entries({
                      screen: 'Screen ID',
                      target: 'Control ID',
                      sw: 'Maelekezo',
                      en: 'Instruction',
                      whySw: 'Kwa nini?',
                      whyEn: 'Why?',
                    }) as [keyof Step, string][]
                  ).map(([key, name]) => {
                    const update = (value: string) =>
                      set({
                        ...draft,
                        steps: draft.steps.map((s, j) => (i === j ? { ...s, [key]: value } : s)),
                      });
                    return (
                      <label key={key}>
                        {name}
                        {key === 'screen' || key === 'target' ? (
                          <input
                            value={step[key]}
                            maxLength={40}
                            onChange={(e) => update(e.target.value)}
                          />
                        ) : (
                          <textarea
                            value={step[key]}
                            rows={3}
                            maxLength={key.startsWith('why') ? 300 : 200}
                            onChange={(e) => update(e.target.value)}
                          />
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
            <button
              disabled={draft.steps.length >= 12}
              onClick={() =>
                set({
                  ...draft,
                  steps: [
                    ...draft.steps,
                    { screen: '', target: '', sw: '', en: '', whySw: '', whyEn: '' },
                  ],
                })
              }
            >
              Add step
            </button>
            <label>
              Finish screen ID
              <input value={draft.finish} onChange={(e) => set({ ...draft, finish: e.target.value })} />
            </label>
            <button
              className="en-primary"
              disabled={!ready || (!dirty && !fromCapture)}
              onClick={() => send({ ...command('draft'), guide: draft, fromCapture })}
            >
              Save draft
            </button>
          </details>
          {!offline && (
            <details>
              <summary>Installation and screen map</summary>
              <p>
                Host both files at the root of the approved website. The setup file contains the public
                connector ID and Muongozo address. Add these attributes to your existing elements. Keep
                the guide slot outside the workspace.
              </p>
              <a download href="/muongozo.js">
                Download muongozo.js
              </a>
              <button onClick={buildConfig}>Download muongozo-setup.js</button>
              <pre>{`<aside id="guide"></aside>
<main id="workspace" data-mz-app="${a.app}" data-mz-screen="${draft.steps[0].screen}">
  <button type="button" data-mz-control="${draft.steps[0].target}" data-mz-next="${draft.steps[1]?.screen ?? draft.finish}">…</button>
</main>`}</pre>
              {draft.steps.map((s, i) => (
                <small className="en-list" key={i}>
                  {s.screen} · {s.target} → {draft.steps[i + 1]?.screen ?? draft.finish}
                </small>
              ))}
              <p>
                Update data-mz-screen only after the next view is ready. Mark sensitive screens with
                data-mz-private. Place this script after the app mounts.
              </p>
              <pre>{snippet}</pre>
              <details>
                <summary>Single-page framework setup</summary>
                <p>
                  Load muongozo.js once, then run the following when the workspace and guide slot are
                  mounted. Call guide.destroy() on unmount.
                </p>
                <pre>{setup}</pre>
              </details>
            </details>
          )}
          {role === 'admin' && (
            <details>
              <summary>Review and publish</summary>
              {draft.steps.map((s, i) => (
                <div key={i} className="en-step">
                  <b>
                    {i + 1}. {s.screen} · {s.target}
                  </b>
                  <p>
                    {s.sw} {s.whySw}
                  </p>
                  <p>
                    {s.en} {s.whyEn}
                  </p>
                </div>
              ))}
              <label className="en-check">
                <input type="checkbox" checked={approved} onChange={(e) => approve(e.target.checked)} />I
                reviewed both languages, the app origin and each control. All steps use approved sample
                data.
              </label>
              <p>
                {offline
                  ? 'Simulates publication in this preview only.'
                  : 'Publishing replaces the guide and ends existing pairing codes and sessions.'}
              </p>
              <button
                className="en-primary"
                disabled={!approved || dirty || !ready || fromCapture}
                onClick={() => send({ ...command('publish'), approved })}
              >
                {!ready
                  ? 'Complete both languages first'
                  : dirty || fromCapture
                    ? 'Save draft first'
                    : 'Publish and enable'}
              </button>
            </details>
          )}
          {role === 'admin' && a.enabled && (
            <button
              className="en-stop"
              onClick={() => {
                if (confirm('End all sessions and disable this connector?')) send(command('pause'));
              }}
            >
              Pause connector
            </button>
          )}
        </>
      )}
    </section>
  );
}
