'use client';

import { useState, useEffect, useRef } from 'react';
import {
  CircleHelp,
  Pause,
  Play,
  CheckCircle2,
  MousePointer2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import Desk from '../live/Desk';
import { ReadStep } from '../tutor/ReadStep';
import Tutor from '../tutor/Tutor';
import { observe, type Status } from '../live/observer';
import { replay, type Lesson } from './model';

export default function Player({
  lesson,
  version,
  initialEnglish = false,
  onComplete,
}: {
  lesson: Lesson;
  version?: number;
  initialEnglish?: boolean;
  onComplete?: () => void;
}) {
  const [lang, setLang] = useState<'sw' | 'en'>(initialEnglish ? 'en' : 'sw');
  const [run, setRun] = useState(0);
  const [why, setWhy] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const next = useRef(0);
  const host = useRef<HTMLElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const coach = useRef<HTMLElement>(null);
  const t = (sw: string, en: string) => (lang === 'sw' ? sw : en);
  const active = status?.kind !== 'paused' && status?.kind !== 'done';
  useEffect(() => {
    if (!host.current || !cursor.current || !active) return;
    const end = observe(
      host.current,
      cursor.current,
      (screen) => replay(lesson, screen, next.current),
      (s) => {
        setWhy(false);
        if (s.kind === 'step' && !s.recover) next.current = s.step.position;
        setStatus(s);
        if (s.kind === 'done') onComplete?.();
      },
      coach.current,
    );
    function pause(e: KeyboardEvent) {
      if (e.key === 'Escape') setStatus({ kind: 'paused', reason: 'manual' });
    }
    document.addEventListener('keydown', pause);
    return () => {
      end();
      document.removeEventListener('keydown', pause);
    };
  }, [lesson, run, active, onComplete]);
  return (
    <div className="mz-live st-player" lang={lang}>
      <div className="mz-frame">
        <div className="mz-line st-player-top">
          <strong>Muongozo {version ? '· v' + version : t('· Hakiki', '· Preview')}</strong>
          <div className="mz-langs">
            <button aria-pressed={lang === 'sw'} onClick={() => setLang('sw')}>
              Kiswahili
            </button>
            <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
              English
            </button>
          </div>
        </div>
        <h1>{lesson.title[lang]}</h1>
        <div className="mz-grid">
          <aside className="mz-coach" ref={coach} data-guide={status?.kind}>
            <div className="mz-guide-name">
              <span>
                <MousePointer2 fill="white" />
              </span>{' '}
              Muongozo
            </div>
            <div aria-live="polite">
              {status?.kind === 'step' && (
                <>
                  <div className="mz-progress">
                    <span>
                      {t('Hatua', 'Step')} {status.step.position} / {status.total}
                    </span>
                    {lesson.frames.map((f, i) => (
                      <i key={f.from} className={i < status.step.position ? 'filled' : ''} />
                    ))}
                  </div>
                  <p className="mz-copy">{status.step.text[lang]}</p>
                  {why && <p className="mz-why">{status.step.why[lang]}</p>}
                </>
              )}
              {status?.kind === 'done' && (
                <div className="mz-success">
                  <CheckCircle2 />
                  {status.result[lang]}
                </div>
              )}
              {status?.kind === 'paused' && (
                <p className="mz-paused">
                  {status.reason === 'manual'
                    ? t('Umesitisha mwongozo.', 'Guide paused.')
                    : t(
                        'Mwongozo umesimama. Rudi kwenye ukurasa salama kisha uendelee.',
                        'Guide paused. Return to a supported, non-private screen before resuming.',
                      )}
                </p>
              )}
            </div>
            <div className="mz-controls">
              {status?.kind === 'step' && (
                <>
                  <button aria-expanded={why} onClick={() => setWhy(!why)}>
                    <CircleHelp />
                    {t('Kwa nini?', 'Why?')}
                  </button>
                  <ReadStep
                    key={lang + status.step.target + String(why)}
                    lang={lang}
                    words={status.step.text[lang] + (why ? ' ' + status.step.why[lang] : '')}
                  />
                  <button onClick={() => setStatus({ kind: 'paused', reason: 'manual' })}>
                    <Pause />
                    {t('Sitisha', 'Pause')}
                  </button>
                </>
              )}
              {status?.kind === 'paused' && (
                <button onClick={() => setStatus(null)}>
                  <Play />
                  {t('Endelea', 'Resume')}
                </button>
              )}
              {status?.kind === 'done' && (
                <button
                  onClick={() => {
                    next.current = 0;
                    setRun((r) => r + 1);
                    setStatus(null);
                  }}
                >
                  <RotateCcw />
                  {t('Rudia', 'Replay')}
                </button>
              )}
            </div>
            {status && <Tutor lang={lang} host={host} status={status} version={version} />}
          </aside>
          <Desk key={run} host={host} isolated />
        </div>
        <footer>
          <ShieldCheck />
          {t(
            'Mazoezi tu. Usitumie taarifa binafsi.',
            'Practice only. Do not enter personal information.',
          )}
        </footer>
      </div>
      <div hidden aria-hidden="true" className="mz-cursor" ref={cursor}>
        <MousePointer2 fill="#6540dc" stroke="white" />
      </div>
    </div>
  );
}
