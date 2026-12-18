'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  FileText,
  FolderOpen,
  GraduationCap,
  Landmark,
  Lightbulb,
  MousePointer2,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  Square,
  UserRound,
  Volume2,
} from 'lucide-react';
import { lessons, type Mode } from './lessons';
import { current, fresh, restore, update, type Session } from './engine';

const storageKey = 'muongozo.academy.v1';
const subjects = [BriefcaseBusiness, ReceiptText, Landmark];
const symbols: Record<string, typeof BookOpen> = {
  reports: FolderOpen,
  tasks: ClipboardList,
  profile: UserRound,
  books: BookOpen,
  plans: FileText,
  draft: FileText,
  payments: ReceiptText,
  receipt: ReceiptText,
  history: FolderOpen,
  review: ClipboardList,
  cancel: ShieldCheck,
};

function Mark() {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#5035cf" />
      <path
        d="M7 29V10l13 13 13-13v19"
        stroke="#fff"
        strokeWidth="4.5"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="20" cy="31" r="2.5" fill="#bcff94" />
    </svg>
  );
}

export default function Academy({ live = false }: { live?: boolean }) {
  const [session, setSession] = useState(fresh);
  const [ready, setReady] = useState(false);
  const [persist, setPersist] = useState(true);
  const [retry, setRetry] = useState('');
  const [why, setWhy] = useState(false);
  const [speech, setSpeech] = useState<'playing' | 'missing' | 'off'>('off');
  const [clear, setClear] = useState(false);
  const coach = useRef<HTMLElement>(null);
  const voice = useRef<SpeechSynthesisUtterance | null>(null);
  const { lang, lesson, mode } = session;
  const { course, step, attempt, visible, done } = current(session);
  const t = (sw: string, en: string) => (lang === 'sw' ? sw : en);
  const Subject = subjects[lesson];
  const solo = mode === 'solo';
  const perfect = solo && !attempt.mistakes && !attempt.hints;
  const instruction = done
    ? course.outcome[lang]
    : visible
      ? step.instruction[lang]
      : t(
          'Jaribu mwenyewe. Ukikwama, omba kidokezo.',
          'Try it yourself. Ask for a hint if you get stuck.',
        );

  useEffect(() => {
    try {
      setSession(restore(localStorage.getItem(storageKey)));
    } catch {
      setPersist(false);
    }
    setReady(true);
    window.speechSynthesis?.getVoices();
    return () => {
      if (voice.current) window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    if (!ready || !persist) return;
    try {
      if (session === fresh) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, JSON.stringify(session));
    } catch {
      setPersist(false);
    }
  }, [ready, session, persist]);

  function stop() {
    if (voice.current) {
      voice.current = null;
      window.speechSynthesis?.cancel();
    }
    setSpeech('off');
  }

  function listen() {
    if (speech === 'playing') return stop();
    const synth = window.speechSynthesis;
    const local = synth
      ?.getVoices()
      .find((v) => v.localService && v.lang.toLowerCase().split(/[-_]/)[0] === lang);
    if (!local) return setSpeech('missing');
    const words = [course.goal[lang], retry && step?.retry[lang], instruction, why && step?.why[lang]];
    const line = new SpeechSynthesisUtterance(words.filter(Boolean).join(' '));
    voice.current = line;
    line.voice = local;
    line.lang = local.lang;
    line.rate = 0.92;
    line.onend = () => {
      if (voice.current === line) {
        voice.current = null;
        setSpeech('off');
      }
    };
    line.onerror = () => {
      if (voice.current === line) {
        voice.current = null;
        setSpeech('missing');
      }
    };
    setSpeech('playing');
    synth.speak(line);
  }

  function change(next: Session, wrong = '', focus = true) {
    stop();
    setSession(next);
    setRetry(wrong);
    setWhy(false);
    setClear(false);
    if (focus)
      requestAnimationFrame(() => {
        const el = coach.current;
        el?.focus({ preventScroll: true });
        if (
          el &&
          (el.getBoundingClientRect().top < 0 || el.getBoundingClientRect().bottom > innerHeight)
        ) {
          el.scrollIntoView({ block: 'start' });
        }
      });
  }

  const progress = Math.min(attempt.step + 1, course.steps.length);
  const modeLabels: [Mode, string][] = [
    ['guided', t('Niongoze', 'Guide me')],
    ['solo', t('Nijaribu', 'Try solo')],
  ];
  const nextLesson = (lesson + 1) % lessons.length;
  return (
    <div className="academy" lang={lang} data-ready={ready}>
      <header>
        <div className="a-wrap a-row">
          <div className="a-brand">
            <Mark />
            Muongozo <span>HANKI</span>
          </div>
          <div className="a-toggle" role="group" aria-label={t('Lugha', 'Language')}>
            {(['sw', 'en'] as const).map((l) => (
              <button
                key={l}
                lang={l}
                aria-pressed={lang === l}
                onClick={() => change({ ...session, lang: l }, retry, false)}
              >
                {l === 'sw' ? 'Kiswahili' : 'English'}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main className="a-wrap">
        <nav aria-label={t('Masomo', 'Lessons')}>
          {lessons.map((pair, i) => {
            const Icon = subjects[i];
            const finished = current({ ...session, lesson: i, mode: 'solo' }).done;
            return (
              <button
                key={pair.guided.id}
                aria-pressed={lesson === i}
                data-lesson={pair.guided.id}
                onClick={() => change({ ...session, lesson: i, mode: 'guided' }, '', false)}
              >
                <Icon />
                {pair.guided.name[lang]}
                {finished && <Check aria-label={t('Umekamilisha', 'Completed')} />}
              </button>
            );
          })}
          {live && <a href="/copilot.html" className="a-copilot">Muongozo Copilot <ArrowRight/></a>}
          {live && <a href="/live" className="a-live">{t('Niongoze kwenye mfumo', 'Live guide')} <ArrowRight/></a>}
        </nav>
        <div className="a-heading">
          <div>
            <div className="a-kicker">
              <GraduationCap />
              {t('Somo la vitendo', 'Practice lesson')} · 0{lesson + 1}
            </div>
            <h1>{course.title[lang]}</h1>
          </div>
          <div className="a-toggle" role="group" aria-label={t('Njia ya kujifunza', 'Learning mode')}>
            {modeLabels.map(([id, label]) => (
              <button
                key={id}
                data-mode={id}
                aria-pressed={mode === id}
                onClick={() => change({ ...session, mode: id }, '', false)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="a-goal">{course.goal[lang]}</p>
        <div className="a-grid">
          <aside
            className="a-coach"
            ref={coach}
            tabIndex={-1}
            aria-label={t('Mwongozo wako', 'Your guide')}
          >
            <div className="a-row">
              <strong>
                <span className="a-orb">
                  <MousePointer2 fill="white" size={19} />
                </span>
                Muongozo
              </strong>
              <span className="a-count">
                {done
                  ? t('Umekamilisha', 'Complete')
                  : t('Hatua', 'Step') + ' ' + progress + ' / ' + course.steps.length}
              </span>
            </div>
            <div className="a-steps" aria-hidden="true">
              {course.steps.map((s, i) => (
                <i key={s.screen} className={i < progress ? 'a-filled' : ''} />
              ))}
            </div>
            <div aria-live="polite" aria-atomic="true">
              {retry && (
                <div className="a-retry">
                  <Lightbulb />
                  {step.retry[lang]}
                </div>
              )}
              <p className="a-instruction">{instruction}</p>
              {why && !done && <p className="a-explain">{step.why[lang]}</p>}
            </div>
            <div className="a-controls">
              {!done &&
                (visible ? (
                  <button
                    aria-expanded={why}
                    onClick={() => {
                      stop();
                      setWhy(!why);
                    }}
                  >
                    <CircleHelp />
                    {why ? t('Ficha', 'Hide') : t('Kwa nini?', 'Why?')}
                  </button>
                ) : (
                  <button data-hint onClick={() => change(update(session, 'hint'))}>
                    <Lightbulb />
                    {t('Kidokezo', 'Hint')}
                  </button>
                ))}
              <button onClick={listen}>
                {speech === 'playing' ? (
                  <>
                    <Square />
                    {t('Simamisha', 'Stop')}
                  </>
                ) : (
                  <>
                    <Volume2 />
                    {t('Sikiliza', 'Listen')}
                  </>
                )}
              </button>
            </div>
            {speech === 'missing' && (
              <p className="a-note" role="status">
                {t(
                  'Kifaa hiki hakina sauti ya Kiswahili inayopatikana bila intaneti. Endelea kwa kusoma.',
                  'No offline English voice is available on this device. Follow the written instructions.',
                )}
              </p>
            )}
          </aside>
          <section className="a-portal" aria-label={t('Mfumo wa mazoezi', 'Practice portal')}>
            <div className="a-bar a-row">
              <strong lang="en">
                <Subject />
                {course.portal}
              </strong>
              <span>{t('MFANO', 'DEMO')}</span>
            </div>
            {!done ? (
              <div className="a-body" lang="en">
                <h2>{step.screen}</h2>
                <p>{step.context}</p>
                <div className="a-choices">
                  {step.choices.map((c, i) => {
                    const highlight = visible && step.target === c.id;
                    const Icon = symbols[c.id];
                    return (
                      <button
                        key={step.screen + c.id}
                        data-choice={c.id}
                        data-target={highlight || undefined}
                        className={retry === c.id ? 'a-wrong' : ''}
                        onClick={() =>
                          change(update(session, 'pick', c.id), c.id === step.target ? '' : c.id)
                        }
                      >
                        <span className="a-tile" aria-hidden="true">
                          {Icon ? <Icon /> : String.fromCharCode(65 + i)}
                        </span>
                        <span>
                          {c.label}
                          {c.detail && <small>{c.detail}</small>}
                        </span>
                        {highlight ? (
                          <span className="a-pointer" aria-hidden="true">
                            <MousePointer2 fill="currentColor" />
                          </span>
                        ) : (
                          <ChevronRight />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="a-body a-success" role="status">
                <span>
                  <Check />
                </span>
                <h2>
                  {perfect
                    ? t('Umeweza mwenyewe!', 'You did it on your own!')
                    : t('Umemaliza zoezi!', 'Exercise complete!')}
                </h2>
                <p>
                  {t('Makosa', 'Mistakes')} · {attempt.mistakes}{' '}
                  {solo && (
                    <>
                      {' '}
                      / {t('Vidokezo', 'Hints')} · {attempt.hints}
                    </>
                  )}
                </p>
                <button
                  className="a-main"
                  data-continue
                  onClick={() =>
                    change(
                      !solo
                        ? update({ ...session, mode: 'solo' }, 'restart')
                        : perfect
                          ? { ...session, lesson: nextLesson, mode: 'guided' }
                          : update(session, 'restart'),
                    )
                  }
                >
                  {!solo
                    ? t('Jaribu bila msaada', 'Try without help')
                    : perfect
                      ? lessons[nextLesson].guided.name[lang]
                      : t('Jaribu tena', 'Try again')}
                  <ArrowRight />
                </button>
              </div>
            )}
            <div className="a-row a-bottom">
              <button
                disabled={done || attempt.step === 0}
                onClick={() => change(update(session, 'back'))}
              >
                <ArrowLeft />
                {t('Rudi', 'Back')}
              </button>
              <button data-restart onClick={() => change(update(session, 'restart'))}>
                <RotateCcw />
                {t('Anza upya', 'Restart')}
              </button>
            </div>
          </section>
        </div>
        <footer>
          <div>
            <ShieldCheck />
            <p>
              {t(
                'Huu ni mfano wa kujifunzia. Haujaunganishwa na PEPMIS, TRA wala benki yoyote.',
                'Fictional practice only. No connection to PEPMIS, TRA or any bank.',
              )}
              <small>
                {persist
                  ? t(
                      'Maendeleo yako yanabaki kwenye kifaa hiki tu.',
                      'Progress stays on this device only.',
                    )
                  : t(
                      'Kivinjari hakiruhusu kuhifadhi maendeleo.',
                      'Browser storage unavailable. Progress lasts for this session.',
                    )}
              </small>
            </p>
          </div>
          {clear ? (
            <div className="a-confirm">
              <span>{t('Futa maendeleo yote?', 'Clear all saved progress?')}</span>
              <button onClick={() => change(fresh, '', false)}>{t('Futa', 'Clear')}</button>
              <button onClick={() => setClear(false)}>{t('Ghairi', 'Cancel')}</button>
            </div>
          ) : (
            <button data-clear onClick={() => setClear(true)}>
              {t('Futa maendeleo', 'Clear progress')}
            </button>
          )}
        </footer>
      </main>
    </div>
  );
}
