'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronRight,
  Eye,
  HelpCircle,
  Lock,
  ReceiptText,
  RotateCcw,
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
    target: 'records',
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
    target: 'nov',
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
    target: 'receipt',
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

  const progressPct = done ? 100 : Math.round(((step + 1) / 3) * 100);

  return (
    <div className="os-window overflow-hidden rounded-2xl">
      {/* Classic desktop window title bar */}
      <div className="flex items-center justify-between gap-3 border-b border-black/10 bg-gradient-to-b from-[#f8f8f9] to-[#ececef] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57] ring-1 ring-black/10" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e] ring-1 ring-black/10" />
          <span className="h-3 w-3 rounded-full bg-[#28c840] ring-1 ring-black/10" />
        </div>

        <div className="truncate font-mono text-xs text-[#565068]">
          Hanki Desk —{' '}
          {step === 0
            ? 'workspace'
            : step === 1
              ? 'records / payments'
              : step === 2
                ? 'records / nov-2026'
                : 'receipt verified'}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 sm:flex">
            <span className="font-mono text-[11px] font-medium text-[#0c7c72]">
              {done
                ? isSw
                  ? 'Tayari'
                  : 'Done'
                : (step + 1) + ' / 3'}
            </span>
            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-black/10">
              <div
                className="h-full bg-[#0c7c72] transition-all duration-300"
                style={{ width: progressPct + '%' }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-md border border-black/10 bg-white px-2 py-1 text-[11px] font-medium text-[#565068] transition hover:text-[#090d1c]"
          >
            <RotateCcw className="h-3 w-3" />
            {isSw ? 'Upya' : 'Reset'}
          </button>
        </div>
      </div>

      {/* Window body: Hanki Desk portal + floating Muongozo coach */}
      <div className="grid grid-cols-1 bg-[#fbfbfc] lg:grid-cols-12">
        <div className="border-b border-black/10 p-5 sm:p-7 lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#565068]">
                {isSw ? 'Mfumo Hai · Hanki Desk' : 'Live Portal · Hanki Desk'}
              </div>
              <div className="mt-0.5 text-lg font-semibold tracking-tight text-[#090d1c]">
                {step === 0 && (isSw ? 'Chagua sehemu ya malipo' : 'Payments & Ledger')}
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
            <div className="space-y-3">
              <button
                type="button"
                data-demo-choice="reports"
                onClick={() => handleChoice('reports')}
                className="flex w-full items-center justify-between rounded-xl border border-black/10 bg-white px-4 py-3.5 text-left transition hover:border-black/20 hover:bg-[#f7f7f9]"
              >
                <div>
                  <div className="text-sm font-semibold text-[#090d1c]">
                    {isSw ? 'Reports · Muhtasari wa mapato' : 'Reports · Monthly summaries'}
                  </div>
                  <div className="mt-0.5 text-xs text-[#565068]">
                    {isSw
                      ? 'Jumla ya mwezi bila risiti za mtu mmoja mmoja'
                      : 'Aggregated totals without individual receipts'}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#565068]" />
              </button>

              <button
                type="button"
                data-demo-choice="records"
                onClick={() => handleChoice('records')}
                className={
                  'relative flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left transition ' +
                  (highlight
                    ? 'border-[#0c7c72] bg-[#ecfdf9] ring-2 ring-[#3ddec8]/60'
                    : 'border-black/10 bg-white hover:border-black/20 hover:bg-[#f7f7f9]')
                }
              >
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#090d1c]">
                    <span>{isSw ? 'Records · Rekodi za malipo' : 'Records · Payment ledger'}</span>
                    {highlight && (
                      <span className="rounded-full bg-[#0c7c72] px-2 py-0.5 text-[10px] font-semibold text-white">
                        {isSw ? 'Bofya hapa' : 'Click here'}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs text-[#565068]">
                    {isSw
                      ? 'Orodha ya malipo ya kila mwezi na risiti zake'
                      : 'Monthly payment entries and downloadable receipts'}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#0c7c72]" />
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
              <div className="grid grid-cols-12 border-b border-black/10 bg-[#f6f6f8] px-4 py-2 text-[11px] font-medium uppercase tracking-wider text-[#565068]">
                <span className="col-span-5">{isSw ? 'Mwezi' : 'Period'}</span>
                <span className="col-span-4">{isSw ? 'Kiasi' : 'Amount'}</span>
                <span className="col-span-3 text-right">{isSw ? 'Hali' : 'Status'}</span>
              </div>

              <button
                type="button"
                data-demo-choice="oct"
                onClick={() => handleChoice('oct')}
                className="grid w-full grid-cols-12 items-center border-b border-black/10 px-4 py-3.5 text-left text-sm transition hover:bg-[#f7f7f9]"
              >
                <span className="col-span-5 font-medium text-[#090d1c]">
                  {isSw ? 'Oktoba 2026' : 'October 2026'}
                </span>
                <span className="col-span-4 font-mono text-xs text-[#565068]">TZS 1,840,000</span>
                <span className="col-span-3 text-right text-xs text-[#565068]">
                  {isSw ? 'Imelipwa' : 'Paid'}
                </span>
              </button>

              <button
                type="button"
                data-demo-choice="nov"
                onClick={() => handleChoice('nov')}
                className={
                  'grid w-full grid-cols-12 items-center px-4 py-3.5 text-left text-sm transition ' +
                  (highlight ? 'bg-[#ecfdf9] ring-2 ring-inset ring-[#0c7c72]' : 'hover:bg-[#f7f7f9]')
                }
              >
                <span className="col-span-5 flex items-center gap-2 font-semibold text-[#090d1c]">
                  <span>{isSw ? 'Novemba 2026' : 'November 2026'}</span>
                  {highlight && (
                    <span className="rounded-full bg-[#0c7c72] px-2 py-0.5 text-[10px] font-semibold text-white">
                      {isSw ? 'Lengo' : 'Next'}
                    </span>
                  )}
                </span>
                <span className="col-span-4 font-mono text-xs text-[#090d1c]">TZS 2,150,000</span>
                <span className="col-span-3 text-right text-xs font-medium text-[#0c7c72]">
                  {isSw ? 'Imelipwa' : 'Paid'}
                </span>
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 rounded-xl border border-black/10 bg-white p-4">
              <div className="grid grid-cols-2 gap-4 border-b border-black/10 pb-4 text-xs">
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[#565068]">
                    {isSw ? 'Kumbukumbu' : 'Reference'}
                  </div>
                  <div className="mt-1 font-mono text-sm font-medium text-[#090d1c]">HD-2026-11-048</div>
                </div>
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[#565068]">
                    {isSw ? 'Akaunti (Imelindwa)' : 'Account (Protected)'}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 font-mono text-sm text-[#565068]">
                    <Lock className="h-3.5 w-3.5 text-[#c4234c]" />
                    <span>•••• 4821</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs text-[#565068]">
                  data-mz-control=&quot;receipt&quot;
                </span>
                <button
                  type="button"
                  data-demo-choice="receipt"
                  onClick={() => handleChoice('receipt')}
                  className={
                    'pill-sun inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ' +
                    (highlight ? 'ring-2 ring-[#0c7c72] ring-offset-2' : '')
                  }
                >
                  <ReceiptText className="h-4 w-4" />
                  Open receipt
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div
              data-demo-complete="true"
              className="rounded-xl border border-[#0c7c72]/30 bg-[#ecfdf9] p-5"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0c7c72]">
                {isSw ? 'Imekamilika · HD-2026-11-048' : 'Complete · HD-2026-11-048'}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#090d1c]">
                {isSw
                  ? 'Umefungua risiti ya Novemba 2026 bila kupoteza udhibiti wa taarifa zako.'
                  : 'You opened the November 2026 receipt while keeping full control of protected fields.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Link
                  href="/live"
                  className="pill-sun inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition"
                >
                  {isSw ? 'Fungua Hanki Desk kamili' : 'Open full Hanki Desk'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={reset}
                  className="pill-silver rounded-full px-3.5 py-1.5 text-xs font-medium transition"
                >
                  {isSw ? 'Rudia' : 'Replay'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right pane: Muongozo floating buddy coach */}
        <div className="flex flex-col justify-between bg-white p-5 sm:p-7 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <div className="flex items-center gap-2">
                <MuongozoLogo size={24} />
                <span className="text-sm font-semibold tracking-tight text-[#090d1c]">
                  muongozo coach
                </span>
              </div>
              <span className="rounded-full bg-[#ecfdf9] px-2.5 py-0.5 text-[11px] font-medium text-[#0c7c72]">
                {isSw ? 'Ndani ya kifaa' : 'On-device'}
              </span>
            </div>

            {activeStep ? (
              <div className="mt-4 space-y-3.5">
                <div>
                  <div className="text-xs font-semibold text-[#8a6200]">
                    {isSw ? activeStep.sw.title : activeStep.en.title}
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
                    <div className="font-semibold text-[#c4234c]">
                      {isSw ? 'Marekebisho ya hatua' : 'Wrong-turn recovery'}
                    </div>
                    <p className="mt-1">{isSw ? recovery.sw : recovery.en}</p>
                  </div>
                )}

                {showWhy && (
                  <div className="rounded-xl border border-black/10 bg-[#f6f6f8] p-3.5 text-xs leading-relaxed text-[#090d1c]">
                    <div className="font-semibold text-[#0c7c72]">
                      {isSw ? 'Kwa nini?' : 'Why this step?'}
                    </div>
                    <p className="mt-1">{isSw ? activeStep.sw.why : activeStep.en.why}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowWhy((v) => !v)}
                    className={
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ' +
                      (showWhy
                        ? 'border-[#0c7c72] bg-[#ecfdf9] text-[#0c7c72]'
                        : 'border-black/15 bg-white text-[#565068] hover:text-[#090d1c]')
                    }
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    {isSw ? 'Kwa nini?' : 'Why?'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHighlight((v) => !v)}
                    className={
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ' +
                      (highlight
                        ? 'border-[#0c7c72] bg-[#ecfdf9] text-[#0c7c72]'
                        : 'border-black/15 bg-white text-[#565068] hover:text-[#090d1c]')
                    }
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {isSw ? 'Nionyeshe' : 'Show me'}
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-[#565068]">
                {isSw
                  ? 'Hatua zote 3 zimehakikiwa. Hali ya Solo chuoni hurudia zoezi bila alama za msaada.'
                  : 'All 3 steps verified. Solo mode in Academy repeats this task with fresh data and no highlights.'}
              </p>
            )}
          </div>

          <div className="mt-5 border-t border-black/10 pt-3 text-xs text-[#565068]">
            {isSw
              ? 'Jaribu kubofya Reports au Oktoba uone marekebisho ya papo hapo.'
              : 'Try clicking Reports or October to see instant wrong-turn recovery.'}
          </div>
        </div>
      </div>
    </div>
  );
}
