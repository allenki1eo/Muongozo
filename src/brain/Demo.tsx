import { useState } from 'react';
import { sample, type Workspace } from '../enterprise/model';
import Brain from './Brain';
import type { Source } from './knowledge';

declare const LEARNER_TEMPLATE: string;
const starter: Source[] = [
  [
    'Kitabu cha stoo · 2.1',
    'sw',
    'Kuona rekodi ya mzigo wa Moshi, chagua “Deliveries” kisha “View record” kwenye mstari wa Moshi. Hakiki namba GRN-017 na idadi ya katoni 24.',
  ],
  [
    'Warehouse manual · 2.1',
    'en',
    'To find the Moshi delivery record, select “Deliveries” and then “View record” on the Moshi row. Verify reference GRN-017 and 24 cartons.',
  ],
  [
    'Hesabu ya Novemba',
    'sw',
    'Kuna katoni 42 kwa jumla. Shinyanga ina katoni 24 na Moshi ina 18. Lengo ni katoni 50, hivyo zimebaki 8.',
  ],
  [
    'November inventory',
    'en',
    'There are 42 cartons in total. Shinyanga has 24 cartons and Moshi has 18. The target is 50, leaving 8.',
  ],
].map(([title, language, content], i) => ({
  id: String(i),
  title,
  language: language as 'sw' | 'en',
  content,
  author: 'demo',
  revision: 1,
  medium: 'Manual',
  approved: true,
  guide: i < 2 ? 'warehouse' : undefined,
  version: i < 2 ? 1 : undefined,
}));
const user = { id: 'demo', label: 'Hanki', role: 'admin' as const, active: true };
export default function Demo() {
  const [sources, update] = useState(starter);
  const [open, show] = useState(false);
  const [message, tell] = useState('');
  const state: Workspace = {
    brand: { name: 'Hanki Desk', color: '#005c53' },
    user,
    members: [user],
    sources,
    runs: [],
    tickets: [],
    apps: [
      {
        app: 'warehouse-v1',
        id: 'warehouse',
        live: sample,
        draft: sample,
        version: 1,
        revision: 1,
        enabled: true,
        origin: 'offline',
      },
    ],
  };
  return (
    <main className="bk-demo">
      <div className="bk-top">
        <b>HANKI</b>
        <span>MUONGOZO &nbsp; / &nbsp; 08</span>
      </div>
      {open ? (
        <>
          <button className="bk-return" onClick={() => show(false)}>
            ← Rudi kwenye jibu · Back to answer
          </button>
          <iframe title="Hanki Warehouse" sandbox="allow-scripts" srcDoc={LEARNER_TEMPLATE} />
        </>
      ) : null}
      <div hidden={open}>
        <Brain
          state={state}
          practice={() => show(true)}
          send={async (d) => {
            tell('');
            if (d.action === 'addSource') {
              if (
                sources.some(
                  (s) =>
                    s.title.toLowerCase() === String(d.title).trim().toLowerCase() &&
                    s.language === d.language,
                )
              ) {
                tell('Choose a distinct source title.');
                return false;
              }
              update([
                ...sources,
                {
                  id: String(Date.now()),
                  author: user.id,
                  approved: false,
                  revision: 1,
                  title: String(d.title),
                  content: String(d.content),
                  language: d.language as Source['language'],
                  medium: String(d.medium),
                  guide: d.guide as string,
                  version: d.version as number,
                },
              ]);
            } else if (d.action === 'removeSource') update(sources.filter((s) => s.id !== d.id));
            else if (d.action === 'withdrawSource' || (d.action === 'approveSource' && d.reviewed))
              update(
                sources.map((s) =>
                  s.id === d.id
                    ? {
                        ...s,
                        approved: d.action === 'approveSource',
                        revision: s.revision + 1,
                        reviewer: user.id,
                        reviewed: Date.now(),
                      }
                    : s,
                ),
              );
            return true;
          }}
        />
        {message && <p role="alert">{message}</p>}
        <footer>Hanki Technologies · Sample data · Sources reset on reload</footer>
      </div>
    </main>
  );
}
