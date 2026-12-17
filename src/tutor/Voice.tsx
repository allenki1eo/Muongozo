import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';

// Require an installed offline language pack, explicit local processing and a
// user gesture. Do not fall back to a server or initiate a pack download.
export default function Voice({ lang, fill }: { lang: 'sw' | 'en'; fill: (s: string) => void }) {
  const active = useRef<SpeechRecognition | null>(null);
  const turn = useRef(0);
  const [state, setState] = useState<'idle' | 'checking' | 'listening' | 'unavailable' | 'failed'>(
    'idle',
  );
  const t = (sw: string, en: string) => (lang === 'sw' ? sw : en);
  function cancel() {
    turn.current++;
    const session = active.current;
    active.current = null;
    session?.abort();
  }
  useEffect(() => {
    function hide() {
      if (document.hidden) {
        cancel();
        setState('idle');
      }
    }
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      cancel();
    };
  }, []);
  const busy = state === 'checking' || state === 'listening';
  useEffect(() => {
    if (!busy) return;
    const timeout = setTimeout(() => {
      cancel();
      setState('failed');
    }, 15000);
    return () => clearTimeout(timeout);
  }, [busy]);
  async function toggle() {
    if (busy) {
      cancel();
      setState('idle');
      return;
    }
    const id = ++turn.current;
    setState('checking');
    const locale = lang === 'sw' ? 'sw-TZ' : 'en-US';
    try {
      const API = window.SpeechRecognition ?? window.webkitSpeechRecognition;
      if (!API?.available || !window.isSecureContext || !('processLocally' in API.prototype)) {
        setState('unavailable');
        return;
      }
      const result = await API.available({ langs: [locale], processLocally: true });
      if (id !== turn.current) return;
      if (result !== 'available') {
        setState('unavailable');
        return;
      }
      const session = new API();
      session.lang = locale;
      session.processLocally = true;
      if (session.processLocally !== true) {
        setState('unavailable');
        return;
      }
      active.current = session;
      session.onresult = (event) => {
        if (turn.current !== id) return;
        const words = event.results[0]?.[0]?.transcript.trim();
        cancel();
        if (words) fill(words.slice(0, 240));
        setState(words ? 'idle' : 'failed');
      };
      session.onerror = session.onend = () => {
        if (turn.current !== id) return;
        active.current = null;
        turn.current++;
        setState('failed');
      };
      session.start();
      setState('listening');
    } catch {
      if (turn.current === id) {
        cancel();
        setState('failed');
      }
    }
  }
  const label = busy
    ? t('Acha kusikiliza', 'Stop listening')
    : t('Uliza kwa sauti kwenye kifaa', 'Dictate on this device');
  return (
    <>
      <button
        type="button"
        className="mt-mic"
        aria-label={label}
        title={label}
        data-dictate
        aria-pressed={busy}
        onClick={toggle}
      >
        {busy ? <Square /> : <Mic />}
      </button>
      {state !== 'idle' && (
        <small role="status" className="mt-voice">
          {state === 'listening'
            ? t(
                'Nakusikiliza. Kagua swali kabla ya kutuma.',
                'Listening. Review your words before sending.',
              )
            : state === 'checking'
              ? t('Nakagua kifaa…', 'Checking this device…')
              : state === 'unavailable'
                ? t(
                    'Kifaa hakina huduma ya kutambua sauti kwa lugha hii bila intaneti. Andika swali lako.',
                    'Offline dictation is unavailable for this language. Type your question.',
                  )
                : t('Sikupata swali. Jaribu tena au andika.', 'No speech captured. Try again or type.')}
        </small>
      )}
    </>
  );
}
