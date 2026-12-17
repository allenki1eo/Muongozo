import { useEffect, useRef, useState, type RefObject } from 'react';
import { ArrowUp, ArrowRight, LifeBuoy, MapPin, Download, LocateFixed, X } from 'lucide-react';
import { titles, type Task } from '../live/workflows';
import { inspect, type Status } from '../live/observer';
import { understand, type Answer } from './language';
import { hints } from './hints';
import Voice from './Voice';
import { ReadStep } from './ReadStep';

type Props = {
  host: RefObject<HTMLElement>;
  status: Status | null;
  lang: 'sw' | 'en';
  task?: Task;
  choose?: (t: Task) => void;
  version?: number;
};

export default function Tutor(props: Props) {
  const { host, status, lang } = props;
  const [safe, setSafe] = useState(false);
  // The Live guide detaches after completion and before a task begins. Keep
  // dictation and questions out of sensitive areas during those states too.
  useEffect(() => {
    const root = host.current;
    if (!root) return;
    function check() {
      setSafe(
        !!root &&
          inspect(root, () => ({ kind: 'done', result: { sw: '', en: '' } })).status.kind === 'done',
      );
    }
    const changes = new MutationObserver(check);
    changes.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-mz-portal', 'data-mz-screen', 'data-mz-private', 'type', 'autocomplete'],
    });
    check();
    return () => changes.disconnect();
  }, [host]);
  if (!safe || status?.kind === 'paused')
    return (
      <small className="mt-privacy">
        {lang === 'sw' ? 'Maswali na kipaza sauti vimesitishwa.' : 'Questions and microphone paused.'}
      </small>
    );
  const key = [
    lang,
    status?.kind,
    status?.kind === 'step' && status.step.target,
    status?.kind === 'step' && status.step.text[lang],
  ].join(':');
  return <Dialogue key={key} {...props} />;
}

