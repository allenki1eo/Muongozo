import { useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Check,
  CircleDashed,
  Truck,
  Boxes,
  PackageOpen,
  BookOpen,
  LifeBuoy,
  Unplug,
  Play,
  RotateCcw,
  FilePenLine,
} from 'lucide-react';
import { type Workspace, type Guide, savings } from './model';
import { currentDraft, report, checks } from './metrics';
import { draftProblem, templates } from './templates';

type Props = { state: Workspace; go: (page: string, target?: string) => void };
export function Overview({ state, go }: Props) {
  const [days, range] = useState(7);
  const [cost, set] = useState([20, 4, 60, 15000]);
  const { series, started, completed, learners, steps } = report(state, days, Date.now());
  const peak = Math.max(1, ...series.map((v) => v.started));
  const results = savings(completed, cost[0], cost[1], cost[2], cost[3]);
  const queue = state.tickets.filter((t) => !t.resolved);
  const pending = queue.filter((t) => t.knowledge).length;
  const drafts = state.apps.filter((a) => !currentDraft(a)).length;
  const issues = state.apps.filter((a) => a.issues?.length).length;
  const actions = [
    [issues, 'Apps with control changes', 'Connectors', Unplug],
    [pending, 'Unanswered questions', 'Support', LifeBuoy],
    [queue.length - pending, 'Guide help requests', 'Support', LifeBuoy],
    [drafts, 'Guides to review', 'Connectors', FilePenLine],
    [state.sources?.filter((s) => !s.approved).length || 0, 'Sources to review', 'Knowledge', BookOpen],
  ] as const;
  return (
    <>
      <div className="en-row ms-head">
        <h2>Training overview</h2>
        <div className="ms-range">
          {[7, 30].map((n) => (
            <button key={n} aria-pressed={days === n} onClick={() => range(n)}>
              {n} days
            </button>
          ))}
        </div>
      </div>
      <div className="en-stats">
        {[
          ['Active learners', learners, 'Distinct accounts'],
          ['Sessions', started, 'Including retries'],
          [
            'Completion',
            started ? Math.round((100 * completed) / started) + '%' : '—',
            completed + ' of ' + started + ' finished',
          ],
          [
            'Trainer time',
            completed || started ? (results.minutes / 60).toFixed(1) + ' h' : '—',
            'Estimated net savings',
          ],
        ].map(([label, value, detail]) => (
          <section key={label} className="en-card">
            <small>{label}</small>
            <b>{value}</b>
            <small>{detail}</small>
          </section>
        ))}
      </div>
      <div className="ms-columns">
        <section className="en-card">
          <div className="en-row">
            <h2>Session activity</h2>
            <small>
              {series[0].date} – {series[days - 1].date} · EAT
            </small>
          </div>
          {started ? (
            <>
              <div className="ms-key">
                <span />
                Started <span />
                Completed
              </div>
              <div className="ms-chart">
                {series.map((v, i) => {
                  const title = v.date + ' · ' + v.completed + ' of ' + v.started + ' completed';
                  return (
                    <div key={v.date} title={title} role="img" aria-label={title}>
                      <div className="ms-track">
                        <div style={{ height: (100 * v.started) / peak + '%' }}>
                          <div style={{ height: (100 * v.completed) / (v.started || 1) + '%' }} />
                        </div>
                      </div>
                      <small>{days === 7 || i % 7 === 0 ? v.date.split(' ')[0] : ''}</small>
                    </div>
                  );
                })}
              </div>
              <small>Grouped by start date. Staff tests and rehearsals are excluded.</small>
            </>
          ) : (
            <>
              <p>
                No learner sessions started in this period. Publish a guide, test it with a staff account
                and invite a learner to pair.
              </p>
              <button
                className="en-primary"
                onClick={() => go(state.apps.length ? 'Readiness' : 'Catalog')}
              >
                {state.apps.length ? 'Check pilot setup' : 'Choose a starter'}
                <ArrowRight />
              </button>
            </>
          )}
        </section>
        <section className="en-card ms-queue">
          <h2>Needs attention</h2>
          <small>Across all dates</small>
          {actions.every(([n]) => !n) && <p>Nothing waiting for review.</p>}
          {actions.map(([count, label, page, Icon]) =>
            count > 0 ? (
              <button key={label} onClick={() => go(page, page === 'Knowledge' ? 'sources' : undefined)}>
                <Icon />
                {label}
                <b>{count}</b>
                <ArrowRight />
              </button>
            ) : null,
          )}
          <button onClick={() => go('Readiness')}>
            View pilot checks <ArrowRight />
          </button>
        </section>
      </div>
      <div className="en-two">
        <section className="en-card">
          <h2>Where learners need help</h2>
          <small>
            Ranked by sessions requesting help, then unfinished attempts. An open step may still be in
            progress.
          </small>
          {!steps.length && <p>Step counts appear after the first learner pairs.</p>}
          {steps.map(([key, v]) => (
            <div key={key} className="en-line">
              <div className="en-row">
                <b>{v.name}</b>
                {state.apps.some(
                  (a) => a.id === v.connector && a.version === v.version && currentDraft(a),
                ) && (
                  <button onClick={() => go('Connectors', 'step-' + v.connector + '-' + v.index)}>
                    Edit step <ArrowRight />
                  </button>
                )}
              </div>
              <small>
                {v.reached} reached · {v.requests} requested help · {v.hints} asked why · {v.stopped}{' '}
                unfinished here
              </small>
              <progress aria-label="Sessions requesting help" max={v.reached} value={v.requests} />
            </div>
          ))}
        </section>
        <section className="en-card">
          <h2>Estimated training savings</h2>
          <small>
            Adjust the example minutes per completion and setup cost for this period. Repeats count
            separately.
          </small>
          <div className="en-fields">
            {['Before Muongozo', 'With Muongozo', 'Setup minutes', 'Hourly cost · TZS'].map(
              (name, i) => (
                <label key={name}>
                  {name}
                  <input
                    type="number"
                    min="0"
                    max="100000000"
                    value={cost[i]}
                    onChange={(e) =>
                      set(
                        cost.map((n, j) => (i === j ? Math.max(0, Math.min(+e.target.value, 1e8)) : n)),
                      )
                    }
                  />
                </label>
              ),
            )}
          </div>
          <div className={results.minutes < 0 ? 'en-estimate en-negative' : 'en-estimate'}>
            <small>
              {completed} completions × {cost[0] - cost[1]} min less {cost[2]} min setup
            </small>
            <b>
              {results.minutes.toLocaleString('en')} min · TZS {results.tzs.toLocaleString('en')}
            </b>
          </div>
          <small>
            Negative values mean the estimated effort exceeds the baseline. Confirm with timed
            observations.
          </small>
        </section>
      </div>
    </>
  );
}

