'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { MuongozoLogo } from '../MuongozoLogo';
import { HeroCoachDemo } from './HeroCoachDemo';
import { ModuleExplorer } from './ModuleExplorer';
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

const PILLAR_TONES = ['text-hanki-hib', 'text-hanki-sun', 'text-hanki-lake'] as const;

export default function LandingPage() {
  const [lang, setLang] = useState<Lang>('en');

  return (
    <div
      data-landing="true"
      lang={lang}
      className="min-h-screen bg-hanki-bg font-sans text-hanki-ink antialiased selection:bg-hanki-sun selection:text-hanki-sunInk"
    >
      <header className="sticky top-0 z-40 border-b border-hanki-border bg-hanki-bg/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <MuongozoLogo size={32} />
              <span className="text-base font-semibold tracking-tight text-hanki-ink">
                Muongozo
              </span>
            </Link>
            <span className="hidden text-hanki-border sm:inline" aria-hidden="true">
              /
            </span>
            <a
              href="https://hanki.co.tz"
              target="_blank"
              rel="noreferrer"
              className="hidden text-xs text-hanki-sub transition hover:text-hanki-ink sm:inline"
            >
              {t(lang, navCopy.byHanki)}
            </a>
          </div>

          <nav className="hidden items-center gap-6 text-sm text-hanki-sub md:flex">
            <a href="#how-it-works" className="transition hover:text-hanki-ink">
              {t(lang, navCopy.howItWorks)}
            </a>
            <a href="#modules" className="transition hover:text-hanki-ink">
              {t(lang, navCopy.modules)}
            </a>
            <a href="#workplace" className="transition hover:text-hanki-ink">
              {t(lang, navCopy.workplace)}
            </a>
            <a href="#offline" className="transition hover:text-hanki-ink">
              {t(lang, navCopy.offline)}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div
              role="group"
              aria-label="Language"
              className="inline-flex rounded-md border border-hanki-border bg-hanki-card p-0.5 font-mono text-xs"
            >
              <button
                type="button"
                data-lang-btn="en"
                onClick={() => setLang('en')}
                className={
                  'rounded px-2 py-1 transition ' +
                  (lang === 'en'
                    ? 'bg-hanki-secondary font-semibold text-hanki-ink'
                    : 'text-hanki-sub hover:text-hanki-ink')
                }
              >
                EN
              </button>
              <button
                type="button"
                data-lang-btn="sw"
                onClick={() => setLang('sw')}
                className={
                  'rounded px-2 py-1 transition ' +
                  (lang === 'sw'
                    ? 'bg-hanki-secondary font-semibold text-hanki-ink'
                    : 'text-hanki-sub hover:text-hanki-ink')
                }
              >
                SW
              </button>
            </div>

            <Link
              href="/academy"
              className="hidden rounded-md px-3 py-1.5 text-sm text-hanki-sub transition hover:text-hanki-ink sm:inline-block"
            >
              {t(lang, navCopy.academy)}
            </Link>

            <Link
              href="/live"
              className="inline-flex items-center gap-1.5 rounded-md bg-hanki-sun px-3.5 py-1.5 text-sm font-semibold text-hanki-sunInk transition hover:brightness-105"
            >
              {t(lang, navCopy.liveCta)}
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-14">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em] text-hanki-sub sm:text-xs sm:tracking-[0.14em]">
              <span>{t(lang, heroCopy.eyebrow)}</span>
              <span className="hidden h-px w-8 bg-hanki-border sm:inline-block" aria-hidden="true" />
              <span className="whitespace-nowrap text-hanki-sun">EN · SW</span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-medium leading-[1.06] tracking-[-0.025em] text-hanki-ink sm:text-5xl lg:text-[3.75rem]">
              {t(lang, heroCopy.title)}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-hanki-sub sm:text-lg">
              {t(lang, heroCopy.lead)}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/live"
                className="inline-flex items-center gap-2 rounded-md bg-hanki-sun px-5 py-2.5 text-sm font-semibold text-hanki-sunInk transition hover:brightness-105"
              >
                {t(lang, heroCopy.primaryCta)}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/academy"
                className="inline-flex items-center gap-2 rounded-md border border-hanki-border bg-hanki-secondary px-5 py-2.5 text-sm font-medium text-hanki-ink transition hover:border-hanki-input hover:bg-hanki-accent"
              >
                {t(lang, heroCopy.secondaryCta)}
              </Link>
              <Link
                href="/copilot.html"
                className="inline-flex items-center gap-1.5 px-2 py-2 font-mono text-xs text-hanki-sub transition hover:text-hanki-lake"
              >
                {t(lang, heroCopy.tertiaryCta)}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-12">
            <HeroCoachDemo lang={lang} />
          </div>
        </section>

        <div className="h-1.5 w-full hanki-weave" aria-hidden="true" />

        <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="max-w-2xl">
            <div className="font-mono text-xs text-hanki-sun">01</div>
            <h2 className="mt-2 font-display text-3xl font-medium leading-tight tracking-tight text-hanki-ink sm:text-4xl">
              {t(lang, pedagogyCopy.title)}
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 border-t border-hanki-border sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-hanki-border">
            {pedagogyCopy.steps.map((step) => (
              <div
                key={step.num}
                className="border-b border-hanki-border py-6 sm:pr-6 lg:border-b-0 lg:px-6 lg:first:pl-0 lg:last:pr-0"
              >
                <div className="font-mono text-xs text-hanki-sun">{step.num}</div>
                <h3 className="mt-3 text-base font-semibold text-hanki-ink">
                  {t(lang, step.title)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-hanki-sub">
                  {t(lang, step.body)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="modules" className="border-t border-hanki-border bg-hanki-bg py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-10 max-w-2xl">
              <div className="font-mono text-xs text-hanki-sun">02</div>
              <h2 className="mt-2 font-display text-3xl font-medium leading-tight tracking-tight text-hanki-ink sm:text-4xl">
                {t(lang, modulesCopy.title)}
              </h2>
            </div>

            <ModuleExplorer lang={lang} />
          </div>
        </section>

        <section id="workplace" className="border-t border-hanki-border py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="font-mono text-xs text-hanki-sun">03</div>
              <h2 className="mt-2 font-display text-3xl font-medium leading-tight tracking-tight text-hanki-ink sm:text-4xl">
                {t(lang, workplaceCopy.title)}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-hanki-sub sm:text-base">
                {t(lang, workplaceCopy.body)}
              </p>

              <div className="mt-7 flex flex-col items-start gap-2.5">
                <Link
                  href="/workplace"
                  className="inline-flex items-center gap-2 rounded-md bg-hanki-sun px-4 py-2 text-sm font-semibold text-hanki-sunInk transition hover:brightness-105"
                >
                  {t(lang, workplaceCopy.primaryCta)}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <div className="flex flex-wrap gap-4 pt-1 font-mono text-xs text-hanki-sub">
                  <Link
                    href="/connector-example.html"
                    className="inline-flex items-center gap-1 transition hover:text-hanki-lake"
                  >
                    {t(lang, workplaceCopy.secondaryCta)}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1 transition hover:text-hanki-lake"
                  >
                    {t(lang, workplaceCopy.tertiaryCta)}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="divide-y divide-hanki-border border-y border-hanki-border lg:col-span-7">
              {workplaceCopy.pillars.map((pillar, i) => (
                <div key={pillar.tag.en} className="py-6">
                  <div className={'font-mono text-[11px] uppercase tracking-wider ' + PILLAR_TONES[i]}>
                    {t(lang, pillar.tag)}
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-hanki-ink">
                    {t(lang, pillar.title)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-hanki-sub">
                    {t(lang, pillar.body)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="offline" className="border-t border-hanki-border py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <div className="font-mono text-xs text-hanki-sun">04</div>
                <h2 className="mt-2 font-display text-3xl font-medium leading-tight tracking-tight text-hanki-ink sm:text-4xl">
                  {t(lang, offlineCopy.title)}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-hanki-sub sm:text-base">
                  {t(lang, offlineCopy.body)}
                </p>
              </div>
              <div className="rounded border border-hanki-border bg-hanki-card px-3.5 py-2 font-mono text-xs text-hanki-lake">
                npm run offline · connect-src &apos;none&apos;
              </div>
            </div>

            <div className="mt-10 overflow-hidden rounded-lg border border-hanki-border bg-hanki-card">
              <div className="hidden grid-cols-12 border-b border-hanki-border bg-hanki-bg/70 px-5 py-2.5 font-mono text-[11px] uppercase tracking-wider text-hanki-sub sm:grid">
                <span className="col-span-4">Bundle</span>
                <span className="col-span-6">Scope</span>
                <span className="col-span-2 text-right">Network</span>
              </div>
              <div className="divide-y divide-hanki-border">
                {offlineCopy.bundles.map((bundle) => (
                  <div
                    key={bundle.file}
                    className="grid grid-cols-1 items-center gap-1 px-5 py-3.5 sm:grid-cols-12 sm:gap-4"
                  >
                    <div className="font-mono text-xs font-medium text-hanki-ink sm:col-span-4 sm:text-sm">
                      {bundle.file}
                    </div>
                    <div className="text-sm text-hanki-sub sm:col-span-6">
                      {t(lang, bundle.desc)}
                    </div>
                    <div className="font-mono text-[11px] text-hanki-lake sm:col-span-2 sm:text-right">
                      0 requests
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-hanki-border py-16">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-medium tracking-tight text-hanki-ink sm:text-3xl">
                {t(lang, closingCopy.title)}
              </h2>
              <p className="mt-2 text-sm text-hanki-sub">
                {t(lang, closingCopy.body)}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/live"
                className="inline-flex items-center gap-2 rounded-md bg-hanki-sun px-5 py-2.5 text-sm font-semibold text-hanki-sunInk transition hover:brightness-105"
              >
                {t(lang, closingCopy.primaryCta)}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/academy"
                className="inline-flex items-center gap-2 rounded-md border border-hanki-border bg-hanki-secondary px-5 py-2.5 text-sm font-medium text-hanki-ink transition hover:border-hanki-input"
              >
                {t(lang, closingCopy.secondaryCta)}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-hanki-border bg-hanki-bg pt-14">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2.5">
                <MuongozoLogo size={30} />
                <span className="text-base font-semibold text-hanki-ink">Muongozo</span>
              </div>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-hanki-sub">
                {t(lang, footerCopy.tagline)}
              </p>
              <p className="mt-4 text-xs text-hanki-sub">
                {t(lang, footerCopy.productOf)}{' '}
                <a
                  href="https://hanki.co.tz"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-hanki-sun underline-offset-4 hover:underline"
                >
                  Hanki Technologies
                </a>{' '}
                · {t(lang, footerCopy.location)}
              </p>
            </div>

            <div className="lg:col-span-2">
              <div className="font-mono text-xs uppercase tracking-wider text-hanki-ink">
                {t(lang, footerCopy.colProduct)}
              </div>
              <ul className="mt-3 space-y-2 text-sm text-hanki-sub">
                <li>
                  <Link href="/live" className="transition hover:text-hanki-ink">
                    Live Guidance
                  </Link>
                </li>
                <li>
                  <Link href="/academy" className="transition hover:text-hanki-ink">
                    Academy
                  </Link>
                </li>
                <li>
                  <Link href="/copilot.html" className="transition hover:text-hanki-ink">
                    Copilot Demo
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <div className="font-mono text-xs uppercase tracking-wider text-hanki-ink">
                {t(lang, footerCopy.colWorkplace)}
              </div>
              <ul className="mt-3 space-y-2 text-sm text-hanki-sub">
                <li>
                  <Link href="/workplace" className="transition hover:text-hanki-ink">
                    Workplace &amp; Studio
                  </Link>
                </li>
                <li>
                  <Link href="/connector-example.html" className="transition hover:text-hanki-ink">
                    Warehouse Connector
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="transition hover:text-hanki-ink">
                    Operator Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <div className="font-mono text-xs uppercase tracking-wider text-hanki-ink">
                {t(lang, footerCopy.colCompany)}
              </div>
              <ul className="mt-3 space-y-2 text-sm text-hanki-sub">
                <li>
                  <a
                    href="https://hanki.co.tz"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 transition hover:text-hanki-ink"
                  >
                    hanki.co.tz
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="select-none overflow-hidden pb-4 text-center font-display text-[clamp(3.2rem,12vw,9.5rem)] font-medium leading-none tracking-[0.08em] text-hanki-border/35"
          >
            MUONGOZO
          </div>
        </div>

        <div className="h-1.5 w-full hanki-weave" aria-hidden="true" />
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 text-xs text-hanki-sub sm:px-8">
          <span>© 2026 Hanki Technologies</span>
          <span>Built in Tanzania</span>
        </div>
      </footer>
    </div>
  );
}
