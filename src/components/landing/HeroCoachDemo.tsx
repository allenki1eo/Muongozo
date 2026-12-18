'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Check,
  ChevronRight,
  Eye,
  FolderOpen,
  HelpCircle,
  LayoutGrid,
  Lock,
  ReceiptText,
  RotateCcw,
  Search,
  Settings,
} from 'lucide-react';
import { MuongozoLogo } from '../MuongozoLogo';
import type { Lang } from './copy';

type StepIndex = 0 | 1 | 2 | 3;

interface RecoveryMsg {
  en: string;
  sw: string;
}

const STEPS = [
  {
    en: {
      title: 'Open Records',
      cue: 'Click Records in Hanki Desk to view monthly payment entries.',
      why: 'Receipts live under Records rather than summary Reports.',
    },
    sw: {
      title: 'Fungua Records',
      cue: 'Bofya Records kwenye Hanki Desk ili kuona malipo ya kila mwezi.',
      why: 'Risiti huhifadhiwa chini ya Records na si kwenye muhtasari wa Reports.',
    },
  },
  {
    en: {
      title: 'Pick November 2026',
      cue: 'Open the November 2026 row to inspect its payment receipt.',
      why: 'Each month has its own payment reference. Verify the period first.',
    },
    sw: {
      title: 'Chagua Novemba 2026',
      cue: 'Fungua mstari wa Novemba 2026 ili kukagua risiti yake ya malipo.',
      why: 'Kila mwezi una namba yake ya kumbukumbu. Hakikisha mwezi sahihi kwanza.',
    },
  },
  {
    en: {
      title: 'Open the receipt',
      cue: 'Click Open receipt. Protected account fields stay paused automatically.',
      why: 'Sensitive fields stay yours; Muongozo only highlights owner-marked controls.',
    },
    sw: {
      title: 'Fungua risiti',
      cue: 'Bofya Open receipt. Taarifa nyeti za akaunti hubaki zimesimamishwa.',
      why: 'Taarifa nyeti hubaki kwako; Muongozo huangazia vitufe vilivyoidhinishwa pekee.',
    },
  },
] as const;

function Lights() {
  return (
    <div className="flex items-center gap-2">
      <span className="h-3 w-3 rounded-full bg-[#ff5f57] ring-1 ring-black/10" />
      <span className="h-3 w-3 rounded-full bg-[#febc2e] ring-1 ring-black/10" />
      <span className="h-3 w-3 rounded-full bg-[#28c840] ring-1 ring-black/10" />
    </div>
  );
}

function PaidChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#0c7c72]/20 bg-[#ecfdf9] px-2 py-0.5 text-[10px] font-semibold text-[#0c7c72]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#0c7c72]" />
      {label}
    </span>
  );
}