export function Readiness({ state, go }: Props) {
  const list = checks(state);
  return (
    <>
      <section className="en-card">
        <h2>Pilot checks</h2>
        <p>
          Check each workflow separately. These signals cannot verify hosting, authorization or
          performance on physical phones.
        </p>
        <div className="en-row">
          {['admin', 'trainer', 'learner'].map((role) => (
            <b key={role}>
              {state.members.filter((m) => m.active && m.role === role).length} active · {role}
            </b>
          ))}
          <b>{state.sources?.filter((s) => s.approved).length || 0} approved sources</b>
        </div>
      </section>
      {!list.length && (
        <section className="en-card">
          <p>Register an approved test site first.</p>
          <button onClick={() => go('Catalog')}>Browse starters</button>
        </section>
      )}
      <div className="en-two">
        {list.map(({ app, items }) => (
          <section className="en-card" key={app.id}>
            <h2>{app.live?.name || app.draft.name}</h2>
            <small>
              {app.origin} · {app.app} · {app.live ? 'v' + app.version : 'Draft'}
            </small>
            {items.map(({ pass, label }) => (
              <div className="ms-check" key={label}>
                {pass ? <Check /> : <CircleDashed />}
                <span>{label}</span>
                <strong>{pass ? 'Yes' : 'Pending'}</strong>
              </div>
            ))}
            <button onClick={() => go('Connectors', 'app-' + app.id)}>
              Manage guide
              <ArrowRight />
            </button>
          </section>
        ))}
      </div>
      <section className="en-card">
        <h2>Before inviting a learner</h2>
        <ol>
          <li>Get the app owner’s approval. Use fictional records and a private staging site.</li>
          <li>Review the Kiswahili and English steps. Confirm private screens stop guidance.</li>
          <li>
            Test pairing, completion, loss of connection and pausing on the target phone and computer.
          </li>
          <li>Verify access revocation, backup restoration and the trainer’s support route.</li>
        </ol>
      </section>
    </>
  );
}

