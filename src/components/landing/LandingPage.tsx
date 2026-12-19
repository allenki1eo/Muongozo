'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, FileText, Lock, Minus, MousePointer2, Plus, ShieldCheck, X } from 'lucide-react';
import { MuongozoLogo } from '../MuongozoLogo';
import { HeroCoachDemo } from './HeroCoachDemo';
import { ModuleExplorer } from './ModuleExplorer';
import {
  footerCopy,
  modulesCopy,
  navCopy,
  offlineCopy,
  t,
  workplaceCopy,
  type Lang,
} from './copy';

function Waveform({ tone = '#090d1c' }: { tone?: string }) {
  const heights = [6, 10, 8, 16, 22, 14, 24, 18, 12, 8, 6];
  return (
    <div className="flex items-center gap-1.5" aria-hidden="true">
      {heights.map((h, i) => (
        <span
          key={i}
          className="w-1 rounded-full"
          style={{
            height: h + 'px',
            backgroundColor: tone,
            opacity: i === 4 || i === 6 ? 0.95 : i >= 3 && i <= 7 ? 0.6 : 0.22,
          }}
        />
      ))}
    </div>
  );
}

const FAQ_ITEMS = [
  {
    q: {
      en: 'Does public practice require an account or AI key?',
      sw: 'Je, mazoezi ya umma yanahitaji akaunti au ufunguo wa AI?',
    },
    a: {
      en: 'No. Academy, Live Guidance on Hanki Desk, the local bilingual tutor, and all 7 offline HTML bundles run completely without sign-in or external AI keys.',
      sw: 'Hapana. Chuo, Mwongozo Hai wa Hanki Desk, mwalimu wa ndani, na matoleo yote 7 ya HTML hufanya kazi bila kuingia wala ufunguo wa AI.',
    },
  },
  {
    q: {
      en: 'How does Muongozo protect sensitive screens and passwords?',
      sw: 'Muongozo hulindaje kurasa nyeti na nywila?',
    },
    a: {
      en: 'Host apps mark controls explicitly and tag private screens with data-mz-sensitive. Muongozo automatically pauses on passwords, OTPs, and protected fields, and never overwrites user typing.',
      sw: 'Mifumo hualamisha vitufe kwa uwazi na kutaja kurasa nyeti kwa data-mz-sensitive. Muongozo husimama kwenye nywila na OTP, na haufuti unachoandika.',
    },
  },
  {
    q: {
      en: 'How do the 7 offline HTML editions work without internet?',
      sw: 'Matoleo 7 ya HTML hufanyaje kazi bila mtandao?',
    },
    a: {
      en: 'Running npm run offline compiles self-contained single-file HTML bundles locked with connect-src "none" — zero external network requests, ready to copy onto a USB drive or local Wi-Fi.',
      sw: 'Amri ya npm run offline huunda faili za HTML zinazojitegemea bila maombi yoyote ya mtandao — tayari kunakiliwa kwenye USB au Wi-Fi ya ofisi.',
    },
  },
  {
    q: {
      en: 'Can trainers record lessons for our own web apps?',
      sw: 'Je, wakufunzi wanaweza kurekodi masomo kwa mifumo yetu wenyewe?',
    },
    a: {
      en: 'Yes. With Teach Muongozo and Studio, trainers record up to 12 steps inside marked web portals, edit Kiswahili and English cues, rehearse visually, and publish versioned guides after admin review.',
      sw: 'Ndiyo. Kupitia Teach Muongozo na Studio, wakufunzi hurekodi hadi hatua 12 ndani ya mifumo iliyoalamishwa, kuhariri maelezo ya Kiswahili na Kiingereza, na kuchapisha baada ya uhakiki.',
    },
  },
  {
    q: {
      en: 'Who builds Muongozo?',
      sw: 'Nani anajenga Muongozo?',
    },
    a: {
      en: 'Muongozo is built in Dar es Salaam, Tanzania by Hanki Technologies (hanki.co.tz).',
      sw: 'Muongozo unajengwa Dar es Salaam, Tanzania na Hanki Technologies (hanki.co.tz).',
    },
  },
] as const;