function Dialogue({ lang, host, task, choose, status, version }: Props) {
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [turn, setTurn] = useState(0);
  const [difficulty, setDifficulty] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const t = (sw: string, en: string) => (lang === 'sw' ? sw : en);
  const step = status?.kind === 'step' ? status.step : null;
  const idle = !status;
  const needsHelp = answer?.intent === 'human';
  const helpTitle = t('Msaada wa mkufunzi', 'Trainer help');
  function respond(a: Answer) {
    setQuery('');
    setTurn((n) => n + 1);
    if (a.intent === 'yes' && choose && answer?.options.length === 1 && answer.options[0] !== task) {
      choose(answer.options[0]);
      return;
    }
    if (a.intent === 'no') {
      setAnswer(null);
      return;
    }

    if (a.intent === 'scope' && choose && idle) {
      choose(a.options[0]);
      return;
    }
    if (a.intent === 'stuck' || a.intent === 'unknown') setDifficulty((n) => n + 1);
    setAnswer(a);
  }
  function find() {
    if (!step || !host.current || status?.kind !== 'step') return;
    const { control } = inspect(host.current, () => status);
    if (control?.hasAttribute('data-mz-focus')) {
      control.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      control.focus({ preventScroll: true });
    }
  }
  // Only fixed labels and numbers enter the optional note. No question,
  // transcript, authored text, URL, identifier or browser data is attached.
  const topic = task
    ? titles[task][lang]
    : version
      ? 'Studio · v' + version
      : choose
        ? t('Kuchagua kazi', 'Choosing a task')
        : t('Hakiki ya Studio', 'Studio preview');
  const stage =
    step && status?.kind === 'step'
      ? t('Hatua', 'Step') + ' ' + step.position + ' / ' + status.total
      : status?.kind === 'done'
        ? t('Mwisho wa somo', 'End of lesson')
        : t('Mwanzo', 'Start');
  const note = [
    'Muongozo · Hanki Desk',
    topic,
    stage,
    t(
      'Naomba unisaidie kuelewa sehemu hii ya zoezi.',
      'Please help me understand this part of the exercise.',
    ),
  ].join('\n');
  function explain() {
    switch (answer?.intent) {
      case 'fact':
        return answer.fact?.[lang] ?? '';
      case 'human':
        return t(
          'Mwonyeshe mkufunzi wako ujumbe huu au pakua nakala. Hakuna ujumbe uliotumwa.',
          'Show this note to your trainer or save a copy. Nothing has been sent.',
        );
      case 'unsafe':
        return t(
          'Usiandike PIN, nenosiri, namba ya akaunti au msimbo wa uthibitisho hapa. Uliza tena bila taarifa binafsi.',
          'Leave out PINs, passwords, account numbers and verification codes. Ask again without personal details.',
        );
      case 'outside':
        return t(
          'Hapa tunafanya mazoezi ya Hanki Desk pekee. Kwa huduma halisi, tumia kituo rasmi cha msaada cha taasisi yako.',
          'This tutor covers Hanki Desk practice only. For a real service, use your institution’s official support channel.',
        );
      case 'month':
        if (task === 'receipt')
          return t(
            'Zoezi hili linaonyesha risiti ya Novemba 2026 pekee.',
            'This lesson covers only the November 2026 receipt.',
          );
        return t(
          'Zoezi la risiti hapa ni la Novemba 2026 pekee. Ungependa kulijaribu?',
          'The receipt lesson covers November 2026 only. Would you like to try it?',
        );
      case 'conflict':
        return t(
          'Nimeona kazi zaidi ya moja. Ungependa kuanza na ipi?',
          'I found more than one task. Which one should we start with?',
        );
      case 'scope':
        return choose
          ? t('Ungependa kuanza kazi hii?', 'Would you like to start this task?')
          : t(
              'Ninaweza kueleza hatua za somo hili tu. Uliza kuhusu hatua ya sasa.',
              'I can explain the current lesson. Ask about the step you are on.',
            );
      case 'hello':
        return (
          t('Karibu! ', 'Welcome! ') +
          (step?.text[lang] ?? t('Ungependa kujifunza nini?', 'What would you like to learn?'))
        );
      case 'unknown':
        if (status?.kind === 'done')
          return (
            t(
              'Naweza kuthibitisha matokeo ya zoezi hili tu. ',
              'I can only confirm the outcome of this exercise. ',
            ) + status.result[lang]
          );
        return idle
          ? t(
              'Sijatambua kazi hiyo. Jaribu “Natafuta risiti” au chagua somo hapa chini.',
              'I couldn’t match that task. Try “Find my receipt” or choose a lesson below.',
            )
          : t(
              'Sina jibu la uhakika kwa hilo. Naweza kueleza hatua hii au kukuonyesha kitufe.',
              'I’m unsure about that. I can explain this step or show you the control.',
            );
    }
    if (status?.kind === 'done') return status.result[lang];
    if (!step)
      return t(
        'Chagua kazi hapa chini, au niambie kama unatafuta risiti, ripoti au somo la Excel.',
        'Choose a task below or tell me whether you want a receipt, a report or the Excel class.',
      );
    if (answer?.intent === 'why') return step.why[lang];
    if (answer?.intent === 'stuck') {
      const tip = hints[step.target]?.[lang] ?? step.text[lang];
      return difficulty > 1
        ? t(
            'Bonyeza “Nionyeshe” ili kuona kitufe chenye alama ya zambarau. ',
            'Choose “Show me” to find the purple outline. ',
          ) + tip
        : tip;
    }
    return step.text[lang];
  }
  const words = answer ? explain() : '';
  const showTarget = step && answer && ['stuck', 'next', 'why', 'unknown'].includes(answer.intent);
  const options =
    choose && answer && ['scope', 'conflict', 'month'].includes(answer.intent)
      ? answer.options.filter((id) => id !== task)
      : [];
  const help = () => respond({ intent: 'human', options: [] });
  return (
    <div className={'mt-tutor' + (idle ? ' mt-start' : '')}>
      {answer && (
        <section data-answer={answer.intent} className="mt-answer" aria-live="polite">
          <div className="mt-heading">
            <strong>{needsHelp ? helpTitle : 'Muongozo'}</strong>
            <button aria-label={t('Funga jibu', 'Dismiss reply')} onClick={() => setAnswer(null)}>
              <X />
            </button>
          </div>
          <p>{words}</p>
          {needsHelp && (
            <>
              <pre>{note}</pre>
              <a
                data-note
                download="Muongozo-Help.txt"
                href={'data:text/plain;charset=utf-8,' + encodeURIComponent(note)}
              >
                <Download />
                {t('Pakua ujumbe', 'Save note')}
              </a>
            </>
          )}
          {options.map((id) => (
            <button className="mt-option" key={id} data-option={id} onClick={() => choose?.(id)}>
              {titles[id][lang]}
              <ArrowRight />
            </button>
          ))}
          <div className="mt-tools">
            {showTarget && (
              <button type="button" data-locate onClick={find}>
                <LocateFixed />
                {t('Nionyeshe', 'Show me')}
              </button>
            )}
            {!needsHelp && <ReadStep key={turn} lang={lang} words={words} />}
          </div>
        </section>
      )}
      {difficulty > 1 && !needsHelp && (
        <p className="mt-nudge">
          {t(
            'Bado ni vigumu? Unaweza kumwomba mkufunzi msaada.',
            'Still stuck? You can ask your trainer for help.',
          )}
        </p>
      )}
      <form
        role="search"
        className="mt-input"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) respond(understand(query, task, !choose));
        }}
      >
        <input
          ref={field}
          data-question
          type="text"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={240}
          aria-label={t('Uliza Muongozo', 'Ask Muongozo')}
          placeholder={
            idle
              ? t('Mfano, natafuta risiti…', 'Try “Find my receipt”…')
              : t('Uliza kuhusu hatua hii…', 'Ask about this step…')
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Voice
          key={turn}
          lang={lang}
          fill={(words) => {
            setQuery(words);
            field.current?.focus();
          }}
        />
        <button
          className="mt-send"
          type="submit"
          disabled={!query.trim()}
          aria-label={t('Tuma swali', 'Ask question')}
        >
          <ArrowUp />
        </button>
      </form>
      <div className="mt-links">
        {step ? (
          <button data-stuck onClick={() => respond({ intent: 'stuck', options: [] })}>
            <MapPin />
            {t('Nimekwama', 'I’m stuck')}
          </button>
        ) : (
          <small>{t('Usiweke taarifa binafsi', 'Leave out private details')}</small>
        )}
        <button onClick={help} data-help>
          <LifeBuoy />
          {helpTitle}
        </button>
      </div>
    </div>
  );
}
