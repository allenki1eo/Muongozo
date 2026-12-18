'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Circle,
  FileText,
  Lock,
  MousePointer2,
  Play,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { MuongozoLogo } from '../MuongozoLogo';
import { modulesCopy, t, type Lang, type ModuleItem } from './copy';

function Lights() {
  return (
    <div className="flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57] ring-1 ring-black/10" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e] ring-1 ring-black/10" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#28c840] ring-1 ring-black/10" />
    </div>
  );
}

function Chip({
  tone,
  children,
}: {
  tone: 'lake' | 'sun' | 'hib' | 'neutral';
  children: React.ReactNode;
}) {
  const cls =
    tone === 'lake'
      ? 'border-[#0c7c72]/20 bg-[#ecfdf9] text-[#0c7c72]'
      : tone === 'sun'
        ? 'border-[#f5b301]/40 bg-[#fffbeb] text-[#8a6200]'
        : tone === 'hib'
          ? 'border-[#c4234c]/20 bg-[#fff1f4] text-[#c4234c]'
          : 'border-black/10 bg-[#f6f6f8] text-[#565068]';
  return (
    <span className={'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold ' + cls}>
      {children}
    </span>
  );
}

function Meter({ pct, tone = '#0c7c72' }: { pct: number; tone?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.07]">
      <div className="h-full rounded-full" style={{ width: pct + '%', backgroundColor: tone }} />
    </div>
  );
}

const TITLES: Record<ModuleItem['id'], string> = {
  academy: 'muongozo / academy',
  live: 'hanki-desk / live-tutor',
  copilot: 'muongozo.js / copilot',
  knowledge: 'workplace / knowledge',
  studio: 'studio / teach-muongozo',
};