export default function LandingPage() {
  const [lang, setLang] = useState<Lang>('en');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const isSw = lang === 'sw';

  return (
    <div
      data-landing="true"
      lang={lang}
      className="min-h-screen bg-[#f5f5f5] font-sans text-[#090d1c] antialiased selection:bg-[#f5b301] selection:text-[#1a1300]"
    >
      {/* Desktop OS-style menu bar */}
      <header className="sticky top-0 z-40 h-[54px] border-b border-black/[0.06] bg-[#f5f5f5]/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[#090d1c]"
            >
              <span className="md:hidden">
                <MuongozoLogo size={24} />
              </span>
              <span>muongozo</span>
            </Link>
            <nav className="hidden items-center gap-4 text-[13px] text-[#565068] md:flex">
              <a href="#walkthroughs" className="transition hover:text-[#090d1c]">
                {t(lang, navCopy.howItWorks).toLowerCase()}
              </a>
              <a href="#modules" className="transition hover:text-[#090d1c]">
                {t(lang, navCopy.modules).toLowerCase()}
              </a>
              <a href="#workplace" className="transition hover:text-[#090d1c]">
                {t(lang, navCopy.workplace).toLowerCase()}
              </a>
              <a href="#offline" className="transition hover:text-[#090d1c]">
                {t(lang, navCopy.offline).toLowerCase()}
              </a>
            </nav>
          </div>

          {/* Centered iconic Muongozo M mark */}
          <Link
            href="/"
            aria-label="Muongozo home"
            className="hidden transition hover:scale-105 md:flex"
          >
            <MuongozoLogo size={28} />
          </Link>

          {/* Right menu-bar controls */}
          <div className="flex items-center gap-3">
            <div
              role="group"
              aria-label="Language"
              className="inline-flex rounded-full border border-black/10 bg-white p-0.5 font-mono text-[11px]"
            >
              <button
                type="button"
                data-lang-btn="en"
                onClick={() => setLang('en')}
                className={
                  'rounded-full px-2 py-0.5 transition ' +
                  (lang === 'en'
                    ? 'bg-[#090d1c] font-semibold text-[#f4f1ea]'
                    : 'text-[#565068] hover:text-[#090d1c]')
                }
              >
                EN
              </button>
              <button
                type="button"
                data-lang-btn="sw"
                onClick={() => setLang('sw')}
                className={
                  'rounded-full px-2 py-0.5 transition ' +
                  (lang === 'sw'
                    ? 'bg-[#090d1c] font-semibold text-[#f4f1ea]'
                    : 'text-[#565068] hover:text-[#090d1c]')
                }
              >
                SW
              </button>
            </div>

            <Link href="/academy" className="btn pill-silver btn-sm hidden sm:inline-flex">
              {t(lang, navCopy.academy)}
            </Link>

            <Link href="/live" className="btn pill-sun btn-sm">
              {isSw ? 'Fungua mfumo hai' : 'Open live desk'}
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Airy dot-grid hero with floating miniature OS glimpses */}
        <section className="dot-canvas relative overflow-hidden border-b border-black/[0.06] pb-20 pt-14 sm:pb-24 sm:pt-20">
          {/* Floating desktop micro-window: top-left */}
          <div className="pointer-events-none absolute left-8 top-14 hidden w-52 xl:block">
            <div className="os-window-sm overflow-hidden rounded-xl">
              <div className="flex items-center gap-1 border-b border-black/10 bg-[#f4f4f6] px-2.5 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                <span className="h-2 w-2 rounded-full bg-[#28c840]" />
              </div>
              <div className="bg-[#fff1f4] p-3 text-[11px] leading-snug text-[#090d1c]">
                <div className="font-semibold text-[#c4234c]">
                  {isSw ? 'Marekebisho' : 'Wrong turn caught'}
                </div>
                <div className="mt-0.5 text-[#565068]">
                  {isSw ? 'Rudi kwenye Records →' : 'Return to Records →'}
                </div>
              </div>
            </div>
            <div className="mt-1.5 text-center font-mono text-[10px] text-[#565068]/80">
              recovery.coach
            </div>
          </div>

          {/* Floating desktop micro-window: top-right */}
          <div className="pointer-events-none absolute right-10 top-16 hidden w-52 xl:block">
            <div className="os-window-sm overflow-hidden rounded-xl">
              <div className="flex items-center gap-1 border-b border-black/10 bg-[#f4f4f6] px-2.5 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                <span className="h-2 w-2 rounded-full bg-[#28c840]" />
              </div>
              <div className="bg-[#ecfdf9] p-3 text-[11px] leading-snug text-[#090d1c]">
                <div className="font-semibold text-[#0c7c72]">Solo mastery</div>
                <div className="mt-0.5 font-mono text-[10px] text-[#565068]">
                  0 mistakes · 0 hints
                </div>
              </div>
            </div>
            <div className="mt-1.5 text-center font-mono text-[10px] text-[#565068]/80">
              academy-solo.ok
            </div>
          </div>

          {/* Floating desktop micro-window: mid-left */}
          <div className="pointer-events-none absolute left-12 top-64 hidden w-44 xl:block">
            <div className="os-window-sm rounded-xl bg-[#fffbeb] px-3 py-2.5 text-[11px]">
              <div className="font-semibold text-[#8a6200]">Hanki Technologies</div>
              <div className="mt-0.5 text-[#565068]">Dar es Salaam · EN / SW</div>
            </div>
          </div>

          {/* Floating desktop micro-window: mid-right */}
          <div className="pointer-events-none absolute right-12 top-64 hidden w-44 xl:block">
            <div className="os-window-sm rounded-xl bg-[#090d1c] px-3 py-2.5 font-mono text-[11px] text-[#f4f1ea]">
              <div className="text-[#3ddec8]">7 offline .html</div>
              <div className="mt-0.5 text-[10px] text-[#b7b3c9]">connect-src &apos;none&apos;</div>
            </div>
          </div>

          {/* Centered Hero Copy & Glossy Tactile Pill CTAs */}
          <div className="relative mx-auto max-w-4xl px-5 text-center sm:px-8">
            <h1 className="mx-auto max-w-3xl text-4xl font-medium leading-[1.06] tracking-[-0.035em] text-[#090d1c] sm:text-6xl lg:text-[4.25rem]">
              {isSw
                ? 'Fundisha mifumo halisi, kwa Kiswahili na Kiingereza.'
                : 'Teach real software, in Kiswahili and English.'}
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed tracking-[-0.015em] text-[#565068] sm:text-xl">
              {isSw
                ? 'mwongozo wa hatua kwa hatua ndani ya mifumo yako — hufanya kazi hata bila mtandao'
                : 'an on-screen guide that lives inside your web apps — works offline too'}
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <div className="flex flex-col items-center">
                <Link
                  href="/live"
                  className="btn pill-sun btn-lg"
                >
                  {isSw ? 'Fungua Mwongozo Hai' : 'Open Live Guidance'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="mt-1.5 text-[11px] text-[#565068]">
                  {isSw ? 'bure · haihitaji akaunti' : 'free · no account needed'}
                </span>
              </div>

              <div className="flex flex-col items-center">
                <Link
                  href="/academy"
                  className="btn pill-silver btn-lg"
                >
                  {isSw ? 'Fanya Mazoezi Chuoni' : 'Practice in Academy'}
                </Link>
                <span className="mt-1.5 text-[11px] text-[#565068]">
                  {isSw ? 'kuongozwa kisha peke yako' : 'guided then solo · EN & SW'}
                </span>
              </div>
            </div>
          </div>

          {/* Centered Interactive OS Window Stage */}
          <div className="relative mx-auto mt-12 max-w-5xl px-5 sm:px-8">
            <HeroCoachDemo lang={lang} />
            <div className="mt-2.5 text-center font-mono text-xs text-[#565068]">
              hanki-desk.live
            </div>
          </div>
        </section>

        {/* Alternating heyclicky-style walkthrough stories */}
        <section id="walkthroughs" className="mx-auto max-w-5xl space-y-24 px-5 py-24 sm:px-8">
          {/* Story 1: Wrong-turn recovery */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <Waveform tone="#c4234c" />
              <div className="inline-block">
                <span className="speech-bubble-hib inline-block rounded-full px-5 py-2 text-base font-medium tracking-tight">
                  {isSw ? 'kosa dogo?' : 'wrong turn?'}
                </span>
              </div>
              <div>
                <h2 className="text-xl font-medium tracking-[-0.03em] text-[#090d1c]">
                  {isSw ? 'sahihisha makosa kwa utulivu' : 'recover from wrong clicks calmly'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#565068]">
                  {isSw
                    ? 'Chaguo lisilo sahihi halisogezi hatua mbele. Muongozo hueleza kilichofunguliwa, hutunza ulichoandika, na kukurudisha kwenye kitufe sahihi.'
                    : 'Wrong selections never silently advance. Muongozo explains what opened, keeps your typing intact, and points right back to the right control.'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="os-window overflow-hidden rounded-2xl">
                <div className="app-chrome grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57] ring-1 ring-black/10" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e] ring-1 ring-black/10" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#28c840] ring-1 ring-black/10" />
                  </div>
                  <div className="flex justify-center">
                    <span className="rounded-md border border-black/[0.06] bg-white/80 px-2.5 py-0.5 font-mono text-[11px] text-[#565068]">
                      {isSw ? 'Hanki Desk · Marekebisho' : 'Hanki Desk · Recovery'}
                    </span>
                  </div>
                  <span className="w-[42px]" />
                </div>
                <div className="bg-[#fbfbfc]">
                  <div className="flex items-center justify-between border-b border-black/[0.08] bg-white px-4 py-2.5">
                    <div className="flex items-center gap-1.5 text-xs text-[#565068]">
                      <span className="font-semibold text-[#090d1c]">Hanki Desk</span>
                      <span className="text-[#b7b3c9]">/</span>
                      <span>Records</span>
                      <span className="text-[#b7b3c9]">/</span>
                      <span>{isSw ? 'Malipo' : 'Payments'}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#f6f6f8] px-2 py-0.5 text-[10px] font-semibold text-[#565068]">
                      {isSw ? 'Hatua 2 / 3' : 'Step 2 / 3'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
                    <div className="app-panel overflow-hidden rounded-xl">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] border-b border-black/[0.06] bg-[#f7f7f9] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8699]">
                        <span>{isSw ? 'Kipindi' : 'Period'}</span>
                        <span>{isSw ? 'Kiasi' : 'Amount'}</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#fff1f4] px-3 py-2.5 text-xs shadow-[inset_0_0_0_2px_rgba(196,35,76,0.45)]">
                        <span className="flex items-center gap-1.5 font-semibold text-[#c4234c]">
                          <X className="h-3 w-3" />
                          {isSw ? 'Oktoba 2026' : 'October 2026'}
                        </span>
                        <span className="font-mono text-[#c4234c]">TZS 1,840,000</span>
                      </div>
                      <div className="flex items-center justify-between bg-[#f3fdfb] px-3 py-2.5 text-xs shadow-[inset_0_0_0_2px_#0c7c72]">
                        <span className="flex items-center gap-1.5 font-semibold text-[#090d1c]">
                          <MousePointer2 className="h-3 w-3 text-[#0c7c72]" />
                          {isSw ? 'Novemba 2026' : 'November 2026'}
                        </span>
                        <span className="font-mono text-[#090d1c]">TZS 2,150,000</span>
                      </div>
                      <div className="flex items-center justify-between bg-[#fafafa] px-3 py-1.5 text-[10px] text-[#8a8699]">
                        <span>{isSw ? 'Hatua imesimamishwa' : 'Step held'}</span>
                        <span className="font-mono">HD-2026-11-048</span>
                      </div>
                    </div>
                    <div className="app-panel flex flex-col rounded-xl">
                      <div className="flex items-center gap-1.5 border-b border-black/[0.06] px-3 py-2 text-xs font-semibold text-[#090d1c]">
                        <MuongozoLogo size={16} />
                        muongozo coach
                      </div>
                      <div className="flex-1 space-y-2.5 p-3">
                        <div className="rounded-lg border border-[#c4234c]/25 bg-[#fff1f4] px-2.5 py-2 text-[11px] leading-snug text-[#090d1c]">
                          <div className="font-semibold text-[#c4234c]">
                            {isSw ? 'Oktoba 2026 imefunguliwa' : 'October 2026 opened'}
                          </div>
                          <p className="mt-0.5">
                            {isSw
                              ? 'Maandishi yako hayajafutwa. Rudi kwenye orodha ufungue Novemba.'
                              : 'Your input is untouched. Return to the ledger and open November.'}
                          </p>
                        </div>
                        <span className="btn pill-lake btn-sm pointer-events-none">
                          {isSw ? 'Endelea hapa' : 'Continue here'}
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Story 2: Guided -> Solo mastery */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <div className="os-window overflow-hidden rounded-2xl">
                <div className="app-chrome grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57] ring-1 ring-black/10" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e] ring-1 ring-black/10" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#28c840] ring-1 ring-black/10" />
                  </div>
                  <div className="flex justify-center">
                    <span className="rounded-md border border-black/[0.06] bg-white/80 px-2.5 py-0.5 font-mono text-[11px] text-[#565068]">
                      Academy · Guided → Solo
                    </span>
                  </div>
                  <span className="w-[42px]" />
                </div>
                <div className="bg-[#fbfbfc]">
                  <div className="flex items-center justify-between border-b border-black/[0.08] bg-white px-4 py-2.5">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#090d1c]">
                      <MuongozoLogo size={18} />
                      {isSw ? 'Somo: Hifadhi rasimu ya taarifa' : 'Lesson: Save a progress draft'}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-[#f6f6f8] px-2 py-0.5 text-[10px] font-semibold text-[#565068]">
                      EN · SW
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
                    <div className="app-panel rounded-xl p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#0c7c72]">
                          {isSw ? '1. Kuongozwa' : '1. Guided first'}
                        </span>
                        <span className="rounded-full bg-[#ecfdf9] px-2 py-0.5 text-[10px] font-semibold text-[#0c7c72]">
                          {isSw ? 'Na msaada' : 'With hints'}
                        </span>
                      </div>
                      <div className="mt-3 space-y-1.5">
                        {[
                          isSw ? 'Fungua Reports' : 'Open Reports',
                          isSw ? 'Chagua mwezi' : 'Choose month',
                          isSw ? 'Hifadhi rasimu' : 'Save draft',
                        ].map((label, i) => (
                          <div
                            key={label}
                            className={
                              'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] ' +
                              (i === 1
                                ? 'bg-[#f3fdfb] font-semibold text-[#090d1c] shadow-[inset_0_0_0_2px_#0c7c72]'
                                : 'border border-black/[0.06] text-[#565068]')
                            }
                          >
                            {i === 0 ? (
                              <Check className="h-3 w-3 text-[#0c7c72]" />
                            ) : (
                              <span className="w-3 text-center font-mono text-[10px]">{i + 1}</span>
                            )}
                            {label}
                            {i === 1 && <MousePointer2 className="ml-auto h-3 w-3 text-[#0c7c72]" />}
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex gap-1.5">
                        <span className="btn pill-silver btn-sm pointer-events-none">{isSw ? 'Kwa nini?' : 'Why?'}</span>
                        <span className="btn pill-lake btn-sm pointer-events-none">{isSw ? 'Nionyeshe' : 'Show me'}</span>
                      </div>
                    </div>

                    <div className="app-panel rounded-xl p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#8a6200]">
                          {isSw ? '2. Peke yako' : '2. Prove it solo'}
                        </span>
                        <span className="rounded-full bg-[#fffbeb] px-2 py-0.5 text-[10px] font-semibold text-[#8a6200]">
                          {isSw ? 'Taarifa mpya' : 'Fresh data'}
                        </span>
                      </div>
                      <div className="mt-3 space-y-1.5">
                        {[
                          isSw ? 'Fungua Reports' : 'Open Reports',
                          isSw ? 'Chagua Agosti' : 'Choose August',
                          isSw ? 'Hifadhi rasimu' : 'Save draft',
                        ].map((label, i) => (
                          <div
                            key={label}
                            className="flex items-center gap-2 rounded-lg border border-black/[0.06] px-2.5 py-1.5 text-[11px] text-[#565068]"
                          >
                            {i === 0 ? (
                              <Check className="h-3 w-3 text-[#0c7c72]" />
                            ) : (
                              <span className="w-3 text-center font-mono text-[10px]">{i + 1}</span>
                            )}
                            {label}
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-1.5">
                        <div className="rounded-lg bg-[#f7f7f9] px-2 py-1.5">
                          <div className="text-[10px] text-[#8a8699]">{isSw ? 'Makosa' : 'Mistakes'}</div>
                          <div className="text-xs font-semibold text-[#090d1c]">0</div>
                        </div>
                        <div className="rounded-lg bg-[#f7f7f9] px-2 py-1.5">
                          <div className="text-[10px] text-[#8a8699]">{isSw ? 'Vidokezo' : 'Hints'}</div>
                          <div className="text-xs font-semibold text-[#090d1c]">0</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-black/[0.08] bg-white px-4 py-2 text-[10px] text-[#8a8699]">
                    <span>{isSw ? 'Maendeleo huhifadhiwa kwenye kifaa' : 'Progress saved on this device'}</span>
                    <span className="font-mono">muongozo.academy.v1</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 space-y-6 lg:order-2 lg:col-span-5">
              <Waveform tone="#0c7c72" />
              <div className="inline-block">
                <span className="speech-bubble-lake inline-block rounded-full px-5 py-2 text-base font-medium tracking-tight">
                  {isSw ? 'kwa nini?' : 'why this step?'}
                </span>
              </div>
              <div>
                <h2 className="text-xl font-medium tracking-[-0.03em] text-[#090d1c]">
                  {isSw ? 'elewa uamuzi, si kukariri' : 'understand the workflow, not just clicks'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#565068]">
                  {isSw
                    ? 'Badili Kiswahili na Kiingereza katikati ya somo bila kupoteza hatua, kisha thibitisha umahiri katika hali ya Solo.'
                    : 'Switch between Kiswahili and English mid-lesson without losing state, then prove real independence in Solo mode.'}
                </p>
              </div>
            </div>
          </div>

          {/* Story 3: Copilot + Cited Knowledge */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <Waveform tone="#8a6200" />
              <div className="inline-block">
                <span className="speech-bubble-sun inline-block rounded-full px-5 py-2 text-base font-medium tracking-tight">
                  muongozo
                </span>
              </div>
              <div>
                <h2 className="text-xl font-medium tracking-[-0.03em] text-[#090d1c]">
                  {isSw ? 'uliza kwa maneno yako, pata chanzo rasmi' : 'ask in plain words, get cited answers'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#565068]">
                  {isSw
                    ? 'Copilot hukupeleka moja kwa moja kwenye mwongozo sahihi, na Knowledge hujibu kutoka nyaraka zilizoidhinishwa pekee.'
                    : 'Copilot jumps straight into the matching guide, while Knowledge answers strictly from administrator-approved documents — and refuses honestly when uncovered.'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="os-window overflow-hidden rounded-2xl">
                <div className="app-chrome grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57] ring-1 ring-black/10" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e] ring-1 ring-black/10" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#28c840] ring-1 ring-black/10" />
                  </div>
                  <div className="flex justify-center">
                    <span className="rounded-md border border-black/[0.06] bg-white/80 px-2.5 py-0.5 font-mono text-[11px] text-[#565068]">
                      Copilot &amp; Knowledge
                    </span>
                  </div>
                  <span className="w-[42px]" />
                </div>
                <div className="grid grid-cols-1 bg-[#fbfbfc] sm:grid-cols-2">
                  <div className="border-b border-black/[0.08] p-4 sm:border-b-0 sm:border-r">
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#090d1c]">
                        <MuongozoLogo size={16} />
                        Copilot
                      </span>
                      <span className="font-mono text-[10px] text-[#8a8699]">muongozo.js</span>
                    </div>
                    <div className="ml-auto w-fit max-w-full rounded-2xl rounded-br-md bg-[#090d1c] px-3 py-1.5 text-xs text-[#f4f1ea]">
                      &ldquo;Nataka kuandaa taarifa ya mwezi&rdquo;
                    </div>
                    <div className="app-panel mt-2.5 rounded-xl p-3">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full border border-[#f5b301]/40 bg-[#fffbeb] px-2 py-0.5 text-[10px] font-semibold text-[#8a6200]">
                          {isSw ? 'Mwongozo uliopatikana · v2' : 'Matched guide · v2'}
                        </span>
                        <span className="text-[10px] font-semibold text-[#8a6200]">5 {isSw ? 'hatua' : 'steps'}</span>
                      </div>
                      <div className="mt-2 text-xs font-semibold text-[#090d1c]">
                        {isSw ? 'Kuandaa na kuhifadhi rasimu ya taarifa' : 'Prepare & save monthly progress draft'}
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/[0.07]">
                        <div className="h-full w-2/5 rounded-full bg-[#f5b301]" />
                      </div>
                      <div className="mt-1 text-[10px] text-[#8a8699]">{isSw ? 'Hatua 2 / 5' : 'Step 2 / 5'}</div>
                      <span className="btn pill-sun btn-sm pointer-events-none mt-2.5">
                        {isSw ? 'Anza mwongozo' : 'Start guide'}
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#090d1c]">Knowledge</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#0c7c72]/20 bg-[#ecfdf9] px-2 py-0.5 text-[10px] font-semibold text-[#0c7c72]">
                        <ShieldCheck className="h-2.5 w-2.5" />
                        {isSw ? 'Vyanzo vilivyoidhinishwa' : 'Approved sources'}
                      </span>
                    </div>
                    <div className="app-panel rounded-xl p-3">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8699]">
                        {isSw ? 'Kwa nini 42?' : 'Why 42?'}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#090d1c]">
                        {isSw
                          ? 'Katoni 42 ni jumla iliyothibitishwa kwenye daftari la safari la Moshi.'
                          : '42 cartons is the verified total on the Moshi dispatch register.'}
                      </p>
                      <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-[#f6f6f8] px-2 py-1.5 font-mono text-[10px] text-[#565068]">
                        <FileText className="h-3 w-3" />
                        SOP-Dispatch.pdf · §3.2
                      </div>
                    </div>
                    <div className="mt-2.5 rounded-lg border border-[#c4234c]/20 bg-[#fff1f4] px-2.5 py-2 text-[10px] leading-snug text-[#c4234c]">
                      {isSw ? 'Mada isiyo na chanzo: hukataa na kupeleka kwa Msaada.' : 'Uncovered topic: refuses and escalates to Support.'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 5-Module Deck */}
        <section id="modules" className="border-t border-black/[0.06] bg-[#f5f5f5] py-20">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-medium tracking-[-0.03em] text-[#090d1c] sm:text-4xl">
                {t(lang, modulesCopy.title)}
              </h2>
            </div>
            <ModuleExplorer lang={lang} />
          </div>
        </section>

        {/* Warm-paper Product Note (notes.txt) */}
        <section className="mx-auto max-w-2xl px-5 py-16 sm:px-8">
          <div className="os-window overflow-hidden rounded-2xl bg-[#fffbf4]">
            <div className="flex items-center justify-between border-b border-black/10 bg-[#f5efe3] px-4 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="font-mono text-[11px] text-[#565068]">notes.txt</span>
              <span className="w-8" />
            </div>
            <div className="space-y-4 p-6 text-sm leading-relaxed text-[#090d1c] sm:p-8 sm:text-[15px]">
              <p>
                {isSw
                  ? 'Watu wengi hawakwami kwa sababu mifumo ni migumu — wanakwama kwa sababu maelekezo yako kwa lugha moja tu na hupotea mara tu wanapobofya sehemu isiyo sahihi.'
                  : 'Most people don’t get stuck because software is hard — they get stuck because training assumes English fluency, constant internet, and never explains why a click matters.'}
              </p>
              <p className="font-medium">
                {isSw
                  ? 'Tumejenga Muongozo hapa Dar es Salaam ili mifumo halisi ifundishwe kwa Kiswahili na Kiingereza, kwa faragha, na hata mtandao ukiwa umezimwa.'
                  : 'We built Muongozo in Dar es Salaam so real web apps can be taught in Kiswahili and English, with privacy stops built in, even when the network is unplugged.'}
              </p>
              <div className="flex items-center justify-between border-t border-black/10 pt-4 text-xs text-[#565068]">
                <span className="flex items-center gap-2 font-medium text-[#090d1c]">
                  <MuongozoLogo size={20} />
                  Hanki Technologies · Dar es Salaam
                </span>
                <a
                  href="https://hanki.co.tz"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#0c7c72] hover:underline"
                >
                  hanki.co.tz
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Bold Hanki Night-Indigo Band: Workplace Governance + 7 Offline Editions */}
        <section id="workplace" className="bg-[#090d1c] py-20 text-[#f4f1ea]">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <div className="font-mono text-xs uppercase tracking-wider text-[#f5b301]">
                {t(lang, workplaceCopy.eyebrow)}
              </div>
              <h2 className="mt-2 text-3xl font-medium tracking-[-0.03em] text-[#f4f1ea] sm:text-4xl">
                {t(lang, workplaceCopy.title)}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#b7b3c9] sm:text-base">
                {t(lang, workplaceCopy.body)}
              </p>
            </div>

            {/* 3 crisp white OS-window cards inside the Night-Indigo band */}
            <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
              {workplaceCopy.pillars.map((pillar, i) => (
                <div
                  key={pillar.tag.en}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-white text-[#090d1c] shadow-lg"
                >
                  <div className="flex items-center justify-between border-b border-black/10 bg-[#f4f4f6] px-3.5 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                    </div>
                    <span
                      className={
                        'font-mono text-[10px] font-semibold uppercase tracking-wider ' +
                        (i === 0 ? 'text-[#c4234c]' : i === 1 ? 'text-[#8a6200]' : 'text-[#0c7c72]')
                      }
                    >
                      {t(lang, pillar.tag)}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-semibold tracking-tight text-[#090d1c]">
                      {t(lang, pillar.title)}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#565068]">
                      {t(lang, pillar.body)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/workplace"
                className="btn pill-sun btn-lg"
              >
                {t(lang, workplaceCopy.primaryCta)}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/connector-example.html"
                className="btn pill-night btn-lg"
              >
                {t(lang, workplaceCopy.secondaryCta)}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard" prefetch={false}
                className="btn pill-night btn-lg"
              >
                {t(lang, workplaceCopy.tertiaryCta)}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* 7 Offline HTML Editions inside dark terminal strip */}
            <div
              id="offline"
              className="mt-14 overflow-hidden rounded-2xl border border-[#2a3148] bg-[#10162b]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2a3148] px-5 py-3.5">
                <div>
                  <div className="text-sm font-semibold text-[#f4f1ea]">
                    {t(lang, offlineCopy.title)}
                  </div>
                  <div className="mt-0.5 text-xs text-[#b7b3c9]">
                    {isSw
                      ? 'Faili moja ya HTML, tayari kwa USB au Wi-Fi ya ofisi.'
                      : 'Single-file HTML bundles ready for USB drives or local Wi-Fi.'}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3ddec8]/30 bg-[#3ddec8]/10 px-3 py-1 font-mono text-[11px] text-[#3ddec8]">
                  <Lock className="h-3 w-3" />
                  npm run offline · connect-src &apos;none&apos;
                </span>
              </div>
              <div className="divide-y divide-[#2a3148]">
                {offlineCopy.bundles.map((b) => (
                  <div
                    key={b.file}
                    className="grid grid-cols-1 items-center gap-1 px-5 py-3 text-xs sm:grid-cols-12 sm:gap-4"
                  >
                    <span className="font-mono font-medium text-[#f4f1ea] sm:col-span-4">
                      {b.file}
                    </span>
                    <span className="text-[#b7b3c9] sm:col-span-6">{t(lang, b.desc)}</span>
                    <span className="font-mono text-[11px] text-[#3ddec8] sm:col-span-2 sm:text-right">
                      0 requests
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Clean White Stacked FAQ Accordion */}
        <section className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-medium tracking-[-0.03em] text-[#090d1c]">
              {isSw ? 'maswali yanayoulizwa mara kwa mara' : 'frequently asked questions'}
            </h2>
            <p className="mt-2 text-sm text-[#565068]">
              {isSw
                ? 'mambo muhimu kuhusu faragha, matoleo ya nje ya mtandao, na kuanza.'
                : 'what to know about privacy, offline editions, and getting started.'}
            </p>
          </div>

          <div className="os-window-sm mt-8 divide-y divide-black/10 overflow-hidden rounded-2xl">
            {FAQ_ITEMS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q.en} className="bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-[#090d1c] transition hover:bg-[#fafafa]"
                  >
                    <span>{t(lang, item.q)}</span>
                    {open ? (
                      <Minus className="h-4 w-4 shrink-0 text-[#565068]" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-[#565068]" />
                    )}
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-xs leading-relaxed text-[#565068] sm:text-sm">
                      {t(lang, item.a)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Minimal 4-Column Footer */}
      <footer className="border-t border-black/10 bg-[#f5f5f5] py-14">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#090d1c]">
                {t(lang, footerCopy.colProduct)}
              </div>
              <ul className="mt-3 space-y-2 text-xs text-[#565068]">
                <li>
                  <Link href="/live" className="hover:text-[#090d1c]">
                    Live Guidance
                  </Link>
                </li>
                <li>
                  <Link href="/academy" className="hover:text-[#090d1c]">
                    Academy
                  </Link>
                </li>
                <li>
                  <Link href="/copilot.html" className="hover:text-[#090d1c]">
                    Copilot Demo
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#090d1c]">
                {t(lang, footerCopy.colWorkplace)}
              </div>
              <ul className="mt-3 space-y-2 text-xs text-[#565068]">
                <li>
                  <Link href="/workplace" className="hover:text-[#090d1c]">
                    Workplace &amp; Studio
                  </Link>
                </li>
                <li>
                  <Link href="/connector-example.html" className="hover:text-[#090d1c]">
                    Warehouse Connector
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" prefetch={false} className="hover:text-[#090d1c]">
                    Operator Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#090d1c]">
                {t(lang, footerCopy.colCompany)}
              </div>
              <ul className="mt-3 space-y-2 text-xs text-[#565068]">
                <li>
                  <a
                    href="https://hanki.co.tz"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#090d1c]"
                  >
                    hanki.co.tz
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
                <li>Dar es Salaam, Tanzania</li>
              </ul>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <MuongozoLogo size={22} />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#090d1c]">
                  Muongozo
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#565068]">
                {t(lang, footerCopy.tagline)}
              </p>
            </div>
          </div>

          <div className="mt-12 border-t border-black/10 pt-6 text-center text-xs text-[#565068]">
            © 2026 Hanki Technologies · Built in Tanzania
          </div>
        </div>
      </footer>
    </div>
  );
}
