import { useEffect, useRef, useState, type RefObject, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Boxes,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  GraduationCap,
  LayoutGrid,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react';
import { isScreen, type Screen } from './workflows';
import { portalId } from './observer';

const storageKey = 'hanki.desk.demo.v1';
const sections = [
  { id: 'home', label: 'Overview', icon: LayoutGrid, pages: ['home'] },
  { id: 'work', label: 'My work', icon: ClipboardList, pages: ['work', 'edit', 'ready', 'draft'] },
  {
    id: 'files',
    label: 'Documents',
    icon: FolderOpen,
    pages: ['files', 'october', 'november', 'receipt'],
  },
  {
    id: 'courses',
    label: 'Training',
    icon: GraduationCap,
    pages: ['courses', 'excel', 'safety', 'bookmarked'],
  },
] as const;

const initial = { page: 'home' as Screen, saved: false, bookmark: false };
function loadDesk() {
  try {
    const s = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
    if (!isScreen(s?.page)) return initial;
    return { page: s.page as Screen, saved: s.saved === true, bookmark: s.bookmark === true };
  } catch {
    return initial;
  }
}

// A usable host even without a coach. Only the view ID and specifically tagged
// controls are exported. The guide has no access to the host's state setters.
export default function Desk({
  host,
  isolated = false,
  start = 'home',
}: {
  host: RefObject<HTMLElement>;
  isolated?: boolean;
  start?: Screen;
}) {
  const [data, setData] = useState({ ...initial, page: start });
  const [ready, setReady] = useState(false);
  const prior = useRef<Screen>('home');
  const { page, saved, bookmark } = data;
  useEffect(() => {
    if (!isolated) setData(loadDesk());
    setReady(true);
  }, [isolated]);
  useEffect(() => {
    if (ready && !isolated)
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(data));
      } catch {
        /* session memory only */
      }
  }, [data, ready, isolated]);
  function go(next: Screen) {
    if (next === 'private') prior.current = page;
    setData({ ...data, page: next });
  }
  function action(
    id: string,
    label: string,
    click: () => void,
    icon: ReactNode = <ArrowUpRight />,
    secondary = false,
  ) {
    return (
      <button
        type="button"
        className={secondary ? 'desk-secondary' : 'desk-action'}
        data-mz-id={id}
        onClick={click}
      >
        {label}
        {icon}
      </button>
    );
  }
  function back(to: Screen, label: string) {
    return (
      <button type="button" className="desk-back" onClick={() => go(to)}>
        <ArrowLeft />
        {label}
      </button>
    );
  }
  function content() {
    switch (page) {
      case 'home':
        return (
          <>
            <div className="desk-greeting">
              <div>
                <p>STAFF WORKSPACE</p>
                <h2>Karibu, Asha</h2>
                <small>Shinyanga office · Operations</small>
              </div>
              <svg viewBox="0 0 240 130" className="desk-land" aria-hidden="true">
                <circle cx="152" cy="57" r="38" fill="#ffc87d" />
                <path fill="#96d9c6" d="M0 130 58 58 86 81 119 49 195 122 240 74V130Z" />
                <path fill="#52bca6" d="M0 130 74 80 148 110 216 43 240 64V130Z" />
                <path fill="#178578" d="M0 130Q85 92 240 105V130Z" />
                <path
                  d="M182 124 179 84 166 75M180 91 197 74M179 101 158 86"
                  stroke="#103e42"
                  strokeWidth="5"
                  fill="none"
                />
                <path
                  d="M142 82Q147 67 165 71 180 52 203 65 219 63 225 77 204 89 185 79 172 96 142 82"
                  fill="#103e42"
                />
              </svg>
            </div>
            <h3>Quick access</h3>
            <div className="desk-rows">
              <button type="button" data-mz-id="quick-work" onClick={() => go('work')}>
                <span>
                  <Boxes />
                </span>
                <div>
                  <b>December stock count</b>
                  <small>{saved ? 'Draft saved' : 'Update due'} · Warehouse</small>
                </div>
                <ChevronRight />
              </button>
              <button type="button" data-mz-id="quick-files" onClick={() => go('files')}>
                <span>
                  <Folder />
                </span>
                <div>
                  <b>Office records</b>
                  <small>Receipts and expenses</small>
                </div>
                <ChevronRight />
              </button>
              <button type="button" data-mz-id="quick-courses" onClick={() => go('courses')}>
                <span>
                  <GraduationCap />
                </span>
                <div>
                  <b>Learning centre</b>
                  <small>{bookmark ? '1 saved class' : '2 available classes'}</small>
                </div>
                <ChevronRight />
              </button>
            </div>
          </>
        );
      case 'work':
        return (
          <>
            <h2>My work</h2>
            <p>December 2026 · Warehouse</p>
            <article>
              <Boxes />
              <h3>December stock count</h3>
              <p>
                {saved
                  ? 'Draft saved · 42 of 50 boxes counted'
                  : 'Record the number of boxes counted this month.'}
              </p>
              {action('edit', 'Update', () => go('edit'))}
            </article>
          </>
        );
      case 'edit':
      case 'ready':
        return (
          <>
            {back('work', 'My work')}
            <h2>December stock count</h2>
            <article>
              <h3>Boxes counted</h3>
              <p>Sample record · 42 counted out of 50 expected</p>
              <div className="desk-entry">
                <output>
                  {page === 'ready' ? '42' : '—'} <small>/ 50</small>
                </output>
                {page === 'edit'
                  ? action('sample', 'Use sample', () => go('ready'), <ClipboardList />, true)
                  : action('reset', 'Clear', () => go('edit'), null, true)}
              </div>
              <button
                type="button"
                data-mz-id="save"
                disabled={page !== 'ready'}
                className="desk-action"
                onClick={() => setData({ ...data, page: 'draft', saved: true })}
              >
                Save draft <FileText />
              </button>
            </article>
          </>
        );
      case 'draft':
        return (
          <>
            {back('work', 'My work')}
            <article>
              <CheckCircle2 />
              <h2>Draft saved</h2>
              <p>December stock count · 42 of 50 boxes</p>
              <p>Only in this demo. Nothing was submitted.</p>
            </article>
          </>
        );
      case 'files':
      case 'november':
      case 'october':
        return (
          <>
            <h2>Documents</h2>
            <p>Office expenses · Filter by month</p>
            <div className="desk-filters">
              {(['october', 'november'] as const).map((m) => (
                <button
                  type="button"
                  key={m}
                  aria-pressed={page === m}
                  data-mz-id={m}
                  onClick={() => go(m)}
                >
                  <CalendarDays />
                  {m === 'october' ? 'October' : 'November'} 2026
                </button>
              ))}
            </div>
            {page === 'files' ? (
              <article>
                <FolderOpen />
                <h3>Choose a month</h3>
                <p>View the office records for the selected month.</p>
              </article>
            ) : page === 'october' ? (
              <article>
                <FileText />
                <h3>Stationery · TSh 22,000</h3>
                <p>21 October 2026 · Receipt</p>
              </article>
            ) : (
              <article>
                <FileText />
                <h3>Fuel · TSh 64,000</h3>
                <p>18 November 2026 · Receipt</p>
                {action('openReceipt', 'View receipt', () => go('receipt'))}
              </article>
            )}
          </>
        );
      case 'receipt':
        return (
          <>
            {back('november', 'November documents')}
            <article className="desk-ticket">
              <p>DEMO · HANKI OFFICE</p>
              <h2>Fuel receipt</h2>
              <p>18 November 2026 · Ref. DEMO-018</p>
              <div>
                <b>20 litres</b>
                <strong>TSh 64,000</strong>
              </div>
              <small>Training example only · No transaction</small>
            </article>
          </>
        );
      case 'courses':
        return (
          <>
            <h2>Training</h2>
            <p>Office workshops</p>
            <div className="desk-rows">
              <button type="button" data-mz-id="safety" onClick={() => go('safety')}>
                <span>
                  <ShieldCheck />
                </span>
                <div>
                  <b>Workplace safety</b>
                  <small>20 minutes</small>
                </div>
                <ChevronRight />
              </button>
              <button type="button" data-mz-id="excel" onClick={() => go('excel')}>
                <span>
                  <FileSpreadsheet />
                </span>
                <div>
                  <b>Excel basics</b>
                  <small>15 minutes{bookmark ? ' · Saved' : ''}</small>
                </div>
                <ChevronRight />
              </button>
            </div>
          </>
        );
      case 'safety':
        return (
          <>
            {back('courses', 'Training')}
            <h2>Workplace safety</h2>
            <p>20 minutes · See how to identify hazards and report a concern.</p>
          </>
        );
      case 'excel':
      case 'bookmarked':
        return (
          <>
            {back('courses', 'Training')}
            <article>
              <FileSpreadsheet />
              <h2>Excel basics</h2>
              <p>15 minutes · Add up a column and check a monthly stock total.</p>
              {page === 'bookmarked'
                ? action(
                    'remove',
                    'Remove bookmark',
                    () => setData({ ...data, page: 'excel', bookmark: false }),
                    <BookmarkCheck />,
                    true,
                  )
                : action(
                    'bookmark',
                    bookmark ? 'Bookmark again' : 'Bookmark',
                    () => setData({ ...data, page: 'bookmarked', bookmark: true }),
                    <Bookmark />,
                  )}
            </article>
          </>
        );
      case 'private':
        return (
          <article data-mz-private="">
            <LockKeyhole />
            <h2>Private area</h2>
            <p>This example shows how the guide pauses on a protected screen. No password is needed.</p>
            {action('return', 'Return to workspace', () => go(prior.current), <ArrowLeft />, true)}
          </article>
        );
    }
  }

  return (
    <section
      ref={host}
      data-mz-portal={portalId}
      data-mz-screen={page}
      data-ready={ready}
      aria-label="Hanki Desk"
      className="desk"
      lang="en"
    >
      <div className="desk-top">
        <strong>
          <LayoutGrid />
          Hanki Desk
        </strong>
        {page !== 'private' && (
          <button type="button" onClick={() => go('private')}>
            <LockKeyhole />
            Private area
          </button>
        )}
      </div>
      {page !== 'private' && (
        <nav aria-label="Workspace">
          {sections.map(({ id, icon: Icon, label, pages }) => (
            <button
              key={id}
              type="button"
              data-mz-id={id}
              aria-current={pages.some((p) => p === page) ? 'page' : undefined}
              onClick={() => go(id)}
            >
              <Icon />
              {label}
            </button>
          ))}
        </nav>
      )}
      <div className="desk-body" key={page}>
        {content()}
      </div>
    </section>
  );
}
