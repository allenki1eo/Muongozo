'use client';

import { useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import {
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Compass,
  FileText,
  FolderOpen,
  GraduationCap,
  MousePointer2,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type { Lang } from './copy';

type StepIndex = 0 | 1 | 2 | 3;

export default function HeroCoachDemo({ lang }: { lang: Lang }) {
  const [step, setStep] = useState<StepIndex>(0);
  const [wrongMsg, setWrongMsg] = useState<string | null>(null);
  const [showWhy, setShowWhy] = useState(false);
  const [pulseTarget, setPulseTarget] = useState(false);

  const sw = lang === 'sw';

  const triggerPulse = () => {
    setPulseTarget(true);
    window.setTimeout(() => setPulseTarget(false), 1200);
  };

  const reset = () => {
    setStep(0);
    setWrongMsg(null);
    setShowWhy(false);
    setPulseTarget(false);
  };

  const handleStep0 = (choice: 'records' | 'reports' | 'training') => {
    if (choice === 'records') {
      setStep(1);
      setWrongMsg(null);
      setShowWhy(false);
    } else if (choice === 'reports') {
      setWrongMsg(
        sw
          ? 'Umechagua Taarifa za Kazi. Risiti za malipo zinahifadhiwa kwenye Nyaraka za Ofisi.'
          : 'You opened Work reports. Payment receipts are stored inside Office records.',
      );
      triggerPulse();
    } else {
      setWrongMsg(
        sw
          ? 'Umechagua Mafunzo. Ili kupata risiti ya Novemba, fungua Nyaraka za Ofisi.'
          : 'You opened Training. To find your November receipt, open Office records.',
      );
      triggerPulse();
    }
  };

  const handleStep1 = (choice: 'oct' | 'nov') => {
    if (choice === 'nov') {
      setStep(2);
      setWrongMsg(null);
      setShowWhy(false);
    } else {
      setWrongMsg(
        sw
          ? 'Umechagua Oktoba 2026 — risiti unayotafuta ipo kwenye folda ya Novemba 2026.'
          : 'You opened October 2026 — the receipt you need is in the November 2026 folder.',
      );
      triggerPulse();
    }
  };

  const handleStep2 = (choice: 'receipt' | 'summary') => {
    if (choice === 'receipt') {
      setStep(3);
      setWrongMsg(null);
      setShowWhy(false);
    } else {
      setWrongMsg(
        sw
          ? 'Huo ni muhtasari wa mwezi. Chagua "Fungua risiti" kuona risiti yako ya malipo.'
          : 'That is the monthly summary sheet. Choose "View receipt" to open your receipt.',
      );
      triggerPulse();
    }
  };

  const instructions = [
    {
      cue: sw
        ? 'Hatua ya 1: Fungua "Nyaraka za Ofisi" ili kuona folda za miezi.'
        : 'Step 1: Open "Office records" to browse monthly folders.',
      why: sw
        ? 'Risiti za mishahara na malipo hupangwa kwa mwaka na mwezi ndani ya Nyaraka za Ofisi.'
        : 'Payroll and payment receipts are archived by month inside Office records.',
    },
    {
      cue: sw
        ? 'Hatua ya 2: Chagua "Novemba 2026" (au bofya Oktoba uone Muongozo unavyosahihisha).'
        : 'Step 2: Choose "November 2026" (or click October to see mistake recovery).',
      why: sw
        ? 'Kila mwezi una folda yake. Ukikosea mwezi, Muongozo hukurudisha bila kufuta kazi yako.'
        : 'Each month has its own folder. If you pick the wrong month, Muongozo guides you back safely.',
    },
    {
      cue: sw
        ? 'Hatua ya 3: Bofya "Fungua risiti" kuona risiti ya Novemba 2026.'
        : 'Step 3: Select "View receipt" to open the November 2026 receipt.',
      why: sw
        ? 'Muongozo hukuonyesha kitufe sahihi lakini wewe ndiye unayeamua lini ubofye.'
        : 'Muongozo highlights the exact control, while you stay in full control of every click.',
    },
    {
      cue: sw
        ? 'Umekamilisha! Umeipata risiti ya Novemba 2026 hatua kwa hatua.'
        : 'Completed! You located the November 2026 receipt step by step.',
      why: sw
        ? 'Kwenye mfumo kamili, unaweza kurudia zoezi hili peke yako bila alama za msaada.'
        : 'In the full app, you can repeat this task solo with zero highlights to verify mastery.',
    },
  ][step];

  return (
    <div
      data-hero-demo="true"
      className="relative rounded-2xl border border-[#D8D0C1] bg-white shadow-[0_24px_60px_-24px_rgba(18,24,32,0.18)] overflow-hidden"
    >
      {/* Simulated portal chrome */}
      <div className="flex items-center justify-between border-b border-[#E7E1D5] bg-[#FAF8F3] px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0D5C54] text-white">
            <Compass className="h-3.5 w-3.5" />
          </span>
          <div className="truncate text-xs font-semibold tracking-tight text-[#121820]">
            Hanki Desk{' '}
            <span className="font-normal text-[#6B7582]">
              · {sw ? 'Jaribio la moja kwa moja' : 'Interactive preview'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#D8E5E2] bg-[#EDF5F3] px-2.5 py-0.5 text-[11px] font-medium text-[#0D5C54]">
            <ShieldCheck className="h-3 w-3" />
            {sw ? 'Kwenye kifaa tu' : 'Local only'}
          </span>
          {step > 0 && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[#E4DED2] bg-white px-2 py-1 text-[11px] font-medium text-[#45505E] transition hover:bg-[#F6F3EC] hover:text-[#121820]"
            >
              <RotateCcw className="h-3 w-3" />
              {sw ? 'Anza upya' : 'Reset'}
            </button>
          )}
        </div>
      </div>

      {/* Interactive portal viewport */}
      <div className="p-5 sm:p-6 bg-white min-h-[252px] flex flex-col justify-between">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#6B7582] mb-4">
          <div className="font-mono text-[11px] tracking-tight truncate">
            {step === 0 && (sw ? 'Hanki Desk / Nyumbani' : 'Hanki Desk / Home')}
            {step === 1 && (sw ? 'Hanki Desk / Nyaraka za Ofisi' : 'Hanki Desk / Office records')}
            {step === 2 &&
              (sw
                ? 'Hanki Desk / Nyaraka za Ofisi / Novemba 2026'
                : 'Hanki Desk / Office records / November 2026')}
            {step === 3 &&
              (sw
                ? 'Hanki Desk / Nyaraka za Ofisi / Novemba 2026 / Risiti'
                : 'Hanki Desk / Office records / November 2026 / Receipt')}
          </div>
          <span className="font-mono text-[11px] text-[#0D5C54] font-semibold shrink-0">
            {step < 3 ? String(step + 1) + ' / 3' : '3 / 3'}
          </span>
        </div>

        {/* Step 0: Home tiles */}
        {step === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              data-demo-choice="records"
              onClick={() => handleStep0('records')}
              className={clsx(
                'group relative flex flex-col items-start gap-2 rounded-xl border-2 p-4 text-left transition',
                pulseTarget
                  ? 'border-[#D98A1A] bg-[#FFF8EB] ring-4 ring-[#D98A1A]/20'
                  : 'border-[#0D5C54] bg-[#F2F8F6] hover:bg-[#E7F3F0]',
              )}
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D5C54] text-white">
                <FolderOpen className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-semibold text-[#121820]">
                  {sw ? 'Nyaraka za Ofisi' : 'Office records'}
                </div>
                <div className="text-[11px] text-[#45505E] mt-0.5">
                  {sw ? 'Risiti na folda za miezi' : 'Receipts & monthly files'}
                </div>
              </div>
              <span className="mt-auto inline-flex items-center gap-1 rounded-full bg-[#0D5C54] px-2 py-0.5 text-[10px] font-semibold text-white">
                <MousePointer2 className="h-2.5 w-2.5" />
                {sw ? 'Bofya hapa' : 'Target'}
              </span>
            </button>

            <button
              type="button"
              data-demo-choice="reports"
              onClick={() => handleStep0('reports')}
              className="flex flex-col items-start gap-2 rounded-xl border border-[#E4DED2] bg-[#FAF8F3] p-4 text-left transition hover:border-[#C9C0B0] hover:bg-[#F3EFE6]"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-[#E4DED2] text-[#45505E]">
                <FileText className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-semibold text-[#121820]">
                  {sw ? 'Taarifa za Kazi' : 'Work reports'}
                </div>
                <div className="text-[11px] text-[#6B7582] mt-0.5">
                  {sw ? 'Rasimu na muhtasari' : 'Drafts & updates'}
                </div>
              </div>
            </button>

            <button
              type="button"
              data-demo-choice="training"
              onClick={() => handleStep0('training')}
              className="flex flex-col items-start gap-2 rounded-xl border border-[#E4DED2] bg-[#FAF8F3] p-4 text-left transition hover:border-[#C9C0B0] hover:bg-[#F3EFE6]"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-[#E4DED2] text-[#45505E]">
                <GraduationCap className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-semibold text-[#121820]">
                  {sw ? 'Mafunzo' : 'Training'}
                </div>
                <div className="text-[11px] text-[#6B7582] mt-0.5">
                  {sw ? 'Madarasa ya Excel' : 'Excel courses'}
                </div>
              </div>
            </button>
          </div>
        )}

        {/* Step 1: Monthly folders */}
        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              data-demo-choice="oct"
              onClick={() => handleStep1('oct')}
              className="flex items-center justify-between rounded-xl border border-[#E4DED2] bg-[#FAF8F3] p-4 text-left transition hover:border-[#C9C0B0] hover:bg-[#F3EFE6]"
            >
              <div className="flex items-center gap-3">
                <FolderOpen className="h-5 w-5 text-[#6B7582] shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-[#121820]">
                    {sw ? 'Oktoba 2026' : 'October 2026'}
                  </div>
                  <div className="text-[11px] text-[#6B7582]">
                    {sw ? 'Jaribu kubofya uone marekebisho' : 'Click to test wrong-turn recovery'}
                  </div>
                </div>
              </div>
            </button>

            <button
              type="button"
              data-demo-choice="nov"
              onClick={() => handleStep1('nov')}
              className={clsx(
                'flex items-center justify-between rounded-xl border-2 p-4 text-left transition',
                pulseTarget
                  ? 'border-[#D98A1A] bg-[#FFF8EB] ring-4 ring-[#D98A1A]/20'
                  : 'border-[#0D5C54] bg-[#F2F8F6] hover:bg-[#E7F3F0]',
              )}
            >
              <div className="flex items-center gap-3">
                <FolderOpen className="h-5 w-5 text-[#0D5C54] shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-[#121820]">
                    {sw ? 'Novemba 2026' : 'November 2026'}
                  </div>
                  <div className="text-[11px] text-[#0D5C54] font-medium">
                    {sw ? 'Folda sahihi' : 'Target folder'}
                  </div>
                </div>
              </div>
              <MousePointer2 className="h-4 w-4 text-[#0D5C54] shrink-0" />
            </button>
          </div>
        )}

        {/* Step 2: Inside November 2026 */}
        {step === 2 && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border-2 border-[#0D5C54] bg-[#F2F8F6] p-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#0D5C54] text-white shrink-0">
                  <ReceiptText className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-[#121820]">
                    {sw ? 'Risiti ya Malipo · Novemba 2026' : 'Payment Receipt · November 2026'}
                  </div>
                  <div className="text-[11px] text-[#45505E] font-mono">
                    REF-HD-2026-11 · PDF
                  </div>
                </div>
              </div>
              <button
                type="button"
                data-demo-choice="receipt"
                onClick={() => handleStep2('receipt')}
                className={clsx(
                  'inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition',
                  pulseTarget
                    ? 'bg-[#D98A1A] text-[#121820] ring-4 ring-[#D98A1A]/25'
                    : 'bg-[#0D5C54] text-white hover:bg-[#094740]',
                )}
              >
                {sw ? 'Fungua risiti' : 'View receipt'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              data-demo-choice="summary"
              onClick={() => handleStep2('summary')}
              className="w-full flex items-center justify-between rounded-xl border border-[#E4DED2] bg-[#FAF8F3] px-4 py-3 text-left text-xs text-[#45505E] transition hover:bg-[#F3EFE6]"
            >
              <span>{sw ? 'Muhtasari wa Idara · Novemba 2026' : 'Department Summary · November 2026'}</span>
              <span className="font-mono text-[11px] text-[#6B7582]">CSV</span>
            </button>
          </div>
        )}

        {/* Step 3: Done */}
        {step === 3 && (
          <div
            data-demo-complete="true"
            className="rounded-xl border border-[#BFE0D7] bg-[#EFF8F5] p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-[#0D5C54]">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span className="text-sm font-semibold">
                  {sw ? 'Risiti imefunguliwa · Novemba 2026' : 'Receipt opened · November 2026'}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#0D5C54]">REF-HD-2026-11</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#2C4540]">
              {sw
                ? 'Hivi ndivyo Muongozo unavyowaongoza watumiaji kwenye mifumo halisi. Fungua Hanki Desk kamili ujaribu mwalimu wa lugha mbili na sauti ya kifaa.'
                : 'This is how Muongozo guides staff inside live portals. Open the full Hanki Desk portal to try the offline bilingual tutor and all three workflows.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href="/live"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D5C54] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#094740]"
              >
                {sw ? 'Fungua Hanki Desk kamili' : 'Open full Hanki Desk'}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0D5C54] underline-offset-4 hover:underline"
              >
                {sw ? 'Rudia jaribio' : 'Replay demo'}
              </button>
            </div>
          </div>
        )}

        {/* Wrong-turn recovery notice */}
        {wrongMsg && (
          <div
            role="status"
            data-demo-recovery="true"
            className="mt-3 rounded-lg border border-[#EBC78E] bg-[#FFF8EB] px-3.5 py-2.5 text-xs leading-relaxed text-[#5C3A06]"
          >
            <span className="font-semibold">{sw ? 'Marekebisho: ' : 'Recovery: '}</span>
            {wrongMsg}
          </div>
        )}
      </div>

      {/* Muongozo Coach Bar */}
      <div className="border-t border-[#1D2B38] bg-[#101720] px-5 py-4 text-[#F4F1EA]">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#3DDEC8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3DDEC8]" />
              {sw ? 'Mwongozo wa Muongozo' : 'Muongozo Coach'}
            </div>
            <p className="text-sm leading-snug text-[#F4F1EA]">{instructions.cue}</p>
          </div>
        </div>

        {showWhy && (
          <p className="mt-2.5 rounded-lg border border-[#243242] bg-[#16202C] px-3 py-2 text-xs leading-relaxed text-[#C9D2DC]">
            {instructions.why}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowWhy((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2A394A] bg-[#16202C] px-2.5 py-1.5 text-xs font-medium text-[#E5E9EF] transition hover:border-[#3DDEC8]/60 hover:text-white"
          >
            <CircleHelp className="h-3.5 w-3.5 text-[#3DDEC8]" />
            {sw ? 'Kwa nini?' : 'Why?'}
          </button>
          {step < 3 && (
            <button
              type="button"
              onClick={triggerPulse}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2A394A] bg-[#16202C] px-2.5 py-1.5 text-xs font-medium text-[#E5E9EF] transition hover:border-[#D98A1A]/70 hover:text-white"
            >
              <MousePointer2 className="h-3.5 w-3.5 text-[#D98A1A]" />
              {sw ? 'Nionyeshe' : 'Show me'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