export function Catalog({
  state,
  go,
  send,
  offline,
}: { send: (cmd: Record<string, unknown>) => Promise<boolean>; offline: boolean } & Props) {
  const [chosen, choose] = useState(0);
  const current = templates[chosen];
  const installed =
    chosen === 0 &&
    state.apps.find(
      (a) =>
        a.app === current.app &&
        a.origin === (offline ? 'https://warehouse.example.org' : location.origin),
    );
  const admin = state.user.role === 'admin';
  return (
    <>
      <div className="ms-head">
        <h2>Connector catalog</h2>
        <small>Start with a bilingual draft. Each site owner controls installation and access.</small>
      </div>
      <div className="ms-tiles">
        {templates.map(({ app, title, description }, i) => {
          const Icon = [Boxes, PackageOpen, Truck][i];
          return (
            <button key={app} aria-pressed={i === chosen} onClick={() => choose(i)}>
              <Icon />
              <b>{title}</b>
              <span>{description}</span>
              <strong>{['Included web app', 'Example website', 'Workflow template'][i]}</strong>
            </button>
          );
        })}
      </div>
      <section className="en-card">
        <h2>{current.title}</h2>
        <small>{current.app}</small>
        <Route guide={current.guide} />
        {installed ? (
          <button onClick={() => go('Connectors', 'app-' + installed.id)}>
            Open registered guide <ArrowRight />
          </button>
        ) : admin ? (
          <form
            key={chosen}
            onSubmit={async (e) => {
              e.preventDefault();
              const origin =
                chosen === 0
                  ? offline
                    ? 'https://warehouse.example.org'
                    : location.origin
                  : String(new FormData(e.currentTarget).get('origin')).trim();
              if (await send({ action: 'register', app: current.app, origin, template: current.app }))
                go('Connectors');
            }}
          >
            {chosen !== 0 && (
              <label>
                Exact app origin
                <input
                  name="origin"
                  type="url"
                  required
                  maxLength={240}
                  placeholder="https://training.example.org"
                  defaultValue={offline ? 'https://training.example.org' : ''}
                />
              </label>
            )}
            <p>
              {offline
                ? 'Offline simulation. Nothing will be installed or sent.'
                : chosen === 0
                  ? 'Uses the warehouse example on this server.'
                  : 'Use a website you can edit. After registration, open Installation and screen map to add the SDK and mark safe controls.'}
            </p>
            <button className="en-primary">
              Create connector draft <ArrowRight />
            </button>
          </form>
        ) : (
          <p>An administrator can register this template.</p>
        )}
      </section>
      {!offline && admin && (
        <button onClick={() => go('Connectors')}>
          Use a custom web app <ArrowRight />
        </button>
      )}
    </>
  );
}

function Route({ guide }: { guide: Guide }) {
  return (
    <div className="ms-route">
      {guide.steps.map((s, i) => (
        <span key={i}>
          {i + 1} · {s.screen || '…'} <ArrowRight /> {s.target || '…'}
        </span>
      ))}
      <span>
        <Check />
        {guide.finish || '…'}
      </span>
    </div>
  );
}
export function Rehearsal({ guide }: { guide: Guide }) {
  const [index, show] = useState(0);
  const [sw, change] = useState(true);
  const [why, explain] = useState(false);
  const issue = draftProblem(guide);
  const step = guide.steps[index];
  const move = (i: number) => {
    show(i);
    explain(false);
  };
  return (
    <div className="ms-rehearse">
      <div className="en-row">
        <b>Rehearse draft</b>
        <div className="ms-range">
          {['Kiswahili', 'English'].map((l, i) => (
            <button key={l} aria-pressed={sw === (i === 0)} onClick={() => change(i === 0)}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <Route guide={guide} />
      {issue ? (
        <p role="status">{issue}</p>
      ) : (
        <div lang={sw ? 'sw' : 'en'} aria-live="polite">
          {step ? (
            <>
              <small>
                {sw ? 'Hatua' : 'Step'} {index + 1} / {guide.steps.length} · {step.screen}
              </small>
              <h3>{sw ? step.sw : step.en}</h3>
              {why && <p>{sw ? step.whySw : step.whyEn}</p>}
              <div className="en-row">
                <button onClick={() => explain(!why)} aria-expanded={why}>
                  {sw ? 'Kwa nini?' : 'Why?'}
                </button>
                <button className="en-primary" onClick={() => move(index + 1)}>
                  <Play />
                  {sw ? 'Jaribu' : 'Simulate'} · {step.target}
                </button>
              </div>
            </>
          ) : (
            <h3>
              {sw ? 'Umemaliza mazoezi' : 'Rehearsal complete'} · {guide.finish}
            </h3>
          )}
          {index > 0 && (
            <button onClick={() => move(0)}>
              <RotateCcw />
              {sw ? 'Anza tena' : 'Restart'}
            </button>
          )}
        </div>
      )}
      <small>
        Simulation only. Verify each control in the connected app. Rehearsals never count as sessions.
      </small>
    </div>
  );
}
export function Move({
  guide,
  index,
  change,
}: {
  guide: Guide;
  index: number;
  change: (g: Guide) => void;
}) {
  return (
    <div className="ms-range">
      {[-1, 1].map((d) => {
        const Icon = d === 1 ? ArrowDown : ArrowUp;
        return (
          <button
            key={d}
            aria-label={'Move step ' + (index + 1) + (d === 1 ? ' down' : ' up')}
            disabled={!guide.steps[index + d]}
            onClick={() => {
              const steps = guide.steps.slice();
              [steps[index + d], steps[index]] = [steps[index], steps[index + d]];
              change({ ...guide, steps });
            }}
          >
            <Icon />
          </button>
        );
      })}
    </div>
  );
}
