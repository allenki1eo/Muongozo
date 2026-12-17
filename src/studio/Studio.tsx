'use client';

import { v4 as newId } from 'uuid';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  CircleDot,
  Clapperboard,
  Eye,
  FileDown,
  FilePlus2,
  History,
  Languages,
  ListChecks,
  PencilLine,
  Play,
  Redo2,
  Save,
  ShieldCheck,
  Square,
  Undo2,
} from 'lucide-react';
import Desk from '../live/Desk';
import { type Copy, type Screen } from '../live/workflows';
import {
  blank,
  currentRelease,
  labelOf,
  lastScreen,
  newBook,
  nextLabels,
  suggest,
  validated,
  type Lesson,
  type Frame,
  type Book,
  type Change,
} from './model';
import { books, canStore, download, write, type Source } from './storage';
import Player from './Player';
import { record } from './record';

type View = 'library' | 'record' | 'edit' | 'preview' | 'publish' | 'versions';
export default function Studio({ hosted = false }: { hosted?: boolean }) {
  const [english, setEnglish] = useState(false);
  const lang = english ? 'en' : 'sw';
  const t = (sw: string, en: string) => (english ? en : sw);
  const [source, setSource] = useState<Source>(hosted ? 'server' : 'memory');
  const [library, setLibrary] = useState<Book[]>([]);
  const [book, setBook] = useState<Book | null>(null);
  const [draft, setDraft] = useState<Lesson>(blank);
  const [view, setView] = useState<View>('library');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [approved, setApproved] = useState(false);
  const [selected, setSelected] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [recording, setRecording] = useState<{ start: Screen } | null>(null);
  const [restore, setRestore] = useState<number | null>(null);
  const [stopped, setStopped] = useState(false);
  const [link, setLink] = useState('');
  const host = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const dirty = !!book && JSON.stringify(draft) !== JSON.stringify(book.draft);
  const release = book && currentRelease(book);
  const choices = nextLabels(lastScreen(draft));
  const current = draft.frames[selected];
  const selectedFrame = selected + 1;
  const success = useCallback(() => setCompleted(true), []);
  const valid = (() => {
    try {
      validated(draft);
      return true;
    } catch {
      return false;
    }
  })();

  useEffect(() => {
    const chosen = hosted ? 'server' : canStore() ? 'browser' : 'memory';
    setSource(chosen);
    books(chosen)
      .then((data) => {
        setLibrary(data);
        setReady(true);
      })
      .catch(() => setError('Could not load Studio. Reload to try again.'));
  }, [hosted]);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = '';
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  useEffect(() => {
    if (!host.current || !recording) return;
    return record(
      host.current,
      recording.start,
      (frame) => {
        setDraft((old) => ({ ...old, frames: [...old.frames, frame] }));
        if (!nextLabels(frame.to).length) setRecording(null);
      },
      () => {
        setStopped(true);
        setRecording(null);
      },
    );
  }, [recording]);
  useEffect(() => {
    if (view !== 'library' && anchor.current)
      anchor.current.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [view]);

  function move(to: View) {
    setView(to);
    setRecording(null);
    setStopped(false);
    setRestore(null);
    setNotice('');
    setError('');
    setApproved(false);
    setLink('');
  }
  function home() {
    if (dirty && !confirm(t('Uondoke bila kuhifadhi mabadiliko?', 'Discard unsaved changes?'))) return;
    setDraft(blank());
    setBook(null);
    move('library');
  }
  function begin(b?: Book, destination: View = 'record') {
    const next = b ?? newBook(newId());
    setBook(next);
    setDraft(next.draft);
    setSelected(0);
    setCompleted(false);
    move(destination);
  }
  function capture() {
    setStopped(false);
    setRecording({ start: lastScreen(draft) });
  }
  function edit() {
    if (!draft.frames.length) return;
    if (!draft.title.en && !draft.title.sw) setDraft({ ...draft, title: suggest(draft) });
    setSelected(0);
    move('edit');
  }
  function changeFrame(patch: Partial<Pick<Frame, 'text' | 'why'>>) {
    setDraft({
      ...draft,
      frames: draft.frames.map((f, i) => (i === selected ? { ...f, ...patch } : f)),
    });
    setNotice('');
  }
  async function commit(command: Change) {
    if (!book || busy) return;
    setBusy(true);
    setNotice('');
    setError('');
    try {
      const next = await write(source, book, command);
      setBook(next);
      setDraft(next.draft);
      setLibrary((old) => [next, ...old.filter((b) => b.id !== next.id)]);
      if (command.kind !== 'save') move('versions');
      setNotice(
        command.kind === 'save'
          ? t('Rasimu imehifadhiwa.', 'Draft saved.')
          : command.kind === 'withdraw'
            ? t('Somo limeondolewa.', 'Lesson withdrawn.')
            : t('Toleo linalotumika', 'Active version') + ' · v' + next.active,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }
  function publishReview() {
    setCompleted(false);
    move('preview');
  }

  function fields(name: string, value: Copy, update: (c: Copy) => void, max: number) {
    return (
      <fieldset className="st-fields">
        <legend>{name}</legend>
        {(['sw', 'en'] as const).map((l) => (
          <label key={l} lang={l}>
            <span>{l === 'sw' ? 'Kiswahili' : 'English'}</span>
            {max === 90 ? (
              <input
                required
                disabled={busy}
                maxLength={max}
                value={value[l]}
                onChange={(e) => update({ ...value, [l]: e.target.value })}
              />
            ) : (
              <textarea
                required
                disabled={busy}
                maxLength={max}
                rows={3}
                value={value[l]}
                onChange={(e) => update({ ...value, [l]: e.target.value })}
              />
            )}
          </label>
        ))}
      </fieldset>
    );
  }

  const tabs = [
    t('Onyesha', 'Demonstrate'),
    t('Hariri', 'Edit'),
    t('Hakiki', 'Preview'),
    t('Chapisha', 'Publish'),
  ];
  const stage = view === 'record' ? 0 : view === 'edit' ? 1 : view === 'preview' ? 2 : 3;
  const status =
    source === 'server'
      ? t('Akaunti ya mkufunzi', 'Trainer account')
      : source === 'browser'
        ? t('Kifaa hiki pekee', 'On this device')
        : t('Kwa muda tu', 'Temporary storage');
  return (
    <div className="studio" lang={lang} data-ready={ready}>
      <header className="st-header">
        <div className="st-wrap st-row">
          <strong>
            <i>
              <Clapperboard />
            </i>
            Muongozo <em>Studio</em>
          </strong>
          <button className="st-button" disabled={busy} onClick={() => setEnglish(!english)}>
            <Languages />
            {t('English', 'Kiswahili')}
          </button>
        </div>
      </header>
      <div className="st-wrap st-main" ref={anchor}>
        {view !== 'library' && (
          <div className="st-row st-crumb">
            <button className="st-button st-link" disabled={busy} onClick={home}>
              <ArrowLeft />
              {t('Masomo', 'Lessons')}
            </button>
            <small>{dirty ? t('Mabadiliko hayajahifadhiwa', 'Unsaved changes') : status}</small>
          </div>
        )}
        {view !== 'library' && view !== 'versions' && (
          <ol className="st-track">
            {tabs.map((tab, i) => (
              <li
                key={i}
                aria-current={stage === i ? 'step' : undefined}
                className={i < stage ? 'past' : ''}
              >
                <span>{i < stage ? <Check /> : i + 1}</span>
                {tab}
              </li>
            ))}
          </ol>
        )}
        {error && (
          <p role="alert" className="st-alert">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="st-ok">
            {notice}
          </p>
        )}
        {source === 'memory' && ready && (
          <p className="st-alert">
            {t(
              'Kivinjari hakihifadhi masomo. Pakua somo kabla ya kuondoka.',
              'Storage is unavailable. Download your lesson before leaving.',
            )}
          </p>
        )}
        {view === 'library' && (
          <>
            <section className="st-hero">
              <div>
                <small>HANKI · {t('KWA WAKUFUNZI', 'FOR TRAINERS')}</small>
                <h1>{t('Onyesha hatua kwa hatua', 'Teach by showing')}</h1>
                <p>
                  {t(
                    'Fanya kazi kwenye Hanki Desk. Hariri maelekezo kwa lugha mbili, kisha jaribu somo kama mwanafunzi.',
                    'Demonstrate a task in Hanki Desk. Edit instructions in two languages and test the lesson as a learner.',
                  )}
                </p>
                <button className="st-button st-mint" data-new disabled={!ready} onClick={() => begin()}>
                  <FilePlus2 />
                  {t('Unda somo', 'Create lesson')}
                  <ArrowRight />
                </button>
              </div>
              <div className="st-illustration" aria-hidden="true">
                <div>
                  <CircleDot />
                  Hanki Desk<span>01</span>
                </div>
                <div>
                  <Languages />
                  Kiswahili + English<span>02</span>
                </div>
                <div>
                  <ListChecks />
                  {t('Somo tayari', 'Lesson ready')}
                  <Check />
                </div>
              </div>
            </section>
            <div className="st-row st-title">
              <h2>
                {t('Masomo yangu', 'My lessons')} <small>{library.length}</small>
              </h2>
              <small>{status}</small>
            </div>
            {!library.length && ready && (
              <div className="st-empty">
                <FilePlus2 />
                <div>
                  <h3>{t('Somo lako la kwanza', 'Your first lesson')}</h3>
                  <p>
                    {t(
                      'Jaribu kutafuta risiti. Fungua Documents, chagua November 2026, kisha View receipt.',
                      'Try finding a receipt. Open Documents, choose November 2026, then View receipt.',
                    )}
                  </p>
                </div>
              </div>
            )}
            {library.map((b) => (
              <article className="st-row st-card st-item" key={b.id}>
                <div>
                  <small>
                    {b.active
                      ? 'v' + b.active + ' · ' + t('Linatumika', 'Active')
                      : t('Rasimu', 'Draft')}
                  </small>
                  <h3>{b.draft.title[lang] || t('Bila kichwa', 'Untitled')}</h3>
                  <p>
                    {b.draft.frames.length} {t('hatua', 'steps')} · Hanki Desk
                  </p>
                </div>
                <div className="st-actions">
                  <button className="st-button" onClick={() => begin(b, 'edit')}>
                    <PencilLine />
                    {t('Hariri', 'Edit')}
                  </button>
                  {!!b.releases.length && (
                    <button className="st-button" onClick={() => begin(b, 'versions')}>
                      <History />
                      {t('Matoleo', 'Versions')}
                    </button>
                  )}
                </div>
              </article>
            ))}
            <p className="st-foot">
              <ShieldCheck />
              {t(
                'Rekodi hatua za Hanki Desk pekee. Usitumie taarifa binafsi.',
                'Record Hanki Desk steps only. Leave out personal details.',
              )}
            </p>
          </>
        )}
        {view === 'record' && (
          <>
            <div className="st-title">
              <h2>{t('Onyesha kazi kwenye Hanki Desk', 'Demonstrate a task in Hanki Desk')}</h2>
              <p>
                {t(
                  'Anza kurekodi, kisha bonyeza vitufe kwenye mfumo wa mfano. Tunahifadhi hatua zilizokamilika pekee.',
                  'Start recording, then use the demo workspace. Only confirmed steps are kept.',
                )}
              </p>
            </div>
            <div className="st-layout">
              <aside className="st-card st-steps">
                <div className="st-row">
                  <h3>
                    {t('Hatua', 'Steps')} · {draft.frames.length}
                  </h3>
                  <small className={recording ? 'st-rec' : ''}>
                    {recording ? t('Inarekodi', 'Recording') : t('Imesimama', 'Stopped')}
                  </small>
                </div>
                <ol>
                  {draft.frames.map((f, i) => (
                    <li key={f.from}>
                      <span>{i + 1}</span>
                      {labelOf(f)}
                      <Check />
                    </li>
                  ))}
                </ol>
                {stopped && (
                  <p className="st-alert">
                    {t(
                      'Hatua hii haikurekodiwa. Endelea kutoka hatua salama ya mwisho.',
                      'This action was not recorded. Continue from the last safe step.',
                    )}
                  </p>
                )}
                <p className="st-hint">
                  {choices.length
                    ? t('Unaweza kuchagua', 'Available') + ' · ' + choices.join(' / ')
                    : t(
                        'Umekamilisha njia hii. Hariri somo sasa.',
                        'Route complete. Edit the lesson now.',
                      )}
                </p>
                <div className="st-actions">
                  {recording ? (
                    <button data-stop className="st-button" onClick={() => setRecording(null)}>
                      <Square />
                      {t('Simamisha', 'Stop')}
                    </button>
                  ) : (
                    !!choices.length && (
                      <button className="st-button st-primary" data-record onClick={capture}>
                        <CircleDot />
                        {draft.frames.length
                          ? t('Endelea', 'Continue')
                          : t('Anza kurekodi', 'Start recording')}
                      </button>
                    )
                  )}
                  {!recording && !!draft.frames.length && (
                    <button
                      className="st-button"
                      data-undo
                      onClick={() => {
                        setStopped(false);
                        setDraft({ ...draft, frames: draft.frames.slice(0, -1) });
                      }}
                    >
                      <Undo2 />
                      {t('Tengua', 'Undo')}
                    </button>
                  )}
                  {!!draft.frames.length && (
                    <button className="st-button st-primary" data-edit onClick={edit}>
                      {t('Hariri somo', 'Edit lesson')}
                      <ArrowRight />
                    </button>
                  )}
                </div>
              </aside>
              <div className="mz-live st-sandbox">
                <fieldset disabled={!recording}>
                  <Desk
                    key={(recording ? 'on' : 'off') + (recording?.start ?? lastScreen(draft))}
                    host={host}
                    isolated
                    start={recording?.start ?? lastScreen(draft)}
                  />
                </fieldset>
              </div>
            </div>
          </>
        )}
        {view === 'edit' && current && (
          <>
            <div className="st-row st-title">
              <h2>{t('Maelekezo ya somo', 'Lesson instructions')}</h2>
              <div className="st-actions">
                <button
                  disabled={busy || !dirty}
                  className="st-button"
                  data-save
                  onClick={() => commit({ kind: 'save', draft })}
                >
                  <Save />
                  {t('Hifadhi rasimu', 'Save draft')}
                </button>
                <button
                  disabled={busy || !valid}
                  className="st-button st-primary"
                  data-preview
                  onClick={publishReview}
                >
                  <Eye />
                  {t('Jaribu somo', 'Preview lesson')}
                </button>
              </div>
            </div>
            <div className="st-edit">
              <aside className="st-card st-list">
                {draft.frames.map((f, i) => (
                  <button
                    key={f.from}
                    className="st-button"
                    aria-pressed={selected === i}
                    onClick={() => setSelected(i)}
                  >
                    {i + 1}. {labelOf(f)}
                    <ChevronRight />
                  </button>
                ))}
                <button className="st-button st-link" disabled={busy} onClick={() => move('record')}>
                  <Redo2 />
                  {t('Badili hatua', 'Change steps')}
                </button>
              </aside>
              <section className="st-card st-form">
                {fields(
                  t('Kichwa cha somo', 'Lesson title'),
                  draft.title,
                  (title) => {
                    setDraft({ ...draft, title });
                    setNotice('');
                  },
                  90,
                )}
                <h3>
                  {t('Hatua', 'Step')} {selectedFrame} / {draft.frames.length} · {labelOf(current)}
                </h3>
                {fields(
                  t('Maelekezo', 'Instruction'),
                  current.text,
                  (text) => changeFrame({ text }),
                  240,
                )}
                {fields(t('Kwa nini?', 'Why?'), current.why, (why) => changeFrame({ why }), 360)}
                {!valid && (
                  <p className="st-alert">
                    {t('Jaza kila sehemu kwa lugha zote mbili.', 'Fill every field in both languages.')}
                  </p>
                )}
                <div className="st-row">
                  <button
                    disabled={selected === 0}
                    className="st-button"
                    onClick={() => setSelected(selected - 1)}
                  >
                    <ArrowLeft />
                    {t('Nyuma', 'Previous')}
                  </button>
                  {selectedFrame < draft.frames.length ? (
                    <button className="st-button" onClick={() => setSelected(selected + 1)}>
                      {t('Mbele', 'Next')}
                      <ArrowRight />
                    </button>
                  ) : (
                    <button
                      className="st-button st-primary"
                      disabled={busy || !valid}
                      onClick={publishReview}
                    >
                      <Play />
                      {t('Jaribu somo', 'Preview lesson')}
                    </button>
                  )}
                </div>
              </section>
            </div>
          </>
        )}
        {view === 'preview' && (
          <>
            <div className="st-row st-title">
              <button className="st-button" onClick={() => move('edit')}>
                <ArrowLeft />
                {t('Hariri', 'Edit')}
              </button>
              <button
                data-review
                className="st-button st-primary"
                disabled={!completed}
                onClick={() => move('publish')}
              >
                {t('Kagua na uidhinishe', 'Review and approve')}
                <ArrowRight />
              </button>
            </div>
            <p className="st-hint">
              {t(
                'Kamilisha somo kama mwanafunzi ili kuendelea.',
                'Complete the lesson as a learner to continue.',
              )}
            </p>
            <Player lesson={draft} initialEnglish={english} onComplete={success} />
          </>
        )}
        {view === 'publish' && book && (
          <>
            <section className="st-card st-review">
              <small>
                {t('Toleo jipya', 'New release')} · v{book.releases.length + 1}
              </small>
              <h2>
                {draft.title.sw} / {draft.title.en}
              </h2>
              {draft.frames.map((f, i) => (
                <article key={f.from}>
                  <h3>
                    {i + 1}. {labelOf(f)}
                  </h3>
                  <div>
                    {(['sw', 'en'] as const).map((l) => (
                      <div lang={l} key={l}>
                        <b>{f.text[l]}</b>
                        <p>{f.why[l]}</p>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
              <p className="st-hint">
                {hosted
                  ? t(
                      'Mtu yeyote mwenye kiungo ataweza kufungua somo. Rasimu haitashirikiwa.',
                      'Anyone with the link can open the active lesson. Drafts stay private.',
                    )
                  : t(
                      'Chapisha kwenye kifaa hiki. Unaweza kupakua nakala ya wanafunzi baada ya kuchapisha.',
                      'Publish on this device. You can download a learner copy afterwards.',
                    )}
              </p>
              <label className="st-approve">
                <input
                  type="checkbox"
                  checked={approved}
                  disabled={busy}
                  onChange={(e) => setApproved(e.target.checked)}
                />
                {t(
                  'Nimehakiki maelekezo kwa lugha zote mbili. Hakuna taarifa binafsi.',
                  'I reviewed both languages and confirmed there are no personal details.',
                )}
              </label>
              <div className="st-row">
                <button disabled={busy} className="st-button" onClick={() => move('edit')}>
                  <ArrowLeft />
                  {t('Hariri', 'Edit')}
                </button>
                <button
                  className="st-button st-primary"
                  data-publish
                  disabled={busy || !approved || !completed || !valid}
                  onClick={async () => {
                    setBusy(true);
                    setError('');
                    try {
                      const saved = dirty ? await write(source, book, { kind: 'save', draft }) : book;
                      setBook(saved);
                      setLibrary((old) => [saved, ...old.filter((b) => b.id !== saved.id)]);
                      const next = await write(source, saved, { kind: 'publish', approved: true });
                      setBook(next);
                      setLibrary((old) => [next, ...old.filter((b) => b.id !== next.id)]);
                      move('versions');
                      setNotice(t('Somo limechapishwa.', 'Lesson published.'));
                    } catch (e) {
                      setError(e instanceof Error ? e.message : 'Could not publish.');
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  <Check />
                  {t('Chapisha', 'Publish')}
                </button>
              </div>
            </section>
          </>
        )}
        {view === 'versions' && book && (
          <>
            <section className="st-card st-share">
              <div className="st-row">
                <small>
                  {release
                    ? t('Linatumika', 'Active') + ' · v' + release.version
                    : t('Halijachapishwa', 'Withdrawn')}
                </small>
                <button
                  className="st-button"
                  disabled={busy}
                  onClick={() => {
                    setSelected(0);
                    move('edit');
                  }}
                >
                  <PencilLine />
                  {t('Hariri rasimu', 'Edit draft')}
                </button>
              </div>
              <h2>{(release?.lesson ?? book.draft).title[lang]}</h2>
              {release && (
                <>
                  <p>
                    {hosted
                      ? t(
                          'Mtu yeyote mwenye kiungo hiki anaweza kuona toleo linalotumika.',
                          'Anyone with the link can view the active version.',
                        )
                      : t(
                          'Pakua nakala ya somo pekee. Kubadili toleo hapa hakuathiri nakala zilizopakuliwa.',
                          'Download a learner-only copy. Changes here cannot update or revoke downloaded copies.',
                        )}
                  </p>
                  <div className="st-actions">
                    {hosted ? (
                      <>
                        <a
                          className="st-button st-primary"
                          href={'/learn/' + book.id}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t('Fungua somo', 'Open lesson')}
                          <ArrowRight />
                        </a>
                        <button
                          className="st-button"
                          onClick={async () => {
                            const url = location.origin + '/learn/' + book.id;
                            try {
                              await navigator.clipboard.writeText(url);
                              setNotice(t('Kiungo kimenakiliwa.', 'Link copied.'));
                            } catch {
                              setLink(url);
                            }
                          }}
                        >
                          {t('Nakili kiungo', 'Copy link')}
                        </button>
                      </>
                    ) : (
                      <button
                        data-download
                        className="st-button st-primary"
                        onClick={() => download(release)}
                      >
                        <FileDown />
                        {t('Pakua somo', 'Download lesson')}
                      </button>
                    )}
                    <button
                      data-withdraw
                      disabled={busy}
                      className="st-button"
                      onClick={() => setRestore(0)}
                    >
                      {t('Ondoa toleo', 'Withdraw')}
                    </button>
                  </div>
                  {link && (
                    <input
                      aria-label="Lesson link"
                      readOnly
                      onFocus={(e) => e.target.select()}
                      value={link}
                    />
                  )}
                </>
              )}
            </section>
            <div className="st-title">
              <h2>{t('Historia ya matoleo', 'Version history')}</h2>
              <p>
                {t(
                  'Kurejesha toleo hakubadili rasimu yako.',
                  'Restoring a release leaves your draft unchanged.',
                )}
              </p>
            </div>
            {restore !== null && (
              <section className="st-card st-row st-confirm" role="group">
                <b>
                  {restore === 0
                    ? t('Uondoe somo hili?', 'Withdraw this lesson?')
                    : t('Urejeshe toleo', 'Restore version') + ' ' + restore + '?'}
                </b>
                <div className="st-actions">
                  <button disabled={busy} className="st-button" onClick={() => setRestore(null)}>
                    {t('Ghairi', 'Cancel')}
                  </button>
                  <button
                    data-confirm
                    disabled={busy}
                    className="st-button st-primary"
                    onClick={() =>
                      commit(
                        restore === 0 ? { kind: 'withdraw' } : { kind: 'restore', version: restore },
                      )
                    }
                  >
                    {t('Thibitisha', 'Confirm')}
                  </button>
                </div>
              </section>
            )}
            {[...book.releases].reverse().map((r) => (
              <article className="st-row st-item st-card" key={r.version}>
                <div>
                  <small>
                    v{r.version} · {new Date(r.when).toLocaleString(lang === 'en' ? 'en-GB' : 'sw-TZ')}
                  </small>
                  <h3>{r.lesson.title[lang]}</h3>
                </div>
                {book.active === r.version ? (
                  <span className="st-active">
                    <Check />
                    {t('Linatumika', 'Active')}
                  </span>
                ) : (
                  <button
                    className="st-button"
                    data-restore={r.version}
                    disabled={busy}
                    onClick={() => setRestore(r.version)}
                  >
                    <History />
                    {t('Rejesha', 'Restore')}
                  </button>
                )}
              </article>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
