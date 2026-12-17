'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Check,
  CircleHelp,
  ClipboardList,
  FileSearch,
  GraduationCap,
  LockKeyhole,
  MousePointer2,
  Pause,
  Play,
  ShieldCheck,
  X,
  Volume2,
  Square,
} from 'lucide-react';
import Desk from './Desk';
import { observe, type Pause as StopReason, type Status } from './observer';
import { tasks, titles, type Task } from './workflows';

const key = 'muongozo.live.hanki.v1';
const icons = { report: ClipboardList, receipt: FileSearch, training: GraduationCap };
const warnings: Record<StopReason, [string, string]> = {
  private: [
    'Skrini hii ni ya faragha. Rudi kwenye mfumo kabla ya kuendelea.',
    'This area is private. Return to the workspace before resuming.',
  ],
  unsupported: [
    'Toleo hili la ukurasa halitambuliki. Rudi kwenye ukurasa unaotumika.',
    'I cannot recognise this page version. Return to a supported screen.',
  ],
  missing: [
    'Kitufe hakionekani hapa. Hakiki ukurasa kisha ujaribu tena.',
    'The expected control is missing. Check the page and try again.',
  ],
  ambiguous: [
    'Kuna vitufe vinavyofanana. Siwezi kuchagua kwa uhakika.',
    'More than one control matches. I cannot safely point to one.',
  ],
  blocked: [
    'Kitufe kimefichwa au hakipatikani. Subiri kiwe tayari.',
    'The control is hidden or unavailable. Wait until it is ready.',
  ],
  manual: ['Endelea mwenyewe au uwashe mwongozo tena.', 'Explore on your own or resume the guide.'],
};

export default function Live({ academyLink }: { academyLink?: ReactNode }) {
  const host = useRef<HTMLElement>(null);
  const pointer = useRef<HTMLDivElement>(null);
  const coach = useRef<HTMLElement>(null);
  const [task, setTask] = useState<Task | null>(null);
  const [english, setEnglish] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const [why, setWhy] = useState(false);
  const [ready, setReady] = useState(false);
  const paused = status?.kind === 'paused';
  const done = status?.kind === 'done';
  const lang = english ? 'en' : 'sw';
  const t = (a: string, b: string) => (english ? b : a);

  useEffect(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (tasks.includes(s?.task)) {
        setTask(s.task);
        if (s.paused) setStatus({ kind: 'paused', reason: 'manual' });
      }
      setEnglish(s?.english === true);
    } catch {
      /* Optional session storage */
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      if (task && !done) sessionStorage.setItem(key, JSON.stringify({ task, english, paused }));
      else sessionStorage.removeItem(key);
    } catch {
      /* Optional session storage */
    }
  }, [task, english, paused, ready, done]);

  useEffect(() => {
    if (!task || paused || done || !host.current || !pointer.current) return;
    const disconnect = observe(
      host.current,
      pointer.current,
      task,
      (next) => {
        setWhy(false);
        setStatus(next);
      },
      coach.current,
    );
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') setStatus({ kind: 'paused', reason: 'manual' });
    }
    document.addEventListener('keydown', escape);
    return () => {
      disconnect();
      document.removeEventListener('keydown', escape);
    };
  }, [task, paused, done]);

  function choose(next: Task | null) {
    setTask(next);
    setStatus(null);
    setWhy(false);
  }

  return (
    <div lang={lang} className="mz-live" data-ready={ready}>
      <header>
        <div className="mz-frame mz-line">
          <div className="mz-word">
            <span>
              <MousePointer2 fill="white" />
            </span>
            Muongozo <small>HANKI</small>
          </div>
          <div className="mz-langs" role="group" aria-label={t('Lugha', 'Language')}>
            <button aria-pressed={!english} lang="sw" onClick={() => setEnglish(false)}>
              Kiswahili
            </button>
            <button aria-pressed={english} lang="en" onClick={() => setEnglish(true)}>
              English
            </button>
          </div>
        </div>
      </header>
      <main className="mz-frame">
        <div className="mz-line mz-label">
          {academyLink ?? <span>HANKI · {t('MAZOEZI', 'PRACTICE')}</span>}
          <span>
            <i />
            {t('Mfumo wa majaribio', 'Test workspace')}
          </span>
        </div>
        <h1>{t('Jifunze kwa vitendo', 'Learn by doing')}</h1>
        <p className="mz-sub">
          {t(
            'Chagua kazi. Nitakuonyesha pa kubonyeza kwenye Hanki Desk.',
            'Pick a task. I’ll show you where to click in Hanki Desk.',
          )}
        </p>
        <div className="mz-grid">
          <aside
            ref={coach}
            className="mz-coach"
            aria-label="Muongozo"
            data-guide={status?.kind ?? 'idle'}
          >
            <div className="mz-line">
              <strong className="mz-guide-name">
                <span>
                  <MousePointer2 fill="white" />
                </span>
                {task ? titles[task][lang] : t('Nikuonyeshe nini?', 'What would you like to do?')}
              </strong>
              {task && (
                <button
                  className="mz-close"
                  aria-label={t('Funga mwongozo', 'Close guide')}
                  onClick={() => choose(null)}
                >
                  <X />
                </button>
              )}
            </div>
            {!task && (
              <div className="mz-tasks">
                {tasks.map((id) => {
                  const Icon = icons[id];
                  return (
                    <button data-task={id} key={id} onClick={() => choose(id)}>
                      <Icon />
                      {titles[id][lang]}
                      <ArrowRight size={16} />
                    </button>
                  );
                })}
              </div>
            )}
            <div role="status" aria-atomic="true">
              {status?.kind === 'step' && (
                <>
                  <div className="mz-progress">
                    <span>
                      {t('Hatua', 'Step')} {status.step.position} / {status.total}
                    </span>
                    {Array.from({ length: status.total }, (_, i) => (
                      <i key={i} className={i < status.step.position ? 'filled' : ''} />
                    ))}
                  </div>
                  {status.recover && (
                    <small className="mz-recover">
                      {t('Turudi kwenye kazi yako', 'Let’s get back to your task')}
                    </small>
                  )}
                  <p className="mz-copy">{status.step.text[lang]}</p>
                  {why && <p className="mz-why">{status.step.why[lang]}</p>}
                </>
              )}
              {status?.kind === 'done' && (
                <>
                  <div className="mz-success">
                    <Check />
                    {t('Umefanikiwa!', 'Task complete!')}
                  </div>
                  <p className="mz-copy">{status.result[lang]}</p>
                </>
              )}
              {status?.kind === 'paused' && (
                <>
                  <div className="mz-paused">
                    <LockKeyhole />
                    {t('Mwongozo umesimama', 'Guide paused')}
                  </div>
                  <p className="mz-copy">{warnings[status.reason][english ? 1 : 0]}</p>
                </>
              )}
            </div>
            {status && (
              <div className="mz-controls">
                {status.kind === 'step' && (
                  <>
                    <button aria-expanded={why} onClick={() => setWhy(!why)}>
                      <CircleHelp />
                      {why ? t('Ficha', 'Hide') : t('Kwa nini?', 'Why?')}
                    </button>
                    <ReadStep
                      key={lang + status.step.target + status.step.text[lang] + String(why)}
                      lang={lang}
                      words={[status.step.text[lang], why && status.step.why[lang]]
                        .filter(Boolean)
                        .join(' ')}
                    />
                    <button data-pause onClick={() => setStatus({ kind: 'paused', reason: 'manual' })}>
                      <Pause />
                      {t('Sitisha', 'Pause')}
                    </button>
                  </>
                )}
                {status.kind === 'paused' && (
                  <button data-resume onClick={() => setStatus(null)}>
                    <Play />
                    {t('Endelea', 'Resume')}
                  </button>
                )}
                {status.kind === 'done' && (
                  <button onClick={() => choose(null)}>
                    {t('Chagua kazi nyingine', 'Choose another task')}
                    <ArrowRight />
                  </button>
                )}
              </div>
            )}
          </aside>
          <Desk host={host} />
        </div>
        <footer>
          <ShieldCheck />
          <span>
            {t(
              'Mfano wa Hanki pekee. Hakuna taarifa binafsi zinazohitajika. Unaweza kusitisha mwongozo wakati wowote.',
              'Hanki demo only. No personal details required. You can pause the guide at any time.',
            )}
          </span>
        </footer>
      </main>
      <div hidden aria-hidden="true" className="mz-cursor" ref={pointer}>
        <MousePointer2 fill="#6540dc" stroke="white" />
      </div>
    </div>
  );
}