export function HeroCoachDemo({ lang }: { lang: Lang }) {
  const [step, setStep] = useState<StepIndex>(0);
  const [recovery, setRecovery] = useState<RecoveryMsg | null>(null);
  const [showWhy, setShowWhy] = useState(false);
  const [highlight, setHighlight] = useState(true);

  const isSw = lang === 'sw';
  const done = step === 3;
  const activeStep = done ? null : STEPS[step];

  function reset() {
    setStep(0);
    setRecovery(null);
    setShowWhy(false);
    setHighlight(true);
  }

  function handleChoice(choice: 'reports' | 'records' | 'oct' | 'nov' | 'receipt') {
    if (done) return;
    if (step === 0) {
      if (choice === 'reports') {
        setRecovery({
          en: 'You opened Reports, which only shows totals. Return to Records for individual receipts.',
          sw: 'Umefungua Reports, ambayo huonyesha jumla pekee. Rudi kwenye Records kupata risiti.',
        });
        setHighlight(true);
        return;
      }
      if (choice === 'records') {
        setRecovery(null);
        setShowWhy(false);
        setStep(1);
        return;
      }
    }
    if (step === 1) {
      if (choice === 'oct') {
        setRecovery({
          en: 'October 2026 was selected. Return to the list and open November 2026 instead.',
          sw: 'Umechagua Oktoba 2026. Rudi kwenye orodha kisha fungua Novemba 2026 badala yake.',
        });
        setHighlight(true);
        return;
      }
      if (choice === 'nov') {
        setRecovery(null);
        setShowWhy(false);
        setStep(2);
        return;
      }
    }
    if (step === 2 && choice === 'receipt') {
      setRecovery(null);
      setShowWhy(false);
      setStep(3);
    }
  }

  const crumb =
    step === 0
      ? isSw
        ? 'Workspace'
        : 'Workspace'
      : step === 1
        ? isSw
          ? 'Records / Malipo'
          : 'Records / Payments'
        : step === 2
          ? isSw
            ? 'Records / Novemba 2026'
            : 'Records / November 2026'
          : isSw
            ? 'Records / Novemba 2026 / Risiti'
            : 'Records / November 2026 / Receipt';

  const nav = [
    { key: 'overview', icon: LayoutGrid, label: isSw ? 'Muhtasari' : 'Overview', active: false },
    { key: 'reports', icon: BarChart3, label: 'Reports', active: false },
    { key: 'records', icon: FolderOpen, label: 'Records', active: step >= 1 },
    { key: 'receipts', icon: ReceiptText, label: isSw ? 'Risiti' : 'Receipts', active: step === 3 },
    { key: 'settings', icon: Settings, label: isSw ? 'Mipangilio' : 'Settings', active: false },
  ];

  const targetBadge = (label: string) => (
    <span className="btn pill-lake btn-sm pointer-events-none">{label}</span>
  );

  return (
    <div className="os-window overflow-hidden rounded-2xl">
      {/* Window chrome */}
      <div className="app-chrome flex items-center justify-between gap-3 px-4 py-2.5">
        <Lights />
        <div className="flex min-w-0 items-center gap-2 truncate text-xs font-medium text-[#3b3750]">
          <span className="font-semibold text-[#090d1c]">Hanki Desk</span>
          <span className="text-[#b7b3c9]">/</span>
          <span className="truncate">{crumb}</span>
        </div>
        <button type="button" onClick={reset} className="btn pill-silver btn-sm">
          <RotateCcw className="h-3 w-3" />
          {isSw ? 'Upya' : 'Reset'}
        </button>
      </div>

      <div className="grid grid-cols-1 bg-white lg:grid-cols-[168px_minmax(0,1fr)_300px]">
        {/* App sidebar */}
        <aside className="app-side hidden flex-col gap-1 px-3 py-4 lg:flex">
          <div className="mb-3 flex items-center gap-2 px-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#090d1c] text-[11px] font-bold text-[#f5b301]">
              H
            </span>
            <span className="text-xs font-semibold text-[#090d1c]">Hanki Desk</span>
          </div>
          {nav.map((n) => {
            const Icon = n.icon;
            return (
              <div
                key={n.key}
                className={
                  'flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs ' +
                  (n.active
                    ? 'bg-white font-semibold text-[#090d1c] shadow-[0_1px_2px_rgba(9,13,28,0.08)] ring-1 ring-black/[0.06]'
                    : 'text-[#565068]')
                }
              >
                <Icon className={'h-3.5 w-3.5 ' + (n.active ? 'text-[#0c7c72]' : '')} />
                {n.label}
              </div>
            );
          })}
          <div className="mt-auto rounded-lg border border-black/[0.06] bg-white/70 px-2.5 py-2 text-[10px] leading-snug text-[#565068]">
            <div className="font-semibold text-[#090d1c]">{isSw ? 'Kipindi' : 'Fiscal period'}</div>
            {isSw ? 'Jul 2026 – Jun 2027' : 'Jul 2026 – Jun 2027'}
          </div>
        </aside>

        {/* App main */}
        <div className="min-w-0 border-black/[0.08] lg:border-r">
          <div className="flex items-center justify-between gap-3 border-b border-black/[0.08] px-4 py-2.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-1.5 truncate text-xs text-[#565068]">
              <span>Hanki Desk</span>
              <ChevronRight className="h-3 w-3" />
              <span className="truncate font-medium text-[#090d1c]">{crumb}</span>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#f6f6f8] px-2.5 py-1 text-[11px] text-[#8a8699]">
                <Search className="h-3 w-3" />
                {isSw ? 'Tafuta' : 'Search'}
              </span>
              <Bell className="h-3.5 w-3.5 text-[#8a8699]" />
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8699]">
                  {isSw ? 'Malipo na daftari' : 'Payments & ledger'}
                </div>
                <div className="mt-0.5 text-lg font-semibold tracking-[-0.02em] text-[#090d1c]">
                  {step === 0 && (isSw ? 'Chagua sehemu ya malipo' : 'Choose where payments live')}
                  {step === 1 && (isSw ? 'Rekodi za malipo ya mwezi' : 'Monthly payment records')}
                  {step === 2 && (isSw ? 'Malipo ya Novemba 2026' : 'November 2026 payment')}
                  {step === 3 && (isSw ? 'Risiti imefunguliwa' : 'Receipt opened')}
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#c4234c]/20 bg-[#fff1f4] px-2.5 py-1 text-[11px] font-medium text-[#c4234c]">
                <Lock className="h-3 w-3" />
                {isSw ? 'Faragha iko hai' : 'Privacy stop'}
              </span>
            </div>

            {step === 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  data-demo-choice="reports"
                  onClick={() => handleChoice('reports')}
                  className={
                    'flex flex-col rounded-xl border bg-white p-4 text-left transition hover:border-black/20 hover:shadow-sm ' +
                    (recovery && recovery.en.startsWith('You opened Reports')
                      ? 'border-[#c4234c]/50 ring-2 ring-[#ff5d7a]/30'
                      : 'border-black/10')
                  }
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f3f3f6] text-[#565068]">
                      <BarChart3 className="h-4 w-4" />
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#b7b3c9]" />
                  </div>
                  <div className="mt-3 text-sm font-semibold text-[#090d1c]">Reports</div>
                  <div className="mt-0.5 text-xs text-[#565068]">
                    {isSw ? 'Muhtasari wa mapato ya mwezi' : 'Monthly summaries'}
                  </div>
                  <div className="mt-3 border-t border-black/[0.06] pt-2 text-[11px] text-[#8a8699]">
                    {isSw ? 'Jumla pekee, bila risiti' : 'Totals only, no individual receipts'}
                  </div>
                </button>

                <button
                  type="button"
                  data-demo-choice="records"
                  onClick={() => handleChoice('records')}
                  className={
                    'relative flex flex-col rounded-xl border p-4 text-left transition ' +
                    (highlight
                      ? 'border-[#0c7c72] bg-[#f3fdfb] shadow-[0_0_0_4px_rgba(61,222,200,0.22)]'
                      : 'border-black/10 bg-white hover:border-black/20 hover:shadow-sm')
                  }
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#dcfaf4] text-[#0c7c72]">
                      <FolderOpen className="h-4 w-4" />
                    </span>
                    {highlight ? targetBadge(isSw ? 'Bofya hapa' : 'Click here') : <ChevronRight className="h-4 w-4 text-[#b7b3c9]" />}
                  </div>
                  <div className="mt-3 text-sm font-semibold text-[#090d1c]">Records</div>
                  <div className="mt-0.5 text-xs text-[#565068]">
                    {isSw ? 'Rekodi za malipo' : 'Payment ledger'}
                  </div>
                  <div className="mt-3 border-t border-[#0c7c72]/10 pt-2 text-[11px] text-[#565068]">
                    {isSw ? 'Malipo ya kila mwezi na risiti zake' : 'Monthly entries and downloadable receipts'}
                  </div>
                </button>
              </div>
            )}

            {step === 1 && (
              <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
                <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] gap-3 border-b border-black/[0.08] bg-[#f7f7f9] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8699] sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto_auto]">
                  <span>{isSw ? 'Kipindi' : 'Period'}</span>
                  <span className="hidden sm:block">{isSw ? 'Kumbukumbu' : 'Reference'}</span>
                  <span>{isSw ? 'Kiasi' : 'Amount'}</span>
                  <span className="text-right">{isSw ? 'Hali' : 'Status'}</span>
                </div>
                {[
                  { key: 'nov' as const, period: isSw ? 'Novemba 2026' : 'November 2026', ref: 'HD-2026-11-048', amt: 'TZS 2,150,000', date: '30 Nov 2026' },
                  { key: 'oct' as const, period: isSw ? 'Oktoba 2026' : 'October 2026', ref: 'HD-2026-10-041', amt: 'TZS 1,840,000', date: '31 Oct 2026' },
                ].map((row) => {
                  const isTarget = row.key === 'nov';
                  const wrong = row.key === 'oct' && recovery && recovery.en.startsWith('October');
                  return (
                    <button
                      key={row.key}
                      type="button"
                      data-demo-choice={row.key}
                      onClick={() => handleChoice(row.key)}
                      className={
                        'grid w-full grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] items-center gap-3 border-b border-black/[0.06] px-4 py-3 text-left transition last:border-b-0 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto_auto] ' +
                        (isTarget && highlight
                          ? 'bg-[#f3fdfb] shadow-[inset_0_0_0_2px_#0c7c72]'
                          : wrong
                            ? 'bg-[#fff1f4]'
                            : 'hover:bg-[#fafafa]')
                      }
                    >
                      <span className="min-w-0">
                        <span className="block whitespace-nowrap text-sm font-semibold text-[#090d1c]">{row.period}</span>
                        <span className="block text-[11px] text-[#8a8699]">{row.date}</span>
                      </span>
                      <span className="hidden font-mono text-xs text-[#565068] sm:block">{row.ref}</span>
                      <span className="font-mono text-xs text-[#090d1c]">{row.amt}</span>
                      <span className="text-right">
                        <PaidChip label={isSw ? 'Imelipwa' : 'Paid'} />
                      </span>
                    </button>
                  );
                })}
                <div className="flex items-center justify-between bg-[#fafafa] px-4 py-2 text-[11px] text-[#8a8699]">
                  <span>{isSw ? 'Rekodi 2' : '2 records'}</span>
                  <span className="font-mono">FY 2026/27</span>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
                <div className="flex items-center justify-between border-b border-black/[0.08] px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fff6db] text-[#8a6200]">
                      <ReceiptText className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#090d1c]">
                        {isSw ? 'Malipo ya Novemba 2026' : 'November 2026 payment'}
                      </div>
                      <div className="text-[11px] text-[#8a8699]">30 Nov 2026</div>
                    </div>
                  </div>
                  <PaidChip label={isSw ? 'Imelipwa' : 'Paid'} />
                </div>
                <dl className="divide-y divide-black/[0.06] text-xs">
                  <div className="flex items-center justify-between px-4 py-2.5">
                    <dt className="text-[#565068]">{isSw ? 'Kumbukumbu' : 'Reference'}</dt>
                    <dd className="font-mono font-medium text-[#090d1c]">HD-2026-11-048</dd>
                  </div>
                  <div className="flex items-center justify-between px-4 py-2.5">
                    <dt className="text-[#565068]">{isSw ? 'Kiasi' : 'Amount'}</dt>
                    <dd className="font-mono font-medium text-[#090d1c]">TZS 2,150,000</dd>
                  </div>
                  <div className="flex items-center justify-between px-4 py-2.5">
                    <dt className="text-[#565068]">{isSw ? 'Akaunti (Imelindwa)' : 'Account (Protected)'}</dt>
                    <dd className="flex items-center gap-1.5 font-mono text-[#565068]">
                      <Lock className="h-3 w-3 text-[#c4234c]" />
                      •••• 4821
                    </dd>
                  </div>
                </dl>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.08] bg-[#fafafa] px-4 py-3">
                  <span className="font-mono text-[11px] text-[#8a8699]">data-mz-control=&quot;receipt&quot;</span>
                  <button
                    type="button"
                    data-demo-choice="receipt"
                    onClick={() => handleChoice('receipt')}
                    className={
                      'btn pill-sun btn-md ' +
                      (highlight ? 'shadow-[0_0_0_3px_#fff,0_0_0_5px_#0c7c72]' : '')
                    }
                  >
                    <ReceiptText className="h-3.5 w-3.5" />
                    Open receipt
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div
                data-demo-complete="true"
                className="overflow-hidden rounded-xl border border-[#0c7c72]/25 bg-white"
              >
                <div className="flex items-center gap-2.5 border-b border-[#0c7c72]/15 bg-[#f3fdfb] px-4 py-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0c7c72] text-white">
                    <Check className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0c7c72]">
                      {isSw ? 'Imekamilika' : 'Workflow complete'}
                    </div>
                    <div className="font-mono text-[11px] text-[#565068]">HD-2026-11-048 · TZS 2,150,000</div>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-sm leading-relaxed text-[#090d1c]">
                    {isSw
                      ? 'Umefungua risiti ya Novemba 2026 bila kupoteza udhibiti wa taarifa zako.'
                      : 'You opened the November 2026 receipt while keeping full control of protected fields.'}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <Link href="/live" className="btn pill-sun btn-md">
                      {isSw ? 'Fungua Hanki Desk kamili' : 'Open full Hanki Desk'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button type="button" onClick={reset} className="btn pill-silver btn-md">
                      <RotateCcw className="h-3.5 w-3.5" />
                      {isSw ? 'Rudia' : 'Replay'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Muongozo Coach panel */}
        <div className="flex flex-col justify-between border-t border-black/[0.08] bg-[#fbfbfc] p-4 sm:p-5 lg:border-t-0">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MuongozoLogo size={24} />
                <span className="text-sm font-semibold tracking-tight text-[#090d1c]">muongozo coach</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#0c7c72]/20 bg-[#ecfdf9] px-2 py-0.5 text-[10px] font-semibold text-[#0c7c72]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0c7c72]" />
                {isSw ? 'Ndani ya kifaa' : 'On-device'}
              </span>
            </div>

            {/* Step progress */}
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {[0, 1, 2].map((i) => (
                <div key={i}>
                  <div
                    className={
                      'h-1 rounded-full ' +
                      (done || i < step ? 'bg-[#0c7c72]' : i === step ? 'bg-[#f5b301]' : 'bg-black/10')
                    }
                  />
                  <div className="mt-1 truncate text-[10px] text-[#8a8699]">
                    {isSw ? STEPS[i].sw.title : STEPS[i].en.title}
                  </div>
                </div>
              ))}
            </div>

            {activeStep ? (
              <div className="mt-4 space-y-3">
                <div className="app-panel rounded-xl p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#8a6200]">
                      {isSw ? activeStep.sw.title : activeStep.en.title}
                    </span>
                    <span className="font-mono text-[10px] text-[#8a8699]">
                      {(isSw ? 'Hatua ' : 'Step ') + (step + 1) + ' / 3'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#090d1c]">
                    {isSw ? activeStep.sw.cue : activeStep.en.cue}
                  </p>
                </div>

                {recovery && (
                  <div
                    data-demo-recovery="true"
                    className="rounded-xl border border-[#c4234c]/25 bg-[#fff1f4] p-3.5 text-xs leading-relaxed text-[#090d1c]"
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-[#c4234c]">
                      <RotateCcw className="h-3 w-3" />
                      {isSw ? 'Marekebisho ya hatua' : 'Wrong-turn recovery'}
                    </div>
                    <p className="mt-1">{isSw ? recovery.sw : recovery.en}</p>
                  </div>
                )}

                {showWhy && (
                  <div className="rounded-xl border border-[#f5b301]/40 bg-[#fffbeb] p-3.5 text-xs leading-relaxed text-[#090d1c]">
                    <div className="font-semibold text-[#8a6200]">{isSw ? 'Kwa nini?' : 'Why this step?'}</div>
                    <p className="mt-1">{isSw ? activeStep.sw.why : activeStep.en.why}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={showWhy}
                    onClick={() => setShowWhy((v) => !v)}
                    className={'btn btn-sm ' + (showWhy ? 'pill-lake' : 'pill-silver')}
                  >
                    <HelpCircle className="h-3 w-3" />
                    {isSw ? 'Kwa nini?' : 'Why?'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={highlight}
                    onClick={() => setHighlight((v) => !v)}
                    className={'btn btn-sm ' + (highlight ? 'pill-lake' : 'pill-silver')}
                  >
                    <Eye className="h-3 w-3" />
                    {isSw ? 'Nionyeshe' : 'Show me'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-[#0c7c72]/20 bg-[#f3fdfb] p-3.5 text-sm leading-relaxed text-[#090d1c]">
                {isSw
                  ? 'Hatua zote 3 zimehakikiwa. Hali ya Solo chuoni hurudia zoezi bila alama za msaada.'
                  : 'All 3 steps verified. Solo mode in Academy repeats this task with fresh data and no highlights.'}
              </div>
            )}
          </div>

          <div className="mt-5 border-t border-black/[0.08] pt-3 text-xs text-[#8a8699]">
            {isSw
              ? 'Jaribu kubofya Reports au Oktoba uone marekebisho ya papo hapo.'
              : 'Try clicking Reports or October to see instant wrong-turn recovery.'}
          </div>
        </div>
      </div>
    </div>
  );
}
