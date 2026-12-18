'use client';

import { useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileCode2,
  Globe,
  HardDrive,
  Lock,
  Terminal,
} from 'lucide-react';
import HeroCoachDemo from './HeroCoachDemo';
import ModuleExplorer from './ModuleExplorer';
import {
  closingCopy,
  footerCopy,
  heroCopy,
  modulesCopy,
  navCopy,
  offlineCopy,
  pedagogyCopy,
  t,
  workplaceCopy,
  type Lang,
} from './copy';

function MuongozoMark() {
  return (
    <svg
      viewBox="0 0 36 36"
      width="32"
      height="32"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="9" fill="#0D5C54" />
      <path
        d="M8 25.5V10.5L18 20L28 10.5V25.5"
        stroke="#F6F3EC"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="18" cy="27.5" r="2.2" fill="#D98A1A" />
    </svg>
  );
}

export default function LandingPage() {
  const [lang, setLang] = useState<Lang>('en');

  return (
    <div
      lang={lang}
      data-landing="true"
      className="min-h-screen bg-[#F6F3EC] text-[#121820] font-sans antialiased selection:bg-[#0D5C54] selection:text-white"
    >
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#E4DED2] bg-[#F6F3EC]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 h-16">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <MuongozoMark />
              <span className="text-[17px] font-bold tracking-tight text-[#121820]">
                Muongozo
              </span>
            </Link>
            <span className="hidden sm:inline-block h-4 w-px bg-[#D8D0C1]" aria-hidden="true" />
            <a
              href="https://hanki.co.tz"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[#5A6573] transition hover:text-[#0D5C54] truncate"
            >
              {t(lang, navCopy.byHanki)}
              <ArrowUpRight className="h-3 w-3 shrink-0" />
            </a>
          </div>

          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#45505E]"
          >
            <a href="#how-it-works" className="transition hover:text-[#121820]">
              {t(lang, navCopy.howItWorks)}
            </a>
            <a href="#modules" className="transition hover:text-[#121820]">
              {t(lang, navCopy.modules)}
            </a>
            <a href="#workplace" className="transition hover:text-[#121820]">
              {t(lang, navCopy.workplace)}
            </a>
            <a href="#offline" className="transition hover:text-[#121820]">
              {t(lang, navCopy.offline)}
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Bilingual toggle */}
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center rounded-lg border border-[#DCD5C7] bg-white p-0.5 text-xs font-semibold"
            >
              <button
                type="button"
                data-lang-btn="en"
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
                className={clsx(
                  'rounded-md px-2.5 py-1 transition',
                  lang === 'en'
                    ? 'bg-[#121820] text-[#F6F3EC]'
                    : 'text-[#5A6573] hover:text-[#121820]',
                )}
              >
                EN
              </button>
              <button
                type="button"
                data-lang-btn="sw"
                aria-pressed={lang === 'sw'}
                onClick={() => setLang('sw')}
                className={clsx(
                  'rounded-md px-2.5 py-1 transition',
                  lang === 'sw'
                    ? 'bg-[#121820] text-[#F6F3EC]'
                    : 'text-[#5A6573] hover:text-[#121820]',
                )}
              >
                SW
              </button>
            </div>

            <Link
              href="/academy"
              className="hidden sm:inline-flex items-center rounded-lg border border-[#D8D0C1] bg-white px-3.5 py-2 text-xs font-semibold text-[#121820] transition hover:border-[#B9B09F] hover:bg-[#FAF8F3]"
            >
              {t(lang, navCopy.academy)}
            </Link>
            <Link
              href="/live"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D5C54] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#094740]"
            >
              {t(lang, navCopy.liveCta)}
              <ArrowRight className="h-3.5 w-3.5 hidden sm:inline" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-6 space-y-6 lg:pt-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DCD5C7] bg-white px-3 py-1 text-[11px] font-mono font-medium uppercase tracking-wider text-[#0D5C54]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D98A1A]" />
                {t(lang, heroCopy.eyebrow)}
              </div>

              <h1 className="font-serif text-[2.4rem] sm:text-[3.25rem] font-medium leading-[1.08] tracking-[-0.025em] text-[#121820]">
                {t(lang, heroCopy.title)}
              </h1>

              <p className="text-base sm:text-[17px] leading-[1.65] text-[#45505E] max-w-xl">
                {t(lang, heroCopy.lead)}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/live"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0D5C54] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#094740]"
                >
                  {t(lang, heroCopy.primaryCta)}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/academy"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#CFC7B7] bg-white px-5 py-3 text-sm font-semibold text-[#121820] transition hover:border-[#A89E8B] hover:bg-[#FAF8F3]"
                >
                  {t(lang, heroCopy.secondaryCta)}
                </Link>
                <a
                  href="/copilot.html"
                  className="inline-flex items-center gap-1 px-2 py-2 text-sm font-medium text-[#0D5C54] underline-offset-4 hover:underline"
                >
                  {t(lang, heroCopy.tertiaryCta)}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Grounded factual strip */}
              <div className="pt-5 border-t border-[#E2DBD0] grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6">
                {heroCopy.facts.map((fact) => (
                  <div key={fact.en} className="flex items-center gap-2 text-xs font-medium text-[#374250]">
                    <Check className="h-3.5 w-3.5 text-[#0D5C54] shrink-0 stroke-[2.5]" />
                    <span>{t(lang, fact)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroCoachDemo lang={lang} />
            </div>
          </div>
        </section>

        {/* How it works — 4-step editorial ledger */}
        <section
          id="how-it-works"
          className="border-t border-[#E4DED2] bg-white py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="max-w-2xl space-y-3">
              <div className="font-mono text-xs font-semibold uppercase tracking-widest text-[#0D5C54]">
                {t(lang, pedagogyCopy.eyebrow)}
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#121820] leading-[1.15]">
                {t(lang, pedagogyCopy.title)}
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {pedagogyCopy.steps.map((step) => (
                <article
                  key={step.num}
                  className="border-t-2 border-[#121820] pt-5 space-y-3"
                >
                  <div className="font-mono text-xs font-semibold text-[#0D5C54]">
                    {step.num}
                  </div>
                  <h3 className="text-base font-bold tracking-tight text-[#121820]">
                    {t(lang, step.title)}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#45505E]">
                    {t(lang, step.body)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Module Explorer */}
        <section id="modules" className="border-t border-[#E4DED2] bg-[#F6F3EC] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="max-w-2xl space-y-3 mb-10">
              <div className="font-mono text-xs font-semibold uppercase tracking-widest text-[#0D5C54]">
                {t(lang, modulesCopy.eyebrow)}
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#121820] leading-[1.15]">
                {t(lang, modulesCopy.title)}
              </h2>
            </div>

            <div className="rounded-2xl border border-[#DFD8CA] bg-white p-6 sm:p-8 lg:p-10 shadow-[0_14px_40px_-24px_rgba(18,24,32,0.12)]">
              <ModuleExplorer lang={lang} />
            </div>
          </div>
        </section>

        {/* Dark Editorial Band: Workplace & Architecture */}
        <section
          id="workplace"
          className="bg-[#101720] text-[#F4F1EA] py-16 sm:py-24 border-y border-[#1E2A38]"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#3DDEC8]">
                  <Lock className="h-3.5 w-3.5" />
                  {t(lang, workplaceCopy.eyebrow)}
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#F4F1EA] leading-[1.14]">
                  {t(lang, workplaceCopy.title)}
                </h2>
                <p className="text-[15px] leading-relaxed text-[#B6C0CC]">
                  {t(lang, workplaceCopy.body)}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/workplace"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#D98A1A] px-4 py-2.5 text-sm font-semibold text-[#121820] transition hover:bg-[#E89B2B]"
                  >
                    {t(lang, workplaceCopy.primaryCta)}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="/connector-example.html"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#2C3B4D] bg-[#16202C] px-4 py-2.5 text-sm font-medium text-[#F4F1EA] transition hover:border-[#3DDEC8]/60"
                  >
                    {t(lang, workplaceCopy.secondaryCta)}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
                <div>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#9FB0C2] underline-offset-4 hover:text-[#3DDEC8] hover:underline"
                  >
                    {t(lang, workplaceCopy.tertiaryCta)}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-[#223040] border-y border-[#223040]">
                {workplaceCopy.pillars.map((pillar) => (
                  <div key={pillar.tag.en} className="py-6 first:pt-5 last:pb-5 space-y-2">
                    <div className="font-mono text-[11px] font-semibold tracking-widest text-[#3DDEC8]">
                      {t(lang, pillar.tag)}
                    </div>
                    <h3 className="text-lg font-semibold text-white tracking-tight">
                      {t(lang, pillar.title)}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#B6C0CC]">
                      {t(lang, pillar.body)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Offline-first Editions */}
        <section id="offline" className="bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#0D5C54]">
                  <HardDrive className="h-3.5 w-3.5" />
                  {t(lang, offlineCopy.eyebrow)}
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#121820] leading-[1.15]">
                  {t(lang, offlineCopy.title)}
                </h2>
                <p className="text-[15px] leading-relaxed text-[#45505E]">
                  {t(lang, offlineCopy.body)}
                </p>

                <div className="rounded-xl border border-[#E4DED2] bg-[#FAF8F3] p-4 font-mono text-xs text-[#121820]">
                  <div className="flex items-center gap-2 text-[#6B7582] mb-1.5">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>{lang === 'sw' ? 'Jenga faili zote za nje ya mtandao' : 'Build all self-contained editions'}</span>
                  </div>
                  <div className="font-semibold text-[#0D5C54]">$ npm run offline</div>
                  <div className="mt-1 text-[11px] text-[#6B7582]">
                    CSP: default-src &apos;none&apos;; connect-src &apos;none&apos;
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-[#E4DED2] bg-[#FAF8F3] divide-y divide-[#E7E1D5] overflow-hidden">
                  {offlineCopy.bundles.map((b) => (
                    <div
                      key={b.file}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 px-5 py-3.5 bg-white/80 hover:bg-white transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileCode2 className="h-4 w-4 text-[#0D5C54] shrink-0" />
                        <span className="font-mono text-xs font-semibold text-[#121820] truncate">
                          build/{b.file}
                        </span>
                      </div>
                      <span className="text-xs text-[#45505E] sm:text-right">
                        {t(lang, b.desc)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="border-t border-[#E4DED2] bg-[#F6F3EC] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="rounded-2xl border border-[#D8D0C1] bg-white px-6 py-10 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl space-y-2.5">
                <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#121820]">
                  {t(lang, closingCopy.title)}
                </h2>
                <p className="text-sm sm:text-base text-[#45505E]">
                  {t(lang, closingCopy.body)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/live"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0D5C54] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#094740]"
                >
                  {t(lang, closingCopy.primaryCta)}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/academy"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#CFC7B7] bg-[#FAF8F3] px-5 py-3 text-sm font-semibold text-[#121820] transition hover:bg-[#EFEAE0]"
                >
                  {t(lang, closingCopy.secondaryCta)}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E4DED2] bg-[#F6F3EC] py-12 text-sm text-[#45505E]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#E2DBD0]">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <MuongozoMark />
                <span className="text-base font-bold tracking-tight text-[#121820]">
                  Muongozo
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#5A6573] max-w-sm">
                {t(lang, footerCopy.tagline)}
              </p>
              <div className="pt-1 text-xs font-medium text-[#121820]">
                {t(lang, footerCopy.productOf)}{' '}
                <a
                  href="https://hanki.co.tz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-[#0D5C54] underline decoration-[#0D5C54]/40 underline-offset-4 hover:decoration-[#0D5C54]"
                >
                  Hanki Technologies
                  <ArrowUpRight className="h-3 w-3" />
                </a>{' '}
                · {t(lang, footerCopy.location)}
              </div>
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#121820]">
                {t(lang, footerCopy.colProduct)}
              </div>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/academy" className="hover:text-[#0D5C54] transition">
                    Academy
                  </Link>
                </li>
                <li>
                  <Link href="/live" className="hover:text-[#0D5C54] transition">
                    Live Guidance (Hanki Desk)
                  </Link>
                </li>
                <li>
                  <a href="/copilot.html" className="hover:text-[#0D5C54] transition">
                    Muongozo Copilot
                  </a>
                </li>
                <li>
                  <a href="/connector-example.html" className="hover:text-[#0D5C54] transition">
                    Warehouse Connector
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#121820]">
                {t(lang, footerCopy.colWorkplace)}
              </div>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/workplace" className="hover:text-[#0D5C54] transition">
                    Workplace Studio
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-[#0D5C54] transition">
                    Operator Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/studio" className="hover:text-[#0D5C54] transition">
                    Lesson Studio
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/enterprise" className="hover:text-[#0D5C54] transition">
                    Organizations & Connectors
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#121820]">
                {t(lang, footerCopy.colCompany)}
              </div>
              <ul className="space-y-2 text-xs">
                <li>
                  <a
                    href="https://hanki.co.tz"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#0D5C54] transition"
                  >
                    hanki.co.tz
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6B7582]">
            <div>© 2026 Hanki Technologies. All rights reserved.</div>
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'sw' : 'en'))}
              className="inline-flex items-center gap-1.5 font-medium text-[#45505E] hover:text-[#0D5C54] transition"
            >
              <Globe className="h-3.5 w-3.5" />
              {lang === 'en' ? 'Badili kwenda Kiswahili' : 'Switch to English'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
