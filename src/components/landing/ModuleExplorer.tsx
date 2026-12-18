'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { modulesCopy, t, type Lang, type ModuleItem } from './copy';

function ModuleWindow({ id, lang }: { id: ModuleItem['id']; lang: Lang }) {
  const isSw = lang === 'sw';

  return (
    <div className="os-window-sm overflow-hidden rounded-xl">
      <div className="flex items-center justify-between border-b border-black/10 bg-[#f4f4f6] px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <span className="font-mono text-[11px] text-[#565068]">
          {id === 'academy' && 'muongozo / academy'}
          {id === 'live' && 'hanki-desk / live-tutor'}
          {id === 'copilot' && 'muongozo.js / copilot'}
          {id === 'knowledge' && 'workplace / knowledge'}
          {id === 'studio' && 'studio / teach-muongozo'}
        </span>
        <span className="w-8" />
      </div>

      <div className="bg-white p-5">
        {id === 'academy' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#0c7c72]/30 bg-[#ecfdf9] p-4">
                <div className="text-[11px] font-semibold text-[#0c7c72]">
                  {isSw ? 'Hatua 1 · Kuongozwa' : 'Mode 1 · Guided'}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#090d1c]">
                  {isSw
                    ? 'Vitufe vilivyoangaziwa, maelezo ya "Kwa nini?", na sauti ya kifaa.'
                    : 'Highlighted controls, "Why?" rationales, and local device speech.'}
                </p>
              </div>
              <div className="rounded-xl border border-black/10 bg-[#f8f8fa] p-4">
                <div className="text-[11px] font-semibold text-[#8a6200]">
                  {isSw ? 'Hatua 2 · Peke yako' : 'Mode 2 · Solo'}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#565068]">
                  {isSw
                    ? 'Taarifa mpya bila alama; makosa na vidokezo huhesabiwa.'
                    : 'Fresh data, zero highlights; mistakes and hints counted locally.'}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-black/10 pt-3 font-mono text-xs text-[#565068]">
              <span>muongozo.academy.v1</span>
              <span className="font-semibold text-[#090d1c]">0 mistakes · 0 hints</span>
            </div>
          </div>
        )}

        {id === 'live' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-black/10 bg-[#f8f8fa] px-4 py-3 text-sm font-medium text-[#090d1c]">
              &ldquo;Kwa nini Novemba?&rdquo;
            </div>
            <div className="rounded-xl border border-[#0c7c72]/25 bg-[#ecfdf9] p-4 text-xs leading-relaxed text-[#090d1c]">
              <div className="font-semibold text-[#0c7c72]">
                {isSw ? 'Mwalimu wa ndani (bila ufunguo wa AI)' : 'On-device tutor (no AI key)'}
              </div>
              <p className="mt-1">
                {isSw
                  ? 'Novemba 2026 ndio mwezi unaokaguliwa. Ukifungua Oktoba, Muongozo utakurejesha bila kufuta kazi yako.'
                  : 'November 2026 is the active period. Opening October returns you safely without clearing your work.'}
              </p>
            </div>
            <div className="flex items-center justify-between pt-1 font-mono text-xs text-[#565068]">
              <span>data-mz-sensitive=&quot;true&quot;</span>
              <span className="font-medium text-[#c4234c]">Coach paused</span>
            </div>
          </div>
        )}

        {id === 'copilot' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-black/10 bg-[#f8f8fa] px-4 py-3 text-sm text-[#090d1c]">
              &ldquo;Nataka kuandaa taarifa ya mwezi&rdquo;
            </div>
            <div className="rounded-xl border border-[#f5b301]/50 bg-[#fffbeb] p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#8a6200]">
                <span>Matched guide · v2</span>
                <span>5 steps</span>
              </div>
              <div className="mt-1 text-sm font-semibold text-[#090d1c]">
                {isSw ? 'Kuandaa na kuhifadhi rasimu ya taarifa' : 'Prepare & save monthly progress draft'}
              </div>
              <p className="mt-1 text-xs text-[#565068]">
                {isSw
                  ? 'Hujibu maswali ya hatua ("Kwa nini 42?") na kufuatilia toleo.'
                  : 'Answers step questions ("Kwa nini 42?") and tracks versioned progress.'}
              </p>
            </div>
          </div>
        )}

        {id === 'knowledge' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-black/10 bg-[#f8f8fa] px-4 py-3 text-sm font-medium text-[#090d1c]">
              Ninawezaje kuona rekodi ya mzigo wa Moshi?
            </div>
            <div className="rounded-xl border border-[#0c7c72]/25 bg-[#ecfdf9] p-4 text-xs leading-relaxed text-[#090d1c]">
              <div className="flex items-center justify-between font-semibold text-[#0c7c72]">
                <span>Approved passage</span>
                <span className="font-mono text-[#565068]">SOP-Dispatch.pdf §3.2</span>
              </div>
              <p className="mt-1.5">
                {isSw
                  ? 'Fungua Daftari la Safari, chagua kituo cha Moshi, kisha kagua katoni 42 kabla ya kuthibitisha.'
                  : 'Open the Dispatch register, filter by Moshi depot, and verify the 42-carton count before signing off.'}
              </p>
            </div>
            <div className="flex items-center justify-between pt-1 text-xs text-[#565068]">
              <span>Uncovered topic?</span>
              <span className="font-medium text-[#c4234c]">Refuses &amp; escalates to Support</span>
            </div>
          </div>
        )}

        {id === 'studio' && (
          <div className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-black/10">
              {[
                { name: 'Hanki Warehouse', status: 'Published · v3', tone: 'text-[#0c7c72]' },
                { name: 'Stock lookup', status: 'In review · v1', tone: 'text-[#8a6200]' },
                { name: 'Dispatch register', status: 'Control changed', tone: 'text-[#c4234c]' },
              ].map((row, idx) => (
                <div
                  key={row.name}
                  className={
                    'flex items-center justify-between bg-white px-4 py-3 text-xs ' +
                    (idx !== 0 ? 'border-t border-black/10' : '')
                  }
                >
                  <span className="font-semibold text-[#090d1c]">{row.name}</span>
                  <span className={'font-mono font-medium ' + row.tone}>{row.status}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-1 font-mono text-xs text-[#565068]">
              <span>up to 12 recorded steps</span>
              <span>exports standalone .html</span>
            </div>
          </div>
        )}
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
        className="mx-auto flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-black/10 bg-white p-1 shadow-sm"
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
                'whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ' +
                (selected
                  ? 'bg-[#090d1c] text-[#f4f1ea] shadow-sm'
                  : 'text-[#565068] hover:text-[#090d1c]')
              }
            >
              {t(lang, item.label)}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="font-mono text-xs text-[#0c7c72]">{active.routeLabel}</div>
          <h3 className="mt-2 text-2xl font-medium tracking-[-0.03em] text-[#090d1c]">
            {t(lang, active.headline)}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#565068]">
            {t(lang, active.summary)}
          </p>

          <ul className="mt-5 space-y-2 text-sm text-[#090d1c]">
            {active.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f5b301]" />
                <span className="text-[#565068]">{t(lang, b)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <Link
              href={active.route}
              className="pill-silver inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-medium transition"
            >
              {t(lang, active.cta)}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ModuleWindow id={active.id} lang={lang} />
        </div>
      </div>
    </div>
  );
}
