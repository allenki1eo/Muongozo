'use client';

import { useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import {
  ArrowRight,
  BookOpen,
  Check,
  FileSearch,
  Layers,
  MessageSquareText,
  MonitorPlay,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { modulesCopy, t, type Lang, type ModuleItem } from './copy';

function ModuleVisual({ id, lang }: { id: ModuleItem['id']; lang: Lang }) {
  const sw = lang === 'sw';

  if (id === 'academy') {
    return (
      <div className="rounded-xl border border-[#E4DED2] bg-[#FAF8F3] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[#0D5C54] font-semibold">ACADEMY · 2 MODES</span>
          <span className="rounded-full bg-white border border-[#E4DED2] px-2.5 py-0.5 text-[11px] text-[#45505E]">
            {sw ? 'Hifadhi rasimu ya taarifa' : 'Save a progress draft'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-lg border border-[#0D5C54]/30 bg-white p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#0D5C54]">
              {sw ? '1. Kuongozwa' : '1. Guided'}
            </div>
            <p className="mt-1.5 text-xs text-[#45505E] leading-relaxed">
              {sw
                ? 'Vitufe vilivyoangaziwa, maelezo ya "Kwa nini?", na kusikiliza kwa sauti.'
                : 'Highlighted targets, "Why?" explanations, and optional local speech.'}
            </p>
            <div className="mt-3 font-mono text-[11px] text-[#6B7582]">
              {sw ? 'Makosa · 0 · Hatua 4/4' : 'Mistakes · 0 · Step 4/4'}
            </div>
          </div>
          <div className="rounded-lg border border-[#E4DED2] bg-white p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#121820]">
              {sw ? '2. Kujitegemea' : '2. Solo'}
            </div>
            <p className="mt-1.5 text-xs text-[#45505E] leading-relaxed">
              {sw
                ? 'Taarifa tofauti bila alama za msaada. Vidokezo huhesabiwa kwa uwazi.'
                : 'Fresh data with zero highlights. Requested hints are counted honestly.'}
            </p>
            <div className="mt-3 font-mono text-[11px] text-[#0D5C54] font-medium">
              {sw ? 'Umeweza mwenyewe ✓' : 'Completed on your own ✓'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (id === 'live') {
    return (
      <div className="rounded-xl border border-[#E4DED2] bg-[#FAF8F3] p-5 space-y-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-[#0D5C54] font-semibold">HANKI DESK · LIVE</span>
          <span className="font-mono text-[11px] text-[#6B7582]">/live</span>
        </div>
        <div className="rounded-lg border border-[#E4DED2] bg-white p-4 space-y-2.5">
          <div className="text-xs font-medium text-[#121820]">
            {sw ? 'Swali la mwanafunzi:' : 'Learner asks locally:'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-md bg-[#F2F8F6] border border-[#C7DFD9] px-2.5 py-1 text-xs font-medium text-[#0D5C54]">
              &ldquo;Kwa nini Novemba?&rdquo;
            </span>
            <span className="rounded-md bg-[#FAF8F3] border border-[#E4DED2] px-2.5 py-1 text-xs text-[#45505E]">
              &ldquo;Sioni kitufe&rdquo;
            </span>
          </div>
          <div className="border-t border-[#EEEAE0] pt-2.5 text-xs text-[#45505E] leading-relaxed">
            {sw
              ? 'Utambuzi wa ndani hutambua kazi zote tatu na kutoa maelezo yaliyohakikiwa — hakuna ufunguo wa AI unaohitajika.'
              : 'Local phrase matching recognises all built-in tasks and retrieves reviewed explanations — no AI key required.'}
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-[#EBC78E] bg-[#FFF8EB] px-3 py-2 text-[11px] text-[#5C3A06]">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          {sw
            ? 'Husimama kiotomatiki kwenye kurasa za faragha na nenosiri.'
            : 'Automatically pauses on protected and sensitive screens.'}
        </div>
      </div>
    );
  }

  if (id === 'copilot') {
    return (
      <div className="rounded-xl border border-[#E4DED2] bg-[#FAF8F3] p-5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-[#0D5C54] font-semibold">COPILOT · SDK</span>
          <span className="font-mono text-[11px] text-[#6B7582]">muongozo.js</span>
        </div>
        <div className="rounded-lg border border-[#1D2B38] bg-[#101720] p-4 text-[#F4F1EA] space-y-3">
          <div className="flex items-center gap-2 text-xs text-[#C9D2DC]">
            <MessageSquareText className="h-3.5 w-3.5 text-[#3DDEC8] shrink-0" />
            <span>&ldquo;Nataka kuandaa taarifa ya mwezi&rdquo;</span>
          </div>
          <div className="rounded-md bg-[#182330] border border-[#283747] p-3 text-xs space-y-1.5">
            <div className="text-[#3DDEC8] font-mono text-[10px] uppercase">
              {sw ? 'Mwongozo uliopendekezwa · v1' : 'Matched guide · v1'}
            </div>
            <div className="font-medium text-white">
              {sw ? 'Andaa rasimu ya taarifa ya mwezi' : 'Prepare monthly progress report'}
            </div>
            <div className="text-[11px] text-[#9FB0C2]">
              {sw
                ? 'Hukumbuka hatua yako na kuweka kitufe cha kurudi ukikosea.'
                : 'Tracks per-version progress and shows a marked return pointer on wrong turns.'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (id === 'knowledge') {
    return (
      <div className="rounded-xl border border-[#E4DED2] bg-[#FAF8F3] p-5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-[#0D5C54] font-semibold">KNOWLEDGE · CITED</span>
          <span className="font-mono text-[11px] text-[#6B7582]">Workplace → Knowledge</span>
        </div>
        <div className="rounded-lg border border-[#C7DFD9] bg-white p-3.5 space-y-1.5">
          <div className="text-[11px] font-semibold text-[#0D5C54]">
            Q: &ldquo;Ninawezaje kuona rekodi ya mzigo wa Moshi?&rdquo;
          </div>
          <p className="text-xs text-[#45505E] leading-relaxed">
            {sw
              ? 'Jibu lenye nukuu halisi kutoka mwongozo wa ghala ulioidhinishwa + kiungo cha moja kwa moja cha mazoezi.'
              : 'Answered with an exact citation from the approved warehouse guide + a direct link to pair with the live guide.'}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4DED2] bg-white p-3.5 space-y-1">
          <div className="text-[11px] font-semibold text-[#6B7582]">
            Q: &ldquo;Ninaombaje likizo?&rdquo;
          </div>
          <p className="text-xs text-[#6B7582]">
            {sw
              ? 'Hukataa kwa uwazi (hakuna chanzo kilichoidhinishwa) na kupendekeza kuwasiliana na Msaada wa mkufunzi.'
              : 'Explicitly declines (no approved source) and offers trainer handoff in Support.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#E4DED2] bg-[#FAF8F3] p-5 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono text-[#0D5C54] font-semibold">STUDIO · TEACH MUONGOZO</span>
        <span className="font-mono text-[11px] text-[#6B7582]">max 12 steps</span>
      </div>
      <div className="space-y-2">
        {[
          { app: 'warehouse-v1', name: 'Hanki Warehouse', status: sw ? 'Imechapishwa' : 'Published' },
          { app: 'inventory-v1', name: 'Stock lookup', status: sw ? 'Kiolezo' : 'Template' },
          { app: 'dispatch-v1', name: 'Dispatch register', status: sw ? 'Kiolezo' : 'Template' },
        ].map((item) => (
          <div
            key={item.app}
            className="flex items-center justify-between rounded-lg border border-[#E4DED2] bg-white px-3.5 py-2.5 text-xs"
          >
            <div>
              <span className="font-semibold text-[#121820]">{item.name}</span>
              <span className="ml-2 font-mono text-[11px] text-[#6B7582]">{item.app}</span>
            </div>
            <span className="rounded-full bg-[#EDF5F3] px-2 py-0.5 text-[10px] font-semibold text-[#0D5C54]">
              {item.status}
            </span>
          </div>
        ))}
      </div>
      <div className="text-[11px] text-[#45505E]">
        {sw
          ? 'Rekodi ndani ya mfumo → Hakiki na hariri lugha mbili → Jaribu kama mwanafunzi → Chapisha.'
          : 'Demonstrate in app → Review & edit bilingual cues → Rehearse as learner → Publish version.'}
      </div>
    </div>
  );
}

const moduleIcons: Record<ModuleItem['id'], typeof BookOpen> = {
  academy: BookOpen,
  live: MonitorPlay,
  copilot: Sparkles,
  knowledge: FileSearch,
  studio: Layers,
};

export default function ModuleExplorer({ lang }: { lang: Lang }) {
  const [activeId, setActiveId] = useState<ModuleItem['id']>('academy');
  const active = modulesCopy.items.find((m) => m.id === activeId) ?? modulesCopy.items[0];

  return (
    <div>
      {/* Tab strip */}
      <div
        role="tablist"
        aria-label={t(lang, modulesCopy.eyebrow)}
        className="flex flex-wrap gap-2 border-b border-[#DED7C9] pb-4"
      >
        {modulesCopy.items.map((item) => {
          const Icon = moduleIcons[item.id];
          const selected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              data-module-tab={item.id}
              onClick={() => setActiveId(item.id)}
              className={clsx(
                'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition',
                selected
                  ? 'bg-[#121820] text-[#F6F3EC]'
                  : 'bg-white border border-[#E4DED2] text-[#45505E] hover:border-[#C5BCAB] hover:text-[#121820]',
              )}
            >
              <Icon className="h-4 w-4" />
              {t(lang, item.label)}
            </button>
          );
        })}
      </div>

      {/* Active panel */}
      <div
        role="tabpanel"
        className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
      >
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#0D5C54]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0D5C54]" />
            {active.routeLabel}
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#121820] leading-tight">
            {t(lang, active.headline)}
          </h3>
          <p className="text-[15px] leading-relaxed text-[#45505E]">
            {t(lang, active.summary)}
          </p>
          <ul className="space-y-2.5 pt-1">
            {active.bullets.map((b) => (
              <li key={b.en} className="flex items-start gap-2.5 text-sm text-[#26303D]">
                <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E3F1EE] text-[#0D5C54]">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </span>
                <span>{t(lang, b)}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2">
            {active.route.endsWith('.html') ? (
              <a
                href={active.route}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D5C54] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#094740]"
              >
                {t(lang, active.cta)}
                <ArrowRight className="h-4 w-4" />
              </a>
            ) : (
              <Link
                href={active.route}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D5C54] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#094740]"
              >
                {t(lang, active.cta)}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <ModuleVisual id={active.id} lang={lang} />
        </div>
      </div>
    </div>
  );
}
