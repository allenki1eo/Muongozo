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
      cue: 'Select Records in the Hanki Desk workspace to view monthly payment entries.',
      why: 'Monthly payment receipts are filed under Records rather than summary Reports.',
    },
    sw: {
      title: 'Fungua Rekodi (Records)',
      cue: 'Chagua Records kwenye menyu ya Hanki Desk ili kuona malipo ya kila mwezi.',
      why: 'Risiti za malipo ya mwezi huhifadhiwa chini ya Records na si kwenye muhtasari wa Reports.',
    },
  },
  {
    target: 'nov',
    en: {
      title: 'Choose November 2026',
      cue: 'Open the November 2026 payment row to inspect its verified receipt.',
      why: 'Each month has its own payment reference. Check the month before opening the receipt.',
    },
    sw: {
      title: 'Chagua Novemba 2026',
      cue: 'Fungua mstari wa malipo wa Novemba 2026 ili kukagua risiti yake halali.',
      why: 'Kila mwezi una namba yake ya kumbukumbu. Hakikisha mwezi sahihi kabla ya kufungua risiti.',
    },
  },
  {
    target: 'receipt',
    en: {
      title: 'Open the receipt',
      cue: 'Select Open receipt. Muongozo pauses automatically on protected account fields.',
      why: 'Sensitive fields stay under your control; Muongozo only highlights owner-marked controls.',
    },
    sw: {
      title: 'Fungua risiti',
      cue: 'Bofya Open receipt. Muongozo husimama kiotomatiki kwenye taarifa nyeti za akaunti.',
      why: 'Taarifa nyeti hubaki chini ya udhibiti wako; Muongozo huangazia vitufe vilivyoidhinishwa pekee.',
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
          en: 'You opened Reports, which only shows totals. Stay here or return to Records to locate individual receipts.',
          sw: 'Umefungua Reports, ambayo huonyesha jumla pekee. Rudi kwenye Records ili kupata risiti za malipo.',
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
    <div className="overflow-hidden rounded-lg border border-hanki-border bg-hanki-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hanki-border bg-hanki-bg/80 px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-hanki-ink">hanki.desk</span>
          <span className="text-hanki-border">/</span>
          <span className="font-mono text-xs text-hanki-sub">
            {step === 0
              ? 'workspace'
              : step === 1
                ? 'records / payments'
                : step === 2
                  ? 'records / nov-2026'
                  : 'records / nov-2026 / receipt'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-hanki-lake">
              {done
                ? isSw
                  ? 'Imekamilika'
                  : 'Completed'
                : isSw
                  ? 'Hatua ' + (step + 1) + ' / 3'
                  : 'Step ' + (step + 1) + ' / 3'}
            </span>
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-hanki-secondary">
              <div
                className="h-full bg-hanki-lake transition-all duration-300"
                style={{ width: progressPct + '%' }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded border border-hanki-border bg-hanki-secondary px-2.5 py-1 font-mono text-[11px] text-hanki-sub transition hover:border-hanki-input hover:text-hanki-ink"
          >
            <RotateCcw className="h-3 w-3" />
            {isSw ? 'Anza upya' : 'Reset'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="border-b border-hanki-border p-5 sm:p-6 lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="mb-5 flex items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-hanki-sub">
                {isSw ? 'Mfumo wa Majaribio · Hanki Desk' : 'Live Host Portal · Hanki Desk'}
              </div>
              <div className="mt-1 text-base font-semibold text-hanki-ink">
                {step === 0 && (isSw ? 'Chagua sehemu ya malipo' : 'Payments & Ledger')}
                {step === 1 && (isSw ? 'Rekodi za malipo ya mwezi' : 'Monthly payment records')}
                {step === 2 && (isSw ? 'Malipo ya Novemba 2026' : 'November 2026 payment')}
                {step === 3 && (isSw ? 'Risiti imefunguliwa' : 'Payment receipt opened')}
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded border border-hanki-border bg-hanki-bg px-2.5 py-1 font-mono text-[11px] text-hanki-sub">
              <Lock className="h-3 w-3 text-hanki-hib" />
              {isSw ? 'Faragha iko hai' : 'Privacy stop'}
            </span>
          </div>

          {step === 0 && (
            <div className="space-y-3">
              <button
                type="button"
                data-demo-choice="reports"
                onClick={() => handleChoice('reports')}
                className="flex w-full items-center justify-between rounded-md border border-hanki-border bg-hanki-bg/70 px-4 py-3.5 text-left transition hover:border-hanki-input hover:bg-hanki-secondary"
              >
                <div>
                  <div className="text-sm font-medium text-hanki-ink">
                    {isSw ? 'Reports · Muhtasari wa mapato' : 'Reports · Monthly summaries'}
                  </div>
                  <div className="mt-0.5 text-xs text-hanki-sub">
                    {isSw
                      ? 'Jumla ya mwezi bila risiti za mtu mmoja mmoja'
                      : 'Aggregated totals without individual receipts'}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-hanki-sub" />
              </button>

              <button
                type="button"
                data-demo-choice="records"
                onClick={() => handleChoice('records')}
                className={
                  'relative flex w-full items-center justify-between rounded-md border px-4 py-3.5 text-left transition ' +
                  (highlight
                    ? 'border-hanki-lake bg-hanki-lake/10 ring-1 ring-hanki-lake/60'
                    : 'border-hanki-border bg-hanki-bg/70 hover:border-hanki-input hover:bg-hanki-secondary')
                }
              >
                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-hanki-ink">
                    <span>{isSw ? 'Records · Rekodi za malipo' : 'Records · Payment ledger'}</span>
                    {highlight && (
                      <span className="rounded bg-hanki-lake px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-hanki-bg">
                        {isSw ? 'Lengo' : 'Target'}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs text-hanki-sub">
                    {isSw
                      ? 'Orodha ya malipo ya kila mwezi na risiti zake'
                      : 'Monthly payment entries and downloadable receipts'}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-hanki-lake" />
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="overflow-hidden rounded-md border border-hanki-border bg-hanki-bg/60">
              <div className="grid grid-cols-12 border-b border-hanki-border px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-hanki-sub">
                <span className="col-span-5">{isSw ? 'Mwezi' : 'Period'}</span>
                <span className="col-span-4">{isSw ? 'Kiasi' : 'Amount'}</span>
                <span className="col-span-3 text-right">{isSw ? 'Hali' : 'Status'}</span>
              </div>

              <button
                type="button"
                data-demo-choice="oct"
                onClick={() => handleChoice('oct')}
                className="grid w-full grid-cols-12 items-center border-b border-hanki-border px-4 py-3.5 text-left text-sm transition hover:bg-hanki-secondary"
              >
                <span className="col-span-5 font-medium text-hanki-ink">
                  {isSw ? 'Oktoba 2026' : 'October 2026'}
                </span>
                <span className="col-span-4 font-mono text-xs text-hanki-sub">TZS 1,840,000</span>
                <span className="col-span-3 text-right font-mono text-xs text-hanki-sub">
                  {isSw ? 'Imelipwa' : 'Paid'}
                </span>
              </button>

              <button
                type="button"
                data-demo-choice="nov"
                onClick={() => handleChoice('nov')}
                className={
                  'grid w-full grid-cols-12 items-center px-4 py-3.5 text-left text-sm transition ' +
                  (highlight
                    ? 'bg-hanki-lake/10 ring-1 ring-inset ring-hanki-lake'
                    : 'hover:bg-hanki-secondary')
                }
              >
                <span className="col-span-5 flex items-center gap-2 font-medium text-hanki-ink">
                  <span>{isSw ? 'Novemba 2026' : 'November 2026'}</span>
                  {highlight && (
                    <span className="rounded bg-hanki-lake px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-hanki-bg">
                      {isSw ? 'Lengo' : 'Target'}
                    </span>
                  )}
                </span>
                <span className="col-span-4 font-mono text-xs text-hanki-ink">TZS 2,150,000</span>
                <span className="col-span-3 text-right font-mono text-xs text-hanki-lake">
                  {isSw ? 'Imelipwa' : 'Paid'}
                </span>
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 rounded-md border border-hanki-border bg-hanki-bg/70 p-4">
              <div className="grid grid-cols-2 gap-4 border-b border-hanki-border pb-4 text-xs">
                <div>
                  <div className="font-mono uppercase tracking-wider text-hanki-sub">
                    {isSw ? 'Kumbukumbu' : 'Reference'}
                  </div>
                  <div className="mt-1 font-mono text-sm text-hanki-ink">HD-2026-11-048</div>
                </div>
                <div>
                  <div className="font-mono uppercase tracking-wider text-hanki-sub">
                    {isSw ? 'Akaunti (Imelindwa)' : 'Account (Protected)'}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 font-mono text-sm text-hanki-sub">
                    <Lock className="h-3.5 w-3.5 text-hanki-hib" />
                    <span>•••• 4821</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono text-xs text-hanki-sub">
                  {isSw
                    ? 'data-mz-control="receipt"'
                    : 'Owner-marked: data-mz-control="receipt"'}
                </div>
                <button
                  type="button"
                  data-demo-choice="receipt"
                  onClick={() => handleChoice('receipt')}
                  className={
                    'inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition ' +
                    (highlight
                      ? 'bg-hanki-sun text-hanki-sunInk ring-2 ring-hanki-lake ring-offset-2 ring-offset-hanki-bg'
                      : 'bg-hanki-sun text-hanki-sunInk hover:brightness-105')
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
              className="rounded-md border border-hanki-lake/50 bg-hanki-lake/10 p-5"
            >
              <div className="font-mono text-xs uppercase tracking-wider text-hanki-lake">
                {isSw ? 'Zoezi limekamilika · HD-2026-11-048' : 'Workflow complete · HD-2026-11-048'}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-hanki-ink">
                {isSw
                  ? 'Umefungua risiti ya Novemba 2026 bila kupoteza udhibiti wa taarifa zako. Jaribu mfumo kamili wa Hanki Desk wenye mwalimu wa ndani.'
                  : 'You located the November 2026 receipt while keeping full control of protected fields. Continue into the full Hanki Desk portal with the local bilingual tutor.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href="/live"
                  className="inline-flex items-center gap-2 rounded-md bg-hanki-sun px-4 py-2 text-xs font-semibold text-hanki-sunInk transition hover:brightness-105"
                >
                  {isSw ? 'Fungua Hanki Desk kamili' : 'Open full Hanki Desk'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-md border border-hanki-border bg-hanki-secondary px-3.5 py-2 text-xs font-medium text-hanki-ink transition hover:border-hanki-input"
                >
                  {isSw ? 'Rudia zoezi' : 'Replay walkthrough'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between bg-hanki-bg/50 p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-hanki-border pb-3">
              <div className="flex items-center gap-2.5">
                <MuongozoLogo size={24} />
                <span className="text-sm font-semibold text-hanki-ink">Muongozo Coach</span>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-hanki-lake">
                {isSw ? 'Hai · Ndani ya kifaa' : 'Live · On-device'}
              </span>
            </div>

            {activeStep ? (
              <div className="mt-4 space-y-3.5">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-hanki-sun">
                    {isSw ? activeStep.sw.title : activeStep.en.title}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-hanki-ink">
                    {isSw ? activeStep.sw.cue : activeStep.en.cue}
                  </p>
                </div>

                {recovery && (
                  <div
                    data-demo-recovery="true"
                    className="rounded-md border border-hanki-hib/60 bg-hanki-hib/10 p-3.5 text-xs leading-relaxed text-hanki-ink"
                  >
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-hanki-hib">
                      {isSw ? 'Marekebisho ya hatua' : 'Wrong-turn recovery'}
                    </div>
                    <p className="mt-1">{isSw ? recovery.sw : recovery.en}</p>
                  </div>
                )}

                {showWhy && (
                  <div className="rounded-md border border-hanki-border bg-hanki-card p-3.5 text-xs leading-relaxed text-hanki-sub">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-hanki-lake">
                      {isSw ? 'Kwa nini hatua hii?' : 'Why this step?'}
                    </div>
                    <p className="mt-1 text-hanki-ink">
                      {isSw ? activeStep.sw.why : activeStep.en.why}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowWhy((v) => !v)}
                    className={
                      'inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition ' +
                      (showWhy
                        ? 'border-hanki-lake bg-hanki-lake/15 text-hanki-ink'
                        : 'border-hanki-border bg-hanki-secondary text-hanki-sub hover:text-hanki-ink')
                    }
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    {isSw ? 'Kwa nini?' : 'Why?'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHighlight((v) => !v)}
                    className={
                      'inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition ' +
                      (highlight
                        ? 'border-hanki-lake bg-hanki-lake/15 text-hanki-ink'
                        : 'border-hanki-border bg-hanki-secondary text-hanki-sub hover:text-hanki-ink')
                    }
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {isSw ? 'Nionyeshe' : 'Show me'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 text-sm leading-relaxed text-hanki-sub">
                {isSw
                  ? 'Hatua zote 3 zimehakikiwa. Hali ya Solo chuoni hurudia zoezi hili kwa taarifa mpya bila alama za msaada.'
                  : 'All 3 steps verified. Solo mode in Academy repeats this workflow with fresh data and zero highlights.'}
              </div>
            )}
          </div>

          <div className="mt-5 border-t border-hanki-border pt-3 font-mono text-[11px] text-hanki-sub">
            {isSw
              ? 'Jaribu kubofya chaguo lisilo sahihi (km. Reports au Oktoba) kuona marekebisho.'
              : 'Tip: click a wrong option (Reports or October) to see instant recovery.'}
          </div>
        </div>
      </div>
    </div>
  );
}
