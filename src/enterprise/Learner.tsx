'use client';

import Script from 'next/script';
import { useState, type FormEvent } from 'react';
import Voice from '@/tutor/Voice';
import { ReadStep } from '@/tutor/ReadStep';
import type { Guide, Workspace } from './model';

type Discovery = {
  reason: 'match' | 'choose' | 'private' | 'unknown';
  matches: number[];
};
type SDK = { discover: (query: string, guides: Guide[]) => Discovery };

// Match the exact same reviewed text as the offline SDK. Keep all queries
// local. Only an explicit pairing request crosses the Workplace boundary.
export default function Learner({ state, pair }: { state: Workspace; pair: (id: string) => void }) {
  const [lang, setLang] = useState<'sw' | 'en'>('sw');
  const [ready, setReady] = useState(false);
  const [query, edit] = useState('');
  const [filter, show] = useState<{ ids: string[]; reason: Discovery['reason'] }>();
  const t = (sw: string, en: string) => (lang === 'sw' ? sw : en);
  const apps = state.apps.filter((a) => a.live && a.enabled);
  const choices = filter?.ids.length
    ? apps
        .filter((a) => filter.ids.includes(a.id))
        .sort((a, b) => filter.ids.indexOf(a.id) - filter.ids.indexOf(b.id))
    : apps;
  function submit(e: FormEvent) {
    e.preventDefault();
    const sdk = (window as Window & { Muongozo?: SDK }).Muongozo;
    if (!sdk?.discover) return setReady(false);
    const result = sdk.discover(
      query,
      apps.map((a) => a.live!),
    );
    edit('');
    show({ ids: result.matches.map((i) => apps[i].id), reason: result.reason });
  }
  const prompt = t('Unataka kufanya nini?', 'What would you like to do?');
  const message = filter
    ? {
        match: t('Nimepata mwongozo huu.', 'I found this guide.'),
        choose: t('Unamaanisha kazi ipi?', 'Which task did you mean?'),
        unknown: t(
          'Sijapata mwongozo unaolingana. Angalia orodha hapa chini.',
          'No close match. Browse the available guides below.',
        ),
        private: t('Usiweke taarifa binafsi.', 'Leave out personal details.'),
      }[filter.reason]
    : t('Miongozo yangu', 'My guides');
  const words = [filter ? message : prompt, ...choices.slice(0, 4).map((a) => a.live!.name)].join('. ');
  return (
    <div lang={lang}>
      <Script src="/muongozo.js" onReady={() => setReady(true)} />
      <section className="en-card">
        <div className="en-row">
          <h2>Muongozo Copilot</h2>
          <button
            onClick={() => {
              setLang(lang === 'sw' ? 'en' : 'sw');
              edit('');
            }}
          >
            {t('English', 'Kiswahili')}
          </button>
        </div>
        <form id="en-find" onSubmit={submit} autoComplete="off">
          <label>
            {prompt}
            <input
              value={query}
              onChange={(e) => edit(e.target.value)}
              maxLength={180}
              spellCheck={false}
            />
          </label>
        </form>
        <div className="en-row en-voice">
          <button form="en-find" type="submit" className="en-primary" disabled={!ready || !query.trim()}>
            {t('Tafuta', 'Find')}
          </button>
          <Voice key={'mic-' + lang} lang={lang} fill={(value) => edit(value.slice(0, 180))} />
          <ReadStep key={lang + words} lang={lang} words={words} />
        </div>
        <small>
          {t(
            'Maswali yanabaki kwenye kifaa. Tumia msimbo wa dakika tano kwenye mfumo ulioidhinishwa pekee.',
            'Questions stay on the device. Only use a five-minute code inside the approved app.',
          )}
        </small>
        <div className="en-row">
          <p role="status">{message}</p>
          {filter && (
            <button
              onClick={() => {
                show(undefined);
                edit('');
              }}
            >
              {t('Onyesha zote', 'Show all')}
            </button>
          )}
        </div>
      </section>
      {choices.map((a) => {
        const runs = state.runs.filter(
          (r) => r.member === state.user.id && r.connector === a.id && r.version === a.version,
        );
        const last = runs.at(-1);
        const complete = runs.filter((r) => r.completed).length;
        const suggestion = !last
          ? t('Anza hapa', 'Start here')
          : last.completed
            ? t('Jaribu tena bila vidokezo.', 'Try again without hints.')
            : t('Uliishia hatua ya ', 'Last reached step ') +
              (last.step + 1) +
              ' / ' +
              last.total +
              '. ' +
              t('Anza upya na uzingatie hatua hii.', 'Restart and pay attention to this step.');
        return (
          <section key={a.id} className="en-card">
            <h2>{a.live!.name}</h2>
            <p>
              {a.origin} · v{a.version}
            </p>
            <div className="en-teach">
              <b>{suggestion}</b>
              <small>
                {t('Majaribio', 'Attempts')} · {runs.length} &nbsp; {t('Uliyokamilisha', 'Completions')}{' '}
                · {complete}
              </small>
              {last && !last.completed && last.step > 0 && <p>{a.live!.steps[last.step]?.[lang]}</p>}
            </div>
            <div className="en-row">
              <button className="en-primary" onClick={() => pair(a.id)}>
                {t('Pata msimbo', 'Get pairing code')}
              </button>
              {a.app === 'warehouse-v1' && a.origin === location.origin && (
                <a target="_blank" rel="noreferrer" href={'/connector-example.html#' + a.id}>
                  {t('Fungua stoo', 'Open warehouse')} →
                </a>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