// Read only reviewed copy. Changing the step, pausing or leaving stops speech.
export function ReadStep({ lang, words }: { lang: 'sw' | 'en'; words: string }) {
  const [state, setState] = useState<'idle' | 'speaking' | 'missing'>('idle');
  const voice = useRef<SpeechSynthesisUtterance | null>(null);
  function stop() {
    if (!voice.current) return;
    voice.current = null;
    window.speechSynthesis?.cancel();
  }
  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return stop;
  }, []);
  function read() {
    if (voice.current) {
      stop();
      setState('idle');
      return;
    }
    const synth = window.speechSynthesis;
    const local = synth
      ?.getVoices()
      .find((v) => v.localService && v.lang.toLowerCase().split(/[-_]/)[0] === lang);
    if (!local || typeof window.SpeechSynthesisUtterance !== 'function') {
      setState('missing');
      return;
    }
    const line = new SpeechSynthesisUtterance(words);
    line.lang = local.lang;
    line.voice = local;
    line.rate = 0.92;
    line.onend = () => {
      if (voice.current === line) {
        voice.current = null;
        setState('idle');
      }
    };
    line.onerror = () => {
      if (voice.current === line) {
        voice.current = null;
        setState('missing');
      }
    };
    voice.current = line;
    setState('speaking');
    synth.speak(line);
  }
  return (
    <>
      <button data-listen onClick={read}>
        {state === 'speaking' ? (
          <>
            <Square />
            {lang === 'sw' ? 'Acha' : 'Stop'}
          </>
        ) : (
          <>
            <Volume2 />
            {lang === 'sw' ? 'Sikiliza' : 'Listen'}
          </>
        )}
      </button>
      {state === 'missing' && (
        <small role="status" className="mz-speech">
          {lang === 'sw'
            ? 'Sauti ya Kiswahili haipatikani kwenye kifaa hiki. Soma maelekezo hapo juu.'
            : 'No local English voice is available. Follow the written guide.'}
        </small>
      )}
    </>
  );
}
