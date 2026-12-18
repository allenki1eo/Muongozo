'use client';
import { useState } from 'react';
import { ArrowRight, BookOpen, FileText, MessagesSquare, LifeBuoy, Check } from 'lucide-react';
import { Library, type Send } from './Library';
import {
  providerNames,
  privateText,
  search,
  type Language,
  type Question,
  type Answer,
} from './knowledge';
import type { Workspace } from '../enterprise/model';
import Voice from '../tutor/Voice';
import { ReadStep } from '../tutor/ReadStep';

type Entry = { query: string; answer: Answer };
export default function Brain({
  state,
  send,
  practice,
  startWithSources = false,
}: {
  startWithSources?: boolean;
  state: Workspace;
  send: Send;
  practice?: () => void;
}) {
  const offline = !!practice;
  const [library, manage] = useState(startWithSources && state.user.role !== 'learner');
  const [lang, switchTo] = useState<Language>('sw');
  const t = (sw: string, en: string) => (lang === 'sw' ? sw : en);
  const [query, set] = useState('');
  const [history, save] = useState<Entry[]>([]);
  const [busy, lock] = useState(false);
  const [error, report] = useState('');
  const [ai, consent] = useState(false);
  const [share, include] = useState(false);
  const [help, request] = useState(false);
  const provider = state.provider ?? 'local';
  const latest = history.at(-1);
  const previous = latest?.answer.citations[0];
  const pending = state.tickets.find((t) => t.knowledge && t.member === state.user.id && !t.resolved);
  const clear = () => {
    set('');
    save([]);
    report('');
    consent(false);
    include(false);
    request(false);
  };
  async function ask(text: string) {
    const line = text.trim();
    if (!line || busy) return;
    lock(true);
    report('');
    set('');
    include(false);
    request(false);
    consent(false);
    const q: Question = {
      query: line,
      lang,
      ai,
      previous: previous
        ? {
            source: previous.source,
            revision: previous.revision,
            page: previous.page,
            section: previous.section,
          }
        : undefined,
    };
    try {
      let answer: Answer;
      if (privateText(line)) answer = { kind: 'private', citations: [] };
      else if (offline) answer = search(state.sources ?? [], q);
      else {
        const response = await fetch('/workplace/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...q, provider, action: 'askKnowledge' }),
          cache: 'no-store',
        });
        const data = await response.json();
        if (!response.ok) throw Error(data.error || 'Please sign in again.');
        answer = data;
      }
      save((h) => [...h.slice(-3), { query: answer.kind === 'private' ? '' : line, answer }]);
    } catch (e) {
      report(e instanceof Error ? e.message : 'Service unavailable.');
    } finally {
      lock(false);
    }
  }
  const title = t('Uliza kuhusu kazi yako', 'Ask about your work');
  const example = t(
    'Ninawezaje kuona rekodi ya mzigo wa Moshi?',
    'How do I find the Moshi delivery record?',
  );
  const prompts = offline
    ? [
        example,
        t('Kwa nini kuna katoni 42?', 'Why are there 42 cartons?'),
        t('Ninaombaje likizo?', 'How do I request leave?'),
      ]
    : [];
  const guide =
    previous?.guide &&
    state.apps.find(
      (a) => a.enabled && a.live && a.id === previous.guide && a.version === previous.version,
    );
  return (
    <div className="bk" lang={lang}>
      <div className="bk-bar">
        <div className="bk-logo">
          <BookOpen /> Muongozo <span>Knowledge</span>
        </div>
        <div className="bk-actions">
          {state.user.role !== 'learner' && (
            <button
              disabled={busy}
              onClick={() => {
                clear();
                manage(!library);
              }}
            >
              {library ? (
                <>
                  <MessagesSquare />
                  Ask
                </>
              ) : (
                <>
                  <FileText />
                  Sources
                </>
              )}
            </button>
          )}
          {!library && (
            <button
              disabled={busy}
              onClick={() => {
                clear();
                switchTo(lang === 'sw' ? 'en' : 'sw');
              }}
            >
              {t('English', 'Kiswahili')}
            </button>
          )}
        </div>
      </div>
      {library ? (
        <Library state={state} send={send} offline={offline} />
      ) : (
        <>
          <section className="bk-ask">
            <div className="bk-eyebrow">
              {state.brand.name} ·{' '}
              {offline ? t('Mazoezi', 'Practice') : t('Mwongozo wa ndani', 'Internal guidance')}
            </div>
            <h2>{title}</h2>
            <p>
              {t(
                'Pata jibu na usome chanzo kilichoidhinishwa.',
                'Find an answer and check the approved source.',
              )}
            </p>
            <form
              autoComplete="off"
              onSubmit={(e) => {
                e.preventDefault();
                void ask(query);
              }}
            >
              <div className="bk-entry">
                <input
                  aria-label={title}
                  placeholder={
                    latest
                      ? t('Uliza swali lingine…', 'Ask another question…')
                      : t('Andika swali lako…', 'Type your question…')
                  }
                  value={query}
                  disabled={busy}
                  maxLength={260}
                  spellCheck={false}
                  onChange={(e) => set(e.target.value)}
                />
                {!busy && <Voice key={lang + history.length} lang={lang} fill={set} />}
                <button className="bk-main" disabled={busy || !query.trim()} type="submit">
                  {busy ? '…' : t('Uliza', 'Ask')}
                  <ArrowRight />
                </button>
              </div>
              {!offline && provider !== 'local' && (
                <label className="bk-check">
                  <input
                    type="checkbox"
                    disabled={busy}
                    checked={ai}
                    onChange={(e) => consent(e.target.checked)}
                  />
                  {t(
                    'Ruhusu swali hili na aya moja kutumwa kwa ',
                    'Allow this question and one passage to be sent to ',
                  ) +
                    providerNames[provider] +
                    t(' kwa maelezo ya AI.', ' for an AI explanation.')}
                </label>
              )}
            </form>
            <small>
              {offline
                ? t('Maswali yanabaki hapa.', 'Questions stay on this page.')
                : t(
                    'Swali linachakatwa na seva ya shirika lako.',
                    'Your organization’s server processes the question.',
                  )}{' '}
              {t('Usiweke taarifa binafsi.', 'Leave out personal information.')}
            </small>
            {error && <p role="alert">{error}</p>}
          </section>
          {!latest && offline && (
            <div className="bk-start">
              <b>{t('Jaribu swali', 'Try a question')}</b>
              {prompts.map((q, i) => (
                <button key={q} disabled={busy} onClick={() => ask(q)}>
                  <span>0{i + 1}</span>
                  {q}
                  <ArrowRight />
                </button>
              ))}
            </div>
          )}
          {!latest && !offline && (
            <div className="bk-result">
              <p>
                {t(
                  'Taja kazi unayohitaji kufanya. Kama hakuna chanzo kinacholingana, unaweza kuomba msaada wa mkufunzi.',
                  'Describe your task. You can request a trainer if there is no matching source.',
                )}
              </p>
            </div>
          )}
          {latest && (
            <section className="bk-result" aria-live="polite">
              {history.length > 1 && (
                <details>
                  <summary>
                    {t('Maswali ya awali', 'Previous questions')} · {history.length - 1}
                  </summary>
                  {history.slice(0, -1).map((h, i) => (
                    <div key={i}>
                      <b>{h.query}</b>
                      <p>{h.answer.citations[0]?.quote ?? '—'}</p>
                    </div>
                  ))}
                </details>
              )}
              <div className="bk-head">
                <h3>{latest.query || t('Faragha', 'Privacy')}</h3>
                <button disabled={busy} onClick={clear}>
                  {t('Futa', 'Clear')}
                </button>
              </div>
              {latest.answer.kind === 'private' ? (
                <p>
                  {t(
                    'Ondoa taarifa binafsi, kisha uliza tena.',
                    'Remove private details and try again.',
                  )}
                </p>
              ) : latest.answer.kind === 'missing' ? (
                <div className="bk-miss">
                  {t(
                    'Sijapata jibu kwenye vyanzo vilivyoidhinishwa. Jaribu maneno mengine au omba msaada wa mkufunzi.',
                    'I could not find an approved answer. Try different words or request a trainer.',
                  )}
                </div>
              ) : (
                <>
                  {latest.answer.generated && (
                    <div className="bk-ai">
                      <b>
                        {t(
                          'Maelezo ya AI · Linganisha na chanzo',
                          'AI explanation · Check against the source',
                        )}
                      </b>
                      <p>{latest.answer.generated}</p>
                    </div>
                  )}
                  {latest.answer.fallback && (
                    <small>
                      {t(
                        'Maelezo ya AI hayapatikani. Soma chanzo hapa chini.',
                        'AI explanation unavailable. Check the original passage below.',
                      )}
                    </small>
                  )}
                  {latest.answer.citations.length > 1 && (
                    <p>
                      {t(
                        'Vyanzo kadhaa vinafanana. Linganisha kabla ya kuendelea.',
                        'Several sources matched. Compare them before continuing.',
                      )}
                    </p>
                  )}
                  {latest.answer.citations.map((c) => (
                    <blockquote key={c.source + c.page + '-' + c.section} lang={c.language}>
                      <div className="bk-eyebrow">
                        <Check />
                        {t('Chanzo kilichoidhinishwa', 'Approved source')}
                      </div>
                      <p>{c.quote}</p>
                      <div className="bk-head">
                        <small>
                          {c.title} ·{' '}
                          {c.medium === 'PDF' && (
                            <>
                              {t('Ukurasa', 'Page')} {c.page} ·{' '}
                            </>
                          )}
                          § {c.section} · {c.language.toUpperCase()}
                        </small>
                        <ReadStep key={c.quote} lang={c.language} words={c.quote} />
                      </div>
                    </blockquote>
                  ))}
                  {guide && latest.answer.citations.length === 1 && (
                    <div className="bk-guide">
                      <button
                        className="bk-main"
                        onClick={() =>
                          practice
                            ? practice()
                            : send({
                                action: 'pair',
                                id: guide.id,
                                source: previous.source,
                                sourceRevision: previous.revision,
                              })
                        }
                      >
                        {practice
                          ? t('Nionyeshe hatua', 'Show me the steps')
                          : t('Pata msimbo', 'Get pairing code')}
                        <ArrowRight />
                      </button>
                      {!offline && guide.app === 'warehouse-v1' && guide.origin === location.origin ? (
                        <a href={'/connector-example.html#' + guide.id} target="_blank" rel="noreferrer">
                          {t('Fungua stoo', 'Open warehouse')}
                        </a>
                      ) : (
                        <small>
                          {guide.live!.name}
                          {!offline && ' · ' + guide.origin}
                        </small>
                      )}
                    </div>
                  )}
                </>
              )}
              {latest.answer.kind !== 'private' && (
                <div className="bk-help">
                  {pending ? (
                    <p>{t('Ombi limepokelewa. Angalia Support.', 'Request received. Check Support.')}</p>
                  ) : !help ? (
                    <button onClick={() => request(true)}>
                      <LifeBuoy />
                      {t('Omba msaada wa mkufunzi', 'Request trainer help')}
                    </button>
                  ) : offline ? (
                    <p>
                      {t(
                        'Haya ni mazoezi. Hakuna ombi lililotumwa. Katika Workplace, mkufunzi atapokea ombi kupitia Support.',
                        'Practice only. No request was sent. In Workplace a trainer receives the request through Support.',
                      )}
                    </p>
                  ) : (
                    <>
                      <small>
                        {t(
                          'Mkufunzi ataona jina la akaunti yako. Jibu litapatikana kwenye Support.',
                          'Your trainer will see your account label. Look for a reply in Support.',
                        )}
                      </small>
                      <label className="bk-check">
                        <input
                          type="checkbox"
                          checked={share}
                          onChange={(e) => include(e.target.checked)}
                        />
                        {t('Ambatisha swali hili', 'Include this question')}
                      </label>
                      <button
                        onClick={() =>
                          send({ action: 'knowledgeHelp', question: share ? latest.query : undefined })
                        }
                      >
                        {t('Tuma ombi', 'Send request')}
                      </button>
                    </>
                  )}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
