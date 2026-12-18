'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { modulesCopy, t, type Lang, type ModuleItem } from './copy';

function ModulePreview({ id, lang }: { id: ModuleItem['id']; lang: Lang }) {
  const isSw = lang === 'sw';

  if (id === 'academy') {
    return (
      <div className="flex h-full flex-col justify-between rounded-md border border-hanki-border bg-hanki-bg p-5">
        <div>
          <div className="flex items-center justify-between border-b border-hanki-border pb-3 font-mono text-xs">
            <span className="text-hanki-ink">muongozo / academy</span>
            <span className="text-hanki-lake">GUIDED → SOLO</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded border border-hanki-lake/50 bg-hanki-lake/10 p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-hanki-lake">
                {isSw ? 'Njia ya 1' : 'Mode 01'}
              </div>
              <div className="mt-1 text-sm font-semibold text-hanki-ink">
                {isSw ? 'Kuongozwa (Guided)' : 'Guided practice'}
              </div>
              <p className="mt-1 text-xs text-hanki-sub">
                {isSw
                  ? 'Alama za vitufe, maelezo ya "Kwa nini?", na sauti ya kifaa.'
                  : 'Control highlights, "Why?" explanations, and device speech.'}
              </p>
            </div>
            <div className="rounded border border-hanki-border bg-hanki-card p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-hanki-sun">
                {isSw ? 'Njia ya 2' : 'Mode 02'}
              </div>
              <div className="mt-1 text-sm font-semibold text-hanki-ink">
                {isSw ? 'Peke yako (Solo)' : 'Solo mastery'}
              </div>
              <p className="mt-1 text-xs text-hanki-sub">
                {isSw
                  ? 'Taarifa mpya bila alama; makosa na vidokezo huhesabiwa.'
                  : 'Fresh data, no highlights; mistakes and hints tracked locally.'}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-hanki-border pt-3 font-mono text-xs text-hanki-sub">
          <span>localStorage: muongozo.academy.v1</span>
          <span className="text-hanki-ink">0 mistakes · 0 hints</span>
        </div>
      </div>
    );
  }

  if (id === 'live') {
    return (
      <div className="flex h-full flex-col justify-between rounded-md border border-hanki-border bg-hanki-bg p-5">
        <div>
          <div className="flex items-center justify-between border-b border-hanki-border pb-3 font-mono text-xs">
            <span className="text-hanki-ink">hanki-desk / live-tutor</span>
            <span className="text-hanki-lake">NO API KEY</span>
          </div>
          <div className="mt-4 space-y-3">
            <div className="rounded border border-hanki-border bg-hanki-card p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-hanki-sub">
                {isSw ? 'Swali la mwanafunzi' : 'Learner question'}
              </div>
              <div className="mt-1 text-sm font-medium text-hanki-ink">
                &ldquo;Kwa nini Novemba?&rdquo;
              </div>
            </div>
            <div className="rounded border border-hanki-lake/40 bg-hanki-lake/10 p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-hanki-lake">
                {isSw ? 'Jibu la mwalimu wa ndani' : 'Local tutor response'}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-hanki-ink">
                {isSw
                  ? 'Novemba 2026 ndio mwezi unaokaguliwa kwenye zoezi hili. Ukifungua Oktoba, Muongozo utakurejesha bila kufuta kazi yako.'
                  : 'November 2026 is the active period for this task. Opening October triggers an automatic return cue without erasing your input.'}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-hanki-border pt-3 font-mono text-xs text-hanki-sub">
          <span>data-mz-sensitive=&quot;true&quot;</span>
          <span className="text-hanki-hib">Coach paused</span>
        </div>
      </div>
    );
  }

  if (id === 'copilot') {
    return (
      <div className="flex h-full flex-col justify-between rounded-md border border-hanki-border bg-hanki-bg p-5">
        <div>
          <div className="flex items-center justify-between border-b border-hanki-border pb-3 font-mono text-xs">
            <span className="text-hanki-ink">muongozo.js · copilot</span>
            <span className="text-hanki-sun">INTENT MATCH</span>
          </div>
          <div className="mt-4 space-y-3">
            <div className="rounded border border-hanki-border bg-hanki-card px-3.5 py-2.5 text-sm text-hanki-ink">
              &ldquo;Nataka kuandaa taarifa ya mwezi&rdquo;
            </div>
            <div className="rounded border border-hanki-sun/40 bg-hanki-sun/10 p-3.5">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-hanki-sun">Matched guide · v2</span>
                <span className="text-hanki-ink">5 steps</span>
              </div>
              <div className="mt-1.5 text-sm font-medium text-hanki-ink">
                {isSw ? 'Kuandaa na kuhifadhi rasimu ya taarifa' : 'Prepare & save monthly progress draft'}
              </div>
              <div className="mt-1 text-xs text-hanki-sub">
                {isSw
                  ? 'Hujibu maswali ya hatua ("Kwa nini 42?") na kufuatilia toleo.'
                  : 'Answers step questions ("Kwa nini 42?") and tracks versioned progress.'}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-hanki-border pt-3 font-mono text-xs text-hanki-sub">
          <span>embed: /muongozo.js</span>
          <span className="text-hanki-lake">Paired app ready</span>
        </div>
      </div>
    );
  }

  if (id === 'knowledge') {
    return (
      <div className="flex h-full flex-col justify-between rounded-md border border-hanki-border bg-hanki-bg p-5">
        <div>
          <div className="flex items-center justify-between border-b border-hanki-border pb-3 font-mono text-xs">
            <span className="text-hanki-ink">workplace / knowledge</span>
            <span className="text-hanki-lake">APPROVED SOURCES ONLY</span>
          </div>
          <div className="mt-4 space-y-3">
            <div className="rounded border border-hanki-border bg-hanki-card px-3.5 py-2.5 text-sm text-hanki-ink">
              Ninawezaje kuona rekodi ya mzigo wa Moshi?
            </div>
            <div className="rounded border border-hanki-border bg-hanki-card p-3.5">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                <span className="text-hanki-lake">Cited passage · Approved</span>
                <span className="text-hanki-sub">SOP-Dispatch.pdf §3.2</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-hanki-ink">
                {isSw
                  ? 'Fungua Daftari la Safari, chagua kituo cha Moshi, kisha kagua namba ya katoni 42 kabla ya kuthibitisha.'
                  : 'Open the Dispatch register, filter by Moshi depot, and verify the 42-carton count before signing off.'}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-hanki-border pt-3 font-mono text-xs text-hanki-sub">
          <span>Uncovered topic?</span>
          <span className="text-hanki-hib">Refuses &amp; escalates to Support</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between rounded-md border border-hanki-border bg-hanki-bg p-5">
      <div>
        <div className="flex items-center justify-between border-b border-hanki-border pb-3 font-mono text-xs">
          <span className="text-hanki-ink">studio / teach-muongozo</span>
          <span className="text-hanki-sun">UP TO 12 STEPS</span>
        </div>
        <div className="mt-4 overflow-hidden rounded border border-hanki-border">
          {[
            { name: 'Hanki Warehouse', status: 'Published · v3', tone: 'text-hanki-lake' },
            { name: 'Stock lookup', status: 'In review · v1', tone: 'text-hanki-sun' },
            { name: 'Dispatch register', status: 'Control changed', tone: 'text-hanki-hib' },
          ].map((row, idx) => (
            <div
              key={row.name}
              className={
                'flex items-center justify-between bg-hanki-card px-3.5 py-2.5 text-xs ' +
                (idx !== 0 ? 'border-t border-hanki-border' : '')
              }
            >
              <span className="font-medium text-hanki-ink">{row.name}</span>
              <span className={'font-mono ' + row.tone}>{row.status}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-hanki-border pt-3 font-mono text-xs text-hanki-sub">
        <span>export: standalone .html</span>
        <span className="text-hanki-ink">EN + SW cues</span>
      </div>
    </div>
  );
}

export function ModuleExplorer({ lang }: { lang: Lang }) {
  const [activeId, setActiveId] = useState<ModuleItem['id']>('academy');
  const active = modulesCopy.items.find((m) => m.id === activeId) ?? modulesCopy.items[0];

  return (
    <div>
      <div
        role="tablist"
        aria-label={t(lang, modulesCopy.eyebrow)}
        className="flex gap-1 overflow-x-auto border-b border-hanki-border"
      >
        {modulesCopy.items.map((item) => {
          const selected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              data-module-tab={item.id}
              onClick={() => setActiveId(item.id)}
              className={
                'relative whitespace-nowrap px-4 py-3 text-sm font-medium transition ' +
                (selected ? 'text-hanki-ink' : 'text-hanki-sub hover:text-hanki-ink')
              }
            >
              {t(lang, item.label)}
              {selected && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-hanki-sun" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 rounded-lg border border-hanki-border bg-hanki-card p-6 sm:p-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="font-mono text-xs text-hanki-lake">{active.routeLabel}</div>
            <h3 className="mt-2 font-display text-2xl font-medium leading-tight tracking-tight text-hanki-ink">
              {t(lang, active.headline)}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-hanki-sub">
              {t(lang, active.summary)}
            </p>

            <ul className="mt-6 space-y-2.5 border-t border-hanki-border pt-5 text-sm text-hanki-ink">
              {active.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs text-hanki-sun">—</span>
                  <span className="text-hanki-sub">{t(lang, b)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7">
            <Link
              href={active.route}
              className="inline-flex items-center gap-2 rounded-md border border-hanki-border bg-hanki-secondary px-4 py-2.5 text-sm font-medium text-hanki-ink transition hover:border-hanki-sun hover:text-hanki-sun"
            >
              {t(lang, active.cta)}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ModulePreview id={active.id} lang={lang} />
        </div>
      </div>
    </div>
  );
}
