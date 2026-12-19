'use client';

import { useState } from 'react';
import { MousePointer2, X } from 'lucide-react';

// The host exposes completion flags only. This component cannot see the text,
// document list, account credentials, or anything outside this form.
export interface GuideState {
  saved: boolean;
  open: boolean;
  titled: boolean;
  filled: boolean;
  saving: boolean;
}

export function nextTarget(state: GuideState) {
  if (state.saved) return 'saved';
  if (!state.open) return 'open';
  if (!state.titled) return 'title';
  if (!state.filled) return 'content';
  return state.saving ? 'saving' : 'save';
}

const prompts = {
  open: ['Bonyeza “Add Document” ili kufungua fomu.', 'Select “Add Document” to open the form.'],
  title: ['Andika kichwa kifupi kwenye “Title”.', 'Enter a short title in “Title”.'],
  content: [
    'Weka maelezo ya mfano kwenye “Content”. Usitumie taarifa binafsi.',
    'Enter sample instructions in “Content”. Leave out personal data.',
  ],
  save: [
    'Kagua hati na aina yake. Ukichagua “Save Document”, hati itahifadhiwa kwenye seva.',
    'Review the text and type. “Save Document” will store it on the server.',
  ],
  saving: ['Subiri uthibitisho wa seva.', 'Waiting for confirmation from the server.'],
  saved: [
    'Seva imethibitisha kuwa hati imehifadhiwa.',
    'The server confirmed that the document was saved.',
  ],
};

export function Guide({ target, stop }: { target: keyof typeof prompts; stop: () => void }) {
  const [english, setEnglish] = useState(false);
  return (
    <aside
      lang={english ? 'en' : 'sw'}
      className="dash-guide sticky top-2 z-10 mb-5 flex items-center gap-3 px-4 py-3.5"
    >
      <MousePointer2 className="shrink-0 text-[#3ddec8]" size={20} />
      <div className="flex-1 text-sm leading-relaxed" role="status">
        <strong>Muongozo</strong>
        <p id="guide-copy">{prompts[target][english ? 1 : 0]}</p>
      </div>
      <button className="btn pill-silver btn-sm" onClick={() => setEnglish(!english)} aria-label={english ? 'Badili kwenda Kiswahili' : 'Switch to English'}>
        {english ? 'SW' : 'EN'}
      </button>
      <button className="grid h-9 w-9 place-items-center rounded-full text-[#b7b3c9] hover:bg-white/10 hover:text-white" aria-label={english ? 'Close guide' : 'Funga mwongozo'} onClick={stop}>
        <X size={20} />
      </button>
    </aside>
  );
}