function ModuleWindow({ id, lang }: { id: ModuleItem['id']; lang: Lang }) {
  const isSw = lang === 'sw';

  return (
    <div className="os-window overflow-hidden rounded-2xl">
      <div className="app-chrome grid grid-cols-[auto_1fr_auto] items-center gap-3 px-3.5 py-2">
        <Lights />
        <div className="flex justify-center">
          <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-md border border-black/[0.06] bg-white/80 px-2.5 py-0.5 font-mono text-[11px] text-[#565068]">
            <Lock className="h-2.5 w-2.5" />
            {TITLES[id]}
          </span>
        </div>
        <span className="w-[42px]" />
      </div>

      <div className="bg-[#fbfbfc]">
        {id === 'academy' && (
          <div>
            <div className="flex items-center justify-between border-b border-black/[0.08] bg-white px-4 py-2.5">
              <div className="flex items-center gap-2">
                <MuongozoLogo size={20} />
                <span className="text-xs font-semibold text-[#090d1c]">Academy</span>
                <span className="hidden text-[11px] text-[#8a8699] sm:inline">
                  · {isSw ? 'Tafuta risiti ya malipo' : 'Find a payment receipt'}
                </span>
              </div>
              <div className="inline-flex rounded-full border border-black/10 bg-[#f6f6f8] p-0.5 text-[10px] font-semibold">
                <span className="rounded-full bg-white px-2 py-0.5 text-[#090d1c] shadow-sm">{isSw ? 'Kuongozwa' : 'Guided'}</span>
                <span className="px-2 py-0.5 text-[#8a8699]">Solo</span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[150px_minmax(0,1fr)]">
              <div className="app-side hidden px-3 py-3 sm:block">
                <div className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8699]">
                  {isSw ? 'Hatua' : 'Steps'}
                </div>
                {[
                  [isSw ? 'Fungua Records' : 'Open Records', 'done'],
                  [isSw ? 'Chagua Novemba' : 'Pick November', 'current'],
                  [isSw ? 'Fungua risiti' : 'Open receipt', 'todo'],
                ].map(([label, st], i) => (
                  <div key={label} className="flex items-center gap-2 px-1 py-1.5 text-[11px]">
                    {st === 'done' ? (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0c7c72] text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    ) : st === 'current' ? (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#f5b301] text-[9px] font-bold text-[#1a1300]">
                        {i + 1}
                      </span>
                    ) : (
                      <Circle className="h-4 w-4 text-[#c9c7d3]" />
                    )}
                    <span className={st === 'todo' ? 'text-[#8a8699]' : 'font-medium text-[#090d1c]'}>{label}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-3 p-4">
                <div className="app-panel rounded-xl p-3.5">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8699]">
                    <span>{isSw ? 'Hatua 2 / 3' : 'Step 2 / 3'}</span>
                    <span className="inline-flex items-center gap-1 normal-case tracking-normal text-[#565068]">
                      <Volume2 className="h-3 w-3" />
                      {isSw ? 'Sikiliza' : 'Listen'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#090d1c]">
                    {isSw ? 'Fungua mstari wa Novemba 2026.' : 'Open the November 2026 row.'}
                  </p>
                  <div className="mt-3 overflow-hidden rounded-lg border border-black/10">
                    <div className="flex items-center justify-between border-b border-black/[0.06] px-3 py-2 text-xs text-[#565068]">
                      <span>{isSw ? 'Oktoba 2026' : 'October 2026'}</span>
                      <span className="font-mono">TZS 1,840,000</span>
                    </div>
                    <div className="flex items-center justify-between bg-[#f3fdfb] px-3 py-2 text-xs font-semibold text-[#090d1c] shadow-[inset_0_0_0_2px_#0c7c72]">
                      <span className="flex items-center gap-1.5">
                        <MousePointer2 className="h-3 w-3 text-[#0c7c72]" />
                        {isSw ? 'Novemba 2026' : 'November 2026'}
                      </span>
                      <span className="font-mono">TZS 2,150,000</span>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <span className="btn pill-silver btn-sm pointer-events-none">
                      <HelpCircleIcon />
                      {isSw ? 'Kwa nini?' : 'Why?'}
                    </span>
                    <span className="btn pill-lake btn-sm pointer-events-none">{isSw ? 'Kidokezo' : 'Hint'}</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    [isSw ? 'Makosa' : 'Mistakes', '0'],
                    [isSw ? 'Vidokezo' : 'Hints', '0'],
                    [isSw ? 'Imehifadhiwa' : 'Saved', isSw ? 'Kifaa' : 'Device'],
                  ].map(([k, v]) => (
                    <div key={k} className="app-panel rounded-lg px-2.5 py-2">
                      <div className="text-[10px] text-[#8a8699]">{k}</div>
                      <div className="text-xs font-semibold text-[#090d1c]">{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-black/[0.08] bg-white px-4 py-2 font-mono text-[10px] text-[#8a8699]">
              <span>muongozo.academy.v1</span>
              <span>{isSw ? 'Bila akaunti' : 'No sign-in'}</span>
            </div>
          </div>
        )}

        {id === 'live' && (
          <div>
            <div className="flex items-center justify-between border-b border-black/[0.08] bg-white px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-[#090d1c]">Hanki Desk</span>
                <ChevronRight className="h-3 w-3 text-[#b7b3c9]" />
                <span className="text-[#565068]">Records</span>
                <ChevronRight className="h-3 w-3 text-[#b7b3c9]" />
                <span className="text-[#565068]">{isSw ? 'Novemba 2026' : 'November 2026'}</span>
              </div>
              <Chip tone="hib">
                <Lock className="h-2.5 w-2.5" />
                {isSw ? 'Faragha iko hai' : 'Privacy stop'}
              </Chip>
            </div>
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
              <div className="app-panel rounded-xl p-3">
                <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8699]">
                  {isSw ? 'Lengo la hatua' : 'Step target'}
                </div>
                <div className="mt-2 flex items-center justify-between rounded-lg bg-[#f3fdfb] px-3 py-2 text-xs font-semibold text-[#090d1c] shadow-[inset_0_0_0_2px_#0c7c72]">
                  <span>Open receipt</span>
                  <MousePointer2 className="h-3.5 w-3.5 text-[#0c7c72]" />
                </div>
                <div className="mt-2 flex items-center justify-between rounded-lg border border-dashed border-[#c4234c]/30 px-3 py-2 text-xs text-[#8a8699]">
                  <span className="font-mono">•••• 4821</span>
                  <Lock className="h-3 w-3 text-[#c4234c]" />
                </div>
                <div className="mt-2 font-mono text-[10px] text-[#8a8699]">data-mz-sensitive=&quot;true&quot;</div>
              </div>
              <div className="app-panel rounded-xl">
                <div className="flex items-center justify-between border-b border-black/[0.06] px-3 py-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#090d1c]">
                    <MuongozoLogo size={16} />
                    {isSw ? 'Mwalimu wa ndani' : 'Local tutor'}
                  </span>
                  <Chip tone="lake">{isSw ? 'Bila ufunguo wa AI' : 'No AI key'}</Chip>
                </div>
                <div className="space-y-2 p-3">
                  <div className="ml-auto w-fit rounded-2xl rounded-br-md bg-[#090d1c] px-3 py-1.5 text-xs text-[#f4f1ea]">
                    Kwa nini Novemba?
                  </div>
                  <div className="w-[92%] rounded-2xl rounded-bl-md border border-[#0c7c72]/20 bg-[#f3fdfb] px-3 py-2 text-xs leading-relaxed text-[#090d1c]">
                    {isSw
                      ? 'Novemba 2026 ndio mwezi unaokaguliwa. Ukifungua Oktoba, Muongozo utakurejesha bila kufuta kazi yako.'
                      : 'November 2026 is the active period. Opening October returns you safely without clearing your work.'}
                  </div>
                  <div className="flex items-center gap-1.5 pt-1 text-[10px] text-[#c4234c]">
                    <Lock className="h-3 w-3" />
                    {isSw ? 'Mwongozo umesimama kwenye taarifa nyeti' : 'Coach paused on protected fields'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {id === 'copilot' && (
          <div className="p-4">
            <div className="app-panel overflow-hidden rounded-xl">
              <div className="flex items-center justify-between border-b border-black/[0.06] px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#090d1c]">
                  <MuongozoLogo size={16} />
                  Copilot
                </span>
                <Chip tone="neutral">muongozo.js</Chip>
              </div>
              <div className="space-y-3 p-3.5">
                <div className="flex items-center gap-2 rounded-full border border-black/10 bg-[#f7f7f9] px-3 py-2 text-xs text-[#090d1c]">
                  <span className="text-[#8a8699]">{isSw ? 'Nataka…' : 'I want to…'}</span>
                  <span className="font-medium">&ldquo;Nataka kuandaa taarifa ya mwezi&rdquo;</span>
                </div>
                <div className="rounded-xl border border-[#f5b301]/40 bg-[#fffdf5] p-3">
                  <div className="flex items-center justify-between">
                    <Chip tone="sun">{isSw ? 'Mwongozo uliopatikana · v2' : 'Matched guide · v2'}</Chip>
                    <span className="text-[10px] font-semibold text-[#8a6200]">5 {isSw ? 'hatua' : 'steps'}</span>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-[#090d1c]">
                    {isSw ? 'Kuandaa na kuhifadhi rasimu ya taarifa' : 'Prepare & save monthly progress draft'}
                  </div>
                  <ol className="mt-2 space-y-1.5">
                    {[
                      isSw ? 'Fungua Reports' : 'Open Reports',
                      isSw ? 'Chagua mwezi' : 'Choose the month',
                      isSw ? 'Hifadhi rasimu' : 'Save draft',
                    ].map((s, i) => (
                      <li key={s} className="flex items-center gap-2 text-xs text-[#565068]">
                        <span className="flex h-4 w-4 items-center justify-center rounded-full border border-black/10 bg-white text-[9px] font-semibold text-[#090d1c]">
                          {i + 1}
                        </span>
                        {s}
                      </li>
                    ))}
                  </ol>
                  <div className="mt-3 flex items-center justify-between border-t border-[#f5b301]/25 pt-2.5">
                    <span className="text-[10px] text-[#8a8699]">
                      {isSw ? 'Hujibu "Kwa nini 42?"' : 'Answers "Kwa nini 42?"'}
                    </span>
                    <span className="btn pill-sun btn-sm pointer-events-none">
                      <Play className="h-3 w-3" />
                      {isSw ? 'Anza mwongozo' : 'Start guide'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {id === 'knowledge' && (
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div className="space-y-3 p-4">
              <div className="ml-auto w-fit max-w-full rounded-2xl rounded-br-md bg-[#090d1c] px-3 py-1.5 text-xs text-[#f4f1ea]">
                Ninawezaje kuona rekodi ya mzigo wa Moshi?
              </div>
              <div className="app-panel rounded-xl p-3.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#090d1c]">
                    <BookOpen className="h-3.5 w-3.5 text-[#0c7c72]" />
                    {isSw ? 'Jibu lenye chanzo' : 'Cited answer'}
                  </span>
                  <Chip tone="lake">
                    <ShieldCheck className="h-2.5 w-2.5" />
                    {isSw ? 'Imeidhinishwa' : 'Approved'}
                  </Chip>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#090d1c]">
                  {isSw
                    ? 'Fungua Daftari la Safari, chagua kituo cha Moshi, kisha kagua katoni 42 kabla ya kuthibitisha.'
                    : 'Open the Dispatch register, filter by Moshi depot, and verify the 42-carton count before signing off.'}
                </p>
                <div className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-[#f6f6f8] px-2.5 py-1.5 font-mono text-[10px] text-[#565068]">
                  <FileText className="h-3 w-3" />
                  SOP-Dispatch.pdf · §3.2
                </div>
              </div>
            </div>
            <div className="app-side border-l-0 border-t border-black/[0.08] p-4 sm:border-l sm:border-t-0" style={{ borderRight: 0 }}>
              <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8699]">
                {isSw ? 'Vyanzo vilivyoidhinishwa' : 'Approved sources'}
              </div>
              <div className="mt-2 space-y-1.5">
                {[
                  ['SOP-Dispatch.pdf', isSw ? 'Imeidhinishwa' : 'Approved'],
                  ['Leave-Policy.docx', isSw ? 'Imeidhinishwa' : 'Approved'],
                  ['Warehouse-FAQ.md', isSw ? 'Inasubiri' : 'Pending'],
                ].map(([f, s]) => (
                  <div key={f} className="app-panel flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px]">
                    <span className="truncate font-medium text-[#090d1c]">{f}</span>
                    <span className={s === 'Pending' || s === 'Inasubiri' ? 'text-[#8a6200]' : 'text-[#0c7c72]'}>{s}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-lg border border-[#c4234c]/20 bg-[#fff1f4] px-2.5 py-2 text-[10px] leading-snug text-[#c4234c]">
                {isSw ? 'Mada isiyo na chanzo: hukataa na kupeleka kwa Msaada.' : 'Uncovered topic: refuses and escalates to Support.'}
              </div>
            </div>
          </div>
        )}

        {id === 'studio' && (
          <div>
            <div className="flex items-center justify-between border-b border-black/[0.08] bg-white px-4 py-2.5">
              <span className="text-xs font-semibold text-[#090d1c]">Studio · Teach Muongozo</span>
              <Chip tone="neutral">{isSw ? 'Hadi hatua 12' : 'Up to 12 steps'}</Chip>
            </div>
            <div className="p-4">
              <div className="app-panel overflow-hidden rounded-xl">
                <div className="grid grid-cols-[minmax(0,1.3fr)_auto_auto] gap-3 border-b border-black/[0.06] bg-[#f7f7f9] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8699]">
                  <span>{isSw ? 'Mwongozo' : 'Guide'}</span>
                  <span>{isSw ? 'Hatua' : 'Steps'}</span>
                  <span className="w-[104px] text-right">{isSw ? 'Hali' : 'Status'}</span>
                </div>
                {[
                  { name: 'Hanki Warehouse', steps: 8, pct: 100, status: 'Published · v3', tone: 'lake' as const },
                  { name: 'Stock lookup', steps: 5, pct: 60, status: 'In review · v1', tone: 'sun' as const },
                  { name: 'Dispatch register', steps: 6, pct: 45, status: 'Control changed', tone: 'hib' as const },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="grid grid-cols-[minmax(0,1.3fr)_auto_auto] items-center gap-3 border-b border-black/[0.06] px-3.5 py-2.5 text-xs last:border-b-0"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-[#090d1c]">{row.name}</div>
                      <div className="mt-1.5 max-w-[160px]">
                        <Meter pct={row.pct} tone={row.tone === 'hib' ? '#ff5d7a' : row.tone === 'sun' ? '#f5b301' : '#0c7c72'} />
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-[#565068]">{row.steps} / 12</span>
                    <span className="flex w-[104px] justify-end">
                      <Chip tone={row.tone}>{row.status}</Chip>
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[#8a8699]">
                  {isSw ? 'Maelezo ya EN + SW · toa .html' : 'EN + SW cues · exports standalone .html'}
                </span>
                <div className="flex gap-2">
                  <span className="btn pill-silver btn-sm pointer-events-none">
                    <Play className="h-3 w-3" />
                    {isSw ? 'Jaribu' : 'Rehearse'}
                  </span>
                  <span className="btn pill-sun btn-sm pointer-events-none">{isSw ? 'Chapisha' : 'Publish'}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function HelpCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </svg>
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
        className="mx-auto flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-black/10 bg-white/80 p-1 shadow-[inset_0_1px_2px_rgba(9,13,28,0.05)]"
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
                'btn btn-md ' +
                (selected ? 'pill-sun' : 'border border-transparent bg-transparent text-[#565068] hover:text-[#090d1c]')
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
          <p className="mt-3 text-sm leading-relaxed text-[#565068]">{t(lang, active.summary)}</p>

          <ul className="mt-5 space-y-2 text-sm text-[#090d1c]">
            {active.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f5b301]" />
                <span className="text-[#565068]">{t(lang, b)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <Link href={active.route} className="btn pill-silver btn-lg">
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
