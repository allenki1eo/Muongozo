import { useEffect, useRef, useState } from 'react';
import { Volume2, Square } from 'lucide-react';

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
